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

export default function Notifications({
  notifications,
  transactions,
  externalRequests,
  language,
  onMarkRead
}: Props) {
  const [filter, setFilter] = useState("all");
  const tr = (key: string) => t(language, key);

  const items = useMemo(() => {
    const saved = notifications.map(item => {
      const title = String(item.title || "").toLowerCase();
      const message = String(item.message || "").toLowerCase();

      let icon = "🔔";
      let category = "Account";

      if (title.includes("credit") || message.includes("credited")) {
        icon = "💰";
        category = "Money";
      } else if (
        title.includes("debit") ||
        message.includes("debited")
      ) {
        icon = "💳";
        category = "Money";
      } else if (
        title.includes("transfer") ||
        message.includes("transfer")
      ) {
        icon = "🏦";
        category = "Transfers";
      } else if (
        title.includes("support") ||
        title.includes("message")
      ) {
        icon = "💬";
        category = "Support";
      } else if (
        title.includes("gift") ||
        title.includes("redemption")
      ) {
        icon = "🎁";
        category = "Gift Cards";
      }

      return {
        id: item.id,
        title: item.title || "Account update",
        message: item.message || "You have a new account update.",
        date: item.created_at,
        read: Boolean(item.is_read),
        persistent: true,
        icon,
        category,
        status: item.is_read ? "Read" : "New"
      };
    });

    const transactionItems = transactions.map(item => {
      const type = String(item.transaction_type || "").toLowerCase();
      const isCredit = ["credit", "deposit", "received"].some(
        word => type.includes(word)
      );

      return {
        id: "tx-" + item.id,
        title: isCredit ? "Balance credited" : "Transaction update",
        message: isCredit
          ? "Your account balance has been credited."
          : item.description || "A transaction has been recorded.",
        date: item.created_at,
        read: true,
        persistent: false,
        icon: isCredit ? "💰" : "💳",
        category: "Money",
        status: "Recorded"
      };
    });

    const transferItems = externalRequests.map(item => ({
      id: "ext-" + item.id,
      title: "External transfer update",
      message: item.bank_name
        ? `Your transfer to ${item.bank_name} is ${String(item.status || "pending").toLowerCase()}.`
        : "Your external transfer status has been updated.",
      date: item.created_at,
      read: true,
      persistent: false,
      icon: "🏦",
      category: "Transfers",
      status: String(item.status || "Pending")
    }));

    return [...saved, ...transactionItems, ...transferItems]
      .sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
  }, [notifications, transactions, externalRequests]);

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
    <div className="wb-notifications-page" style={{
      maxWidth: "850px",
      margin: "auto",
      padding: "20px 14px 100px"
    }}>
      <div style={{
        padding: "25px 21px",
        borderRadius: "22px",
        background: "linear-gradient(135deg,#071b3a,#174575)",
        border: "1px solid #d8ad55",
        color: "white",
        marginBottom: "20px"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <div>
            <p style={{
              color: "#e4c47e",
              fontSize: "12px",
              fontWeight: 800,
              letterSpacing: "1.5px",
              margin: 0
            }}>
              WESTERN BILL
            </p>
            <h2 style={{
              color: "white",
              margin: "9px 0 5px",
              fontSize: "25px"
            }}>
              {tr("notifications")}
            </h2>
            <p style={{
              color: "#dce6f5",
              margin: 0,
              fontSize: "13px"
            }}>
              Your account updates in one place.
            </p>
          </div>

          <div style={{
            width: "55px",
            height: "55px",
            borderRadius: "17px",
            display: "grid",
            placeItems: "center",
            background: "#ffffff18",
            border: "1px solid #ffffff35",
            fontSize: "27px"
          }}>
            🔔
          </div>
        </div>

        <div style={{
          display: "flex",
          gap: "10px",
          marginTop: "23px"
        }}>
          <div style={{
            flex: 1,
            background: "#ffffff13",
            padding: "12px",
            borderRadius: "13px"
          }}>
            <small style={{ color: "#dce6f5" }}>Total updates</small>
            <h2 style={{ color: "white", margin: "5px 0 0" }}>
              {items.length}
            </h2>
          </div>

          <div style={{
            flex: 1,
            background: "#ffffff13",
            padding: "12px",
            borderRadius: "13px"
          }}>
            <small style={{ color: "#dce6f5" }}>Unread alerts</small>
            <h2 style={{ color: "#f1cf83", margin: "5px 0 0" }}>
              {unread}
            </h2>
          </div>
        </div>
      </div>

      <div style={{
        display: "flex",
        gap: "8px",
        marginBottom: "18px"
      }}>
        {[
          { id: "all", label: "All" },
          { id: "unread", label: `Unread (${unread})` },
          { id: "read", label: "Read" }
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
          <div style={{
            textAlign: "center",
            padding: "45px 20px",
            borderRadius: "18px",
            background: "var(--card-bg, #ffffff)",
            border: "1px solid var(--border-color, #e5e9f0)"
          }}>
            <div style={{ fontSize: "42px", marginBottom: "12px" }}>
              🔔
            </div>
            <h3 style={{
              color: "var(--text-color, #10213b)",
              margin: "0 0 8px"
            }}>
              No notifications
            </h3>
            <p style={{
              color: "var(--muted-text, #7b8798)",
              fontSize: "13px",
              margin: 0
            }}>
              Your account updates will appear here.
            </p>
          </div>
        ) : (
          visibleItems.map(item => (
            <div
              key={item.id}
              style={{
                ...cardStyle,
                borderLeft: item.persistent && !item.read
                  ? "4px solid #c49a4a"
                  : "1px solid var(--border-color, #e5e9f0)",
                background: item.persistent && !item.read
                  ? "var(--card-bg, #ffffff)"
                  : "var(--card-bg, #ffffff)"
              }}
            >
              <div style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "12px"
              }}>
                <div style={{
                  width: "45px",
                  height: "45px",
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "14px",
                  background: "#f1f4f8",
                  fontSize: "22px"
                }}>
                  {item.icon}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px"
                  }}>
                    <span style={{
                      fontWeight: 800,
                      fontSize: "14px",
                      color: "var(--text-color, #10213b)"
                    }}>
                      {item.title}
                    </span>

                    {item.persistent && !item.read && (
                      <span style={{
                        background: "#fff2d5",
                        color: "#936719",
                        borderRadius: "20px",
                        padding: "4px 8px",
                        fontSize: "10px",
                        fontWeight: 800
                      }}>
                        NEW
                      </span>
                    )}
                  </div>

                  <p style={{
                    fontSize: "13px",
                    lineHeight: 1.6,
                    color: "var(--muted-text, #657286)",
                    margin: "7px 0 10px",
                    overflowWrap: "anywhere"
                  }}>
                    {item.message}
                  </p>

                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "8px"
                  }}>
                    <div style={{
                      display: "flex",
                      gap: "8px",
                      alignItems: "center",
                      flexWrap: "wrap"
                    }}>
                      <span style={{
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "#9a783d"
                      }}>
                        {item.category}
                      </span>

                      <span style={{
                        fontSize: "11px",
                        color: "var(--muted-text, #8993a2)"
                      }}>
                        {item.date
                          ? new Date(item.date).toLocaleString()
                          : ""}
                      </span>
                    </div>

                    {item.persistent && !item.read && (
                      <button
                        onClick={() => onMarkRead(item.id)}
                        style={{
                          border: "1px solid #c49a4a",
                          background: "#10294b",
                          color: "#f1cf83",
                          borderRadius: "9px",
                          padding: "7px 11px",
                          fontSize: "11px",
                          fontWeight: 800
                        }}
                      >
                        Mark as read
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
