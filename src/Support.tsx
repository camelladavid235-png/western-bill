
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

  const [whatsappNumber, setWhatsappNumber] = useState("");

  const [page, setPage] = useState<Page>("home");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [sendingReply, setSendingReply] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadTickets();
  }, []);

  // Load the WhatsApp number saved by the administrator.
  useEffect(() => {
    async function loadWhatsAppNumber() {
      const { data, error } = await supabase
        .from("admin_settings")
        .select("support_whatsapp")
        .limit(1)
        .maybeSingle();

      if (!error && data?.support_whatsapp) {
        setWhatsappNumber(
          String(data.support_whatsapp).replace(/\D/g, "")
        );
      }
    }

    loadWhatsAppNumber();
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

          setMessages(current =>
            current.some(item => item.id === newMessage.id)
              ? current
              : [...current, newMessage]
          );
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

  async function sendReply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const messageText = reply.trim();
    if (!messageText || sendingReply) return;

    setSendingReply(true);
    setError("");
    setSuccess("");

    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Please log in again.");
      setSendingReply(false);
      return;
    }

    let ticket = selectedTicket;

    if (!ticket) {
      const { data, error: ticketError } = await supabase
        .from("support_tickets")
        .insert({
          customer_id: user.id,
          subject: "Live Support",
          category: "General enquiry",
          description: messageText,
          status: "Open",
          priority: "Normal"
        })
        .select()
        .single();

      if (ticketError || !data) {
        setError(ticketError?.message || "Could not open your conversation.");
        setSendingReply(false);
        return;
      }

      ticket = data as Ticket;
      setSelectedTicket(ticket);
      setTickets(current => [ticket!, ...current]);
    }

    const { error: sendError } = await supabase
      .from("support_messages")
      .insert({
        ticket_id: ticket.id,
        sender_id: user.id,
        sender_role: "customer",
        message: messageText
      });

    if (sendError) {
      setError(sendError.message);
    } else {
      setReply("");
      setSuccess("");
      await loadMessages(ticket.id);
      await loadTickets();
    }

    setSendingReply(false);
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
              Chat directly with our support team.
            </p>
            <button
              type="button"
              className="primary-button"
              style={{ width: "100%" }}
              onClick={() => {
                const activeTicket = tickets.find(
                  ticket => ticket.status !== "Resolved"
                );

                setSelectedTicket(activeTicket || null);
                setMessages([]);
                setReply("");
                setError("");
                setSuccess("");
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
              View previous support messages and continue conversations.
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
              Contact Western Bill through WhatsApp or Telegram.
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
        <div
          className="activity-card support-card"
          style={{
            padding: "0",
            overflow: "hidden",
            borderRadius: "18px"
          }}
        >
          <div style={{
            background: "#15365d",
            color: "#ffffff",
            padding: "18px",
            display: "flex",
            alignItems: "center",
            gap: "12px"
          }}>
            <div style={{
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              background: "#ffffff",
              color: "#15365d",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "22px"
            }}>
              ✦
            </div>

            <div>
              <h3 style={{ margin: 0, color: "#ffffff" }}>
                Western Bill Support
              </h3>
              <small style={{ color: "#dbeafe" }}>
                ● In-app support chat
              </small>
            </div>
          </div>

          {selectedTicket && (
            <div style={{
              padding: "9px 14px",
              background: "#eef3f9",
              fontSize: "12px",
              color: "#475569"
            }}>
              Conversation status:{" "}
              <strong style={{
                color: statusColor(selectedTicket.status)
              }}>
                {selectedTicket.status}
              </strong>
            </div>
          )}

          <div
            style={{
              minHeight: "320px",
              maxHeight: "55vh",
              overflowY: "auto",
              padding: "16px",
              background: "#f1f5f9"
            }}
          >
            {messages.length === 0 ? (
              <div style={{
                textAlign: "center",
                padding: "45px 12px",
                color: "#64748b"
              }}>
                <div style={{ fontSize: "35px" }}>💬</div>
                <h3 style={{ color: "#15365d" }}>
                  Welcome to Live Support
                </h3>
                <p>
                  Send us a message. Our support team will reply here.
                </p>
              </div>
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
                    padding: "11px 14px",
                    borderRadius: "16px",
                    background:
                      item.sender_role === "customer"
                        ? "#15365d"
                        : "#ffffff",
                    color:
                      item.sender_role === "customer"
                        ? "#ffffff"
                        : "#172033",
                    boxShadow: "0 2px 7px rgba(0,0,0,0.06)"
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
                      {new Date(item.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </small>
                  </div>
                </div>
              ))
            )}
          </div>

          {selectedTicket?.status === "Resolved" ? (
            <div style={{
              padding: "16px",
              textAlign: "center",
              color: "#64748b"
            }}>
              This conversation has been resolved.
            </div>
          ) : (
            <form
              onSubmit={sendReply}
              style={{
                display: "flex",
                gap: "8px",
                padding: "12px",
                background: "#ffffff",
                alignItems: "flex-end"
              }}
            >
              <textarea
                value={reply}
                onChange={e => setReply(e.target.value)}
                placeholder="Type a message..."
                rows={2}
                maxLength={3000}
                required
                style={{
                  flex: 1,
                  minWidth: 0,
                  resize: "none",
                  borderRadius: "20px",
                  padding: "12px",
                  border: "1px solid #d5deea",
                  outline: "none",
                  margin: 0
                }}
              />

              <button
                type="submit"
                className="primary-button"
                disabled={sendingReply || !reply.trim()}
                style={{
                  width: "48px",
                  minWidth: "48px",
                  height: "46px",
                  padding: "0",
                  borderRadius: "50%",
                  fontSize: "18px"
                }}
                aria-label="Send message"
              >
                {sendingReply ? "…" : "➤"}
              </button>
            </form>
          )}
        </div>
      )}

      {page === "conversations" && (
        <>
          <div className="support-hero">
            <div className="support-icon">☷</div>
            <h2>My Conversations</h2>
            <p>Your previous support conversations.</p>
          </div>

          {loading ? (
            <div className="activity-card">Loading conversations...</div>
          ) : tickets.length === 0 ? (
            <div className="activity-card support-card">
              <h3>No Conversations Yet</h3>
              <p>Your support history will appear here.</p>
            </div>
          ) : (
            tickets.map(ticket => (
              <div
                key={ticket.id}
                className="activity-card support-card"
              >
                <h3>{ticket.subject}</h3>
                <p>{ticket.category}</p>
                <small>
                  {new Date(ticket.created_at).toLocaleString()}
                </small>

                <p style={{
                  color: statusColor(ticket.status),
                  fontWeight: 700
                }}>
                  {ticket.status}
                </p>

                <button
                  type="button"
                  className="secondary-button"
                  style={{ width: "100%" }}
                  onClick={() => openTicket(ticket)}
                >
                  Open Chat →
                </button>
              </div>
            ))
          )}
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
            <h3>🟢 WhatsApp Support</h3>
            <p>Contact Western Bill customer care through WhatsApp.</p>
            <a
              href={
                whatsappNumber
                  ? `https://wa.me/${whatsappNumber}`
                  : undefined
              }
              onClick={event => {
                if (!whatsappNumber) {
                  event.preventDefault();
                  alert(
                    "WhatsApp support is temporarily unavailable. Please try again later."
                  );
                }
              }}
              target="_blank"
              rel="noopener noreferrer"
              className="primary-button"
              style={{
                display: "block",
                textAlign: "center",
                textDecoration: "none",
                opacity: whatsappNumber ? 1 : 0.7
              }}
            >
              Chat on WhatsApp →
            </a>
          </div>

          <div className="activity-card support-card">
            <h3>✈️ Telegram Support</h3>
            <p>Message our Telegram support account.</p>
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
        </>
      )}

    </div>
  );
}
