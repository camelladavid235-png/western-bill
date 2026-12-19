
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { formatCurrency } from "./currency";

type Props = {
  user: any;
  profile: any;
  language: string;
  country?: string;
  exchangeRates: Record<string, number> | null;
  loanPaymentId: string | null;
  onPayLoanFee: () => void;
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
    disclaimer: "Submitting an application does not guarantee approval or disbursement. Loan terms will be confirmed before acceptance.",
feeRequired: "A one-time loan application processing fee is required. The Bitcoin payment page will calculate the equivalent amount in your local currency.",
feeNonRefundable: "This processing fee is non-refundable and does not guarantee loan approval or disbursement.",
feePending: "Your payment is awaiting admin verification.",
feeRejected: "Your payment was rejected. Please submit a new payment.",
feeApproved: "Loan application fee approved.",
feeUsed: "Your approved loan application fee has already been used.",
payFee: "Pay Loan Application Fee",
paymentUnderReview: "Payment Under Review",
checkPayment: "Check Payment Status",
checkingPayment: "Checking...",
feeVerificationRequired: "Your $120 loan application fee must be approved before applying.",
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
    disclaimer: "O envio do pedido não garante aprovação ou desembolso. Os termos serão confirmados antes da aceitação.",
feeRequired: "É necessária uma taxa única de processamento do pedido de empréstimo. A página de pagamento Bitcoin calculará o valor equivalente na sua moeda local.",
feeNonRefundable: "Esta taxa de processamento não é reembolsável e não garante a aprovação ou o desembolso do empréstimo.",
feePending: "O seu pagamento aguarda verificação do administrador.",
feeRejected: "O seu pagamento foi rejeitado. Envie um novo pagamento.",
feeApproved: "Taxa do pedido de empréstimo aprovada.",
feeUsed: "A taxa aprovada do seu pedido de empréstimo já foi utilizada.",
payFee: "Pagar Taxa de Solicitação de Empréstimo",
paymentUnderReview: "Pagamento em Análise",
checkPayment: "Verificar Estado do Pagamento",
checkingPayment: "A verificar...",
feeVerificationRequired: "A taxa de $120 do pedido de empréstimo deve ser aprovada antes de poder candidatar-se.",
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
    disclaimer: "L'envoi d'une demande ne garantit ni approbation ni versement. Les conditions seront confirmées avant acceptation.",
feeRequired: "Des frais uniques de traitement de la demande de prêt sont requis. La page de paiement Bitcoin calculera le montant équivalent dans votre devise locale.",
feeNonRefundable: "Ces frais de traitement ne sont pas remboursables et ne garantissent ni l'approbation ni le versement du prêt.",
feePending: "Votre paiement est en attente de vérification par l'administrateur.",
feeRejected: "Votre paiement a été refusé. Veuillez effectuer un nouveau paiement.",
feeApproved: "Les frais de demande de prêt ont été approuvés.",
feeUsed: "Les frais approuvés de votre demande de prêt ont déjà été utilisés.",
payFee: "Payer les Frais de Demande de Prêt",
paymentUnderReview: "Paiement en Cours de Vérification",
checkPayment: "Vérifier le Statut du Paiement",
checkingPayment: "Vérification...",
feeVerificationRequired: "Les frais de 120 $ de votre demande de prêt doivent être approuvés avant de postuler.",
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
    disclaimer: "Enviar una solicitud no garantiza su aprobación ni desembolso. Las condiciones se confirmarán antes de aceptar.",
feeRequired: "Se requiere una tarifa única de procesamiento de la solicitud de préstamo. La página de pago Bitcoin calculará el importe equivalente en tu moneda local.",
feeNonRefundable: "Esta tarifa de procesamiento no es reembolsable y no garantiza la aprobación ni el desembolso del préstamo.",
feePending: "Tu pago está pendiente de verificación por parte del administrador.",
feeRejected: "Tu pago ha sido rechazado. Envía un nuevo pago.",
feeApproved: "La tarifa de solicitud de préstamo ha sido aprobada.",
feeUsed: "La tarifa aprobada de tu solicitud de préstamo ya ha sido utilizada.",
payFee: "Pagar la Tarifa de Solicitud de Préstamo",
paymentUnderReview: "Pago en Revisión",
checkPayment: "Comprobar Estado del Pago",
checkingPayment: "Comprobando...",
feeVerificationRequired: "La tarifa de $120 de tu solicitud de préstamo debe aprobarse antes de presentar la solicitud.",
  }
};

