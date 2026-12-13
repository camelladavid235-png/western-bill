
import { useMemo, useState, type ReactNode } from "react";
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

function BankIcon({ name, size = 22 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    transfer: <><path d="M4 8h15l-3-3" /><path d="m19 8-3 3" /><path d="M20 16H5l3 3" /><path d="m5 16 3-3" /></>,
    bank: <><path d="m3 9 9-6 9 6" /><path d="M5 10h14" /><path d="M6 10v9M10 10v9M14 10v9M18 10v9" /><path d="M3 21h18" /></>,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></>,
    gift: <><rect x="3" y="9" width="18" height="12" rx="2" /><path d="M2 9h20v4H2zM12 9v12" /><path d="M12 9H7a2.5 2.5 0 1 1 2.5-2.5V9ZM12 9h5a2.5 2.5 0 1 0-2.5-2.5V9Z" /></>,
    card: <><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M3 10h18M7 15h4" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    support: <><path d="M4 13v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="12" width="4" height="7" rx="2" /><rect x="17" y="12" width="4" height="7" rx="2" /><path d="M17 19a5 5 0 0 1-5 3h-1" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" /></>,
    received: <><path d="M12 3v14" /><path d="m6 11 6 6 6-6" /><path d="M4 21h16" /></>,
    sent: <><path d="M12 21V7" /><path d="m6 13 6-6 6 6" /><path d="M4 3h16" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="m3 3 18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3 3.7M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1.4 0 2.6-.3 3.7-.8" /></>
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name] || paths.bank}
    </svg>
  );
}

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
    "United States": "🇺🇸",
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

  const received = useMemo(
    () => transactions.filter(isCredit).reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    ),
    [transactions]
  );

  const sent = useMemo(
    () => transactions.filter((item: any) => !isCredit(item)).reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    ),
    [transactions]
  );

  const quickActions = [
    { icon: "transfer", label: "Transfer", page: "Internal Transfer" },
    { icon: "bank", label: "Bank", page: "External Transfer" },
    { icon: "history", label: "History", page: "Transactions" }
  ];

  const services = [
    { icon: "transfer", label: "Internal Transfer", page: "Internal Transfer" },
    { icon: "bank", label: "Bank Transfer", page: "External Transfer" },
    { icon: "history", label: "Transactions", page: "Transactions" },
    { icon: "gift", label: "Gift Card", page: "Redemption" },
    { icon: "card", label: "Card Centre", page: "Cards" },
    { icon: "bell", label: "Notifications", page: "Notifications" },
    { icon: "support", label: "Customer Support", page: "Support" },
    { icon: "shield", label: "Security & Privacy", page: "Security" },
    { icon: "globe", label: "Language & Region", page: "Language" },
    { icon: "settings", label: "Appearance", page: "Appearance" },
    { icon: "settings", label: "Account Settings", page: "Settings" }
  ];

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="wb-american">
      <style>{`
        .wb-american {
          max-width: 1050px;
          margin: 0 auto;
          padding: 12px 0 28px;
          color: #172b43;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .wb-american * { box-sizing: border-box; }
        .wb-american button { font: inherit; }

        .wb-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 5px 4px 20px;
        }
        .wb-brand { display: flex; align-items: center; gap: 11px; }
        .wb-brand-mark {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          color: #e6d2a3;
          background: #102b4b;
          border: 1px solid #b99a60;
          font-size: 21px;
          font-weight: 800;
        }
        .wb-brand-name {
          color: #102b4b;
          font-size: 14px;
          font-weight: 850;
          letter-spacing: 1.2px;
        }
        .wb-brand-sub {
          color: #9a7b45;
          font-size: 9px;
          font-weight: 750;
          letter-spacing: 1.7px;
          margin-top: 4px;
        }
        .wb-head-button {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border: 1px solid #e1e7ee;
          border-radius: 50%;
          background: #fff;
          color: #173958;
          cursor: pointer;
        }
        .wb-welcome { padding: 3px 4px 17px; }
        .wb-eyebrow {
          color: #a1834c;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-bottom: 6px;
        }
        .wb-welcome h2 {
          margin: 0;
          color: #102b4b;
          font-size: clamp(20px,5vw,25px);
          font-weight: 750;
          letter-spacing: -.5px;
          overflow-wrap: anywhere;
        }
        .wb-welcome p {
          margin: 6px 0 0;
          color: #7c8999;
          font-size: 12px;
        }

        .wb-account-card {
          position: relative;
          overflow: hidden;
          margin-bottom: 18px;
          padding: 22px 19px 18px;
          border-radius: 22px;
          color: white;
          background:
            radial-gradient(circle at 90% 0%,rgba(210,183,123,.24),transparent 34%),
            linear-gradient(125deg,#0b1e36,#142f50 58%,#203f60);
          box-shadow: 0 13px 28px rgba(11,30,54,.17);
        }
        .wb-account-card:after {
          content: "";
          position: absolute;
          width: 180px;
          height: 180px;
          right: -85px;
          bottom: -120px;
          border: 1px solid rgba(220,194,139,.25);
          border-radius: 50%;
          box-shadow: 0 0 0 22px rgba(220,194,139,.035),0 0 0 45px rgba(220,194,139,.025);
          pointer-events: none;
        }
        .wb-card-top,.wb-balance-line,.wb-account-meta,.wb-account-bottom {
          position: relative;
          z-index: 1;
        }
        .wb-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .wb-card-caption {
          color: #d5c092;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: 1.3px;
          text-transform: uppercase;
        }
        .wb-card-chip {
          width: 35px;
          height: 27px;
          border: 1px solid rgba(226,202,153,.6);
          border-radius: 7px;
          background: linear-gradient(135deg,rgba(226,202,153,.28),rgba(226,202,153,.06));
        }
        .wb-balance-line {
          display: flex;
          align-items: center;
          gap: 11px;
          margin-top: 16px;
        }
        .wb-balance-value {
          font-size: clamp(25px,7vw,35px);
          line-height: 1.2;
          font-weight: 800;
          letter-spacing: -.9px;
          overflow-wrap: anywhere;
        }
        .wb-hide-button {
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.25);
          border-radius: 50%;
          background: rgba(255,255,255,.08);
          color: #e8d7b4;
          cursor: pointer;
        }
        .wb-card-divider {
          height: 1px;
          background: rgba(255,255,255,.14);
          margin: 19px 0 14px;
          position: relative;
          z-index: 1;
        }
        .wb-account-meta {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .wb-meta-label {
          color: #aab9c9;
          font-size: 9px;
          letter-spacing: .8px;
          text-transform: uppercase;
          margin-bottom: 5px;
        }
        .wb-meta-value {
          color: #fff;
          font-size: 12px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }
        .wb-account-bottom {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 16px;
          color: #c8d2de;
          font-size: 10px;
        }
        .wb-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #63d49b;
        }
        .wb-country { margin-left: auto; color: #e3d1a9; }
`}</style>

        .wb-quick-actions {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 10px;
          margin-bottom: 25px;
        }
        .wb-action {
          min-width: 0;
          padding: 13px 7px;
          border: 1px solid #e1e7ee;
          border-radius: 13px;
          background: #fff;
          color: #173958;
          cursor: pointer;
          box-shadow: 0 3px 10px rgba(20,43,73,.035);
        }
        .wb-action-icon {
          display: grid;
          place-items: center;
          margin: 0 auto 8px;
          color: #a08048;
        }
        .wb-action-label { font-size: 12px; font-weight: 700; }

        .wb-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin: 0 3px 11px;
        }
        .wb-section-heading h3 {
          margin: 0;
          color: #142d4b;
          font-size: 16px;
          font-weight: 750;
          letter-spacing: -.2px;
        }
        .wb-section-note { color: #8b96a5; font-size: 11px; }

        .wb-summary-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 9px;
          margin-bottom: 25px;
        }
        .wb-summary-card {
          min-width: 0;
          padding: 13px 10px;
          border: 1px solid #e2e8ef;
          border-radius: 13px;
          background: #fff;
        }
        .wb-summary-icon { color: #a08048; margin-bottom: 9px; }
        .wb-summary-label {
          color: #7d8999;
          font-size: 10px;
          margin-bottom: 6px;
          line-height: 1.4;
        }
        .wb-summary-value {
          color: #183453;
          font-size: 12px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .wb-services-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 9px;
          margin-bottom: 25px;
        }
        .wb-service {
          min-width: 0;
          min-height: 86px;
          padding: 13px 7px;
          border: 1px solid #e1e7ee;
          border-radius: 13px;
          background: #fff;
          color: #193653;
          text-align: center;
          cursor: pointer;
          box-shadow: 0 3px 10px rgba(20,43,73,.035);
          transition: transform .15s ease, box-shadow .15s ease;
        }
        .wb-service:active,.wb-action:active { transform: scale(.98); }
        .wb-service-icon {
          display: grid;
          place-items: center;
          color: #a08048;
          margin: 0 auto 9px;
        }
        .wb-service-label {
          font-size: 11px;
          line-height: 1.4;
          font-weight: 700;
          overflow-wrap: anywhere;
        }

        .wb-view-all {
          border: 0;
          background: transparent;
          color: #987744;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
          padding: 7px 0 7px 8px;
        }
        .wb-transaction-box {
          border: 1px solid #e2e8ef;
          border-radius: 14px;
          overflow: hidden;
          background: #fff;
          margin-bottom: 20px;
        }
        .wb-transaction {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 13px 12px;
          border-bottom: 1px solid #edf0f4;
        }
        .wb-transaction:last-child { border-bottom: 0; }
        .wb-transaction-icon {
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 50%;
        }
        .wb-transaction-icon.credit {
          color: #16865b;
          background: #eaf6ef;
        }
        .wb-transaction-icon.debit {
          color: #a27e43;
          background: #f7f0e5;
        }
        .wb-transaction-info { flex: 1; min-width: 0; }
        .wb-transaction-title {
          color: #1b3552;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .wb-transaction-date {
          color: #8792a2;
          font-size: 10px;
          margin-top: 5px;
        }
        .wb-transaction-right { text-align: right; flex-shrink: 0; }
        .wb-transaction-amount { font-size: 12px; font-weight: 800; }
        .wb-transaction-status {
          color: #8792a2;
          font-size: 10px;
          margin-top: 5px;
          text-transform: capitalize;
        }
        .wb-empty-transactions {
          text-align: center;
          padding: 25px 15px;
          color: #7d8999;
          font-size: 13px;
        }
        .wb-support-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 16px 15px;
          border-radius: 14px;
          color: #fff;
          background: linear-gradient(120deg,#10243d,#1c3c5e);
        }
        .wb-support-title {
          font-size: 14px;
          font-weight: 750;
          margin-bottom: 5px;
        }
        .wb-support-text {
          color: #d0d9e3;
          font-size: 11px;
          line-height: 1.5;
        }
        .wb-support-button {
          flex-shrink: 0;
          border: 0;
          border-radius: 9px;
          padding: 10px 12px;
          color: #142b46;
          background: #dfc58f;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
        }

        @media (max-width: 380px) {
          .wb-account-card { padding: 19px 15px 16px; }
          .wb-summary-grid,.wb-services-grid { gap: 7px; }
          .wb-summary-card { padding: 11px 8px; }
          .wb-service { min-height: 82px; padding: 11px 5px; }
          .wb-support-card { align-items: flex-start; }
          .wb-support-button { padding: 9px; }
        }
      `}</style>

      <div className="wb-head">
        <div className="wb-brand">
          <div className="wb-brand-mark">W</div>
          <div>
            <div className="wb-brand-name">WESTERN BILL</div>
            <div className="wb-brand-sub">PERSONAL BANKING</div>
          </div>
        </div>
        <button
          className="wb-head-button"
          onClick={() => onNavigate("Notifications")}
          aria-label="Notifications"
        >
          <BankIcon name="bell" />
        </button>
      </div>

      <div className="wb-welcome">
        <div className="wb-eyebrow">Personal banking</div>
        <h2>{greeting}, {name}</h2>
        <p>Your finances, thoughtfully managed.</p>
      </div>

      <div className="wb-account-card">
        <div className="wb-card-top">
          <div className="wb-card-caption">Total available balance</div>
          <div className="wb-card-chip" />
        </div>

        <div className="wb-balance-line">
          <div className="wb-balance-value">
            {showBalance ? balance : "••••••••"}
          </div>
          <button
            className="wb-hide-button"
            onClick={() => setShowBalance(!showBalance)}
            aria-label={showBalance ? "Hide balance" : "Show balance"}
          >
            <BankIcon name={showBalance ? "eye" : "eyeOff"} size={19} />
          </button>
        </div>

        <div className="wb-card-divider" />

        <div className="wb-account-meta">
          <div>
            <div className="wb-meta-label">Account holder</div>
            <div className="wb-meta-value">{profile?.full_name || "Customer"}</div>
          </div>
          <div>
            <div className="wb-meta-label">Account number</div>
            <div className="wb-meta-value">{profile?.account_number || "Not available"}</div>
          </div>
        </div>

        <div className="wb-account-bottom">
          <span className="wb-status-dot" />
          <span>Account {status}</span>
          {customerCountry && (
            <span className="wb-country">
              {flags[customerCountry] || "🌍"} {customerCountry}
            </span>
          )}
        </div>
      </div>

      <div className="wb-quick-actions">
        {quickActions.map(action => (
          <button
            className="wb-action"
            key={action.page}
            onClick={() => onNavigate(action.page)}
          >
            <div className="wb-action-icon">
              <BankIcon name={action.icon} size={23} />
            </div>
            <div className="wb-action-label">{action.label}</div>
          </button>
        ))}
      </div>

      <div className="wb-section-heading">
        <h3>Account overview</h3>
        <span className="wb-section-note">Your activity</span>
      </div>

      <div className="wb-summary-grid">
        {[
          { label: "Money received", value: money(received), icon: "received" },
          { label: "Money sent", value: money(sent), icon: "sent" },
          { label: "Transactions", value: String(transactions.length), icon: "history" }
        ].map(item => (
          <div className="wb-summary-card" key={item.label}>
            <div className="wb-summary-icon">
              <BankIcon name={item.icon} size={20} />
            </div>
            <div className="wb-summary-label">{item.label}</div>
            <div className="wb-summary-value">{item.value}</div>
          </div>
        ))}
      </div>

      <div className="wb-section-heading">
        <h3>Banking services</h3>
        <span className="wb-section-note">Explore</span>
      </div>

      <div className="wb-services-grid">
        {services.map(service => (
          <button
            className="wb-service"
            key={service.page}
            onClick={() => onNavigate(service.page)}
          >
            <div className="wb-service-icon">
              <BankIcon name={service.icon} size={23} />
            </div>
            <div className="wb-service-label">{service.label}</div>
          </button>
        ))}
      </div>

      <div className="wb-section-heading">
        <h3>Recent transactions</h3>
        <button
          className="wb-view-all"
          onClick={() => onNavigate("Transactions")}
        >
          View all →
        </button>
      </div>

      <div className="wb-transaction-box">
        {recentTransactions.length === 0 ? (
          <div className="wb-empty-transactions">
            No transactions yet.
            <div style={{ marginTop: 5, fontSize: 11 }}>
              Your recent account activity will appear here.
            </div>
          </div>
        ) : recentTransactions.map((item: any, index: number) => {
          const credit = isCredit(item);
          const amount = Number(item.amount || 0);
          const date = item.created_at
            ? new Date(item.created_at).toLocaleDateString(undefined, {
                day: "numeric",
                month: "short",
                year: "numeric"
              })
            : "Date unavailable";

          return (
            <div className="wb-transaction" key={item.id || index}>
              <div className={`wb-transaction-icon ${credit ? "credit" : "debit"}`}>
                <BankIcon name={credit ? "received" : "sent"} size={18} />
              </div>

              <div className="wb-transaction-info">
                <div className="wb-transaction-title">
                  {item.description || item.transaction_type || "Account transaction"}
                </div>
                <div className="wb-transaction-date">{date}</div>
              </div>

              <div className="wb-transaction-right">
                <div
                  className="wb-transaction-amount"
                  style={{ color: credit ? "#16865b" : "#a27e43" }}
                >
                  {credit ? "+" : "−"}{money(amount)}
                </div>
                <div className="wb-transaction-status">
                  {item.status || (credit ? "Received" : "Sent")}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="wb-support-card">
        <div>
          <div className="wb-support-title">We're here to help</div>
          <div className="wb-support-text">
            Get assistance from our customer support team.
          </div>
        </div>
        <button
          className="wb-support-button"
          onClick={() => onNavigate("Support")}
        >
          Contact support
        </button>
      </div>
    </div>
  );
}
