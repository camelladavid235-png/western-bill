
import { useState } from "react";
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
    hour < 5 || hour >= 21
      ? tr("goodNight")
      : hour < 12
      ? tr("goodMorning")
      : hour < 17
      ? tr("goodAfternoon")
      : tr("goodEvening");

  const name = profile?.full_name || user?.email || "Customer";
  const initials = name.charAt(0).toUpperCase();
  const customerCountry = country || profile?.country;

  const flags: Record<string, string> = {
    Nigeria: "🇳🇬",
    Brazil: "🇧🇷",
    USA: "🇺🇸",
    "United Kingdom": "🇬🇧",
    Portugal: "🇵🇹",
    France: "🇫🇷",
    Spain: "🇪🇸",
    Canada: "🇨🇦",
    Australia: "🇦🇺",
    Ghana: "🇬🇭",
    "South Africa": "🇿🇦",
    Angola: "🇦🇴"
  };

  const status = profile?.account_status || "Active";

  const balance = formatCurrency(
    Number(profile?.balance || 0),
    customerCountry,
    exchangeRates
  );

  function isCredit(item: any) {
    const type = String(item.transaction_type || "").toLowerCase();
    return ["credit", "deposit", "received"].some(word =>
      type.includes(word)
    );
  }

  const cardStyle: React.CSSProperties = {
    background: "#fff",
    border: "1px solid #e5e9f1",
    borderRadius: "18px",
    padding: "18px",
    boxShadow: "0 5px 20px rgba(12,32,65,0.05)"
  };

  return (
    <div className="dashboard-content" style={{
      maxWidth: "900px",
      margin: "auto",
      padding: "18px 14px 100px"
    }}>

      {/* WELCOME HEADER */}

      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        marginBottom: "22px"
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          minWidth: 0
        }}>
          <div style={{
            width: "49px",
            height: "49px",
            flexShrink: 0,
            borderRadius: "16px",
            display: "grid",
            placeItems: "center",
            background: "linear-gradient(135deg,#102b50,#24558a)",
            color: "#f4d38b",
            fontSize: "21px",
            fontWeight: 900
          }}>
            {initials}
          </div>

          <div style={{ minWidth: 0 }}>
            <p style={{
              margin: 0,
              color: "#9a7839",
              fontSize: "13px",
              fontWeight: 700
            }}>
              {greeting}
            </p>

            <h2 style={{
              margin: "3px 0",
              color: "#102747",
              fontSize: "19px",
              overflowWrap: "anywhere"
            }}>
              {name}
            </h2>

            <small style={{ color: "#718096" }}>
              {flags[customerCountry || ""] || "🌍"}{" "}
              {customerCountry || "Welcome"}
            </small>
          </div>
        </div>

        <div style={{
          padding: "7px 11px",
          borderRadius: "20px",
          background: status.toLowerCase() === "active"
            ? "#e8f7ef" : "#fff3df",
          color: status.toLowerCase() === "active"
            ? "#16804a" : "#a36b17",
          fontSize: "11px",
          fontWeight: 800,
          whiteSpace: "nowrap"
        }}>
          ● {status}
        </div>
      </div>

      {/* BALANCE CARD */}

      <div style={{
        padding: "23px 20px",
        borderRadius: "23px",
        color: "#fff",
        background: "linear-gradient(135deg,#071a35,#123b68 65%,#1c5484)",
        border: "1px solid #caa65d",
        boxShadow: "0 12px 28px rgba(7,26,53,0.18)",
        marginBottom: "20px"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <span style={{
            color: "#e1e9f3",
            fontSize: "13px"
          }}>
            {tr("availableBalance")}
          </span>

          <span style={{
            border: "1px solid #caa65d",
            borderRadius: "20px",
            padding: "6px 11px",
            color: "#f3d28d",
            fontSize: "10px",
            fontWeight: 900,
            letterSpacing: "1px"
          }}>
            WB WALLET
          </span>
        </div>

        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          margin: "15px 0 22px"
        }}>
          <h1 style={{
            fontSize: "clamp(25px,6vw,36px)",
            margin: 0,
            color: "#fff",
            overflowWrap: "anywhere"
          }}>
            {showBalance ? balance : "••••••••"}
          </h1>

          <button
            onClick={() => setShowBalance(!showBalance)}
            aria-label={showBalance ? "Hide balance" : "Show balance"}
            style={{
              background: "rgba(255,255,255,0.12)",
              color: "#f3d28d",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "10px",
              padding: "8px 11px",
              fontSize: "12px"
            }}
          >
            {showBalance ? "Hide" : "Show"}
          </button>
        </div>

        <div style={{
          borderTop: "1px solid rgba(255,255,255,0.18)",
          paddingTop: "16px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px"
        }}>
          <div>
            <small style={{ color: "#c1ccdb" }}>
              {tr("accountHolder")}
            </small>
            <strong style={{
              display: "block",
              marginTop: "5px",
              fontSize: "13px",
              overflowWrap: "anywhere"
            }}>
              {name}
            </strong>
          </div>

          <div>
            <small style={{ color: "#c1ccdb" }}>
              {tr("accountNumber")}
            </small>
            <strong style={{
              display: "block",
              marginTop: "5px",
              fontSize: "13px",
              overflowWrap: "anywhere"
            }}>
              {profile?.account_number || "Loading..."}
            </strong>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS */}

      <h3 style={{
        color: "#102747",
        fontSize: "17px",
        margin: "24px 0 13px"
      }}>
        Quick Actions
      </h3>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,minmax(0,1fr))",
        gap: "10px",
        marginBottom: "25px"
      }}>
        {[
          { icon: "↗", label: "Transfer", page: "Internal Transfer" },
          { icon: "▤", label: "Transactions", page: "Transactions" },
          { icon: "🎧", label: "Support", page: "Support" }
        ].map(item => (
          <button
            key={item.page}
            onClick={() => onNavigate(item.page)}
            style={{
              ...cardStyle,
              padding: "15px 5px",
              textAlign: "center",
              color: "#102747",
              cursor: "pointer"
            }}
          >
            <span style={{
              display: "grid",
              placeItems: "center",
              width: "39px",
              height: "39px",
              margin: "0 auto 9px",
              borderRadius: "13px",
              background: "#edf2f9",
              color: "#173f70",
              fontSize: "21px",
              fontWeight: 900
            }}>
              {item.icon}
            </span>
            <strong style={{ fontSize: "11px" }}>
              {item.label}
            </strong>
          </button>
        ))}
      </div>

      {/* ACCOUNT DETAILS */}

      <div style={{ ...cardStyle, marginBottom: "22px" }}>
        <h3 style={{
          color: "#102747",
          fontSize: "16px",
          margin: "0 0 16px"
        }}>
          Account Details
        </h3>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "10px",
          paddingBottom: "13px",
          borderBottom: "1px solid #edf0f5"
        }}>
          <span style={{ color: "#718096", fontSize: "13px" }}>
            Account Number
          </span>
          <strong style={{
            color: "#102747",
            fontSize: "13px",
            overflowWrap: "anywhere"
          }}>
            {profile?.account_number || "Loading..."}
          </strong>
        </div>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "10px",
          paddingTop: "13px"
        }}>
          <span style={{ color: "#718096", fontSize: "13px" }}>
            Account Status
          </span>
          <strong style={{
            color: status.toLowerCase() === "active"
              ? "#16804a" : "#a36b17",
            fontSize: "13px"
          }}>
            {status}
          </strong>
        </div>
      </div>

      {/* OTHER SERVICES */}

      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "13px"
      }}>
        <h3 style={{
          color: "#102747",
          fontSize: "17px",
          margin: 0
        }}>
          {tr("quickServices")}
        </h3>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(2,minmax(0,1fr))",
        gap: "12px",
        marginBottom: "25px"
      }}>
        {[
          { icon: "🏦", title: "Bank Transfer", subtitle: "Other banks", page: "External Transfer" },
          { icon: "🔔", title: "Notifications", subtitle: "Account updates", page: "Notifications" }
        ].map(item => (
          <button
            key={item.page}
            onClick={() => onNavigate(item.page)}
            style={{
              ...cardStyle,
              display: "flex",
              alignItems: "center",
              gap: "11px",
              textAlign: "left",
              color: "#102747",
              cursor: "pointer"
            }}
          >
            <span style={{ fontSize: "25px" }}>{item.icon}</span>
            <span>
              <strong style={{ display: "block", fontSize: "13px" }}>
                {item.title}
              </strong>
              <small style={{ color: "#718096" }}>
                {item.subtitle}
              </small>
            </span>
          </button>
        ))}
      </div>

      {/* RECENT ACTIVITY */}

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "13px"
      }}>
        <h3 style={{
          color: "#102747",
          fontSize: "17px",
          margin: 0
        }}>
          {tr("recentActivity")}
        </h3>

        <button
          onClick={() => onNavigate("Transactions")}
          style={{
            border: 0,
            background: "transparent",
            color: "#9a7839",
            fontWeight: 800,
            fontSize: "12px"
          }}
        >
          {tr("viewAll")} →
        </button>
      </div>

      <div style={cardStyle}>
        {transactions.length === 0 ? (
          <p className="empty-state">
            {tr("noTransactions")}
          </p>
        ) : (
          transactions.slice(0, 5).map((item: any) => {
            const credit = isCredit(item);

            return (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "11px",
                  padding: "12px 0",
                  borderBottom: "1px solid #edf0f5"
                }}
              >
                <div style={{
                  width: "39px",
                  height: "39px",
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "13px",
                  background: credit ? "#e8f7ef" : "#edf2f9",
                  color: credit ? "#16804a" : "#173f70",
                  fontSize: "19px",
                  fontWeight: 900
                }}>
                  {credit ? "+" : "↗"}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{
                    display: "block",
                    color: "#102747",
                    fontSize: "13px"
                  }}>
                    {item.description || tr("transfer")}
                  </strong>
                  <small style={{ color: "#8490a3" }}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </small>
                </div>

                <strong style={{
                  color: credit ? "#16804a" : "#102747",
                  fontSize: "12px",
                  whiteSpace: "nowrap"
                }}>
                  {credit ? "+" : "−"}
                  {formatCurrency(
                    Number(item.amount || 0),
                    customerCountry,
                    exchangeRates
                  )}
                </strong>
              </div>
            );
          })
        )}
      </div>

      {/* SUPPORT */}

      <button
        onClick={() => onNavigate("Support")}
        style={{
          width: "100%",
          marginTop: "20px",
          padding: "16px",
          borderRadius: "15px",
          border: "1px solid #d5b36d",
          background: "#f8f4e9",
          color: "#173454",
          fontWeight: 800,
          fontSize: "13px"
        }}
      >
        🎧 Need assistance? Contact Western Bill Support →
      </button>

    </div>
  );
}
