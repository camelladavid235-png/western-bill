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

  const flags: Record<string, string> = {
    Nigeria: "🇳🇬",
    Brazil: "🇧🇷",
    USA: "🇺🇸",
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
    border: "1px solid #e4eaf4",
    borderRadius: 19,
    padding: 16,
    boxShadow: "0 7px 22px rgba(7,27,58,.07)"
  };

    const services = [
    { icon: "⇄", label: "Internal Transfer", page: "Internal Transfer" },
    { icon: "🏦", label: "Bank Transfer", page: "External Transfer" },
    { icon: "▤", label: "Transactions", page: "Transactions" },
    { icon: "🎁", label: "Gift Card", page: "Redemption" },
    { icon: "💳", label: "Card Centre", page: "Cards" },
    { icon: "🔔", label: "Notifications", page: "Notifications" },
    { icon: "🎧", label: "Customer Support", page: "Support" },
    { icon: "🛡️", label: "Security & Privacy", page: "Security" },
    { icon: "🌐", label: "Language & Region", page: "Language" },
    { icon: "🎨", label: "Appearance", page: "Appearance" },
    { icon: "⚙️", label: "Account Settings", page: "Settings" }
  ];

  return (
    <div style={{
      maxWidth: 1000,
      margin: "auto",
      padding: "18px 14px 35px",
      color: "#102448"
    }}>

      {/* WELCOME HEADER */}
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
          gap: 12,
          minWidth: 0
        }}>
          <div style={{
            width: 48,
            height: 48,
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            borderRadius: 15,
            background: "linear-gradient(145deg,#d9b45b,#f5df9b)",
            color: "#071b3a",
            fontSize: 21,
            fontWeight: 900
          }}>
            WB
          </div>

          <div style={{ minWidth: 0 }}>
            <small style={{
              color: "#71809a",
              fontSize: 12
            }}>
              {greeting}
            </small>

            <h2 style={{
              margin: "3px 0",
              fontSize: 18,
              color: "#071b3a",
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
          aria-label="Notifications"
          style={{
            width: 44,
            height: 44,
            flexShrink: 0,
            borderRadius: 14,
            border: "1px solid #e5eaf2",
            background: "#fff",
            color: "#071b3a",
            fontSize: 22,
            boxShadow: "0 4px 12px rgba(7,27,58,.06)"
          }}
        >
          ♧
        </button>
      </div>

      {/* PREMIUM BALANCE CARD */}
      <div style={{
        position: "relative",
        overflow: "hidden",
        padding: "23px 20px",
        borderRadius: 24,
        color: "#fff",
        background: "linear-gradient(130deg,#061735,#073b83 65%,#1267c8)",
        boxShadow: "0 13px 28px rgba(5,35,82,.24)",
        marginBottom: 20,
        border: "1px solid #c9a34e"
      }}>
        <div style={{
          position: "absolute",
          width: 210,
          height: 210,
          borderRadius: "50%",
          border: "1px solid rgba(226,190,104,.3)",
          right: -90,
          top: -95
        }} />

        <div style={{
          position: "absolute",
          width: 150,
          height: 150,
          borderRadius: "50%",
          border: "22px solid rgba(255,255,255,.05)",
          right: -35,
          bottom: -90
        }} />

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "relative"
        }}>
          <span style={{
            fontSize: 13,
            color: "#dce8fa"
          }}>
            {tr("availableBalance")}
          </span>

          <span style={{
            color: "#f0d58d",
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: 1.2
          }}>
            WESTERN BILL
          </span>
        </div>

        <div style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          margin: "17px 0 23px",
          position: "relative"
        }}>
          <h1 style={{
            fontSize: "clamp(28px,7vw,39px)",
            margin: 0,
            color: "#fff",
            overflowWrap: "anywhere"
          }}>
            {showBalance ? balance : "••••••••"}
          </h1>

          <button
            onClick={() => setShowBalance(!showBalance)}
            style={{
              border: "1px solid rgba(255,255,255,.35)",
              background: "rgba(255,255,255,.12)",
              color: "#fff",
              borderRadius: 10,
              padding: "8px 11px",
              fontSize: 12
            }}
          >
            {showBalance ? tr("hide") : tr("show")}
          </button>
        </div>

        <div style={{
          borderTop: "1px solid rgba(255,255,255,.2)",
          paddingTop: 15,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          position: "relative"
        }}>
          <div>
            <small style={{ color: "#cbd9ed" }}>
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
            <small style={{ color: "#cbd9ed" }}>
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

        <div style={{
          marginTop: 16,
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          background: "rgba(24,190,111,.18)",
          border: "1px solid rgba(111,230,163,.45)",
          color: "#9df0bd",
          padding: "7px 12px",
          borderRadius: 30,
          fontSize: 11,
          fontWeight: 800
        }}>
          ● {status}
        </div>
      </div>
            {/* ACCOUNT OVERVIEW */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,minmax(0,1fr))",
        gap: 9,
        marginBottom: 25
      }}>
        {[
          {
            icon: "↓",
            title: tr("received"),
            value: money(received),
            color: "#078c62"
          },
          {
            icon: "↑",
            title: tr("sent"),
            value: money(sent),
            color: "#bd8a29"
          },
          {
            icon: "▤",
            title: tr("activity"),
            value: String(transactions.length),
            color: "#1769c8"
          }
        ].map(item => (
          <div key={item.title} style={{
            ...card,
            padding: "13px 9px",
            minWidth: 0
          }}>
            <div style={{
              fontSize: 23,
              fontWeight: 900,
              color: item.color
            }}>
              {item.icon}
            </div>

            <small style={{
              display: "block",
              color: "#77869d",
              marginTop: 8,
              fontSize: 10
            }}>
              {item.title}
            </small>

            <strong style={{
              display: "block",
              marginTop: 5,
              fontSize: 12,
              overflowWrap: "anywhere",
              color: "#102448"
            }}>
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      {/* QUICK SERVICES */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 13
      }}>
        <h3 style={{
          fontSize: 17,
          margin: 0,
          color: "#071b3a"
        }}>
          {tr("quickServices")}
        </h3>

        <small style={{ color: "#9a7836" }}>
          {tr("explore")}
        </small>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,minmax(0,1fr))",
        gap: 10,
        marginBottom: 24
      }}>
        {services.map((item, index) => (
          <button
            key={item.page}
            onClick={() => onNavigate(item.page)}
            style={{
              ...card,
              padding: "16px 5px",
              textAlign: "center",
              cursor: "pointer",
              color: "#102448",
              minWidth: 0,
              borderTop: index === 0
                ? "3px solid #c9a34e"
                : "1px solid #e4eaf4"
            }}
          >
            <span style={{
              display: "grid",
              placeItems: "center",
              width: 43,
              height: 43,
              borderRadius: 14,
              margin: "0 auto 9px",
              background: "#edf3fc",
              color: "#0b3978",
              fontSize: 23,
              fontWeight: 900
            }}>
              {item.icon}
            </span>

            <strong style={{
              fontSize: 11,
              overflowWrap: "anywhere"
            }}>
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
        marginBottom: 24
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
            background: "#edf3fc",
            color: "#0b3978",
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
          background: status.toLowerCase() === "active"
            ? "#e5f8ed"
            : "#fff3df",
          color: status.toLowerCase() === "active"
            ? "#087c4d"
            : "#a66b12",
          padding: "7px 11px",
          borderRadius: 20,
          fontSize: 11,
          fontWeight: 800
        }}>
          {status}
        </span>
      </div>

      {/* RECENT TRANSACTIONS */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 13
      }}>
        <h3 style={{
          fontSize: 17,
          margin: 0,
          color: "#071b3a"
        }}>
          {tr("recentActivity")}
        </h3>

        <button
          onClick={() => onNavigate("Transactions")}
          style={{
            border: 0,
            background: "transparent",
            color: "#174d91",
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
                padding: "13px 0",
                borderBottom: "1px solid #edf1f7"
              }}>
                <div style={{
                  width: 39,
                  height: 39,
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 13,
                  background: credit ? "#e5f8ed" : "#edf3fc",
                  color: credit ? "#078c62" : "#174d91",
                  fontSize: 19,
                  fontWeight: 900
                }}>
                  {credit ? "↓" : "↑"}
                </div>

                <div style={{
                  flex: 1,
                  minWidth: 0
                }}>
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
                  color: credit ? "#078c62" : "#102448",
                  fontSize: 12,
                  whiteSpace: "nowrap"
                }}>
                  {credit ? "+" : "−"}
                  {money(Number(item.amount || 0))}
                </strong>
              </div>
            );
          })
        )}
      </div>

      {/* CUSTOMER SUPPORT */}
      <button
        onClick={() => onNavigate("Support")}
        style={{
          width: "100%",
          marginTop: 20,
          padding: 17,
          border: "1px solid #c9a34e",
          borderRadius: 16,
          background: "linear-gradient(110deg,#071b3a,#104b91)",
          color: "#fff",
          fontWeight: 800,
          fontSize: 13,
          textAlign: "left"
        }}
      >
        🎧 &nbsp; {tr("needHelp")} →
        <small style={{
          display: "block",
          marginTop: 5,
          color: "#d7e4f5",
          fontWeight: 400
        }}>
          Western Bill Customer Support
        </small>
      </button>

    </div>
  );
}
