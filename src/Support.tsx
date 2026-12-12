import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { t } from "./translations";
import { supabase } from "./supabase";

type Props = {
  language: string;
};

type Ticket = {
  id: string;
  subject: string;
  category: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
};

type SupportMessage = {
  id: string;
  ticket_id: string;
  sender_id: string;
  sender_role: string;
  message: string;
  created_at: string;
};

export default function Support({ language }: Props) {
  const tr = (key: string) => t(language, key);

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("General");
  const [description, setDescription] = useState("");
  const [reply, setReply] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadTickets();
  }, []);

  useEffect(() => {
    if (!selectedTicket) return;

    const ticketId = selectedTicket.id;

    loadMessages(ticketId);

    const channel = supabase
      .channel(`customer-support-${ticketId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "support_messages",
          filter: `ticket_id=eq.${ticketId}`,
        },
        (payload) => {
          const newMessage = payload.new as SupportMessage;

          setMessages((current) => {
            if (current.some((message) => message.id === newMessage.id)) {
              return current;
            }

            return [...current, newMessage];
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "support_tickets",
          filter: `id=eq.${ticketId}`,
        },
        (payload) => {
          setSelectedTicket(payload.new as Ticket);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedTicket?.id]);

  async function loadTickets() {
    setLoading(true);
    setError("");

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setError("Please log in again to access support.");
      setLoading(false);
      return;
    }

    const { data, error: ticketError } = await supabase
      .from("support_tickets")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false });

    if (ticketError) {
      setError(ticketError.message);
    } else {
      setTickets(data || []);
    }

    setLoading(false);
  }

  async function loadMessages(ticketId: string) {
    const { data, error: messageError } = await supabase
      .from("support_messages")
      .select("*")
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true });

    if (messageError) {
      setError(messageError.message);
      return;
    }

    setMessages(data || []);
  }
  async function createTicket(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!subject.trim() || !description.trim()) {
      setError("Please enter a subject and describe your issue.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Please log in again.");
      setSubmitting(false);
      return;
    }

    const { data, error: insertError } = await supabase
      .from("support_tickets")
      .insert({
        customer_id: user.id,
        subject: subject.trim(),
        category,
        description: description.trim(),
        status: "Open",
        priority: "Normal",
      })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      setSubmitting(false);
      return;
    }

    const { error: messageError } = await supabase
      .from("support_messages")
      .insert({
        ticket_id: data.id,
        sender_id: user.id,
        sender_role: "customer",
        message: description.trim(),
      });

    setSubject("");
    setCategory("General");
    setDescription("");

    await loadTickets();
    setSelectedTicket(data);

    if (messageError) {
      setError(
        "Your request was created, but its first message could not be saved."
      );
    } else {
      setSuccess("Your support conversation has been opened.");
    }

    setSubmitting(false);
  }

  async function openTicket(ticket: Ticket) {
    setSelectedTicket(ticket);
    setMessages([]);
    setReply("");
    setError("");
    setSuccess("");
  }

  async function sendReply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!reply.trim() || !selectedTicket) return;

    setSendingReply(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Please log in again.");
      setSendingReply(false);
      return;
    }

    const { error: sendError } = await supabase
      .from("support_messages")
      .insert({
        ticket_id: selectedTicket.id,
        sender_id: user.id,
        sender_role: "customer",
        message: reply.trim(),
      });

    if (sendError) {
      setError(sendError.message);
    } else {
      setReply("");
      setSuccess("Message sent.");
    }

    setSendingReply(false);
  }

  function statusColor(status: string) {
    if (status === "Resolved") return "#16a34a";
    if (status === "In Progress") return "#2563eb";
    return "#d97706";
  }
  return (
    <div className="form-section support-premium">
      <div className="support-hero">
        <div className="support-icon">✦</div>
        <h2>{tr("helpSupport")}</h2>
        <p>Chat directly with the Western Bill support team.</p>
        <span className="support-online">● In-app Support Centre</span>
      </div>

      {error && (
        <div className="activity-card" style={{ color: "#dc2626" }}>
          {error}
        </div>
      )}

      {success && (
        <div className="activity-card" style={{ color: "#16a34a" }}>
          {success}
        </div>
      )}

      {selectedTicket ? (
        <div className="activity-card support-card">
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setSelectedTicket(null);
              setMessages([]);
              setReply("");
              setError("");
              setSuccess("");
              loadTickets();
            }}
          >
            ← Back to Support
          </button>

          <h3>{selectedTicket.subject}</h3>
          <p>{selectedTicket.category}</p>

          <p>
            Status:{" "}
            <strong style={{ color: statusColor(selectedTicket.status) }}>
              {selectedTicket.status}
            </strong>
          </p>

          <div
            className="support-conversation"
            style={{
              maxHeight: "420px",
              overflowY: "auto",
              padding: "10px",
              margin: "15px 0",
            }}
          >
            {messages.length === 0 ? (
              <p>Loading conversation...</p>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  style={{
                    display: "flex",
                    justifyContent:
                      message.sender_role === "customer"
                        ? "flex-end"
                        : "flex-start",
                    marginBottom: "12px",
                  }}
                >
                  <div
                    style={{
                      maxWidth: "85%",
                      padding: "12px",
                      borderRadius: "12px",
                      background:
                        message.sender_role === "customer"
                          ? "#e8f0ff"
                          : "#f1f5f9",
                      color: "#172033",
                    }}
                  >
                    <strong>
                      {message.sender_role === "admin"
                        ? "Western Bill Support"
                        : "You"}
                    </strong>
                    <p style={{ margin: "6px 0" }}>{message.message}</p>
                    <small>
                      {new Date(message.created_at).toLocaleString()}
                    </small>
                  </div>
                </div>
              ))
            )}
          </div>

          {selectedTicket.status !== "Resolved" ? (
            <form onSubmit={sendReply}>
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Type your message to support..."
                rows={3}
                required
                style={{ width: "100%", marginBottom: "12px" }}
              />

              <button
                type="submit"
                className="primary-button"
                disabled={sendingReply}
              >
                {sendingReply ? "Sending..." : "Send Message"}
              </button>
            </form>
          ) : (
            <p>This conversation has been marked as resolved.</p>
          )}
        </div>
      ) : (
        <>
          <div className="activity-card support-card">
            <div className="support-card-icon">✉</div>
            <h3>Start a Support Conversation</h3>
            <p>Send a message and our support team can reply here.</p>

            <form onSubmit={createTicket}>
              <label>Subject</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="What do you need help with?"
                required
                maxLength={120}
                style={{ width: "100%", marginBottom: "12px" }}
              />

              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ width: "100%", marginBottom: "12px" }}
              >
                <option value="General">General enquiry</option>
                <option value="Account">Account problems</option>
                <option value="Transfer">Transfer problems</option>
                <option value="Balance">Balance enquiry</option>
                <option value="Gift Card">Gift card redemption</option>
                <option value="Security">Security concern</option>
                <option value="Other">Other</option>
              </select>

              <label>Your message</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write your message..."
                rows={4}
                required
                maxLength={3000}
                style={{ width: "100%", marginBottom: "12px" }}
              />

              <button
                type="submit"
                className="primary-button"
                disabled={submitting}
              >
                {submitting ? "Opening conversation..." : "Start Conversation"}
              </button>
            </form>
          </div>

          <div className="activity-card support-card">
            <div className="support-card-icon">☷</div>
            <h3>My Support Conversations</h3>

            {loading ? (
              <p>Loading conversations...</p>
            ) : tickets.length === 0 ? (
              <p>You have no support conversations yet.</p>
            ) : (
              tickets.map((ticket) => (
                <button
                  key={ticket.id}
                  type="button"
                  className="secondary-button"
                  onClick={() => openTicket(ticket)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    marginBottom: "10px",
                  }}
                >
                  <strong>{ticket.subject}</strong>
                  <br />
                  <small>
                    {ticket.category} · {ticket.status}
                  </small>
                  <br />
                  <small>
                    {new Date(ticket.created_at).toLocaleDateString()}
                  </small>
                </button>
              ))
            )}
          </div>
        </>
      )}

      <div className="activity-card support-card">
        <div className="support-card-icon">☏</div>
        <h3>{tr("whatsappSupport")}</h3>
        <p>{tr("whatsappMessage")}</p>
        <a
          href="https://wa.me/2348130810352"
          target="_blank"
          rel="noreferrer"
          className="primary-button"
        >
          {tr("contactWhatsApp")}
        </a>
      </div>

      <div className="activity-card support-card">
        <div className="support-card-icon">➤</div>
        <h3>Telegram Support</h3>
        <p>Chat with the Western Bill support team on Telegram.</p>
        <a
          href="https://t.me/Westernbillsupport"
          target="_blank"
          rel="noreferrer"
          className="primary-button"
        >
          Contact on Telegram
        </a>
      </div>

      <div className="support-footer">
        <strong>Western Bill Customer Care</strong>
        <p>We're here to help you with your account and services.</p>
      </div>
    </div>
  );
}