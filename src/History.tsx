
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
  const [receiptType, setReceiptType] = useState("");
  const [search, setSearch] = useState("");
  const [activity, setActivity] = useState("all");
  const [period, setPeriod] = useState("all");

  const tr = (key: string) => t(language, key);

  function formatAmount(amount: any, type = "internal", currency = "USD") {
    if (type === "internal") {
      return formatCurrency(Number(amount || 0), country, exchangeRates);
    }
    return `${currency} ${Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2
    })}`;
  }

  function reference(item: any) {
    return item.reference || `WB-${String(item.id || "NEW").slice(0, 8).toUpperCase()}`;
  }

  function showReceipt(item: any, type: string) {
    setSelected(item);
    setReceiptType(type);
  }

  function getStatus(status: string) {
    if (status === "approved" || status === "successful") return tr("successful");
    if (status === "rejected") return tr("rejected");
    return tr("pending");
  }

  function isCredit(item: any) {
    return ["credit", "deposit", "received"].some(type =>
      String(item.transaction_type || "").toLowerCase().includes(type)
    );
  }

  function matches(item: any, type: string) {
    const date = new Date(item.created_at).getTime();
    const now = Date.now();
    const days = period === "7" ? 7 : period === "30" ? 30 : 0;

    if (days && (now - date > days * 86400000 || date > now)) return false;

    if (period === "year" &&
      new Date(item.created_at).getFullYear() !== new Date().getFullYear()) {
      return false;
    }

    const credit = type === "internal" && isCredit(item);
    const status = String(item.status || "successful").toLowerCase();

    if (activity === "received" && !credit) return false;
    if (activity === "sent" && (type !== "internal" || credit)) return false;
    if (activity === "pending" && status !== "pending") return false;
    if (activity === "rejected" && status !== "rejected") return false;

    const text = [
      item.amount, item.description, item.reference, item.id,
      item.bank_name, item.beneficiary_name, item.recipient_name,
      item.sender_name, item.recipient_account, item.status
    ].join(" ").toLowerCase();

    return text.includes(search.toLowerCase());
  }

  const filteredTransactions = transactions.filter(item =>
    matches(item, "internal")
  );

  const filteredExternal = externalRequests.filter(item =>
    matches(item, "external")
  );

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
          <p>{tr("reviewActivity")}</p>
        </div>
      </div>

      {selected ? (
        <div className="receipt-card premium-receipt">
          <div className="receipt-brand">
            <div className="receipt-logo">WB</div>
            <div>
              <h2>WESTERN BILL</h2>
              <p>{tr("officialReceipt")}</p>
            </div>
          </div>

          <div className="receipt-divider" />

          <div className="receipt-amount">
            <p>{tr("transactionAmount")}</p>
            <h1>{formatAmount(selected.amount, receiptType, selected.currency || "USD")}</h1>
            <p className="status-pill">
              {receiptType === "external" ? getStatus(selected.status) : tr("successful")}
            </p>
          </div>

          <div className="receipt-details">
            <h3>{tr("transactionDetails")}</h3>
            <p>{tr("reference")}: {reference(selected)}</p>
            <p>{tr("date")}: {new Date(selected.created_at).toLocaleString()}</p>

            {receiptType === "internal" && (
              <>
                <div className="receipt-divider" />
                <h3>Transfer Information</h3>
                <p>Sender: {selected.sender_name || "Not available"}</p>
                <p>Sender Account: {selected.sender_account || "Not available"}</p>
                <p>{tr("recipient")}: {selected.recipient_name || "Not available"}</p>
                <p>Recipient Account: {selected.recipient_account || "Not available"}</p>
              </>
            )}

            <p>{tr("description")}: {selected.description || tr("transfer")}</p>

            {receiptType === "external" && (
              <>
                <div className="receipt-divider" />
                <h3>Beneficiary Information</h3>
                <p>{tr("country")}: {selected.bank_country || "Not available"}</p>
                <p>{tr("bank")}: {selected.bank_name || "Not available"}</p>
                <p>Payment Method: {selected.payment_method || "Not available"}</p>
                <p>{tr("beneficiary")}: {selected.beneficiary_name || "Not available"}</p>

                {selected.payment_method === "PIX" ? (
                  <>
                    <p>PIX Key Type: {selected.pix_key_type || "Not available"}</p>
                    <p>PIX Key: {selected.pix_key || selected.beneficiary_account || "Not available"}</p>
                  </>
                ) : (
                  <>
                    {selected.payment_method === "SWIFT" && (
                      <p>SWIFT / BIC: {selected.swift_bic || "Not available"}</p>
                    )}
                    <p>
                      {selected.payment_method === "SWIFT"
                        ? "Account Number / IBAN"
                        : "Bank Account Number"}: {selected.beneficiary_account || "Not available"}
                    </p>
                  </>
                )}
              </>
            )}
          </div>

          <p className="receipt-footer">{tr("thankYou")}</p>
          <button className="primary-button" onClick={() => setSelected(null)}>
            {tr("backToHistory")}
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
            <h3 style={{ color: "#17233f", marginTop: 0 }}>Find a transaction</h3>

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
              <option value="received">Money received</option>
              <option value="sent">Money sent</option>
              <option value="pending">Pending transfers</option>
              <option value="rejected">Rejected transfers</option>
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
              {filteredTransactions.length + filteredExternal.length} matching transactions
            </p>
          </div>

          <h3>{tr("westernBillTransfers")}</h3>
          <div className="activity-card">
            {filteredTransactions.length === 0 ? (
              <p className="empty-state">No matching transactions.</p>
            ) : filteredTransactions.map((item: any) => (
              <div className="activity-row" key={item.id}>
                <div>
                  <strong>
                    <span className={isCredit(item) ? "credit-icon" : "debit-icon"}>
                      {isCredit(item) ? "+" : "−"}
                    </span>{" "}
                    {tr("transfer")}
                  </strong>
                  <small>{new Date(item.created_at).toLocaleDateString()}</small>
                </div>
                <div>
                  <strong>{formatAmount(item.amount)}</strong>
                  <span className="transaction-status status-successful">
                    {tr("successful")}
                  </span>
                  <button className="text-button" onClick={() => showReceipt(item, "internal")}>
                    {tr("viewReceipt")}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <h3>{tr("externalTransferRequests")}</h3>
          <div className="activity-card">
            {filteredExternal.length === 0 ? (
              <p className="empty-state">No matching external transfers.</p>
            ) : filteredExternal.map((item: any) => (
              <div className="activity-row" key={item.id}>
                <div>
                  <strong>{item.bank_name || "Bank Transfer"}</strong>
                  <small>
                    {item.payment_method || "Bank Transfer"} ·{" "}
                    {new Date(item.created_at).toLocaleDateString()}
                  </small>
                </div>
                <div>
                  <strong>{formatAmount(item.amount, "external", item.currency || "USD")}</strong>
                  <span className={`transaction-status ${
                    item.status === "approved" ? "status-successful" :
                    item.status === "rejected" ? "status-rejected" : "status-pending"
                  }`}>
                    {getStatus(item.status)}
                  </span>
                  <button className="text-button" onClick={() => showReceipt(item, "external")}>
                    {tr("viewReceipt")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <button className="text-button" onClick={() => onNavigate("Home")}>
        {tr("backToHome")}
      </button>
    </div>
  );
}
