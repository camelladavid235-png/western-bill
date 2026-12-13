
import { useMemo, useState } from "react";
import { t } from "./translations";
import { formatCurrency } from "./currency";

type Props = {
  user: any;
  profile: any;
  transactions: any[];
  language: string;
  country?: string;
  exchangeRates: Record<string, number> | null;
  onNavigate: (page: string) => void;
};

export default function Dashboard({
  user,
  profile,
  transactions,
  language,
  country,
  exchangeRates,
  onNavigate
}: Props) {
  const [showBalance, setShowBalance] = useState(true);

  const tr = (key: string) => t(language, key);

  const hour = new Date().getHours();

  const greeting =
    hour < 5 || hour >= 21 ? tr("goodNight") :
    hour < 12 ? tr("goodMorning") :
    hour < 17 ? tr("goodAfternoon") :
    tr("goodEvening");

  const name =
    profile?.full_name || user?.email || tr("customer");

  const customerCountry =
    country || profile?.country || "";

  const status =
    profile?.account_status || "Active";

  const flags: Record<string, string> = {
    Nigeria: "🇳🇬",
    Brazil: "🇧🇷",
    USA: "🇺🇸",
    "United States": "🇺🇸",
    "United Kingdom": "🇬🇧",
    Portugal: "🇵🇹",
    France: "🇫🇷",
    Spain: "🇪🇸",
    Nicaragua: "🇳🇮",
    Canada: "🇨🇦",
    Australia: "🇦🇺",
    Ghana: "🇬🇭",
    "South Africa": "🇿🇦",
    Angola: "🇦🇴"
  };

  const balance = formatCurrency(
    Number(profile?.balance || 0),
    customerCountry,
    exchangeRates
  );

  const money = (amount: number) =>
    formatCurrency(
      amount,
      customerCountry,
      exchangeRates
    );

  const isCredit = (item: any) => {
    const type = String(
      item.transaction_type || ""
    ).toLowerCase();

    return [
      "credit",
      "deposit",
      "received"
    ].some(word => type.includes(word));
  };

  const received = useMemo(
    () =>
      transactions
        .filter(isCredit)
        .reduce(
          (sum, item) =>
            sum + Number(item.amount || 0),
          0
        ),
    [transactions]
  );

  const sent = useMemo(
    () =>
      transactions
        .filter(item => !isCredit(item))
        .reduce(
          (sum, item) =>
            sum + Number(item.amount || 0),
          0
        ),
    [transactions]
  );

  const services = [
    {
      icon: "⇄",
      label: "Internal Transfer",
      page: "Internal Transfer"
    },
    {
      icon: "🏦",
      label: "Bank Transfer",
      page: "External Transfer"
    },
    {
      icon: "▤",
      label: "Transactions",
      page: "Transactions"
    },
    {
      icon: "🎁",
      label: "Gift Card",
      page: "Redemption"
    },
    {
      icon: "💳",
      label: "Card Centre",
      page: "Cards"
    },
    {
      icon: "🔔",
      label: "Notifications",
      page: "Notifications"
    },
    {
      icon: "🎧",
      label: "Customer Support",
      page: "Support"
    },
    {
      icon: "🛡️",
      label: "Security & Privacy",
      page: "Security"
    },
    {
      icon: "🌐",
      label: "Language & Region",
      page: "Language"
    },
    {
      icon: "🎨",
      label: "Appearance",
      page: "Appearance"
    },
    {
      icon: "⚙️",
      label: "Account Settings",
      page: "Settings"
    }
  ];

  const card: React.CSSProperties = {
    background: "#ffffff",
    border: "1px solid #e7edf5",
    borderRadius: 18,
    padding: 16,
    boxShadow: "0 5px 18px rgba(7,27,58,.045)"
  };

  const quickActions = [
    {
      icon: "⇄",
      label: "Transfer",
      page: "Internal Transfer"
    },
    {
      icon: "🏦",
      label: "Bank",
      page: "External Transfer"
    },
    {
      icon: "▤",
      label: "History",
      page: "Transactions"
    }
  ];

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div style={{
      width: "100%",
      maxWidth: 1100,
      margin: "0 auto",
      padding: "8px 0 28px",
      color: "#17243b"
    }}>

      {/* Welcome header */}
      <div style={{
        background: "linear-gradient(135deg,#071b3a,#123b70)",
        borderRadius: 22,
        padding: "22px 20px",
        color: "#ffffff",
        marginBottom: 18,
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 12
        }}>
          <div>
            <div style={{
              color: "#d9bd80",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 1.2,
              marginBottom: 10
            }}>
              WESTERN BILL
            </div>

            <div style={{
              fontSize: 13,
              color: "#c5d3e7",
              marginBottom: 5
            }}>
              {greeting},
            </div>

            <h2 style={{
              fontSize: 22,
              margin: 0,
              fontWeight: 700,
              overflowWrap: "anywhere"
            }}>
              {name}
            </h2>

            <p style={{
              color: "#c5d3e7",
              fontSize: 12,
              margin: "9px 0 0"
            }}>
              Welcome to your personal dashboard.
            </p>
          </div>

          <button
            onClick={() => onNavigate("Notifications")}
            aria-label="Open notifications"
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              border: "1px solid rgba(255,255,255,.2)",
              background: "rgba(255,255,255,.1)",
              color: "#ffffff",
              fontSize: 21,
              cursor: "pointer",
              flexShrink: 0
            }}
          >
            ♧
          </button>
        </div>
      </div>

      {/* Balance card */}
      <div style={{
        background: "linear-gradient(135deg,#ffffff,#f7f9fc)",
        border: "1px solid #e5ebf3",
        borderRadius: 20,
        padding: 19,
        marginBottom: 18,
        boxShadow: "0 7px 22px rgba(7,27,58,.05)"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10
        }}>
          <span style={{
            fontSize: 13,
            color: "#71809a",
            fontWeight: 600
          }}>
            Available Balance
          </span>

          <button
            onClick={() => setShowBalance(!showBalance)}
            style={{
              border: "none",
              background: "#edf2f8",
              borderRadius: 20,
              padding: "7px 12px",
              color: "#18365f",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            {showBalance ? "Hide" : "Show"}
          </button>
        </div>

        <div style={{
          fontSize: "clamp(25px, 6vw, 34px)",
          fontWeight: 800,
          color: "#102b50",
          margin: "12px 0 17px",
          overflowWrap: "anywhere"
        }}>
          {showBalance ? balance : "••••••••"}
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2,minmax(0,1fr))",
          gap: 12,
          borderTop: "1px solid #e8edf4",
          paddingTop: 14
        }}>
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: 11,
              color: "#8793a5",
              marginBottom: 5
            }}>
              Account Holder
            </div>
            <div style={{
              fontSize: 13,
              fontWeight: 700,
              overflowWrap: "anywhere"
            }}>
              {profile?.full_name || "Customer"}
            </div>
          </div>

          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: 11,
              color: "#8793a5",
              marginBottom: 5
            }}>
              Account Number
            </div>
            <div style={{
              fontSize: 13,
              fontWeight: 700,
              overflowWrap: "anywhere"
            }}>
              {profile?.account_number || "Not available"}
            </div>
          </div>
        </div>

        <div style={{
          marginTop: 13,
          display: "flex",
          alignItems: "center",
          gap: 7,
          fontSize: 12
        }}>
          <span style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: status.toLowerCase() === "active"
              ? "#20a66b"
              : "#d69b35"
          }} />
          <span style={{ color: "#71809a" }}>
            Account status:
          </span>
          <strong>{status}</strong>
          {customerCountry && (
            <span style={{ marginLeft: "auto" }}>
              {flags[customerCountry] || "🌍"} {customerCountry}
            </span>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,minmax(0,1fr))",
        gap: 10,
        marginBottom: 20
      }}>
        {quickActions.map(action => (
          <button
            key={action.page}
            onClick={() => onNavigate(action.page)}
            style={{
              ...card,
              padding: "15px 7px",
              textAlign: "center",
              cursor: "pointer",
              color: "#17365f",
              minWidth: 0
            }}
          >
            <div style={{
              fontSize: 23,
              marginBottom: 7
            }}>
              {action.icon}
            </div>
            <div style={{
              fontSize: 12,
              fontWeight: 700
            }}>
              {action.label}
            </div>
          </button>
        ))}
      </div>

      {/* Account summary */}
      <h3 style={{
        fontSize: 16,
        margin: "0 0 12px",
        color: "#17365f"
      }}>
        Account Summary
      </h3>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,minmax(0,1fr))",
        gap: 10,
        marginBottom: 22
      }}>
        {[
          {
            label: "Received",
            value: received,
            icon: "↙",
            color: "#16865b"
          },
          {
            label: "Sent",
            value: sent,
            icon: "↗",
            color: "#bd8732"
          },
          {
            label: "Activity",
            value: transactions.length,
            icon: "▤",
            color: "#3976bd",
            count: true
          }
        ].map(item => (
          <div key={item.label} style={{
            ...card,
            padding: "13px 10px",
            minWidth: 0
          }}>
            <div style={{
              color: item.color,
              fontSize: 19,
              marginBottom: 7
            }}>
              {item.icon}
            </div>
            <div style={{
              color: "#8491a3",
              fontSize: 11,
              marginBottom: 6
            }}>
              {item.label}
            </div>
            <div style={{
              fontSize: 13,
              fontWeight: 800,
              color: "#17365f",
              overflowWrap: "anywhere"
            }}>
              {item.count ? item.value : money(item.value)}
            </div>
          </div>
        ))}
      </div>

      {/* Services */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12
      }}>
        <h3 style={{
          fontSize: 16,
          margin: 0,
          color: "#17365f"
        }}>
          Services
        </h3>
        <span style={{
          fontSize: 11,
          color: "#8995a6"
        }}>
          Explore your account
        </span>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,minmax(0,1fr))",
        gap: 10,
        marginBottom: 22
      }}>
        {services.map(service => (
          <button
            key={service.page}
            onClick={() => onNavigate(service.page)}
            style={{
              ...card,
              padding: "15px 7px",
              textAlign: "center",
              cursor: "pointer",
              minWidth: 0,
              color: "#17365f",
              transition: "transform .15s ease"
            }}
          >
            <div style={{
              fontSize: 23,
              marginBottom: 8
            }}>
              {service.icon}
            </div>
            <div style={{
              fontSize: 11,
              fontWeight: 700,
              lineHeight: 1.4,
              overflowWrap: "anywhere"
            }}>
              {service.label}
            </div>
          </button>
        ))}
      </div>

      {/* Recent transactions */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
        marginBottom: 12
      }}>
        <h3 style={{
          fontSize: 16,
          margin: 0,
          color: "#17365f"
        }}>
          Recent Transactions
        </h3>

        <button
          onClick={() => onNavigate("Transactions")}
          style={{
            border: "none",
            background: "transparent",
            color: "#b18a46",
            fontWeight: 700,
            fontSize: 12,
            cursor: "pointer"
          }}
        >
          View all
        </button>
      </div>

      <div style={{
        ...card,
        padding: 0,
        overflow: "hidden",
        marginBottom: 20
      }}>
        {recentTransactions.length === 0 ? (
          <div style={{
            padding: 24,
            textAlign: "center",
            color: "#8995a6",
            fontSize: 13
          }}>
            <div style={{
              fontSize: 27,
              marginBottom: 8
            }}>
              ▤
            </div>
            No transactions yet.
            <div style={{
              fontSize: 11,
              marginTop: 5
            }}>
              Your recent account activity will appear here.
            </div>
          </div>
        ) : (
          recentTransactions.map((item: any, index: number) => {
            const credit = isCredit(item);
            const amount = Number(item.amount || 0);
            const date = item.created_at
              ? new Date(item.created_at).toLocaleDateString(
                  undefined,
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  }
                )
              : "Date unavailable";

            return (
              <div
                key={item.id || index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 11,
                  padding: "14px 13px",
                  borderBottom:
                    index !== recentTransactions.length - 1
                      ? "1px solid #edf0f5"
                      : "none"
                }}
              >
                <div style={{
                  width: 39,
                  height: 39,
                  borderRadius: 13,
                  background: credit ? "#e8f7ef" : "#fff4e5",
                  color: credit ? "#16865b" : "#bd8732",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 19,
                  flexShrink: 0
                }}>
                  {credit ? "↙" : "↗"}
                </div>

                <div style={{
                  flex: 1,
                  minWidth: 0
                }}>
                  <div style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#17365f",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  }}>
                    {item.description ||
                      item.transaction_type ||
                      "Account transaction"}
                  </div>

                  <div style={{
                    fontSize: 10,
                    color: "#8995a6",
                    marginTop: 5
                  }}>
                    {date}
                  </div>
                </div>

                <div style={{
                  textAlign: "right",
                  flexShrink: 0
                }}>
                  <div style={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: credit ? "#16865b" : "#bd8732"
                  }}>
                    {credit ? "+" : "−"}{money(amount)}
                  </div>

                  <div style={{
                    fontSize: 10,
                    color: "#8995a6",
                    marginTop: 5
                  }}>
                    {item.status || (credit ? "Received" : "Sent")}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Support card */}
      <div style={{
        background: "linear-gradient(135deg,#102b50,#1b4778)",
        borderRadius: 18,
        padding: 18,
        color: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
      }}>
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontSize: 14,
            fontWeight: 700,
            marginBottom: 5
          }}>
            Need assistance?
          </div>

          <div style={{
            fontSize: 11,
            color: "#d0dced",
            lineHeight: 1.5
          }}>
            Our support team is available to help you.
          </div>
        </div>

        <button
          onClick={() => onNavigate("Support")}
          style={{
            background: "#d8b56c",
            color: "#102b50",
            border: "none",
            borderRadius: 12,
            padding: "11px 14px",
            fontSize: 11,
            fontWeight: 800,
            cursor: "pointer",
            flexShrink: 0
          }}
        >
          Contact Support
        </button>
      </div>
    </div>
  );
}
