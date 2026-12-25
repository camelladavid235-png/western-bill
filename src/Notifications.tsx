
import { useMemo, useState } from "react";
import { t } from "./translations";

type Props = {
  notifications: any[];
  transactions: any[];
  externalRequests: any[];
  language: string;
  country?: string;
  exchangeRates: Record<string, number> | null;
  onMarkRead: (id: string) => void;
};

const notificationWords: Record<string, Record<string, string>> = {
  English: {
    description: "Your account updates in one place.",
    total: "Total updates",
    unread: "Unread alerts",
    all: "All",
    unreadFilter: "Unread",
    read: "Read",
    empty: "No notifications",
    emptyDescription: "Your account updates will appear here.",
    new: "NEW",
    markRead: "Mark as read",
    account: "Account",
    money: "Money",
    transfers: "Transfers",
    support: "Support",
    giftCards: "Gift Cards",
    accountUpdate: "Account update",
    defaultMessage: "You have a new account update.",
    credited: "Balance credited",
    transaction: "Transaction update",
    creditedMessage: "Your account balance has been credited.",
    recordedMessage: "A transaction has been recorded.",
    external: "External transfer update",
    externalMessage: "Your external transfer status has been updated."
  },

  Portuguese: {
    description: "Atualizações da sua conta em um só lugar.",
    total: "Total de atualizações",
    unread: "Alertas não lidos",
    all: "Todas",
    unreadFilter: "Não lidas",
    read: "Lidas",
    empty: "Nenhuma notificação",
    emptyDescription: "As atualizações da sua conta aparecerão aqui.",
    new: "NOVA",
    markRead: "Marcar como lida",
    account: "Conta",
    money: "Dinheiro",
    transfers: "Transferências",
    support: "Suporte",
    giftCards: "Cartões-presente",
    accountUpdate: "Atualização da conta",
    defaultMessage: "Você tem uma nova atualização da conta.",
    credited: "Saldo creditado",
    transaction: "Atualização da transação",
    creditedMessage: "O saldo da sua conta foi creditado.",
    recordedMessage: "Uma transação foi registrada.",
    external: "Atualização de transferência externa",
    externalMessage: "O status da sua transferência externa foi atualizado."
  },

  French: {
    description: "Toutes les mises à jour de votre compte au même endroit.",
    total: "Total des mises à jour",
    unread: "Alertes non lues",
    all: "Toutes",
    unreadFilter: "Non lues",
    read: "Lues",
    empty: "Aucune notification",
    emptyDescription: "Les mises à jour de votre compte apparaîtront ici.",
    new: "NOUVEAU",
    markRead: "Marquer comme lu",
    account: "Compte",
    money: "Argent",
    transfers: "Transferts",
    support: "Assistance",
    giftCards: "Cartes cadeaux",
    accountUpdate: "Mise à jour du compte",
    defaultMessage: "Vous avez une nouvelle mise à jour de compte.",
    credited: "Solde crédité",
    transaction: "Mise à jour de transaction",
    creditedMessage: "Le solde de votre compte a été crédité.",
    recordedMessage: "Une transaction a été enregistrée.",
    external: "Mise à jour du transfert externe",
    externalMessage: "Le statut de votre transfert externe a été mis à jour."
  },

  Spanish: {
    description: "Todas las actualizaciones de tu cuenta en un solo lugar.",
    total: "Actualizaciones totales",
    unread: "Alertas sin leer",
    all: "Todas",
    unreadFilter: "Sin leer",
    read: "Leídas",
    empty: "No hay notificaciones",
    emptyDescription: "Las actualizaciones de tu cuenta aparecerán aquí.",
    new: "NUEVA",
    markRead: "Marcar como leída",
    account: "Cuenta",
    money: "Dinero",
    transfers: "Transferencias",
    support: "Soporte",
    giftCards: "Tarjetas de regalo",
    accountUpdate: "Actualización de cuenta",
    defaultMessage: "Tienes una nueva actualización de cuenta.",
    credited: "Saldo acreditado",
    transaction: "Actualización de transacción",
    creditedMessage: "Se ha acreditado el saldo de tu cuenta.",
    recordedMessage: "Se ha registrado una transacción.",
    external: "Actualización de transferencia externa",
    externalMessage: "Se ha actualizado el estado de tu transferencia externa."
  }
};

