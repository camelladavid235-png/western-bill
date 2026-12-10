
import { t } from "./translations";
import { formatCurrency } from "./currency";

// WESTERN BILL CUSTOMER DASHBOARD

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

  function greeting() {
    const hour = new Date().getHours();

    if (hour < 5 || hour >= 21) return tr("goodNight");
    if (hour < 12) return tr("goodMorning");
    if (hour < 17) return tr("goodAfternoon");
    return tr("goodEvening");
  }

  const customerName =
    profile?.full_name || user?.email || "Customer";

  const initials = customerName.charAt(0).toUpperCase();

  const accountStatus =
    profile?.account_status || "Active";

  const countryFlags: Record<string, string> = {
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

  const customerCountry = country || profile?.country;

  return (
    <div className="dashboard-content">

      {/* CUSTOMER PROFILE */}

      <div className="welcome-row">
        <div className="profile-heading">
          <div className="profile-avatar">
            {initials}
          </div>

          <div>
            <p>{greeting()}</p>
            <h1>{customerName}</h1>
            <p>{tr("welcome")}</p>

            {customerCountry && (
              <p className="customer-country">
                {countryFlags[customerCountry] || "🌍"} {customerCountry}
              </p>
            )}
          </div>
        </div>

        <span className="status-pill">
          {accountStatus.toLowerCase() === "active"
            ? tr("active")
            : accountStatus}
        </span>
      </div>

      {/* ACCOUNT BALANCE */}

      <div className="balance-card">
        <p>{tr("availableBalance")}</p>

        <h1>
          {formatCurrency(
            Number(profile?.balance || 0),
            customerCountry,
            exchangeRates
          )}
        </h1>

        <div className="account-details">

          <span>{tr("accountHolder")}</span>
          <strong>{customerName}</strong>

          {customerCountry && (
            <>
              <span>{tr("country")}</span>
              <strong>
                {countryFlags[customerCountry] || "🌍"} {customerCountry}
              </strong>
            </>
          )}

          <span>{tr("accountNumber")}</span>
          <strong>
            {profile?.account_number || "Loading..."}
          </strong>

          <span>{tr("accountStatus")}</span>
          <strong>
            {accountStatus.toLowerCase() === "active"
              ? tr("active")
              : accountStatus}
          </strong>

        </div>
      </div>

      {/* QUICK SERVICES */}

      <h3 className="section-heading">
        {tr("quickServices")}
      </h3>

      <div className="service-grid">

        <button onClick={() => onNavigate("Internal Transfer")}>
          <span className="service-icon">↗</span>
          <strong>{tr("transfer")}</strong>
          <small>{tr("sendMoney")}</small>
        </button>

        <button onClick={() => onNavigate("Transactions")}>
          <span className="service-icon">▤</span>
          <strong>{tr("transactions")}</strong>
          <small>{tr("viewActivity")}</small>
        </button>

        <button onClick={() => onNavigate("External Transfer")}>
          <span className="service-icon">⌁</span>
          <strong>{tr("bankTransfer")}</strong>
          <small>{tr("otherBanks")}</small>
        </button>

        <button onClick={() => onNavigate("Support")}>
          <span className="service-icon">✉</span>
          <strong>{tr("support")}</strong>
          <small>{tr("getAssistance")}</small>
        </button>

      </div>

      {/* ACCOUNT UPDATES */}

      <div className="section-title-row">
        <h3>{tr("accountUpdates")}</h3>

        <button onClick={() => onNavigate("Notifications")}>
          {tr("viewNotifications")} →
        </button>
      </div>

      {/* RECENT ACTIVITY */}

      <div className="section-title-row">
        <h3>{tr("recentActivity")}</h3>

        <button onClick={() => onNavigate("Transactions")}>
          {tr("viewAll")}
        </button>
      </div>

      <div className="activity-card">

        {transactions.length === 0 ? (
          <p className="empty-state">
            {tr("noTransactions")}
          </p>
        ) : (

          transactions.slice(0, 5).map((item: any) => (

            <div className="activity-row" key={item.id}>

              <div>
                <strong>{item.transaction_type}</strong>

                <small>
                  {new Date(
                    item.created_at
                  ).toLocaleDateString()}
                </small>
              </div>

              <strong>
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

    </div>
  );
}
