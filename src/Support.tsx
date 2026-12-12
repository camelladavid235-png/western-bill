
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

type Page = "home" | "chat" | "conversations" | "contact";

export default function Support({ language }: Props) {
  const tr = (key: string) => t(language, key);

  const [page, setPage] = useState<Page>("home");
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
          filter: `ticket_id=eq.${ticketId}`
        },
        payload => {
          const newMessage = payload.new as SupportMessage;

          setMessages(current => {
            if (current.some(item => item.id === newMessage.id)) {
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
          filter: `id=eq.${ticketId}`
        },
        payload => {
          setSelectedTicket(payload.new as Ticket);
          loadTickets();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedTicket?.id]);

  async function loadTickets() {
    setLoading(true);

    const {
      data: { user },
      error: userError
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
      data: { user }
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
        priority: "Normal"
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
        message: description.trim()
      });

    setSubject("");
    setCategory("General");
    setDescription("");

    await loadTickets();
    setSelectedTicket(data);
    setMessages([]);
    setPage("chat");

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
    setPage("chat");
    await loadMessages(ticket.id);
  }

  async function sendReply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!reply.trim() || !selectedTicket) return;

    setSendingReply(true);
    setError("");

    const {
      data: { user }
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
        message: reply.trim()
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

  function goHome() {
    setPage("home");
    setError("");
    setSuccess("");
  }

  return (
    <div className="form-section support-premium">

      {page !== "home" && (
        <button
          type="button"
          className="secondary-button"
          onClick={goHome}
          style={{ marginBottom: "16px" }}
        >
          ← Back to Help & Support
        </button>
      )}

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

      {page === "home" && (
        <>
          <div className="support-hero">
            <div className="support-icon">✦</div>
            <h2>{tr("helpSupport")}</h2>
            <p>Welcome to Western Bill Customer Care.</p>
            <span className="support-online">
              ● We're here to help
            </span>
          </div>

          <div className="activity-card support-card">
            <div className="support-card-icon">💬</div>
            <h3>Live Support</h3>
            <p>
              Chat directly with our support team and get help with your
              account and services.
            </p>
            <button
              type="button"
              className="primary-button"
              style={{ width: "100%" }}
              onClick={() => {
                setSelectedTicket(null);
                setMessages([]);
                setPage("chat");
              }}
            >
              Open Live Support →
            </button>
          </div>

          <div className="activity-card support-card">
            <div className="support-card-icon">☷</div>
            <h3>My Conversations</h3>
            <p>
              View your previous support requests and continue existing
              conversations.
            </p>
            <button
              type="button"
              className="secondary-button"
              style={{ width: "100%" }}
              onClick={() => {
                setPage("conversations");
                loadTickets();
              }}
            >
              View Conversations →
            </button>
          </div>

          <div className="activity-card support-card">
            <div className="support-card-icon">☎</div>
            <h3>Contact Support</h3>
            <p>
              Prefer another channel? Contact Western Bill through
              WhatsApp or Telegram.
            </p>
            <button
              type="button"
              className="secondary-button"
              style={{ width: "100%" }}
              onClick={() => setPage("contact")}
            >
              Contact Options →
            </button>
          </div>

          <div className="support-footer">
            <strong>Western Bill Customer Care</strong>
            <p>Your questions matter to us.</p>
          </div>
        </>
      )}

      {page === "chat" && (
        <>
          <div className="support-hero">
            <div className="support-icon">💬</div>
            <h2>Live Support</h2>
            <p>Chat with the Western Bill support team.</p>
            <span className="support-online">
              ● In-app Support Centre
            </span>
          </div>

          {!selectedTicket ? (
            <div className="activity-card support-card">
              <h3>Start a Conversation</h3>
              <p>Tell us how we can help you.</p>

              <form onSubmit={createTicket}>
                <label>Subject</label>
                <input
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  placeholder="What do you need help with?"
                  required
                  maxLength={120}
                  style={{
                    width: "100%",
                    marginBottom: "14px"
                  }}
                />

                <label>Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  style={{
                    width: "100%",
                    marginBottom: "14px"
                  }}
                >
                  <option value="General">General enquiry</option>
                  <option value="Account">Account problems</option>
                  <option value="Transfer">Transfer problems</option>
                  <option value="Balance">Balance enquiry</option>
                  <option value="Gift Card">Gift card redemption</option>
                  <option value="Security">Security concern</option>
                  <option value="Other">Other</option>
                </select>

                <label>Your Message</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Write your message..."
                  rows={5}
                  required
                  maxLength={3000}
                  style={{
                    width: "100%",
                    marginBottom: "14px"
                  }}
                />

                <button
                  type="submit"
                  className="primary-button"
                  style={{ width: "100%" }}
                  disabled={submitting}
                >
                  {submitting
                    ? "Opening conversation..."
                    : "Start Live Chat"}
                </button>
              </form>
            </div>
          ) : (
            <div className="activity-card support-card">
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px"
              }}>
                <div>
                  <h3 style={{ marginBottom: "5px" }}>
                    {selectedTicket.subject}
                  </h3>
                  <small>{selectedTicket.category}</small>
                </div>

                <span style={{
                  color: statusColor(selectedTicket.status),
                  fontWeight: 700
                }}>
                  {selectedTicket.status}
                </span>
              </div>

              <div
                className="support-conversation"
                style={{
                  maxHeight: "480px",
                  minHeight: "250px",
                  overflowY: "auto",
                  padding: "14px",
                  margin: "18px 0",
                  background: "#f3f6fb",
                  borderRadius: "14px"
                }}
              >
                {messages.length === 0 ? (
                  <p style={{ color: "#64748b", textAlign: "center" }}>
                    Loading conversation...
                  </p>
                ) : (
                  messages.map(item => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent:
                          item.sender_role === "customer"
                            ? "flex-end"
                            : "flex-start",
                        marginBottom: "14px"
                      }}
                    >
                      <div style={{
                        maxWidth: "85%",
                        padding: "12px 14px",
                        borderRadius: "15px",
                        background:
                          item.sender_role === "customer"
                            ? "#15365d"
                            : "#ffffff",
                        color:
                          item.sender_role === "customer"
                            ? "#ffffff"
                            : "#172033",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)"
                      }}>
                        <strong style={{ fontSize: "12px" }}>
                          {item.sender_role === "admin"
                            ? "Western Bill Support"
                            : "You"}
                        </strong>

                        <p style={{
                          margin: "7px 0",
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere"
                        }}>
                          {item.message}
                        </p>

                        <small style={{
                          opacity: 0.7,
                          fontSize: "10px"
                        }}>
                          {new Date(item.created_at).toLocaleString()}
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
                    onChange={e => setReply(e.target.value)}
                    placeholder="Type your message..."
                    rows={3}
                    required
                    style={{
                      width: "100%",
                      marginBottom: "10px"
                    }}
                  />

                  <button
                    type="submit"
                    className="primary-button"
                    style={{ width: "100%" }}
                    disabled={sendingReply || !reply.trim()}
                  >
                    {sendingReply ? "Sending..." : "Send Message ➤"}
                  </button>
                </form>
              ) : (
                <p style={{ color: "#64748b" }}>
                  This conversation has been resolved.
                </p>
              )}
            </div>
          )}
        </>
      )}

      {page === "conversations" && (
        <>
          <div className="support-hero">
            <div className="support-icon">☷</div>
            <h2>My Conversations</h2>
            <p>Your support history and previous messages.</p>
          </div>

          {loading ? (
            <div className="activity-card">Loading conversations...</div>
          ) : tickets.length === 0 ? (
            <div className="activity-card support-card">
              <h3>No Conversations Yet</h3>
              <p>
                You haven't contacted our support team yet.
              </p>
              <button
                className="primary-button"
                onClick={() => {
                  setSelectedTicket(null);
                  setPage("chat");
                }}
              >
                Start a Conversation
              </button>
            </div>
          ) : (
            tickets.map(ticket => (
              <div
                key={ticket.id}
                className="activity-card support-card"
              >
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "8px"
                }}>
                  <h3>{ticket.subject}</h3>
                  <span style={{
                    color: statusColor(ticket.status),
                    fontWeight: 700
                  }}>
                    {ticket.status}
                  </span>
                </div>

                <p>{ticket.category}</p>
                <small>
                  {new Date(ticket.created_at).toLocaleString()}
                </small>

                <button
                  className="secondary-button"
                  style={{
                    width: "100%",
                    marginTop: "14px"
                  }}
                  onClick={() => openTicket(ticket)}
                >
                  Open Conversation →
                </button>
              </div>
            ))
          )}

          <button
            className="primary-button"
            style={{ width: "100%", marginTop: "12px" }}
            onClick={() => {
              setSelectedTicket(null);
              setPage("chat");
            }}
          >
            + New Support Conversation
          </button>
        </>
      )}

      {page === "contact" && (
        <>
          <div className="support-hero">
            <div className="support-icon">☎</div>
            <h2>Contact Support</h2>
            <p>Choose your preferred contact channel.</p>
          </div>

          <div className="activity-card support-card">
            <div className="support-card-icon">🟢</div>
            <h3>WhatsApp Support</h3>
            <p>
              Contact Western Bill customer care through WhatsApp.
            </p>
            <a
              href="https://wa.me/2348130810352"
              target="_blank"
              rel="noopener noreferrer"
              className="primary-button"
              style={{
                display: "block",
                textAlign: "center",
                textDecoration: "none"
              }}
            >
              Chat on WhatsApp →
            </a>
          </div>

          <div className="activity-card support-card">
            <div className="support-card-icon">✈️</div>
            <h3>Telegram Support</h3>
            <p>
              Send a message to our official Telegram support account.
            </p>
            <a
              href="https://t.me/Westernbillsupport"
              target="_blank"
              rel="noopener noreferrer"
              className="secondary-button"
              style={{
                display: "block",
                textAlign: "center",
                textDecoration: "none"
              }}
            >
              Chat on Telegram →
            </a>
          </div>

          <div className="activity-card support-card">
            <h3>Prefer In-App Chat?</h3>
            <p>
              You can also speak with our support team directly
              inside Western Bill.
            </p>
            <button
              className="primary-button"
              style={{ width: "100%" }}
              onClick={() => {
                setSelectedTicket(null);
                setPage("chat");
              }}
            >
              Open Live Support →
            </button>
          </div>
        </>
      )}

    </div>
  );
}