export default function Notifications({
  notifications,
  transactions,
  externalRequests,
  language,
  onMarkRead
}: Props) {
  const [filter, setFilter] = useState("all");

  const tr = (key: string) => t(language, key);
  const nw = notificationWords[language] || notificationWords.English;

  const items = useMemo(() => {
    const saved = notifications.map(item => {
      const title = String(item.title || "").toLowerCase();
      const message = String(item.message || "").toLowerCase();

      let icon = "🔔";
      let category = nw.account;

      if (title.includes("credit") || message.includes("credited")) {
        icon = "💰";
        category = nw.money;
      } else if (
        title.includes("debit") ||
        message.includes("debited")
      ) {
        icon = "💳";
        category = nw.money;
      } else if (
        title.includes("transfer") ||
        message.includes("transfer")
      ) {
        icon = "🏦";
        category = nw.transfers;
      } else if (
        title.includes("support") ||
        title.includes("message")
      ) {
        icon = "💬";
        category = nw.support;
      } else if (
        title.includes("gift") ||
        title.includes("redemption")
      ) {
        icon = "🎁";
        category = nw.giftCards;
      }

      return {
        id: item.id,
        title: item.title || nw.accountUpdate,
        message: item.message || nw.defaultMessage,
        date: item.created_at,
        read: Boolean(item.is_read),
        persistent: true,
        icon,
        category
      };
    });

    const transactionItems = transactions.map(item => {
      const type = String(item.transaction_type || "").toLowerCase();

      const isCredit = ["credit", "deposit", "received"].some(
        word => type.includes(word)
      );

      return {
        id: "tx-" + item.id,
        title: isCredit ? nw.credited : nw.transaction,
        message: isCredit
          ? nw.creditedMessage
          : item.description || nw.recordedMessage,
        date: item.created_at,
        read: true,
        persistent: false,
        icon: isCredit ? "💰" : "💳",
        category: nw.money
      };
    });

    const transferItems = externalRequests.map(item => ({
      id: "ext-" + item.id,
      title: nw.external,
      message: item.bank_name
        ? `Your transfer to ${item.bank_name} is ${String(
            item.status || "pending"
          ).toLowerCase()}.`
        : nw.externalMessage,
      date: item.created_at,
      read: true,
      persistent: false,
      icon: "🏦",
      category: nw.transfers
    }));

    return [...saved, ...transactionItems, ...transferItems]
      .sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
  }, [notifications, transactions, externalRequests, nw]);

  const unread = notifications.filter(item => !item.is_read).length;

  const visibleItems = items.filter(item => {
    if (filter === "unread") return item.persistent && !item.read;
    if (filter === "read") return item.persistent && item.read;
    return true;
  });

  const cardStyle: React.CSSProperties = {
    background: "var(--card-bg, #ffffff)",
    border: "1px solid var(--border-color, #e5e9f0)",
    borderRadius: "17px",
    padding: "16px",
    marginBottom: "12px",
    color: "var(--text-color, #10213b)"
  };

  return (
    <div
      className="wb-notifications-page"
      style={{
  maxWidth: "850px",
  margin: "auto",
  padding: "20px 14px 100px",
  background: "#F2F8FF",
  minHeight: "100vh",
  boxSizing: "border-box"
}}
    >
      <div
        style={{
          padding: "22px 20px",
borderRadius: "16px",
          background: "linear-gradient(135deg,#E5F3FF,#F5FAFF)",
border: "1px solid #D7E9F8",
color: "#164A78",
          marginBottom: "20px"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <div>
            <p
              style={{
                color: "#e4c47e",
                fontSize: "12px",
                fontWeight: 800,
                letterSpacing: "1.5px",
                margin: 0
              }}
            >
              WESTERN BILL
            </p>

            <h2
              style={{
                color: "white",
                margin: "9px 0 5px",
                fontSize: "25px"
              }}
            >
              {tr("notifications")}
            </h2>

            <p
              style={{
                color: "#dce6f5",
                margin: 0,
                fontSize: "13px"
              }}
            >
              {nw.description}
            </p>
          </div>

          <div
            style={{
              width: "55px",
              height: "55px",
              borderRadius: "17px",
              display: "grid",
              placeItems: "center",
              background: "#DCEEFF",
              border: "1px solid #ffffff35",
              fontSize: "27px"
            }}
          >
            🔔
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "10px",
            marginTop: "23px"
          }}
        >
          <div
            style={{
              flex: 1,
              background: "#ffffff13",
              padding: "12px",
              borderRadius: "13px"
            }}
          >
            <small style={{ color: "#6F8499" }}>
              {nw.total}
            </small>

            <h2 style={{ color: "#164A78", margin: "5px 0 0" }}>
              {items.length}
            </h2>
          </div>

          <div
            style={{
              flex: 1,
              background: "#FFFFFF",
border: "1px solid #D7E9F8",
              padding: "12px",
              borderRadius: "13px"
            }}
          >
            <small style={{ color: "#dce6f5" }}>
              {nw.unread}
            </small>

            <h2 style={{ color: "#287FBF", margin: "5px 0 0" }}>
              {unread}
            </h2>
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "18px"
        }}
      >
        {[
          { id: "all", label: nw.all },
          { id: "unread", label: `${nw.unreadFilter} (${unread})` },
          { id: "read", label: nw.read }
        ].map(option => (
          <button
            key={option.id}
            onClick={() => setFilter(option.id)}
            style={{
              flex: 1,
              padding: "11px 5px",
              borderRadius: "12px",
              border: filter === option.id
                ? "1px solid #c49a4a"
                : "1px solid var(--border-color, #dce2ea)",
              background: filter === option.id
                ? "#10294b"
                : "var(--card-bg, #ffffff)",
              color: filter === option.id
                ? "#f1cf83"
                : "var(--text-color, #10213b)",
              fontWeight: 800,
              fontSize: "12px"
            }}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div>
        {visibleItems.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "45px 20px",
              borderRadius: "18px",
              background: "var(--card-bg, #ffffff)",
              border: "1px solid var(--border-color, #e5e9f0)"
            }}
          >
            <div style={{ fontSize: "42px", marginBottom: "12px" }}>
              🔔
            </div>

            <h3
              style={{
                color: "var(--text-color, #10213b)",
                margin: "0 0 8px"
              }}
            >
              {nw.empty}
            </h3>

            <p
              style={{
                color: "var(--muted-text, #7b8798)",
                fontSize: "13px",
                margin: 0
              }}
            >
              {nw.emptyDescription}
            </p>
          </div>
        ) : (
          visibleItems.map(item => (
            <div
              key={item.id}
              style={{
                ...cardStyle,
                borderLeft: item.persistent && !item.read
                  ? "4px solid #287FBF"
                  : "1px solid #D7E9F8"
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px"
                }}
              >
                <div
                  style={{
                    width: "45px",
                    height: "45px",
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "14px",
                    background: "#DCEEFF",
border: "1px solid #D7E9F8",
                    fontSize: "22px"
                  }}
                >
                  {item.icon}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px"
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: "14px",
                        color: "var(--text-color, #10213b)"
                      }}
                    >
                      {item.title}
                    </span>

                    {item.persistent && !item.read && (
                      <span
                        style={{
                          background: "#fff2d5",
                          color: "#936719",
                          borderRadius: "20px",
                          padding: "4px 8px",
                          fontSize: "10px",
                          fontWeight: 800
                        }}
                      >
                        {nw.new}
                      </span>
                    )}
                  </div>

                  <p
                    style={{
                      fontSize: "13px",
                      lineHeight: 1.6,
                      color: "var(--muted-text, #657286)",
                      margin: "7px 0 10px",
                      overflowWrap: "anywhere"
                    }}
                  >
                    {item.message}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "8px"
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        alignItems: "center",
                        flexWrap: "wrap"
                      }}
                    >
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          color: "#9a783d"
                        }}
                      >
                        {item.category}
                      </span>

                      <span
                        style={{
                          fontSize: "11px",
                          color: "var(--muted-text, #8993a2)"
                        }}
                      >
                        {item.date
                          ? new Date(item.date).toLocaleString()
                          : ""}
                      </span>
                    </div>

                    {item.persistent && !item.read && (
                      <button
                        onClick={() => onMarkRead(item.id)}
                        style={{
                          border: "1px solid #B8DDF8",
background: "#E5F3FF",
color: "#164A78",
                          borderRadius: "9px",
                          padding: "7px 11px",
                          fontSize: "11px",
                          fontWeight: 800
                        }}
                      >
                        {nw.markRead}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
