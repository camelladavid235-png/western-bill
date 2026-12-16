
import { useMemo, useState } from "react";
import { formatCurrency } from "./currency";

type Props = {
  profile: any;
  transactions: any[];
  externalRequests: any[];
  language: string;
  country?: string;
  exchangeRates: Record<string, number> | null;
};

export default function Statements({
  profile,
  transactions,
  externalRequests,
  country,
  exchangeRates
}: Props) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const entries = useMemo(() => {
    const internal = transactions.map(item => ({
      date: item.created_at,
      description: item.description || "Internal Transfer",
      reference: item.reference || item.id,
      amount: Number(item.amount || 0),
      type: item.transaction_type || "Transfer",
      status: "Completed"
    }));

    const external = externalRequests.map(item => ({
      date: item.created_at,
      description: item.bank_name || "External Bank Transfer",
      reference: item.reference || item.id,
      amount: Number(item.amount || 0),
      type: "External Transfer",
      status: item.status || "Pending"
    }));

    return [...internal, ...external]
      .filter(item => {
        const date = item.date
          ? new Date(item.date).toISOString().slice(0, 10)
          : "";

        if (startDate && date < startDate) return false;
        if (endDate && date > endDate) return false;

        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.date || 0).getTime() -
          new Date(a.date || 0).getTime()
      );
  }, [transactions, externalRequests, startDate, endDate]);

  const received = entries
    .filter(item =>
      ["credit", "deposit", "received"].some(word =>
        item.type.toLowerCase().includes(word)
      )
    )
    .reduce((sum, item) => sum + item.amount, 0);

  const sent = entries
    .filter(item =>
      !["credit", "deposit", "received"].some(word =>
        item.type.toLowerCase().includes(word)
      )
    )
    .reduce((sum, item) => sum + item.amount, 0);

  const money = (amount: number) =>
    formatCurrency(amount, country, exchangeRates);

  function downloadStatement() {
    const rows = entries.map(item => `
      <tr>
        <td>${item.date ? new Date(item.date).toLocaleString() : "N/A"}</td>
        <td>${item.description}</td>
        <td>${item.reference || "N/A"}</td>
        <td>${item.type}</td>
        <td>${money(item.amount)}</td>
        <td>${item.status}</td>
      </tr>
    `).join("");

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Western Bill Statement</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 25px; color: #172b45; }
          h1 { color: #123b6d; }
          table { width: 100%; border-collapse: collapse; margin-top: 25px; }
          th, td { border: 1px solid #ddd; padding: 9px; text-align: left; font-size: 11px; }
          th { background: #123b6d; color: white; }
          .summary { margin-top: 20px; line-height: 1.8; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>WESTERN BILL</h1>
        <h2>Account Statement</h2>
        <p>Account Holder: ${profile?.full_name || "Customer"}</p>
        <p>Account Number: ${profile?.account_number || "N/A"}</p>
        <p>Statement Period: ${startDate || "All time"} to ${endDate || "Present"}</p>
        <div class="summary">
          <strong>Current Balance:</strong> ${money(Number(profile?.balance || 0))}<br/>
          <strong>Money Received:</strong> ${money(received)}<br/>
          <strong>Money Sent:</strong> ${money(sent)}
        </div>
        <table>
          <thead>
            <tr><th>Date</th><th>Description</th><th>Reference</th><th>Type</th><th>Amount</th><th>Status</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <p>Western Bill account activity statement.</p>
        <button onclick="window.print()">Print / Save as PDF</button>
      </body>
      </html>
    `;

    const statementWindow = window.open("", "_blank");

    if (!statementWindow) {
      alert("Please allow pop-ups to generate your statement.");
      return;
    }

    statementWindow.document.write(html);
    statementWindow.document.close();
  }

  return (
    <div style={{
      maxWidth: "900px",
      margin: "0 auto",
      padding: "12px",
      color: "#172b45"
    }}>
      <div style={{
        background: "linear-gradient(125deg,#0b2545,#123b6d)",
        color: "#fff",
        padding: "24px",
        borderRadius: "18px",
        marginBottom: "20px"
      }}>
        <h2 style={{ margin: 0 }}>WESTERN BILL</h2>
        <p style={{ opacity: 0.8 }}>Virtual Bank Statements</p>
        <p style={{ fontSize: "12px", opacity: 0.8 }}>
          ACCOUNT HOLDER
        </p>
        <h3>{profile?.full_name || "Customer"}</h3>
        <p>Account Number: {profile?.account_number || "Not available"}</p>
        <p style={{ fontSize: "12px", opacity: 0.8 }}>
          CURRENT AVAILABLE BALANCE
        </p>
        <h1>{money(Number(profile?.balance || 0))}</h1>
      </div>

      <div style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        borderRadius: "16px",
        padding: "18px",
        marginBottom: "18px"
      }}>
        <h3>Statement Period</h3>

        <label>Start Date</label>
        <input
          type="date"
          value={startDate}
          onChange={e => setStartDate(e.target.value)}
          style={{
            display: "block",
            width: "100%",
            padding: "13px",
            margin: "8px 0 15px",
            border: "1px solid #d9deea",
            borderRadius: "10px"
          }}
        />

        <label>End Date</label>
        <input
          type="date"
          value={endDate}
          min={startDate || undefined}
          onChange={e => setEndDate(e.target.value)}
          style={{
            display: "block",
            width: "100%",
            padding: "13px",
            margin: "8px 0 15px",
            border: "1px solid #d9deea",
            borderRadius: "10px"
          }}
        />

        <button
          onClick={downloadStatement}
          style={{
            width: "100%",
            padding: "15px",
            border: "none",
            borderRadius: "11px",
            background: "#d6b45c",
            color: "#102137",
            fontWeight: 800,
            cursor: "pointer"
          }}
        >
          Download Account Statement (PDF)
        </button>
        <p style={{ fontSize: "12px", color: "#68738a" }}>
          Opens a print-ready statement. Choose Save as PDF on your device.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        marginBottom: "20px"
      }}>
        <div style={{
          background: "#fff",
          padding: "15px",
          borderRadius: "13px",
          border: "1px solid #e2e8f0"
        }}>
          <small>Money Received</small>
          <h3 style={{ color: "#168653" }}>{money(received)}</h3>
        </div>

        <div style={{
          background: "#fff",
          padding: "15px",
          borderRadius: "13px",
          border: "1px solid #e2e8f0"
        }}>
          <small>Money Sent</small>
          <h3 style={{ color: "#c45b54" }}>{money(sent)}</h3>
        </div>
      </div>

      <h3>Statement Transactions</h3>

      <div style={{
        background: "#fff",
        borderRadius: "14px",
        border: "1px solid #e2e8f0",
        overflow: "hidden"
      }}>
        {entries.length === 0 ? (
          <p style={{ padding: "18px" }}>
            No transactions found for this period.
          </p>
        ) : (
          entries.map((item, index) => (
            <div
              key={`${item.reference}-${index}`}
              style={{
                padding: "15px",
                borderBottom: "1px solid #edf0f5"
              }}
            >
              <strong>{item.description}</strong>
              <p style={{ fontSize: "12px", color: "#68738a" }}>
                {item.date
                  ? new Date(item.date).toLocaleString()
                  : "Date unavailable"}
              </p>
              <p style={{ fontSize: "12px" }}>
                Reference: {item.reference || "Not available"}
              </p>
              <strong>{money(item.amount)}</strong>
              <p style={{ fontSize: "12px" }}>
                Status: {item.status}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
