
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
  language,
  country,
  exchangeRates
}: Props) {
  

  const words: Record<string, Record<string, string>> = {
    English: {
      virtual: "Virtual Bank Statements",
      holder: "ACCOUNT HOLDER",
      account: "Account Number",
      unavailable: "Not available",
      currentBalance: "CURRENT AVAILABLE BALANCE",
      period: "Statement Period",
      start: "Start Date",
      end: "End Date",
      download: "Download Account Statement (PDF)",
      printHelp: "Opens a print-ready statement. Choose Save as PDF on your device.",
      received: "Money Received",
      sent: "Money Sent",
      transactions: "Statement Transactions",
      noTransactions: "No transactions found for this period.",
      reference: "Reference",
      status: "Status",
      dateUnavailable: "Date unavailable",
      allTime: "All time",
      present: "Present",
      customer: "Customer",
      internalTransfer: "Internal Transfer",
      externalTransfer: "External Bank Transfer",
      transfer: "Transfer",
      completed: "Completed",
      pending: "Pending",
      statement: "Account Statement",
      activity: "Western Bill account activity statement.",
      print: "Print / Save as PDF",
      allowPopups: "Please allow pop-ups to generate your statement.",
      description: "Description",
      type: "Type",
      amount: "Amount"
    },
    Portuguese: {
      virtual: "Extratos Bancários Virtuais",
      holder: "TITULAR DA CONTA",
      account: "Número da Conta",
      unavailable: "Não disponível",
      currentBalance: "SALDO DISPONÍVEL ATUAL",
      period: "Período do Extrato",
      start: "Data Inicial",
      end: "Data Final",
      download: "Baixar Extrato da Conta (PDF)",
      printHelp: "Abre um extrato pronto para impressão. Escolha Salvar como PDF no seu dispositivo.",
      received: "Dinheiro Recebido",
      sent: "Dinheiro Enviado",
      transactions: "Transações do Extrato",
      noTransactions: "Nenhuma transação encontrada neste período.",
      reference: "Referência",
      status: "Estado",
      dateUnavailable: "Data indisponível",
      allTime: "Todo o período",
      present: "Atual",
      customer: "Cliente",
      internalTransfer: "Transferência Interna",
      externalTransfer: "Transferência Bancária Externa",
      transfer: "Transferência",
      completed: "Concluído",
      pending: "Pendente",
      statement: "Extrato da Conta",
      activity: "Extrato de atividades da conta Western Bill.",
      print: "Imprimir / Salvar como PDF",
      allowPopups: "Permita pop-ups para gerar seu extrato.",
      description: "Descrição",
      type: "Tipo",
      amount: "Valor"
    },
    French: {
      virtual: "Relevés Bancaires Virtuels",
      holder: "TITULAIRE DU COMPTE",
      account: "Numéro de Compte",
      unavailable: "Non disponible",
      currentBalance: "SOLDE DISPONIBLE ACTUEL",
      period: "Période du Relevé",
      start: "Date de Début",
      end: "Date de Fin",
      download: "Télécharger le Relevé du Compte (PDF)",
      printHelp: "Ouvre un relevé prêt à imprimer. Choisissez Enregistrer au format PDF sur votre appareil.",
      received: "Argent Reçu",
      sent: "Argent Envoyé",
      transactions: "Transactions du Relevé",
      noTransactions: "Aucune transaction trouvée pour cette période.",
      reference: "Référence",
      status: "Statut",
      dateUnavailable: "Date indisponible",
      allTime: "Toute la période",
      present: "Actuel",
      customer: "Client",
      internalTransfer: "Virement Interne",
      externalTransfer: "Virement Bancaire Externe",
      transfer: "Virement",
      completed: "Terminé",
      pending: "En attente",
      statement: "Relevé de Compte",
      activity: "Relevé des activités du compte Western Bill.",
      print: "Imprimer / Enregistrer en PDF",
      allowPopups: "Veuillez autoriser les fenêtres contextuelles pour générer votre relevé.",
      description: "Description",
      type: "Type",
      amount: "Montant"
    },
    Spanish: {
      virtual: "Extractos Bancarios Virtuales",
      holder: "TITULAR DE LA CUENTA",
      account: "Número de Cuenta",
      unavailable: "No disponible",
      currentBalance: "SALDO DISPONIBLE ACTUAL",
      period: "Período del Extracto",
      start: "Fecha de Inicio",
      end: "Fecha de Fin",
      download: "Descargar Extracto de Cuenta (PDF)",
      printHelp: "Abre un extracto listo para imprimir. Elija Guardar como PDF en su dispositivo.",
      received: "Dinero Recibido",
      sent: "Dinero Enviado",
      transactions: "Transacciones del Extracto",
      noTransactions: "No se encontraron transacciones para este período.",
      reference: "Referencia",
      status: "Estado",
      dateUnavailable: "Fecha no disponible",
      allTime: "Todo el período",
      present: "Actual",
      customer: "Cliente",
      internalTransfer: "Transferencia Interna",
      externalTransfer: "Transferencia Bancaria Externa",
      transfer: "Transferencia",
      completed: "Completado",
      pending: "Pendiente",
      statement: "Extracto de Cuenta",
      activity: "Extracto de actividad de la cuenta Western Bill.",
      print: "Imprimir / Guardar como PDF",
      allowPopups: "Permita las ventanas emergentes para generar su extracto.",
      description: "Descripción",
      type: "Tipo",
      amount: "Importe"
    }
  };

  const languageWords =
    words[language] || words.English;

  const w = (key: string) =>
    languageWords[key] || words.English[key] || key;

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const entries = useMemo(() => {
    const internal = transactions.map(item => ({
      date: item.created_at,
      description: item.description || w("internalTransfer"),
      reference: item.reference || item.id,
      amount: Number(item.amount || 0),
      type: item.transaction_type || w("transfer"),
      status: w("completed")
    }));

    const external = externalRequests.map(item => ({
      date: item.created_at,
      description: item.bank_name || w("externalTransfer"),
      reference: item.reference || item.id,
      amount: Number(item.amount || 0),
      type: w("externalTransfer"),
      status: item.status || w("pending")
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
  }, [transactions, externalRequests, startDate, endDate, language]);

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
        <td>${item.date ? new Date(item.date).toLocaleString() : w("dateUnavailable")}</td>
        <td>${item.description}</td>
        <td>${item.reference || w("unavailable")}</td>
        <td>${item.type}</td>
        <td>${money(item.amount)}</td>
        <td>${item.status}</td>
      </tr>
    `).join("");

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Western Bill - ${w("statement")}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 25px; color: #172b45; }
          h1 { color: #123b6d; }
          table { width: 100%; border-collapse: collapse; margin-top: 25px; }
          th, td {
  border: 1px solid #D7E9F8;
  padding: 10px;
  text-align: left;
  font-size: 11px;
}
          th { background: #DCEEFF; color: #164A78; }
          .summary {
  margin-top: 22px;
  line-height: 1.9;
  padding: 14px;
  background: #F2F8FF;
  border: 1px solid #D7E9F8;
  border-radius: 10px;
  color: #17324D;
}
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1 style="color:#164A78; font-size:26px; letter-spacing:2px; margin-bottom:8px;">
  WESTERN BILL
</h1>
        <h2 style="color:#287FBF; font-size:20px; margin-bottom:18px;">
  ${w("statement")}
</h2>
        <p>${w("holder")}: ${profile?.full_name || w("customer")}</p>
        <p>${w("account")}: ${profile?.account_number || "N/A"}</p>
        <p>${w("period")}: ${startDate || w("allTime")} to ${endDate || w("present")}</p>
        <div class="summary">
          <strong>${w("currentBalance")}:</strong> ${money(Number(profile?.balance || 0))}<br/>
          <strong>${w("received")}:</strong> ${money(received)}<br/>
          <strong>${w("sent")}:</strong> ${money(sent)}
        </div>
        <table>
          <thead>
            <tr>
              <th>${w("dateUnavailable")}</th>
              <th>${w("description")}</th>
              <th>${w("reference")}</th>
              <th>${w("type")}</th>
              <th>${w("amount")}</th>
              <th>${w("status")}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <p>${w("activity")}</p>
        <button
  onclick="window.print()"
  style="background:#287FBF;color:white;padding:11px 22px;border:0;border-radius:8px;font-weight:600;cursor:pointer;"
>
  ${w("print")}
</button>
      </body>
      </html>
    `;

    const statementWindow = window.open("", "_blank");

    if (!statementWindow) {
      alert(w("allowPopups"));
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
        <p style={{ opacity: 0.8 }}>{w("virtual")}</p>

        <p style={{ fontSize: "12px", opacity: 0.8 }}>
          {w("holder")}
        </p>

        <h3>{profile?.full_name || w("customer")}</h3>

        <p>
          {w("account")}: {profile?.account_number || w("unavailable")}
        </p>

        <p style={{ fontSize: "12px", opacity: 0.8 }}>
          {w("currentBalance")}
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
        <h3>{w("period")}</h3>

        <label>{w("start")}</label>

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

        <label>{w("end")}</label>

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
          {w("download")}
        </button>

        <p style={{ fontSize: "12px", color: "#68738a" }}>
          {w("printHelp")}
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
          <small>{w("received")}</small>
          <h3 style={{ color: "#168653" }}>
            {money(received)}
          </h3>
        </div>

        <div style={{
          background: "#fff",
          padding: "15px",
          borderRadius: "13px",
          border: "1px solid #e2e8f0"
        }}>
          <small>{w("sent")}</small>
          <h3 style={{ color: "#c45b54" }}>
            {money(sent)}
          </h3>
        </div>
      </div>

      <h3>{w("transactions")}</h3>

      <div style={{
        background: "#fff",
        borderRadius: "14px",
        border: "1px solid #e2e8f0",
        overflow: "hidden"
      }}>
        {entries.length === 0 ? (
          <p style={{ padding: "18px" }}>
            {w("noTransactions")}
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
                  : w("dateUnavailable")}
              </p>

              <p style={{ fontSize: "12px" }}>
                {w("reference")}: {item.reference || w("unavailable")}
              </p>

              <strong>{money(item.amount)}</strong>

              <p style={{ fontSize: "12px" }}>
                {w("status")}: {item.status}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
