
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
    hour < 5 || hour >= 21 ? tr("goodNight") :
    hour < 12 ? tr("goodMorning") :
    hour < 17 ? tr("goodAfternoon") :
    tr("goodEvening");

  const name = profile?.full_name || user?.email || tr("customer");
  const customerCountry = country || profile?.country || "";
  const status = profile?.account_status || "Active";
  const translatedStatus = status.toLowerCase() === "active"
    ? tr("active")
    : status;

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

  const balance = formatCurrency(
    Number(profile?.balance || 0),
    customerCountry,
    exchangeRates
  );

  const money = (amount: number) =>
    formatCurrency(amount, customerCountry, exchangeRates);

  const isCredit = (item: any) => {
    const type = String(item.transaction_type || "").toLowerCase();
    return ["credit", "deposit", "received"].some(word =>
      type.includes(word)
    );
  };

  const received = transactions
    .filter(isCredit)
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const sent = transactions
    .filter((item) => !isCredit(item))
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const card: React.CSSProperties = {
    background: "#ffffff",
    border: "1px solid #e8edf5",
    borderRadius: 18,
    padding: 16,
    boxShadow: "0 5px 18px rgba(25,65,120,.06)"
  };

  const services = [
    { icon: "⇄", label: tr("transfer"), page: "Internal Transfer", color: "#1769e0", bg: "#eaf2ff" },
    { icon: "▤", label: tr("transactions"), page: "Transactions", color: "#7952d8", bg: "#f1edff" },
    { icon: "🏦", label: tr("bankTransfer"), page: "External Transfer", color: "#079b83", bg: "#e5f8f3" },
    { icon: "🎁", label: tr("giftCards"), page: "Redemption", color: "#e18a24", bg: "#fff4e5" },
    { icon: "🔔", label: tr("notifications"), page: "Notifications", color: "#db5b83", bg: "#fff0f5" },
    { icon: "🎧", label: tr("support"), page: "Support", color: "#3978bd", bg: "#eaf3fc" }
  ];

  return (
    <div style={{
      maxWidth: 920,
      margin: "auto",
      padding: "18px 14px 100px",
      color: "#172b4d"
    }}>

      {/* TOP HEADER */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
        marginBottom: 22
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 11,
          minWidth: 0
        }}>
          <div style={{
            width: 47,
            height: 47,
            borderRadius: 16,
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            background: "linear-gradient(135deg,#1769e0,#48a2ff)",
            color: "#fff",
            fontSize: 20,
            fontWeight: 900
          }}>
            {name.charAt(0).toUpperCase()}
          </div>

          <div style={{ minWidth: 0 }}>
            <small style={{ color: "#71819a", fontSize: 12 }}>
              {greeting}
            </small>
            <h2 style={{
              margin: "3px 0",
              fontSize: 18,
              overflowWrap: "anywhere"
            }}>
              {name}
            </h2>
            <small style={{ color: "#8290a5" }}>
              {flags[customerCountry] || "🌍"} {customerCountry}
            </small>
          </div>
        </div>

        <button
          onClick={() => onNavigate("Notifications")}
          aria-label={tr("notifications")}
          style={{
            width: 42,
            height: 42,
            borderRadius: 14,
            border: "1px solid #e5ebf4",
            background: "#fff",
            color: "#1769e0",
            fontSize: 20
          }}
        >
          ♧
        </button>
      </div>

      {/* WALLET CARD */}
      <div style={{
        padding: "23px 20px",
        borderRadius: 23,
        color: "#fff",
        background: "linear-gradient(125deg,#1260d4,#2388f5 70%,#55b5ff)",
        boxShadow: "0 12px 28px rgba(23,105,224,.22)",
        marginBottom: 18,
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{
          position: "absolute",
          width: 170,
          height: 170,
          borderRadius: "50%",
          border: "30px solid rgba(255,255,255,.07)",
          right: -65,
          top: -75
        }} />

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "relative"
        }}>
          <span style={{ fontSize: 13, color: "#e5f1ff" }}>
            {tr("availableBalance")}
          </span>
          <span style={{
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: 1,
            background: "rgba(255,255,255,.17)",
            padding: "7px 11px",
            borderRadius: 20
          }}>
            WESTERN BILL
          </span>
        </div>

        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          margin: "17px 0 23px",
          position: "relative"
        }}>
          <h1 style={{
            fontSize: "clamp(26px,6vw,37px)",
            margin: 0,
            overflowWrap: "anywhere"
          }}>
            {showBalance ? balance : "••••••••"}
          </h1>
          <button
            onClick={() => setShowBalance(!showBalance)}
            style={{
              border: "1px solid rgba(255,255,255,.35)",
              background: "rgba(255,255,255,.15)",
              color: "#fff",
              borderRadius: 10,
              padding: "8px 10px",
              fontSize: 12
            }}
          >
            {showBalance ? tr("hide") : tr("show")}
          </button>
        </div>

        <div style={{
          borderTop: "1px solid rgba(255,255,255,.25)",
          paddingTop: 15,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          position: "relative"
        }}>
          <div>
            <small style={{ color: "#dceaff" }}>
              {tr("accountHolder")}
            </small>
            <strong style={{
              display: "block",
              marginTop: 5,
              fontSize: 13,
              overflowWrap: "anywhere"
            }}>
              {name}
            </strong>
          </div>
          <div>
            <small style={{ color: "#dceaff" }}>
              {tr("accountNumber")}
            </small>
            <strong style={{
              display: "block",
              marginTop: 5,
              fontSize: 13,
              overflowWrap: "anywhere"
            }}>
              {profile?.account_number || tr("loading")}
            </strong>
          </div>
        </div>
      </div>

      {/* FINANCIAL WIDGETS */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,minmax(0,1fr))",
        gap: 9,
        marginBottom: 25
      }}>
        {[
          { icon: "↓", title: tr("received"), value: money(received), color: "#079b83", bg: "#e5f8f3" },
          { icon: "↑", title: tr("sent"), value: money(sent), color: "#e18a24", bg: "#fff4e5" },
          { icon: "▤", title: tr("activity"), value: String(transactions.length), color: "#1769e0", bg: "#eaf2ff" }
        ].map(item => (
          <div key={item.title} style={{
            ...card,
            padding: "13px 9px",
            minWidth: 0
          }}>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: 11,
              display: "grid",
              placeItems: "center",
              background: item.bg,
              color: item.color,
              fontSize: 19,
              fontWeight: 900
            }}>
              {item.icon}
            </div>
            <small style={{
              display: "block",
              color: "#8290a5",
              marginTop: 9,
              fontSize: 11
            }}>
              {item.title}
            </small>
            <strong style={{
              display: "block",
              marginTop: 4,
              fontSize: 12,
              overflowWrap: "anywhere"
            }}>
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      {/* SERVICES */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 13
      }}>
        <h3 style={{ fontSize: 17, margin: 0 }}>
          {tr("quickServices")}
        </h3>
        <small style={{ color: "#8290a5" }}>
          {tr("explore")}
        </small>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,minmax(0,1fr))",
        gap: 10,
        marginBottom: 25
      }}>
        {services.map(item => (
          <button
            key={item.page}
            onClick={() => onNavigate(item.page)}
            style={{
              ...card,
              padding: "15px 5px",
              textAlign: "center",
              cursor: "pointer",
              color: "#172b4d"
            }}
          >
            <span style={{
              display: "grid",
              placeItems: "center",
              width: 43,
              height: 43,
              borderRadius: 14,
              margin: "0 auto 9px",
              background: item.bg,
              color: item.color,
              fontSize: 23,
              fontWeight: 900
            }}>
              {item.icon}
            </span>
            <strong style={{ fontSize: 11 }}>
              {item.label}
            </strong>
          </button>
        ))}
      </div>

      {/* ACCOUNT STATUS */}
      <div style={{
        ...card,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        marginBottom: 25
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 11
        }}>
          <span style={{
            width: 40,
            height: 40,
            display: "grid",
            placeItems: "center",
            borderRadius: 13,
            background: "#eaf2ff",
            color: "#1769e0",
            fontSize: 20
          }}>
            ✓
          </span>
          <div>
            <strong style={{ fontSize: 13 }}>
              {tr("accountStatus")}
            </strong>
            <small style={{
              display: "block",
              color: "#8290a5",
              marginTop: 4
            }}>
              {tr("accountInformation")}
            </small>
          </div>
        </div>
        <span style={{
          background: status.toLowerCase() === "active" ? "#e5f8f3" : "#fff4e5",
          color: status.toLowerCase() === "active" ? "#079b83" : "#b7791f",
          padding: "7px 10px",
          borderRadius: 20,
          fontSize: 11,
          fontWeight: 800
        }}>
          {translatedStatus}
        </span>
      </div>

      {/* RECENT ACTIVITY */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 13
      }}>
        <h3 style={{ fontSize: 17, margin: 0 }}>
          {tr("recentActivity")}
        </h3>
        <button
          onClick={() => onNavigate("Transactions")}
          style={{
            border: 0,
            background: "transparent",
            color: "#1769e0",
            fontSize: 12,
            fontWeight: 800
          }}
        >
          {tr("viewAll")} →
        </button>
      </div>

      <div style={card}>
        {transactions.length === 0 ? (
          <p className="empty-state">
            {tr("noTransactions")}
          </p>
        ) : (
          transactions.slice(0, 5).map((item: any) => {
            const credit = isCredit(item);
            return (
              <div key={item.id} style={{
                display: "flex",
                alignItems: "center",
                gap: 11,
                padding: "12px 0",
                borderBottom: "1px solid #edf1f7"
              }}>
                <div style={{
                  width: 39,
                  height: 39,
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 13,
                  background: credit ? "#e5f8f3" : "#eaf2ff",
                  color: credit ? "#079b83" : "#1769e0",
                  fontSize: 19,
                  fontWeight: 900
                }}>
                  {credit ? "↓" : "↑"}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{
                    display: "block",
                    fontSize: 13,
                    overflowWrap: "anywhere"
                  }}>
                    {item.description || tr("transfer")}
                  </strong>
                  <small style={{ color: "#8290a5" }}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </small>
                </div>

                <strong style={{
                  color: credit ? "#079b83" : "#172b4d",
                  fontSize: 12,
                  whiteSpace: "nowrap"
                }}>
                  {credit ? "+" : "−"}{money(Number(item.amount || 0))}
                </strong>
              </div>
            );
          })
        )}
      </div>

      {/* SUPPORT BANNER */}
      <button
        onClick={() => onNavigate("Support")}
        style={{
          width: "100%",
          marginTop: 20,
          padding: 16,
          border: 0,
          borderRadius: 16,
          background: "linear-gradient(100deg,#1769e0,#49a5fa)",
          color: "#fff",
          fontWeight: 800,
          fontSize: 13
        }}
      >
        🎧 {tr("needHelp")} →
      </button>

    </div>
  );
             }
      
