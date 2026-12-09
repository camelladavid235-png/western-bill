
import { useState } from "react";

type Props = {
  transactions: any[];
  externalRequests: any[];
  onNavigate: (page: string) => void;
};

export default function History({
  transactions,
  externalRequests,
  onNavigate
}: Props) {
  const [selected, setSelected] = useState<any>(null);
  const [receiptType, setReceiptType] = useState("");

  function formatAmount(amount: any, currency = "USD") {
    return `${currency} ${Number(amount || 0).toLocaleString(
      "en-US",
      { minimumFractionDigits: 2 }
    )}`;
  }

  function reference(item: any) {
    return `WB-${String(item.id || "NEW")
      .slice(0, 8)
      .toUpperCase()}`;
  }

  function showReceipt(item: any, type: string) {
    setSelected(item);
    setReceiptType(type);
  }

  return (
    <div className="history-content">
      <div className="section-title-row">
        <div>
          <h2>Transaction History</h2>
          <p>Review your account activity.</p>
        </div>
      </div>

      {selected ? (
        <div className="receipt-card premium-receipt">
          <div className="receipt-brand">
            <div className="receipt-logo">WB</div>
            <div>
              <h2>WESTERN BILL</h2>
              <p>OFFICIAL TRANSACTION RECEIPT</p>
            </div>
          </div>

          <div className="receipt-divider"></div>

          <div className="receipt-amount">
            <p>TRANSACTION AMOUNT</p>

            <h1>
              {formatAmount(
                selected.amount,
                receiptType === "external"
                  ? selected.currency || "USD"
                  : "USD"
              )}
            </h1>

            <p className="status-pill">
              {receiptType === "external"
                ? selected.status === "approved"
                  ? "Successful"
                  : selected.status === "rejected"
                  ? "Rejected"
                  : "Pending"
                : "Successful"}
            </p>
          </div>

          <div className="receipt-details">
            <h3>Transaction Details</h3>

            <p>Reference: {reference(selected)}</p>

            <p>
              Date: {new Date(
                selected.created_at
              ).toLocaleString()}
            </p>

            <p>
              Description: {selected.description || "Transfer"}
            </p>

            {receiptType === "external" && (
              <>
                <p>Country: {selected.bank_country}</p>
                <p>Bank: {selected.bank_name}</p>
                <p>Beneficiary: {selected.beneficiary_name}</p>
                <p>Account: {selected.beneficiary_account}</p>
              </>
            )}
          </div>

          <p className="receipt-footer">
            Thank you for banking with Western Bill.
          </p>

          <button
            className="primary-button"
            onClick={() => setSelected(null)}
          >
            Back to History
          </button>
        </div>
      ) : (
        <>
          <h3>Western Bill Transfers</h3>

          <div className="activity-card">
            {transactions.length === 0 ? (
              <p className="empty-state">
                No transactions yet.
              </p>
            ) : (
              transactions.map((item: any) => (
                <div className="activity-row" key={item.id}>
                  <div>
                    <strong>
                      <span className={
                        ["credit", "deposit", "received"].some(type =>
                          String(item.transaction_type).toLowerCase().includes(type)
                        ) ? "credit-icon" : "debit-icon"
                      }>
                        {["credit", "deposit", "received"].some(type =>
                          String(item.transaction_type).toLowerCase().includes(type)
                        ) ? "+" : "−"}
                      </span>
                      {" "}Transfer
                    </strong>

                    <small>
                      {new Date(item.created_at).toLocaleDateString()}
                    </small>
                  </div>

                  <div>
                    <strong>{formatAmount(item.amount)}</strong>

                    <span className="transaction-status status-successful">
                      Successful
                    </span>

                    <button
                      className="text-button"
                      onClick={() => showReceipt(item, "internal")}
                    >
                      View receipt
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <h3>External Transfer Requests</h3>

          <div className="activity-card">
            {externalRequests.length === 0 ? (
              <p className="empty-state">
                No external requests yet.
              </p>
            ) : (
              externalRequests.map((item: any) => (
                <div className="activity-row" key={item.id}>
                  <div>
                    <strong>{item.bank_name}</strong>

                    <small>
                      {new Date(item.created_at).toLocaleDateString()}
                    </small>
                  </div>

                  <div>
                    <strong>
                      {formatAmount(item.amount, item.currency)}
                    </strong>

                    <span className={`transaction-status ${
                      item.status === "approved"
                        ? "status-successful"
                        : item.status === "rejected"
                        ? "status-rejected"
                        : "status-pending"
                    }`}>
                      {item.status === "approved"
                        ? "Successful"
                        : item.status === "rejected"
                        ? "Rejected"
                        : "Pending"}
                    </span>

                    <button
                      className="text-button"
                      onClick={() => showReceipt(item, "external")}
                    >
                      View receipt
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
        Back to Home
      </button>
    </div>
  );
}
