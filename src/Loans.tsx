
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { formatCurrency } from "./currency";

type Props = {
  user: any;
  profile: any;
  language: string;
  country?: string;
  exchangeRates: Record<string, number> | null;
};

const words: Record<string, Record<string, string>> = {
  English: {
    title: "Loans & Credit",
    subtitle: "Explore financing options and manage your repayments.",
    apply: "Apply for a Loan",
    amount: "Requested Amount",
    purpose: "Loan Purpose",
    purposePlaceholder: "What do you need the loan for?",
    term: "Repayment Period",
    months: "months",
    income: "Monthly Income",
    employment: "Employment Status",
    employed: "Employed",
    selfEmployed: "Self-employed",
    businessOwner: "Business owner",
    unemployed: "Unemployed",
    submit: "Submit Loan Application",
    submitting: "Submitting...",
    applications: "My Loan Applications",
    noLoans: "You have no loan applications yet.",
    pending: "Pending",
    under_review: "Under Review",
    approved: "Approved",
    rejected: "Rejected",
    cancelled: "Cancelled",
    requested: "Requested Amount",
    approvedAmount: "Approved Amount",
    interest: "Annual Interest Rate",
    installment: "Monthly Installment",
    total: "Total Repayment",
    repaymentSchedule: "Repayment Schedule",
    dueDate: "Due Date",
    installmentNo: "Installment",
    amountDue: "Amount Due",
    amountPaid: "Amount Paid",
    repaymentStatus: "Repayment Status",
    paid: "Paid",
    overdue: "Overdue",
    scheduled: "Scheduled",
    note: "Administrator Note",
    success: "Your loan application has been submitted.",
    error: "Unable to submit your application. Please try again.",
    required: "Please complete all required fields.",
    login: "Please sign in to continue.",
    disbursement: "Disbursement Status",
    not_disbursed: "Not Disbursed",
    processing: "Processing",
    disbursed: "Disbursed",
    failed: "Failed",
    selectTerm: "Select repayment period",
    disclaimer: "Submitting an application does not guarantee approval or disbursement. Loan terms will be confirmed before acceptance."
  },
  Portuguese: {
    title: "Empréstimos e Crédito",
    subtitle: "Explore opções de financiamento e acompanhe os pagamentos.",
    apply: "Solicitar Empréstimo",
    amount: "Valor Solicitado",
    purpose: "Finalidade do Empréstimo",
    purposePlaceholder: "Para que precisa do empréstimo?",
    term: "Prazo de Pagamento",
    months: "meses",
    income: "Rendimento Mensal",
    employment: "Situação Profissional",
    employed: "Empregado",
    selfEmployed: "Trabalhador independente",
    businessOwner: "Empresário",
    unemployed: "Desempregado",
    submit: "Enviar Solicitação",
    submitting: "A enviar...",
    applications: "Os Meus Empréstimos",
    noLoans: "Ainda não tem pedidos de empréstimo.",
    pending: "Pendente",
    under_review: "Em análise",
    approved: "Aprovado",
    rejected: "Rejeitado",
    cancelled: "Cancelado",
    requested: "Valor Solicitado",
    approvedAmount: "Valor Aprovado",
    interest: "Taxa de Juro Anual",
    installment: "Prestação Mensal",
    total: "Reembolso Total",
    repaymentSchedule: "Calendário de Pagamentos",
    dueDate: "Data de Vencimento",
    installmentNo: "Prestação",
    amountDue: "Valor Devido",
    amountPaid: "Valor Pago",
    repaymentStatus: "Estado do Pagamento",
    paid: "Pago",
    overdue: "Em atraso",
    scheduled: "Agendado",
    note: "Nota do Administrador",
    success: "O seu pedido de empréstimo foi enviado.",
    error: "Não foi possível enviar o pedido.",
    required: "Preencha todos os campos obrigatórios.",
    login: "Inicie sessão para continuar.",
    disbursement: "Estado do Desembolso",
    not_disbursed: "Não desembolsado",
    processing: "Em processamento",
    disbursed: "Desembolsado",
    failed: "Falhou",
    selectTerm: "Selecione o prazo",
    disclaimer: "O envio do pedido não garante aprovação ou desembolso. Os termos serão confirmados antes da aceitação."
  },
  French: {
    title: "Prêts et Crédit",
    subtitle: "Découvrez les options de financement et suivez vos remboursements.",
    apply: "Demander un Prêt",
    amount: "Montant Demandé",
    purpose: "Objet du Prêt",
    purposePlaceholder: "À quoi servira le prêt ?",
    term: "Durée de Remboursement",
    months: "mois",
    income: "Revenu Mensuel",
    employment: "Situation Professionnelle",
    employed: "Salarié",
    selfEmployed: "Indépendant",
    businessOwner: "Chef d'entreprise",
    unemployed: "Sans emploi",
    submit: "Envoyer la Demande",
    submitting: "Envoi...",
    applications: "Mes Demandes de Prêt",
    noLoans: "Vous n'avez pas encore de demande de prêt.",
    pending: "En attente",
    under_review: "En cours d'examen",
    approved: "Approuvé",
    rejected: "Refusé",
    cancelled: "Annulé",
    requested: "Montant Demandé",
    approvedAmount: "Montant Approuvé",
    interest: "Taux d'Intérêt Annuel",
    installment: "Mensualité",
    total: "Remboursement Total",
    repaymentSchedule: "Calendrier de Remboursement",
    dueDate: "Date d'Échéance",
    installmentNo: "Échéance",
    amountDue: "Montant Dû",
    amountPaid: "Montant Payé",
    repaymentStatus: "État du Paiement",
    paid: "Payé",
    overdue: "En retard",
    scheduled: "Programmé",
    note: "Note de l'Administrateur",
    success: "Votre demande de prêt a été envoyée.",
    error: "Impossible d'envoyer votre demande.",
    required: "Veuillez remplir tous les champs obligatoires.",
    login: "Veuillez vous connecter pour continuer.",
    disbursement: "État du Versement",
    not_disbursed: "Non versé",
    processing: "En cours",
    disbursed: "Versé",
    failed: "Échec",
    selectTerm: "Choisir la durée",
    disclaimer: "L'envoi d'une demande ne garantit ni approbation ni versement. Les conditions seront confirmées avant acceptation."
  },
  Spanish: {
    title: "Préstamos y Crédito",
    subtitle: "Explora opciones de financiación y gestiona tus pagos.",
    apply: "Solicitar un Préstamo",
    amount: "Importe Solicitado",
    purpose: "Finalidad del Préstamo",
    purposePlaceholder: "¿Para qué necesitas el préstamo?",
    term: "Plazo de Devolución",
    months: "meses",
    income: "Ingresos Mensuales",
    employment: "Situación Laboral",
    employed: "Empleado",
    selfEmployed: "Autónomo",
    businessOwner: "Empresario",
    unemployed: "Desempleado",
    submit: "Enviar Solicitud",
    submitting: "Enviando...",
    applications: "Mis Solicitudes",
    noLoans: "Todavía no tienes solicitudes de préstamo.",
    pending: "Pendiente",
    under_review: "En revisión",
    approved: "Aprobado",
    rejected: "Rechazado",
    cancelled: "Cancelado",
    requested: "Importe Solicitado",
    approvedAmount: "Importe Aprobado",
    interest: "Tasa de Interés Anual",
    installment: "Cuota Mensual",
    total: "Reembolso Total",
    repaymentSchedule: "Calendario de Pagos",
    dueDate: "Fecha de Vencimiento",
    installmentNo: "Cuota",
    amountDue: "Importe Pendiente",
    amountPaid: "Importe Pagado",
    repaymentStatus: "Estado del Pago",
    paid: "Pagado",
    overdue: "Vencido",
    scheduled: "Programado",
    note: "Nota del Administrador",
    success: "Tu solicitud de préstamo ha sido enviada.",
    error: "No se pudo enviar la solicitud.",
    required: "Completa todos los campos obligatorios.",
    login: "Inicia sesión para continuar.",
    disbursement: "Estado del Desembolso",
    not_disbursed: "No desembolsado",
    processing: "En proceso",
    disbursed: "Desembolsado",
    failed: "Fallido",
    selectTerm: "Selecciona el plazo",
    disclaimer: "Enviar una solicitud no garantiza su aprobación ni desembolso. Las condiciones se confirmarán antes de aceptar."
  }
};

