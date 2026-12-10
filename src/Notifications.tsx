
import { useState } from "react";
import { t } from "./translations";
import { formatCurrency } from "./currency";

type Props = {
  notifications: any[];
  transactions: any[];
  externalRequests: any[];
  language: string;
  country?: string;
  exchangeRates: Record<string, number> | null;
  onMarkRead: (id: string) => void;
};

export default function Notifications({
  notifications,
  transactions,
  externalRequests,
  language,
  country,
  exchangeRates,
  onMarkRead
}: Props) {
  const [filter, setFilter] = useState("all");
  const tr = (key: string) => t(language, key);

  const items = [
    ...notifications.map(item => ({
      id: item.id,
      title: item.title || "Account update",
      message: item.message || "You have a new account update.",
      date: item.created_at,
      status: item.is_read ? tr("read") : tr("new"),
      read: item.is_read,
      persistent: true,
      icon: "🔔"
    })),

    ...transactions.map(item => {
      const type = String(item.transaction_type || "").toLowerCase();
      const isCredit = ["credit", "deposit", "received"].some(
        word => type.includes(word)
      );

      return {
        id: "tx-" + item.id,
        title: isCredit ? "Balance credited" : "Transaction recorded",
        message: isCredit
          ? "Your account balance has been updated."
          : item.description || "A transaction was recorded.",
        date: item.created_at,
        status: tr("recorded"),
        read: true,
        persistent: false,
        icon: isCredit ? "💰" : "↗"
      };
    }),

    ...externalRequests.map(item => ({
      id: "ext-" + item.id,
      title: "External transfer update",
      message: item.bank_name
        ? `Bank: ${item.bank_name}`
        : "Your external transfer request has been updated.",
      date: item.created_at,
      status: item.status === "approved"
        ? tr("approved")
        : item.status === "rejected"
          ? tr("rejected")
          : tr("pendingReview"),
      read: true,
      persistent: false,
      icon: "🏦"
    }))
  ].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const unread = notifications.filter(item => !item.is_read).length;

  const visibleItems = items.filter(item =>
    filter === "unread" ? item.persistent && !item.read : true
  );

  return (
    <div className="notifications-content" style={{
      maxWidth: "850px",
      margin: "auto",
      padding: "24px 15px 100px"
    }}>
      <div style={{
        padding: "23px",
        borderRadius: "20px",
        background: "linear-gradient(135deg,#071b3a,#174575)",
        border: "1px solid #d8ad55",
        color: "white",
        marginBottom: "22px"
      }}>
        <div style={{ fontSize: "30px" }}>🔔</div>
        <h2 style={{ color: "white", margin: "10px 0 5px" }}>
          {tr("notifications")}
        </h2>
        <p style={{ color: "#dce6f5", margin: 0 }}>
          {tr("importantUpdates")}
        </p>
        <div style={{
          marginTop: "18px",
          color: "#f1cf83",
          fontWeight: 800,
          fontSize: "14px"
        }}>
          {unread} unread updates
        </div>
      </div>

      <div style={{
        display: "flex",
        gap: "10px",
        marginBottom: "18px"
      }}>
        <button
          onClick={() => setFilter("all")}
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: "12px",
            border: "1px solid #d8ad55",
            background: filter === "all" ? "#071b3a" : "#fff",
            color: filter === "all" ? "#f1cf83" : "#071b3a",
            fontWeight: 800
          }}
        >
          All updates
        </button>

        <button
          onClick={() => setFilter("unread")}
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: "12px",
            border: "1px solid #d8ad55",
            background: filter === "unread" ? "#071b3a" : "#fff",
            color: filter === "unread" ? "#f1cf83" : "#071b3a",
            fontWeight: 800
          }}
        >
          Unread ({unread})
        </button>
      </div>

      {visibleItems.length === 0 ? (
        <div className="notification-card" style={{
          textAlign: "center",
          padding: "35px 18px"
        }}>
          <div style={{ fontSize: "38px" }}>📭</div>
          <h3>No new updates</h3>
          <p>{tr("noNotifications")}</p>
        </div>
      ) : (
        visibleItems.map(item => (
          <div
            className={`notification-card ${!item.read ? "unread" : ""}`}
            key={item.id}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "13px"
            }}
          >
            <div style={{
              width: "43px",
              height: "43px",
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: "13px",
              background: "#f7f0df",
              fontSize: "21px"
            }}>
              {item.icon}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <strong>{item.title}</strong>
              <small>{item.message}</small>
              <small>
                {new Date(item.date).toLocaleString()}
              </small>

              {!item.read && (
                <button
                  className="text-button"
                  onClick={() => onMarkRead(item.id)}
                  style={{ marginTop: "10px" }}
                >
                  {tr("markAsRead")}
                </button>
              )}
            </div>

            <span className="notification-status">
              {item.status}
            </span>
          </div>
        ))
      )}
    </div>
  );
}
