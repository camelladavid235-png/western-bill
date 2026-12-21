
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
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

const supportTranslations: Record<string, Record<string, string>> = {
  English: {
    help: "Help & Support",
    welcome: "Welcome to Western Bill Customer Care.",
    online: "We're here to help",
    live: "Live Support",
    liveDescription: "Chat directly with our support team.",
    openLive: "Open Live Support →",
    conversations: "My Conversations",
    conversationsDescription: "View previous support messages and continue conversations.",
    viewConversations: "View Conversations →",
    contact: "Contact Support",
    contactDescription: "Contact Western Bill through WhatsApp or Telegram.",
    contactOptions: "Contact Options →",
    customerCare: "Western Bill Customer Care",
    questions: "Your questions matter to us.",
    back: "← Back to Help & Support",
    supportName: "Western Bill Support",
    inApp: "● In-app support chat",
    conversationStatus: "Conversation status:",
    you: "You",
    welcomeLive: "Welcome to Live Support",
    sendUs: "Send us a message. Our support team will reply here.",
    resolved: "This conversation has been resolved.",
    typeMessage: "Type a message...",
    sendMessage: "Send message",
    loading: "Loading conversations...",
    noConversations: "No Conversations Yet",
    history: "Your support history will appear here.",
    openChat: "Open Chat →",
    chooseChannel: "Choose your preferred contact channel.",
    whatsapp: "🟢 WhatsApp Support",
    whatsappDescription: "Contact Western Bill customer care through WhatsApp.",
    whatsappUnavailable: "WhatsApp support is temporarily unavailable. Please try again later.",
    chatWhatsApp: "Chat on WhatsApp →",
    telegram: "✈️ Telegram Support",
    telegramDescription: "Message our Telegram support account.",
    chatTelegram: "Chat on Telegram →",
    loginAgain: "Please log in again to access support.",
    login: "Please log in again.",
    openError: "Could not open your conversation.",
    open: "Open",
    inProgress: "In Progress",
    resolvedStatus: "Resolved"
  },
  Portuguese: {
    help: "Ajuda e Suporte",
    welcome: "Bem-vindo ao Atendimento ao Cliente Western Bill.",
    online: "Estamos aqui para ajudar",
    live: "Suporte ao Vivo",
    liveDescription: "Converse diretamente com nossa equipe de suporte.",
    openLive: "Abrir Suporte ao Vivo →",
    conversations: "Minhas Conversas",
    conversationsDescription: "Veja mensagens anteriores e continue suas conversas.",
    viewConversations: "Ver Conversas →",
    contact: "Contactar o Suporte",
    contactDescription: "Entre em contato com a Western Bill pelo WhatsApp ou Telegram.",
    contactOptions: "Opções de Contato →",
    customerCare: "Atendimento ao Cliente Western Bill",
    questions: "Suas perguntas são importantes para nós.",
    back: "← Voltar para Ajuda e Suporte",
    supportName: "Suporte Western Bill",
    inApp: "● Chat de suporte no aplicativo",
    conversationStatus: "Estado da conversa:",
    you: "Você",
    welcomeLive: "Bem-vindo ao Suporte ao Vivo",
    sendUs: "Envie uma mensagem. Nossa equipe responderá aqui.",
    resolved: "Esta conversa foi resolvida.",
    typeMessage: "Digite uma mensagem...",
    sendMessage: "Enviar mensagem",
    loading: "Carregando conversas...",
    noConversations: "Ainda não há conversas",
    history: "Seu histórico de suporte aparecerá aqui.",
    openChat: "Abrir Chat →",
    chooseChannel: "Escolha seu canal de contato preferido.",
    whatsapp: "🟢 Suporte pelo WhatsApp",
    whatsappDescription: "Entre em contato com o atendimento da Western Bill pelo WhatsApp.",
    whatsappUnavailable: "O suporte pelo WhatsApp está temporariamente indisponível. Tente novamente mais tarde.",
    chatWhatsApp: "Conversar pelo WhatsApp →",
    telegram: "✈️ Suporte pelo Telegram",
    telegramDescription: "Envie uma mensagem para nossa equipe no Telegram.",
    chatTelegram: "Conversar pelo Telegram →",
    loginAgain: "Faça login novamente para acessar o suporte.",
    login: "Faça login novamente.",
    openError: "Não foi possível abrir sua conversa.",
    open: "Aberto",
    inProgress: "Em andamento",
    resolvedStatus: "Resolvido"
  },
  French: {
    help: "Aide et assistance",
    welcome: "Bienvenue au service client Western Bill.",
    online: "Nous sommes là pour vous aider",
    live: "Assistance en direct",
    liveDescription: "Discutez directement avec notre équipe d'assistance.",
    openLive: "Ouvrir l'assistance en direct →",
    conversations: "Mes conversations",
    conversationsDescription: "Consultez vos anciens messages et poursuivez vos conversations.",
    viewConversations: "Voir les conversations →",
    contact: "Contacter l'assistance",
    contactDescription: "Contactez Western Bill via WhatsApp ou Telegram.",
    contactOptions: "Options de contact →",
    customerCare: "Service client Western Bill",
    questions: "Vos questions sont importantes pour nous.",
    back: "← Retour à l'aide et à l'assistance",
    supportName: "Assistance Western Bill",
    inApp: "● Assistance par chat dans l'application",
    conversationStatus: "Statut de la conversation :",
    you: "Vous",
    welcomeLive: "Bienvenue à l'assistance en direct",
    sendUs: "Envoyez-nous un message. Notre équipe vous répondra ici.",
    resolved: "Cette conversation a été résolue.",
    typeMessage: "Saisissez un message...",
    sendMessage: "Envoyer le message",
    loading: "Chargement des conversations...",
    noConversations: "Aucune conversation pour le moment",
    history: "Votre historique d'assistance apparaîtra ici.",
    openChat: "Ouvrir le chat →",
    chooseChannel: "Choisissez votre moyen de contact préféré.",
    whatsapp: "🟢 Assistance WhatsApp",
    whatsappDescription: "Contactez le service client Western Bill via WhatsApp.",
    whatsappUnavailable: "L'assistance WhatsApp est temporairement indisponible. Veuillez réessayer plus tard.",
    chatWhatsApp: "Discuter sur WhatsApp →",
    telegram: "✈️ Assistance Telegram",
    telegramDescription: "Envoyez un message à notre assistance Telegram.",
    chatTelegram: "Discuter sur Telegram →",
    loginAgain: "Veuillez vous reconnecter pour accéder à l'assistance.",
    login: "Veuillez vous reconnecter.",
    openError: "Impossible d'ouvrir votre conversation.",
    open: "Ouvert",
    inProgress: "En cours",
    resolvedStatus: "Résolu"
  },
  Spanish: {
    help: "Ayuda y soporte",
    welcome: "Bienvenido al servicio de atención al cliente de Western Bill.",
    online: "Estamos aquí para ayudarte",
    live: "Soporte en vivo",
    liveDescription: "Chatea directamente con nuestro equipo de soporte.",
    openLive: "Abrir soporte en vivo →",
    conversations: "Mis conversaciones",
    conversationsDescription: "Consulta tus mensajes anteriores y continúa tus conversaciones.",
    viewConversations: "Ver conversaciones →",
    contact: "Contactar con soporte",
    contactDescription: "Contacta con Western Bill por WhatsApp o Telegram.",
    contactOptions: "Opciones de contacto →",
    customerCare: "Atención al cliente de Western Bill",
    questions: "Tus preguntas son importantes para nosotros.",
    back: "← Volver a Ayuda y soporte",
    supportName: "Soporte de Western Bill",
    inApp: "● Chat de soporte en la aplicación",
    conversationStatus: "Estado de la conversación:",
    you: "Tú",
    welcomeLive: "Bienvenido al soporte en vivo",
    sendUs: "Envíanos un mensaje. Nuestro equipo responderá aquí.",
    resolved: "Esta conversación se ha resuelto.",
    typeMessage: "Escribe un mensaje...",
    sendMessage: "Enviar mensaje",
    loading: "Cargando conversaciones...",
    noConversations: "Todavía no hay conversaciones",
    history: "Tu historial de soporte aparecerá aquí.",
    openChat: "Abrir chat →",
    chooseChannel: "Elige tu canal de contacto preferido.",
    whatsapp: "🟢 Soporte por WhatsApp",
    whatsappDescription: "Contacta con atención al cliente de Western Bill por WhatsApp.",
    whatsappUnavailable: "El soporte por WhatsApp no está disponible temporalmente. Inténtalo de nuevo más tarde.",
    chatWhatsApp: "Chatear por WhatsApp →",
    telegram: "✈️ Soporte por Telegram",
    telegramDescription: "Envía un mensaje a nuestro equipo de soporte por Telegram.",
    chatTelegram: "Chatear por Telegram →",
    loginAgain: "Inicia sesión de nuevo para acceder al soporte.",
    login: "Inicia sesión de nuevo.",
    openError: "No se pudo abrir tu conversación.",
    open: "Abierto",
    inProgress: "En curso",
    resolvedStatus: "Resuelto"
  }
};