export default function Loans({
  user,
  profile,
  language,
  country,
  exchangeRates
}: Props) {
  const w = (key: string) =>
    words[language]?.[key] || words.English[key] || key;

  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("");
  const [term, setTerm] = useState("6");
  const [income, setIncome] = useState("");
  const [employment, setEmployment] = useState("employed");
  const [loans, setLoans] = useState<any[]>([]);
  const [repayments, setRepayments] = useState<any[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");

  const money = (value: number) =>
    formatCurrency(value, country, exchangeRates);

  async function loadLoans() {
    if (!user?.id) return;

    setLoading(true);

    const { data, error } = await supabase
      .from("loan_applications")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Loan applications:", error);
      setLoans([]);
      setRepayments([]);
      setLoading(false);
      return;
    }

    const applications = data || [];
    setLoans(applications);

    if (applications.length) {
      const { data: paymentRows, error: paymentError } =
        await supabase
          .from("loan_repayments")
          .select("*")
          .eq("customer_id", user.id)
          .order("installment_number", { ascending: true });

      if (paymentError) {
        console.error("Loan repayments:", paymentError);
      }

      setRepayments(paymentRows || []);
    } else {
      setRepayments([]);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadLoans();
  }, [user?.id]);

  async function submitApplication(event: React.FormEvent) {
    event.preventDefault();
    setNotice("");

    if (!user?.id) {
      setNotice(w("login"));
      return;
    }

    const requestedAmount = Number(amount);
    const monthlyIncome = Number(income);

    if (
      !purpose.trim() ||
      !Number.isFinite(requestedAmount) ||
      requestedAmount <= 0 ||
      !Number.isFinite(monthlyIncome) ||
      monthlyIncome <= 0
    ) {
      setNotice(w("required"));
      return;
    }

    setSubmitting(true);

    const { error } = await supabase
      .from("loan_applications")
      .insert({
        customer_id: user.id,
        requested_amount: requestedAmount,
        currency: profile?.currency || country || "USD",
        purpose: purpose.trim(),
        term_months: Number(term),
        monthly_income: monthlyIncome,
        employment_status: employment,
        status: "pending"
      });

    setSubmitting(false);

    if (error) {
      console.error("Loan application:", error);
      setNotice(w("error"));
      return;
    }

    setAmount("");
    setPurpose("");
    setIncome("");
    setTerm("6");
    setNotice(w("success"));
    await loadLoans();
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px",
    border: "1px solid #d7e0ec",
    borderRadius: "10px",
    background: "#fff",
    color: "#172b45",
    marginTop: "7px",
    marginBottom: "15px",
    fontSize: "15px"
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    color: "#34465d",
    fontSize: "13px",
    fontWeight: 700
  };

  const cardStyle: React.CSSProperties = {
    background: "var(--wb-card, #fff)",
    border: "1px solid var(--wb-border, #e2e8f0)",
    borderRadius: "16px",
    padding: "17px",
    marginBottom: "16px",
    color: "var(--wb-text, #172b45)"
  };

  function statusColor(status: string) {
    if (status === "approved" || status === "paid") return "#168653";
    if (status === "rejected" || status === "overdue" || status === "failed") return "#c34e55";
    if (status === "under_review" || status === "processing") return "#b47a21";
    return "#64748b";
  }

  return (
    <div style={{
      maxWidth: 850,
      margin: "0 auto",
      padding: "12px",
      color: "var(--wb-text, #172b45)"
    }}>
      <div style={{
        background: "linear-gradient(125deg,#0b2545,#123b6d)",
        color: "#fff",
        padding: "23px",
        borderRadius: "18px",
        marginBottom: "18px"
      }}>
        <div style={{
          width: 48,
          height: 48,
          display: "grid",
          placeItems: "center",
          borderRadius: 14,
          background: "rgba(255,255,255,0.13)",
          fontSize: 25,
          marginBottom: 12
        }}>💰</div>
        <h2 style={{ margin: 0 }}>{w("title")}</h2>
        <p style={{ opacity: 0.82, marginBottom: 0 }}>{w("subtitle")}</p>
      </div>

      <form onSubmit={submitApplication} style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>{w("apply")}</h3>

        <label style={labelStyle}>
          {w("amount")}
          <input
            style={inputStyle}
            type="number"
            min="1"
            step="0.01"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
        </label>

        <label style={labelStyle}>
          {w("purpose")}
          <textarea
            style={{ ...inputStyle, minHeight: 85, resize: "vertical" }}
            placeholder={w("purposePlaceholder")}
            value={purpose}
            onChange={e => setPurpose(e.target.value)}
            required
          />
        </label>

        <label style={labelStyle}>
          {w("term")}
          <select
            style={inputStyle}
            value={term}
            onChange={e => setTerm(e.target.value)}
          >
            {[3, 6, 9, 12, 18, 24, 36].map(value => (
              <option key={value} value={value}>
                {value} {w("months")}
              </option>
            ))}
          </select>
        </label>

        <label style={labelStyle}>
          {w("income")}
          <input
            style={inputStyle}
            type="number"
            min="1"
            step="0.01"
            value={income}
            onChange={e => setIncome(e.target.value)}
            required
          />
        </label>

        <label style={labelStyle}>
          {w("employment")}
          <select
            style={inputStyle}
            value={employment}
            onChange={e => setEmployment(e.target.value)}
          >
            <option value="employed">{w("employed")}</option>
            <option value="self_employed">{w("selfEmployed")}</option>
            <option value="business_owner">{w("businessOwner")}</option>
            <option value="unemployed">{w("unemployed")}</option>
          </select>
        </label>

        {notice && (
          <p style={{
            padding: 12,
            borderRadius: 10,
            background: notice === w("success") ? "#e8f7ef" : "#fff1f1",
            color: notice === w("success") ? "#176b43" : "#a33b42",
            fontSize: 13
          }}>
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          style={{
            width: "100%",
            padding: 15,
            border: 0,
            borderRadius: 11,
            background: "#d6b45c",
            color: "#102137",
            fontWeight: 800,
            cursor: submitting ? "wait" : "pointer"
          }}
        >
          {submitting ? w("submitting") : w("submit")}
        </button>

        <p style={{ color: "#718096", fontSize: 11, lineHeight: 1.5 }}>
          {w("disclaimer")}
        </p>
      </form>

      <h3>{w("applications")}</h3>

      {loading ? (
        <div style={cardStyle}>Loading...</div>
      ) : loans.length === 0 ? (
        <div style={cardStyle}>{w("noLoans")}</div>
      ) : loans.map(loan => {
        const loanPayments = repayments.filter(
          item => item.loan_application_id === loan.id
        );
        const isExpanded = expanded === loan.id;

        return (
          <div key={loan.id} style={cardStyle}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              alignItems: "center",
              flexWrap: "wrap"
            }}>
              <div>
                <strong>{money(Number(loan.requested_amount || 0))}</strong>
                <p style={{ margin: "5px 0", fontSize: 12, color: "#718096" }}>
                  {new Date(loan.created_at).toLocaleDateString()}
                </p>
              </div>
              <span style={{
                padding: "6px 10px",
                borderRadius: 20,
                background: `${statusColor(loan.status)}18`,
                color: statusColor(loan.status),
                fontWeight: 800,
                fontSize: 12
              }}>
                {w(loan.status)}
              </span>
            </div>

            <p style={{ fontSize: 13 }}>
              <strong>{w("purpose")}:</strong> {loan.purpose}
            </p>

            <p style={{ fontSize: 13 }}>
              <strong>{w("term")}:</strong> {loan.term_months} {w("months")}
            </p>

            {loan.status === "approved" && (
              <div style={{
                background: "rgba(22,134,83,0.07)",
                borderRadius: 12,
                padding: 13,
                marginTop: 12
              }}>
                <p>{w("approvedAmount")}: <strong>{money(Number(loan.approved_amount || 0))}</strong></p>
                <p>{w("interest")}: <strong>{Number(loan.annual_interest_rate || 0)}%</strong></p>
                <p>{w("installment")}: <strong>{money(Number(loan.monthly_installment || 0))}</strong></p>
                <p>{w("total")}: <strong>{money(Number(loan.total_repayment || 0))}</strong></p>
                <p>{w("disbursement")}: <strong>{w(loan.disbursement_status || "not_disbursed")}</strong></p>
              </div>
            )}

            {loan.admin_note && (
              <p style={{ fontSize: 13 }}>
                <strong>{w("note")}:</strong> {loan.admin_note}
              </p>
            )}

            {loanPayments.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setExpanded(isExpanded ? null : loan.id)}
                  style={{
                    width: "100%",
                    padding: 12,
                    marginTop: 12,
                    border: "1px solid #d7e0ec",
                    borderRadius: 10,
                    background: "transparent",
                    color: "inherit",
                    fontWeight: 700
                  }}
                >
                  {w("repaymentSchedule")} {isExpanded ? "−" : "+"}
                </button>

                {isExpanded && loanPayments.map(payment => (
                  <div key={payment.id} style={{
                    borderTop: "1px solid #e5eaf1",
                    padding: "12px 0",
                    fontSize: 12
                  }}>
                    <strong>{w("installmentNo")} {payment.installment_number}</strong>
                    <p>{w("dueDate")}: {new Date(payment.due_date).toLocaleDateString()}</p>
                    <p>{w("amountDue")}: {money(Number(payment.amount_due || 0))}</p>
                    <p>{w("amountPaid")}: {money(Number(payment.amount_paid || 0))}</p>
                    <strong style={{ color: statusColor(payment.status) }}>
                      {w(payment.status)}
                    </strong>
                  </div>
                ))}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
