
import { useState } from "react";
import { t } from "./translations";
import { formatCurrency } from "./currency";

type Props = {
  transactions: any[];
  externalRequests: any[];
  language: string;
  country?: string;
  exchangeRates: Record<string, number> | null;
  onNavigate: (page: string) => void;
};

export default function History({
  transactions,
  externalRequests,
  language,
  country,
  exchangeRates,
  onNavigate
}: Props) {
  const [selected, setSelected] = useState<any>(null);
  const [receiptType, setReceiptType] = useState("");

  const tr = (key: string) => t(language, key);

  function formatAmount(
    amount: any,
    type = "internal",
    currency = "USD"
  ) {
    if (type === "internal") {
      return formatCurrency(
        Number(amount || 0),
        country,
        exchangeRates
      );
    }

    return `${currency} ${Number(amount || 0).toLocaleString(
      "en-US",
      { minimumFractionDigits: 2 }
    )}`;
  }

  function reference(item: any) {
    if (item.reference) return item.reference;

    return `WB-${String(item.id || "NEW")
      .slice(0, 8)
      .toUpperCase()}`;
  }

  function showReceipt(item: any, type: string) {
    setSelected(item);
    setReceiptType(type);
  }

  function getStatus(status: string) {
    if (status === "approved" || status === "successful") {
      return tr("successful");
    }

    if (status === "rejected") {
      return tr("rejected");
    }

    return tr("pending");
  }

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

          <div className="receipt-divider"></div>

          <div className="receipt-amount">
            <p>{tr("transactionAmount")}</p>

            <h1>
              {formatAmount(
                selected.amount,
                receiptType,
                selected.currency || "USD"
              )}
            </h1>

            <p className="status-pill">
              {receiptType === "external"
                ? getStatus(selected.status)
                : tr("successful")}
            </p>
          </div>

          <div className="receipt-details">
            <h3>{tr("transactionDetails")}</h3>

            <p>
              {tr("reference")}: {reference(selected)}
            </p>

            <p>
              {tr("date")}:{" "}
              {new Date(selected.created_at).toLocaleString()}
            </p>

            {receiptType === "internal" && (
              <>
                <div className="receipt-divider"></div>

                <h3>Transfer Information</h3>

                <p>
                  Sender: {selected.sender_name || "Not available"}
                </p>

                <p>
                  Sender Account:{" "}
                  {selected.sender_account || "Not available"}
                </p>

                <p>
                  {tr("recipient")}:{" "}
                  {selected.recipient_name || "Not available"}
                </p>

                <p>
                  Recipient Account:{" "}
                  {selected.recipient_account || "Not available"}
                </p>
              </>
            )}

            <p>
              {tr("description")}:{" "}
              {selected.description || tr("transfer")}
            </p>

            {receiptType === "external" && (
              <>
                <div className="receipt-divider"></div>

                <h3>Beneficiary Information</h3>

                <p>
                  {tr("country")}:{" "}
                  {selected.bank_country || "Not available"}
                </p>

                <p>
                  {tr("bank")}:{" "}
                  {selected.bank_name || "Not available"}
                </p>

                <p>
                  Payment Method:{" "}
                  {selected.payment_method || "Not available"}
                </p>

                <p>
                  {tr("beneficiary")}:{" "}
                  {selected.beneficiary_name || "Not available"}
                </p>

                {selected.payment_method === "PIX" ? (
                  <>
                    <p>
                      PIX Key Type:{" "}
                      {selected.pix_key_type || "Not available"}
                    </p>

                    <p>
                      PIX Key:{" "}
                      {selected.pix_key ||
                        selected.beneficiary_account ||
                        "Not available"}
                    </p>
                  </>
                ) : (
                  <>
                    {selected.payment_method === "SWIFT" && (
                      <p>
                        SWIFT / BIC:{" "}
                        {selected.swift_bic || "Not available"}
                      </p>
                    )}

                    <p>
                      {selected.payment_method === "SWIFT"
                        ? "Account Number / IBAN"
                        : "Bank Account Number"}:{" "}
                      {selected.beneficiary_account || "Not available"}
                    </p>
                  </>
                )}
              </>
            )}
          </div>

          <p className="receipt-footer">
            {tr("thankYou")}
          </p>

          <button
            className="primary-button"
            onClick={() => setSelected(null)}
          >
            {tr("backToHistory")}
          </button>
        </div>
      ) : (
        <>
          <h3>{tr("westernBillTransfers")}</h3>

          <div className="activity-card">
            {transactions.length === 0 ? (
              <p className="empty-state">
                {tr("noTransactions")}
              </p>
            ) : (
              transactions.map((item: any) => (
                <div className="activity-row" key={item.id}>
                  <div>
                    <strong>
                      <span className={
                        ["credit", "deposit", "received"].some(type =>
                          String(item.transaction_type)
                            .toLowerCase()
                            .includes(type)
                        )
                          ? "credit-icon"
                          : "debit-icon"
                      }>
                        {["credit", "deposit", "received"].some(type =>
                          String(item.transaction_type)
                            .toLowerCase()
                            .includes(type)
                        )
                          ? "+"
                          : "−"}
                      </span>
                      {" "}{tr("transfer")}
                    </strong>

                    <small>
                      {new Date(item.created_at).toLocaleDateString()}
                    </small>
                  </div>

                  <div>
                    <strong>
                      {formatAmount(item.amount)}
                    </strong>

                    <span className="transaction-status status-successful">
                      {tr("successful")}
                    </span>

                    <button
                      className="text-button"
                      onClick={() =>
                        showReceipt(item, "internal")
                      }
                    >
                      {tr("viewReceipt")}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <h3>{tr("externalTransferRequests")}</h3>

          <div className="activity-card">
            {externalRequests.length === 0 ? (
              <p className="empty-state">
                {tr("noExternalRequests")}
              </p>
            ) : (
              externalRequests.map((item: any) => (
                <div className="activity-row" key={item.id}>
                  <div>
                    <strong>{item.bank_name}</strong>

                    <small>
                      {item.payment_method || "Bank Transfer"} ·{" "}
                      {new Date(item.created_at).toLocaleDateString()}
                    </small>
                  </div>

                  <div>
                    <strong>
                      {formatAmount(
                        item.amount,
                        "external",
                        item.currency || "USD"
                      )}
                    </strong>

                    <span className={`transaction-status ${
                      item.status === "approved"
                        ? "status-successful"
                        : item.status === "rejected"
                        ? "status-rejected"
                        : "status-pending"
                    }`}>
                      {getStatus(item.status)}
                    </span>

                    <button
                      className="text-button"
                      onClick={() =>
                        showReceipt(item, "external")
                      }
                    >
                      {tr("viewReceipt")}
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
