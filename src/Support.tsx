import { useEffect, useState } from "react";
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

  async function createTicket(e: React.FormEvent<HTMLFormElement>) {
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

    if (messageError) {
      setError(
        "Your ticket was created, but the conversation message could not be saved."
      );
    } else {
      setSuccess("Your support request has been submitted successfully.");
    }

    setSubject("");
    setCategory("General");
    setDescription("");

    await loadTickets();
    setSelectedTicket(data);
    await loadMessages(data.id);

    setSubmitting(false);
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

  async function openTicket(ticket: Ticket) {
    setSelectedTicket(ticket);
    setMessages([]);
    setError("");
    await loadMessages(ticket.id);
  }

  async function sendReply(e: React.FormEvent<HTMLFormElement>) {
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
      await loadMessages(selectedTicket.id);
      setSuccess("Your message has been sent.");
    }

    setSendingReply(false);
  }
  return (
    <div className="form-section support-premium">
      <div className="support-hero">
        <div className="support-icon">✦</div>
        <h2>{tr("helpSupport")}</h2>
        <p>{tr("supportIntro")}</p>
        <span className="support-online">● Support available</span>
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
              setError("");
              setSuccess("");
            }}
          >
            ← Back to Support Centre
          </button>

          <h3>{selectedTicket.subject}</h3>
          <p>
            {selectedTicket.category} · {selectedTicket.status}
          </p>

          <div className="support-conversation">
            {messages.length === 0 ? (
              <p>No messages yet.</p>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className="activity-card"
                  style={{
                    marginBottom: "10px",
                    textAlign:
                      message.sender_role === "customer" ? "right" : "left",
                  }}
                >
                  <strong>
                    {message.sender_role === "admin"
                      ? "Western Bill Support"
                      : "You"}
                  </strong>
                  <p>{message.message}</p>
                  <small>
                    {new Date(message.created_at).toLocaleString()}
                  </small>
                </div>
              ))
            )}
          </div>

          {selectedTicket.status !== "Resolved" && (
            <form onSubmit={sendReply}>
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Write your message..."
                required
                rows={3}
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
          )}

          {selectedTicket.status === "Resolved" && (
            <p>This support request has been resolved.</p>
          )}
        </div>
      ) : (
        <>
          <div className="activity-card support-card">
            <div className="support-card-icon">✉</div>
            <h3>Submit a Support Request</h3>
            <p>Tell us what you need help with.</p>

            <form onSubmit={createTicket}>
              <label>Subject</label>
              <input
                type="text"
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

              <label>Describe your issue</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain how we can help..."
                required
                rows={4}
                maxLength={3000}
                style={{ width: "100%", marginBottom: "12px" }}
              />

              <button
                type="submit"
                className="primary-button"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </div>

          <div className="activity-card support-card">
            <div className="support-card-icon">☷</div>
            <h3>My Support Requests</h3>
            {loading ? (
              <p>Loading your support requests...</p>
            ) : tickets.length === 0 ? (
              <p>You haven't submitted any support requests yet.</p>
            ) : (
              tickets.map((ticket) => (
                <button
                  type="button"
                  key={ticket.id}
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