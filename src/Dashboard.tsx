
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

  const received = useMemo(
    () => transactions.filter(isCredit).reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    ),
    [transactions]
  );

  const sent = useMemo(
    () => transactions.filter(item => !isCredit(item)).reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    ),
    [transactions]
  );

  const quickActions = [
    { icon: "⇄", label: "Transfer", page: "Internal Transfer" },
    { icon: "⌂", label: "Bank", page: "External Transfer" },
    { icon: "▤", label: "History", page: "Transactions" }
  ];

  const services = [
    { icon: "⇄", label: "Internal Transfer", page: "Internal Transfer" },
    { icon: "⌂", label: "Bank Transfer", page: "External Transfer" },
    { icon: "▤", label: "Transactions", page: "Transactions" },
    { icon: "◇", label: "Gift Card", page: "Redemption" },
    { icon: "▣", label: "Card Centre", page: "Cards" },
    { icon: "♧", label: "Notifications", page: "Notifications" },
    { icon: "◉", label: "Customer Support", page: "Support" },
    { icon: "⬡", label: "Security & Privacy", page: "Security" },
    { icon: "◎", label: "Language & Region", page: "Language" },
    { icon: "✧", label: "Appearance", page: "Appearance" },
    { icon: "⚙", label: "Account Settings", page: "Settings" }
  ];

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="wb-signature">

      <style>{`
        .wb-signature {
          width: 100%;
          max-width: 1120px;
          margin: 0 auto;
          padding: 10px 0 32px;
          color: #17243a;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .wb-signature * { box-sizing: border-box; }
        .wb-signature button { font: inherit; }
        .wb-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 4px 3px 20px;
        }
        .wb-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .wb-brand-mark {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: linear-gradient(145deg,#d9bd7b,#a98542);
          color: #102440;
          font-size: 21px;
          font-weight: 900;
          box-shadow: 0 5px 14px rgba(169,133,66,.2);
        }
        .wb-brand-name {
          font-size: 14px;
          font-weight: 850;
          letter-spacing: 1.5px;
          color: #102440;
        }
        .wb-brand-sub {
          margin-top: 3px;
          font-size: 9px;
          letter-spacing: 2px;
          color: #9a8359;
          font-weight: 700;
        }
        .wb-icon-button {
          width: 42px;
          height: 42px;
          border: 1px solid #e8e3d8;
          border-radius: 14px;
          background: #fff;
          color: #183353;
          font-size: 20px;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(20,38,62,.05);
        }
        .wb-welcome {
          margin: 4px 2px 17px;
        }
        .wb-welcome-label {
          color: #9b8356;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.8px;
          text-transform: uppercase;
          margin-bottom: 7px;
        }
        .wb-welcome h2 {
          margin: 0;
          color: #142b49;
          font-size: clamp(21px,5vw,27px);
          font-weight: 750;
          letter-spacing: -.7px;
          overflow-wrap: anywhere;
        }
        .wb-welcome p {
          margin: 6px 0 0;
          color: #8792a2;
          font-size: 12px;
        }
        .wb-account-card {
          position: relative;
          overflow: hidden;
          padding: 23px 21px 19px;
          border-radius: 23px;
          color: #fff;
          background:
            radial-gradient(circle at 90% 0%,rgba(210,183,123,.24),transparent 34%),
            linear-gradient(125deg,#0b1e36 0%,#142f50 58%,#203f60 100%);
          box-shadow: 0 15px 32px rgba(11,30,54,.19);
          margin-bottom: 18px;
        }
        .wb-account-card:after {
          content: "";
          position: absolute;
          width: 190px;
          height: 190px;
          right: -85px;
          bottom: -120px;
          border: 1px solid rgba(220,194,139,.25);
          border-radius: 50%;
          box-shadow: 0 0 0 22px rgba(220,194,139,.035),0 0 0 45px rgba(220,194,139,.025);
          pointer-events: none;
        }
        .wb-account-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          position: relative;
          z-index: 1;
        }
        .wb-card-caption {
          color: #c5b080;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.8px;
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
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 17px;
        }
        .wb-balance-value {
          font-size: clamp(27px,7vw,37px);
          line-height: 1.2;
          font-weight: 800;
          letter-spacing: -1.2px;
          overflow-wrap: anywhere;
        }
        .wb-hide-button {
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 20px;
          background: rgba(255,255,255,.09);
          color: #e8d7b4;
          padding: 7px 11px;
          font-size: 10px;
          font-weight: 750;
          cursor: pointer;
          flex-shrink: 0;
        }
        .wb-card-divider {
          height: 1px;
          background: rgba(255,255,255,.14);
          margin: 20px 0 15px;
          position: relative;
          z-index: 1;
        }
        .wb-account-meta {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          position: relative;
          z-index: 1;
        }
        .wb-meta-label {
          color: #aab9c9;
          font-size: 9px;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-bottom: 6px;
        }
        .wb-meta-value {
          color: #fff;
          font-size: 12px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }
        .wb-account-bottom {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 17px;
          color: #c8d2de;
          font-size: 10px;
        }
        .wb-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #63d49b;
          box-shadow: 0 0 0 4px rgba(99,212,155,.12);
        }
        .wb-country {
          margin-left: auto;
          color: #e3d1a9;
        }
      `}</style>

      <style>{`
        .wb-quick-actions {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 11px;
          margin-bottom: 25px;
        }
        .wb-action {
          min-width: 0;
          padding: 15px 7px;
          border: 1px solid #e9e5dc;
          border-radius: 17px;
          background: #fff;
          color: #183453;
          cursor: pointer;
          box-shadow: 0 5px 16px rgba(20,38,62,.045);
          transition: transform .18s ease, box-shadow .18s ease;
        }
        .wb-action:active { transform: scale(.97); }
        .wb-action-icon {
          width: 37px;
          height: 37px;
          display: grid;
          place-items: center;
          margin: 0 auto 8px;
          border-radius: 12px;
          background: #f5f0e6;
          color: #a27d3e;
          font-size: 21px;
        }
        .wb-action-label {
          font-size: 11px;
          font-weight: 750;
        }
        .wb-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin: 0 2px 13px;
        }
        .wb-section-heading h3 {
          margin: 0;
          color: #142d4b;
          font-size: 16px;
          font-weight: 800;
          letter-spacing: -.25px;
        }
        .wb-section-note {
          color: #a18b63;
          font-size: 10px;
          font-weight: 700;
        }
        .wb-summary-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 10px;
          margin-bottom: 26px;
        }
        .wb-summary-card {
          min-width: 0;
          padding: 14px 11px;
          border: 1px solid #ece8df;
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 5px 15px rgba(20,38,62,.035);
        }
        .wb-summary-icon {
          width: 31px;
          height: 31px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          margin-bottom: 10px;
          background: #f5f0e6;
          color: #a17d42;
          font-size: 17px;
        }
        .wb-summary-label {
          color: #8792a2;
          font-size: 10px;
          margin-bottom: 6px;
        }
        .wb-summary-value {
          color: #183453;
          font-size: 12px;
          font-weight: 850;
          overflow-wrap: anywhere;
        }
        .wb-services-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 10px;
          margin-bottom: 26px;
        }
        .wb-service {
          min-width: 0;
          min-height: 94px;
          padding: 14px 7px 12px;
          border: 1px solid #ebe7df;
          border-radius: 17px;
          background: #fff;
          color: #193653;
          text-align: center;
          cursor: pointer;
          box-shadow: 0 5px 15px rgba(20,38,62,.035);
          transition: transform .18s ease, border-color .18s ease;
        }
        .wb-service:active { transform: scale(.97); }
        .wb-service-icon {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          margin: 0 auto 9px;
          border-radius: 13px;
          background: #f5f1e8;
          color: #a27e43;
          font-size: 21px;
          font-weight: 700;
        }
        .wb-service-label {
          font-size: 10px;
          line-height: 1.4;
          font-weight: 750;
          overflow-wrap: anywhere;
        }
        .wb-view-all {
          border: 0;
          background: transparent;
          color: #a17e43;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          padding: 7px 0 7px 8px;
        }
        .wb-transaction-box {
          border: 1px solid #ebe7df;
          border-radius: 18px;
          overflow: hidden;
          background: #fff;
          box-shadow: 0 6px 18px rgba(20,38,62,.04);
          margin-bottom: 20px;
        }
        .wb-transaction {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 14px 13px;
          border-bottom: 1px solid #f0eee9;
        }
        .wb-transaction:last-child { border-bottom: 0; }
        .wb-transaction-icon {
          width: 39px;
          height: 39px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 13px;
          font-size: 18px;
          font-weight: 800;
        }
        .wb-transaction-icon.credit {
          color: #16865b;
          background: #eaf6ef;
        }
        .wb-transaction-icon.debit {
          color: #ad8242;
          background: #f7f0e5;
        }
        .wb-transaction-info {
          flex: 1;
          min-width: 0;
        }
        .wb-transaction-title {
          color: #1b3552;
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .wb-transaction-date {
          color: #929baa;
          font-size: 9px;
          margin-top: 5px;
        }
        .wb-transaction-right {
          text-align: right;
          flex-shrink: 0;
        }
        .wb-transaction-amount {
          font-size: 11px;
          font-weight: 850;
        }
        .wb-transaction-status {
          color: #929baa;
          font-size: 9px;
          margin-top: 5px;
          text-transform: capitalize;
        }
        .wb-empty-transactions {
          text-align: center;
          padding: 27px 15px;
          color: #8c97a6;
          font-size: 12px;
        }
        .wb-empty-icon {
          font-size: 27px;
          color: #b2935e;
          margin-bottom: 8px;
        }
        .wb-support-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 19px 17px;
          border: 1px solid rgba(216,190,140,.2);
          border-radius: 19px;
          color: #fff;
          background:
            radial-gradient(circle at 100% 0%,rgba(210,183,123,.18),transparent 42%),
            linear-gradient(125deg,#10243d,#1c3c5e);
          box-shadow: 0 9px 22px rgba(16,36,61,.12);
        }
        .wb-support-title {
          font-size: 13px;
          font-weight: 800;
          margin-bottom: 5px;
        }
        .wb-support-text {
          color: #c0cbd8;
          font-size: 10px;
          line-height: 1.5;
        }
        .wb-support-button {
          flex-shrink: 0;
          border: 0;
          border-radius: 11px;
          padding: 11px 13px;
          color: #142b46;
          background: linear-gradient(135deg,#e6d1a2,#c6a568);
          font-size: 10px;
          font-weight: 850;
          cursor: pointer;
        }
        @media (max-width: 380px) {
          .wb-account-card { padding: 19px 15px 16px; }
          .wb-summary-grid { gap: 7px; }
          .wb-summary-card { padding: 12px 8px; }
          .wb-services-grid { gap: 7px; }
          .wb-service { min-height: 88px; }
          .wb-support-card { align-items: flex-start; }
          .wb-support-button { padding: 10px; }
        }
      `}</style>

      <div className="wb-topbar">
        <div className="wb-brand">
          <div className="wb-brand-mark">W</div>
          <div>
            <div className="wb-brand-name">WESTERN BILL</div>
            <div className="wb-brand-sub">PERSONAL BANKING</div>
          </div>
        </div>

        <button
          className="wb-icon-button"
          onClick={() => onNavigate("Notifications")}
          aria-label="Open notifications"
        >
          ♧
        </button>
      </div>

      <div className="wb-welcome">
        <div className="wb-welcome-label">Personal banking</div>
        <h2>{greeting}, {name}</h2>
        <p>Your finances, thoughtfully managed.</p>
      </div>

      <div className="wb-account-card">
        <div className="wb-account-top">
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
          >
            {showBalance ? "HIDE" : "SHOW"}
          </button>
        </div>

        <div className="wb-card-divider" />

        <div className="wb-account-meta">
          <div>
            <div className="wb-meta-label">Account holder</div>
            <div className="wb-meta-value">
              {profile?.full_name || "Customer"}
            </div>
          </div>
          <div>
            <div className="wb-meta-label">Account number</div>
            <div className="wb-meta-value">
              {profile?.account_number || "Not available"}
            </div>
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
            <div className="wb-action-icon">{action.icon}</div>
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
          { label: "Money received", value: money(received), icon: "↙" },
          { label: "Money sent", value: money(sent), icon: "↗" },
          { label: "Transactions", value: String(transactions.length), icon: "▤" }
        ].map(item => (
          <div className="wb-summary-card" key={item.label}>
            <div className="wb-summary-icon">{item.icon}</div>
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
            <div className="wb-service-icon">{service.icon}</div>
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
            <div className="wb-empty-icon">▤</div>
            No transactions yet.
            <div style={{ marginTop: 5, fontSize: 10 }}>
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
            <div
              className="wb-transaction"
              key={item.id || index}
            >
              <div className={`wb-transaction-icon ${credit ? "credit" : "debit"}`}>
                {credit ? "↙" : "↗"}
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