export default function Support({ language }: Props) {
  const words =
    supportTranslations[language] || supportTranslations.English;

  const tr = (key: string) => words[key] || supportTranslations.English[key] || key;

  const translateStatus = (status: string) => {
    if (status === "Resolved") return tr("resolvedStatus");
    if (status === "In Progress") return tr("inProgress");
    if (status === "Open") return tr("open");
    return status;
  };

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
useEffect(() => {
  let presenceChannel: ReturnType<typeof supabase.channel> | null = null;

  async function startSupportPresence() {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    presenceChannel = supabase.channel("western-bill-support-presence", {
      config: {
        presence: {
          key: user.id
        }
      }
    });

    presenceChannel.subscribe(async status => {
      if (status === "SUBSCRIBED" && presenceChannel) {
        await presenceChannel.track({
          user_id: user.id,
          online_at: new Date().toISOString()
        });
      }
    });
  }

  startSupportPresence();

  return () => {
    if (presenceChannel) {
      supabase.removeChannel(presenceChannel);
    }
  };
}, []);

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
      setError(tr("loginAgain"));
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
      setError(tr("login"));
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
        setError(ticketError?.message || tr("openError"));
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
          {tr("back")}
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
            <h2>{tr("help")}</h2>
            <p>{tr("welcome")}</p>
            <span className="support-online">
              ● {tr("online")}
            </span>
          </div>

          <div className="activity-card support-card">
            <div className="support-card-icon">💬</div>
            <h3>{tr("live")}</h3>
            <p>{tr("liveDescription")}</p>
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
              {tr("openLive")}
            </button>
          </div>

          <div className="activity-card support-card">
            <div className="support-card-icon">☷</div>
            <h3>{tr("conversations")}</h3>
            <p>{tr("conversationsDescription")}</p>
            <button
              type="button"
              className="secondary-button"
              style={{ width: "100%" }}
              onClick={() => {
                setPage("conversations");
                loadTickets();
              }}
            >
              {tr("viewConversations")}
            </button>
          </div>

          <div className="activity-card support-card">
            <div className="support-card-icon">☎</div>
            <h3>{tr("contact")}</h3>
            <p>{tr("contactDescription")}</p>
            <button
              type="button"
              className="secondary-button"
              style={{ width: "100%" }}
              onClick={() => setPage("contact")}
            >
              {tr("contactOptions")}
            </button>
          </div>

          <div className="support-footer">
            <strong>{tr("customerCare")}</strong>
            <p>{tr("questions")}</p>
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
                {tr("supportName")}
              </h3>
              <small style={{ color: "#dbeafe" }}>
                {tr("inApp")}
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
              {tr("conversationStatus")}{" "}
              <strong style={{
                color: statusColor(selectedTicket.status)
              }}>
                {translateStatus(selectedTicket.status)}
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
                  {tr("welcomeLive")}
                </h3>
                <p>{tr("sendUs")}</p>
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
                        ? tr("supportName")
                        : tr("you")}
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
              {tr("resolved")}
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
                placeholder={tr("typeMessage")}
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
                aria-label={tr("sendMessage")}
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
            <h2>{tr("conversations")}</h2>
            <p>{tr("history")}</p>
          </div>

          {loading ? (
            <div className="activity-card">{tr("loading")}</div>
          ) : tickets.length === 0 ? (
            <div className="activity-card support-card">
              <h3>{tr("noConversations")}</h3>
              <p>{tr("history")}</p>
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
                  {translateStatus(ticket.status)}
                </p>

                <button
                  type="button"
                  className="secondary-button"
                  style={{ width: "100%" }}
                  onClick={() => openTicket(ticket)}
                >
                  {tr("openChat")}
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
            <h2>{tr("contact")}</h2>
            <p>{tr("chooseChannel")}</p>
          </div>

          <div className="activity-card support-card">
            <h3>{tr("whatsapp")}</h3>
            <p>{tr("whatsappDescription")}</p>
            <a
              href={
                whatsappNumber
                  ? `https://wa.me/${whatsappNumber}`
                  : undefined
              }
              onClick={event => {
                if (!whatsappNumber) {
                  event.preventDefault();
                  alert(tr("whatsappUnavailable"));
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
              {tr("chatWhatsApp")}
            </a>
          </div>

          <div className="activity-card support-card">
            <h3>{tr("telegram")}</h3>
            <p>{tr("telegramDescription")}</p>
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
              {tr("chatTelegram")}
            </a>
          </div>
        </>
      )}

    </div>
  );
}
