import { useState } from "react";
import { t } from "./translations";
import { formatCurrency } from "./currency";

type Props = {
  transactions: any[];
  externalRequests: any[];
  giftCardRequests: any[];
  bitcoinRequests: any[];
  cardApplications: any[];
  cardBitcoinPayments: any[];
  upgradePayments: any[];
  language: string;
  country?: string;
  exchangeRates: Record<string, number> | null;
  onNavigate: (page: string) => void;
};

export default function History({
  transactions,
  externalRequests,
  giftCardRequests,
  bitcoinRequests,
  cardApplications,
  cardBitcoinPayments,
  upgradePayments,
  language,
  country,
  exchangeRates,
  onNavigate
}: Props) {
  const [selected, setSelected] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [activity, setActivity] = useState("all");
  const [period, setPeriod] = useState("all");

  const tr = (key: string) => t(language, key);

  function formatAmount(
    amount: any,
    type = "internal",
    currency = "USD"
  ) {
    if (amount === null || amount === undefined || amount === "") {
      return "Amount not available";
    }

    if (type === "internal") {
      return formatCurrency(
        Number(amount || 0),
        country,
        exchangeRates
      );
    }

    return `${currency} ${Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2
    })}`;
  }

  function getStatus(status: any) {
    const value = String(status || "pending").toLowerCase();

    if (["approved", "successful", "completed", "success"].includes(value)) {
      return "APPROVED";
    }

    if (["rejected", "declined", "failed"].includes(value)) {
      return "REJECTED";
    }

    return "PENDING";
  }

  function makeEntry(
    item: any,
    type: string,
    title: string,
    amount?: any,
    currency = "USD",
    status?: any
  ) {
    return {
      ...item,
      historyType: type,
      historyTitle: title,
      historyAmount: amount,
      historyCurrency: currency,
      historyStatus: getStatus(status || item.status),
      historyDate: item.created_at || item.updated_at || null
    };
  }

  const allEntries = [
    ...transactions.map(item =>
      makeEntry(
        item,
        "internal",
        item.description || "Internal Transfer",
        item.amount,
        "USD",
        "successful"
      )
    ),

    ...externalRequests.map(item =>
      makeEntry(
        item,
        "external",
        item.bank_name || "External Bank Transfer",
        item.amount,
        item.currency || "USD",
        item.status
      )
    ),

    ...giftCardRequests.map(item =>
      makeEntry(
        item,
        "gift",
        item.card_name || "Gift Card Redemption",
        null,
        "USD",
        item.status
      )
    ),

    ...bitcoinRequests.map(item =>
      makeEntry(
        item,
        "bitcoin",
        "Bitcoin Service Fee",
        item.fee_amount,
        item.currency || "USD",
        item.status
      )
    ),

    ...cardApplications.map(item =>
      makeEntry(
        item,
        "card",
        `${item.card_type || "Bank"} Card Application`,
        item.amount,
        item.currency || "USD",
        item.status
      )
    ),

    ...cardBitcoinPayments.map(item =>
      makeEntry(
        item,
        "cardBitcoin",
        "Card Bitcoin Payment",
        item.fee_amount_usd,
        item.currency || "USD",
        item.status
      )
    ),

    ...upgradePayments.map(item =>
      makeEntry(
        item,
        "upgrade",
        `${item.upgrade_tier || "Account"} Upgrade Payment`,
        item.amount,
        item.currency || "USD",
        item.status
      )
    )
  ].sort((a, b) => {
    return new Date(b.historyDate || 0).getTime() -
      new Date(a.historyDate || 0).getTime();
  });

  const filteredEntries = allEntries.filter(item => {
    const date = item.historyDate
      ? new Date(item.historyDate).getTime()
      : 0;

    const now = Date.now();
    const days = period === "7" ? 7 : period === "30" ? 30 : 0;

    if (days && (!date || now - date > days * 86400000 || date > now)) {
      return false;
    }

    if (
      period === "year" &&
      (!date || new Date(date).getFullYear() !== new Date().getFullYear())
    ) {
      return false;
    }

    if (activity === "pending" && item.historyStatus !== "PENDING") {
      return false;
    }

    if (activity === "rejected" && item.historyStatus !== "REJECTED") {
      return false;
    }

    if (activity === "approved" && item.historyStatus !== "APPROVED") {
      return false;
    }

    const searchable = [
      item.historyTitle,
      item.historyAmount,
      item.historyCurrency,
      item.historyStatus,
      item.reference,
      item.id,
      item.description,
      item.bank_name,
      item.beneficiary_name,
      item.card_name,
      item.bitcoin_txid,
      item.upgrade_tier
    ].join(" ").toLowerCase();

    return searchable.includes(search.toLowerCase());
  });

  function showDetails(item: any) {
    setSelected(item);
  }

  function statusClass(status: string) {
    if (status === "APPROVED") return "status-successful";
    if (status === "REJECTED") return "status-rejected";
    return "status-pending";
  }

  function getReference(item: any) {
    return item.reference ||
      `WB-${String(item.id || "NEW").slice(0, 8).toUpperCase()}`;
  }

  function getDate(item: any) {
    if (!item.historyDate) return "Date not available";
    return new Date(item.historyDate).toLocaleString();
  }
  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "13px",
    borderRadius: "12px",
    border: "1px solid #d9deea",
    background: "#fff",
    color: "#17233f",
    fontSize: "14px",
    marginBottom: "10px"
  };

  return (
    <div className="history-content">
      <div className="section-title-row">
        <div>
          <h2>{tr("transactionHistory")}</h2>
          <p>All your Western Bill transactions in one place.</p>
        </div>
      </div>

      {selected ? (
        <div className="receipt-card premium-receipt">
          <div className="receipt-brand">
            <div className="receipt-logo">WB</div>
            <div>
              <h2>WESTERN BILL</h2>
              <p>Transaction Details</p>
            </div>
          </div>

          <div className="receipt-divider" />

          <div className="receipt-amount">
            <p>{selected.historyTitle}</p>
            <h1>
              {formatAmount(
                selected.historyAmount,
                selected.historyType,
                selected.historyCurrency
              )}
            </h1>
            <p className={`transaction-status ${statusClass(selected.historyStatus)}`}>
              {selected.historyStatus}
            </p>
          </div>

          <div className="receipt-details">
            <h3>Transaction Information</h3>
            <p>Transaction Type: {selected.historyTitle}</p>
            <p>Status: {selected.historyStatus}</p>
            <p>Reference: {getReference(selected)}</p>
            <p>Date: {getDate(selected)}</p>

            {selected.historyType === "internal" && (
              <>
                <div className="receipt-divider" />
                <h3>Transfer Information</h3>
                <p>Sender: {selected.sender_name || "Not available"}</p>
                <p>Sender Account: {selected.sender_account || "Not available"}</p>
                <p>Recipient: {selected.recipient_name || "Not available"}</p>
                <p>Recipient Account: {selected.recipient_account || "Not available"}</p>
                <p>Description: {selected.description || "Internal transfer"}</p>
              </>
            )}

            {selected.historyType === "external" && (
              <>
                <div className="receipt-divider" />
                <h3>Beneficiary Information</h3>
                <p>Country: {selected.bank_country || "Not available"}</p>
                <p>Bank: {selected.bank_name || "Not available"}</p>
                <p>Beneficiary: {selected.beneficiary_name || "Not available"}</p>
                <p>Account: {selected.beneficiary_account || "Not available"}</p>
                <p>Payment Method: {selected.payment_method || "Not available"}</p>
                <p>SWIFT / BIC: {selected.swift_bic || "Not available"}</p>
                <p>Description: {selected.description || selected.note || "Not available"}</p>
              </>
            )}

            {selected.historyType === "gift" && (
              <>
                <div className="receipt-divider" />
                <h3>Gift Card Information</h3>
                <p>Gift Card: {selected.card_name || "Not available"}</p>
                <p>Admin Note: {selected.admin_note || "No additional note"}</p>
              </>
            )}

            {(selected.historyType === "bitcoin" ||
              selected.historyType === "cardBitcoin" ||
              selected.historyType === "upgrade") && (
              <>
                <div className="receipt-divider" />
                <h3>Payment Information</h3>
                <p>Bitcoin Transaction ID:</p>
                <p style={{ wordBreak: "break-all" }}>
                  {selected.bitcoin_txid || "Not available"}
                </p>
              </>
            )}

            {selected.historyType === "card" && (
              <>
                <div className="receipt-divider" />
                <h3>Card Application</h3>
                <p>Card Type: {selected.card_type || "Not available"}</p>
                <p>Card Design: {selected.card_design || "Not available"}</p>
                <p>Application Status: {selected.status || "Not available"}</p>
              </>
            )}

            {selected.historyType === "upgrade" && (
              <p>Upgrade Tier: {selected.upgrade_tier || "Not available"}</p>
            )}
          </div>

          <p className="receipt-footer">Thank you for banking with Western Bill.</p>

          <button
            className="primary-button"
            onClick={() => setSelected(null)}
          >
            Back to Transaction History
          </button>
        </div>
      ) : (
        <>
          <div style={{
            background: "#fff",
            border: "1px solid #e3e7ef",
            borderRadius: "16px",
            padding: "15px",
            marginBottom: "20px"
          }}>
            <h3 style={{ color: "#17233f", marginTop: 0 }}>
              Find a transaction
            </h3>

            <input
              style={inputStyle}
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search name, amount or reference..."
            />

            <select
              style={inputStyle}
              value={activity}
              onChange={e => setActivity(e.target.value)}
            >
              <option value="all">All activity</option>
              <option value="approved">Approved transactions</option>
              <option value="pending">Pending transactions</option>
              <option value="rejected">Rejected transactions</option>
            </select>

            <select
              style={{ ...inputStyle, marginBottom: 0 }}
              value={period}
              onChange={e => setPeriod(e.target.value)}
            >
              <option value="all">Any time</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="year">This year</option>
            </select>

            <p style={{ color: "#68738a", fontSize: "12px", marginBottom: 0 }}>
              {filteredEntries.length} matching transactions
            </p>
          </div>

          <h3>All Transactions</h3>

          <div className="activity-card">
            {filteredEntries.length === 0 ? (
              <p className="empty-state">
                No matching transactions found.
              </p>
            ) : (
              filteredEntries.map((item: any, index: number) => (
                <div
                  className="activity-row"
                  key={`${item.historyType}-${item.id || index}`}
                  onClick={() => showDetails(item)}
                  style={{ cursor: "pointer" }}
                >
                  <div>
                    <strong>{item.historyTitle}</strong>
                    <small>{getDate(item)}</small>
                    <small>{getReference(item)}</small>
                  </div>

                  <div>
                    <strong>
                      {formatAmount(
                        item.historyAmount,
                        item.historyType,
                        item.historyCurrency
                      )}
                    </strong>

                    <span className={`transaction-status ${statusClass(item.historyStatus)}`}>
                      {item.historyStatus}
                    </span>

                    <button
                      className="text-button"
                      onClick={event => {
                        event.stopPropagation();
                        showDetails(item);
                      }}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      <button
        className="text-button"
        onClick={() => onNavigate("Home")}
      >
        {tr("backToHome")}
      </button>
    </div>
  );
}