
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

  return (
    <div className="dashboard-content">

      <div className="dashboard-welcome">
        <div className="profile-heading">
          <div className="profile-avatar">{initials}</div>
          <div>
            <p>{greeting}</p>
            <h1>{name}</h1>
            <small>
              {flags[customerCountry || ""] || "🌍"}{" "}
              {customerCountry || ""}
            </small>
          </div>
        </div>

        <span className="status-pill">
          {status.toLowerCase() === "active"
            ? tr("active")
            : status}
        </span>
      </div>

      <div className="premium-balance-card">
        <div className="balance-top">
          <span>{tr("availableBalance")}</span>
          <span className="balance-chip">WB WALLET</span>
        </div>

        <h1>
          {formatCurrency(
            Number(profile?.balance || 0),
            customerCountry,
            exchangeRates
          )}
        </h1>

        <div className="balance-bottom">
          <div>
            <small>{tr("accountHolder")}</small>
            <strong>{name}</strong>
          </div>
          <div>
            <small>{tr("accountNumber")}</small>
            <strong>{profile?.account_number || "Loading..."}</strong>
          </div>
        </div>
      </div>

      <div className="dashboard-action-row">
        <button onClick={() => onNavigate("Internal Transfer")}>
          <span>↗</span>
          {tr("transfer")}
        </button>

        <button onClick={() => onNavigate("Transactions")}>
          <span>▤</span>
          {tr("transactions")}
        </button>

        <button onClick={() => onNavigate("Support")}>
          <span>✉</span>
          {tr("support")}
        </button>
      </div>

      <div className="dashboard-section-heading">
        <h3>{tr("quickServices")}</h3>
      </div>

      <div className="premium-service-grid">

        <button onClick={() => onNavigate("Internal Transfer")}>
          <span className="premium-service-icon">↗</span>
          <strong>{tr("transfer")}</strong>
          <small>{tr("sendMoney")}</small>
        </button>

        <button onClick={() => onNavigate("External Transfer")}>
          <span className="premium-service-icon">⌁</span>
          <strong>{tr("bankTransfer")}</strong>
          <small>{tr("otherBanks")}</small>
        </button>

        <button onClick={() => onNavigate("Transactions")}>
          <span className="premium-service-icon">▤</span>
          <strong>{tr("transactions")}</strong>
          <small>{tr("viewActivity")}</small>
        </button>

        <button onClick={() => onNavigate("Notifications")}>
          <span className="premium-service-icon">♢</span>
          <strong>{tr("viewNotifications")}</strong>
          <small>{tr("accountUpdates")}</small>
        </button>

      </div>

      <div className="dashboard-section-heading">
        <h3>{tr("recentActivity")}</h3>
        <button onClick={() => onNavigate("Transactions")}>
          {tr("viewAll")} →
        </button>
      </div>

      <div className="premium-activity-card">
        {transactions.length === 0 ? (
          <p className="empty-state">
            {tr("noTransactions")}
          </p>
        ) : (
          transactions.slice(0, 5).map((item: any) => (
            <div className="premium-activity-row" key={item.id}>
              <div className="activity-symbol">
                {String(item.transaction_type).toLowerCase().includes("credit")
                  ? "+"
                  : "↗"}
              </div>

              <div className="activity-description">
                <strong>{tr("transfer")}</strong>
                <small>
                  {new Date(item.created_at).toLocaleDateString()}
                </small>
              </div>

              <strong className="activity-amount">
                {formatCurrency(
                  Number(item.amount),
                  customerCountry,
                  exchangeRates
                )}
              </strong>
            </div>
          ))
        )}
      </div>

      <button
        className="dashboard-support-link"
        onClick={() => onNavigate("Support")}
      >
        Need assistance? Contact Western Bill Support →
      </button>

    </div>
  );
}