export default function Loans({
  user,
  profile,
  language,
  country,
  exchangeRates,
  loanPaymentId,
  onPayLoanFee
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
const [loanFeePayment, setLoanFeePayment] = useState<any>(null);
const [loanFeeLoading, setLoanFeeLoading] = useState(false);
const [loanFeeUsed, setLoanFeeUsed] = useState(false);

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
  async function loadLoanFeePayment() {
    if (!user?.id) return;

    setLoanFeeLoading(true);

    try {
      let request = supabase
        .from("bitcoin_payment_requests")
        .select("*")
        .eq("customer_id", user.id)
        .eq("payment_purpose", "loan_application");

      if (loanPaymentId) {
        request = request.eq("id", loanPaymentId);
      } else {
        request = request
          .order("created_at", { ascending: false })
          .limit(1);
      }

      const { data, error } = await request.maybeSingle();

      if (error) throw error;

      setLoanFeePayment(data || null);

      if (data?.id) {
        const { data: usedApplication, error: usedError } =
          await supabase
            .from("loan_applications")
            .select("id")
            .eq("fee_payment_id", data.id)
            .maybeSingle();

        if (usedError) throw usedError;

        setLoanFeeUsed(Boolean(usedApplication));
      } else {
        setLoanFeeUsed(false);
      }
    } catch (error) {
      console.error("Loan fee check failed:", error);
    } finally {
      setLoanFeeLoading(false);
    }
  }

  useEffect(() => {
  void loadLoans();
  void loadLoanFeePayment();
}, [user?.id, loanPaymentId]);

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
    if (
      !loanFeePayment?.id ||
      loanFeePayment.status?.toUpperCase() !== "APPROVED" ||
      loanFeePayment.payment_purpose !== "loan_application" ||
      Number(loanFeePayment.fee_amount_usd) < 120 ||
      loanFeeUsed
    ) {
      setNotice(w("feeVerificationRequired"));
      return;
    }

    setSubmitting(true);

    const { error } = await supabase
      .from("loan_applications")
      .insert({
        customer_id: user.id,
        fee_payment_id: loanFeePayment.id,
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

    {!loanFeePayment || loanFeePayment.status?.toUpperCase() !== "APPROVED" ? (
  <div style={cardStyle}>
    <h3 style={{ marginTop: 0 }}>{w("apply")}</h3>

    <h2 style={{ color: "#d6b45c" }}>
  {money(120)}
</h2>

    <p style={{ lineHeight: 1.6, fontSize: 13 }}>
  {w("feeRequired")}
</p>

<p style={{ color: "#a33b42", fontSize: 12 }}>
  {w("feeNonRefundable")}
</p>

    {loanFeePayment?.status?.toUpperCase() === "PENDING" && (
  <p style={{ color: "#b7791f", fontWeight: 700 }}>
    {w("feePending")}
  </p>
)}

{loanFeePayment?.status?.toUpperCase() === "REJECTED" && (
  <p style={{ color: "#a33b42", fontWeight: 700 }}>
    {w("feeRejected")}
  </p>
)}

    <button
      type="button"
      onClick={onPayLoanFee}
      disabled={loanFeeLoading || loanFeePayment?.status?.toUpperCase() === "PENDING"}
      style={{
        width: "100%",
        padding: 15,
        border: 0,
        borderRadius: 11,
        background: "#d6b45c",
        color: "#102137",
        fontWeight: 800,
        cursor: "pointer"
      }}
    >
      {loanFeePayment?.status?.toUpperCase() === "PENDING"
  ? w("paymentUnderReview")
  : w("payFee")}
    </button>

    <button
      type="button"
      onClick={loadLoanFeePayment}
      disabled={loanFeeLoading}
      style={{
        width: "100%",
        padding: 12,
        marginTop: 10,
        borderRadius: 11,
        border: "1px solid #d6b45c",
        background: "transparent",
        color: "inherit"
      }}
    >
      {loanFeeLoading ? w("checkingPayment") : w("checkPayment")}
    </button>
   </div>
) : loanFeeUsed ? (
  <div style={cardStyle}>
    {w("feeUsed")}
  </div>
) : (
  <form onSubmit={submitApplication} style={cardStyle}>
    <h3 style={{ marginTop: 0 }}>{w("apply")}</h3>

    <p style={{ color: "#176b43", fontWeight: 700 }}>
  {w("feeApproved")}
</p>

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
)}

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
