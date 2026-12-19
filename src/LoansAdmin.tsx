import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { supabase } from "./supabase";

type Loan = {
  id: string;
  customer_id: string;
  requested_amount: number;
  currency: string;
  purpose: string;
  term_months: number;
  monthly_income: number;
  employment_status: string;
  status: string;
  approved_amount: number | null;
  annual_interest_rate: number | null;
  repayment_term_months: number | null;
  monthly_installment: number | null;
  total_repayment: number | null;
  admin_note: string | null;
  disbursement_status: string;
  created_at: string;
};

type Profile = {
  id: string;
  full_name: string | null;
  email: string;
  account_number: string;
};

export default function LoansAdmin() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selected, setSelected] = useState<Loan | null>(null);
  const [approvedAmount, setApprovedAmount] = useState("");
  const [interestRate, setInterestRate] = useState("12");
  const [repaymentTerm, setRepaymentTerm] = useState("6");
  const [adminNote, setAdminNote] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const card: CSSProperties = {
    background: "linear-gradient(145deg, #172d4b, #0b172a)",
    border: "1px solid rgba(212,175,105,0.25)",
    borderRadius: 16,
    padding: 17,
    marginBottom: 14,
    color: "#fff"
  };

  const input: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: 12,
    borderRadius: 9,
    border: "1px solid #354c6c",
    background: "#0a1729",
    color: "#fff",
    marginTop: 7,
    marginBottom: 14
  };

  const button: CSSProperties = {
    padding: "11px 15px",
    borderRadius: 9,
    border: "1px solid rgba(212,175,105,0.35)",
    background: "linear-gradient(120deg,#f0d28d,#c09242)",
    color: "#142238",
    fontWeight: 800,
    cursor: "pointer",
    margin: "4px"
  };

  const money = (amount: number, currency: string) => {
    try {
      return new Intl.NumberFormat("en", {
        style: "currency",
        currency: currency || "USD"
      }).format(Number(amount || 0));
    } catch {
      return `${currency || ""} ${Number(amount || 0).toLocaleString()}`;
    }
  };

  async function loadLoans() {
    setLoading(true);
    setNotice("");

    const { data, error } = await supabase
      .from("loan_applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setNotice(error.message);
      setLoading(false);
      return;
    }

    setLoans((data || []) as Loan[]);

    const customerIds = [
      ...new Set((data || []).map((loan: Loan) => loan.customer_id))
    ];

    if (customerIds.length) {
      const { data: customerData, error: customerError } = await supabase
        .from("profiles")
        .select("id, full_name, email, account_number")
        .in("id", customerIds);

      if (!customerError) {
        setProfiles((customerData || []) as Profile[]);
      }
    } else {
      setProfiles([]);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadLoans();
  }, []);

  function customerFor(id: string) {
    return profiles.find(profile => profile.id === id);
  }

  function openLoan(loan: Loan) {
    setSelected(loan);
    setApprovedAmount(String(loan.approved_amount ?? loan.requested_amount));
    setInterestRate(String(loan.annual_interest_rate ?? 12));
    setRepaymentTerm(String(loan.repayment_term_months ?? loan.term_months));
    setAdminNote(loan.admin_note || "");
    setNotice("");
  }

  function calculateRepayment(
    principal: number,
    annualRate: number,
    months: number
  ) {
    const monthlyRate = annualRate / 100 / 12;

    const installment =
      monthlyRate === 0
        ? principal / months
        : principal *
          monthlyRate /
          (1 - Math.pow(1 + monthlyRate, -months));

    return {
      installment: Number(installment.toFixed(2)),
      total: Number((installment * months).toFixed(2))
    };
  }

  async function updateStatus(status: "under_review" | "rejected") {
    if (!selected) return;

    setSaving(true);
    setNotice("");

    const { data: authData } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("loan_applications")
      .update({
        status,
        admin_note: adminNote.trim() || null,
        reviewed_by: authData.user?.id || null,
        reviewed_at: new Date().toISOString()
      })
      .eq("id", selected.id);

    setSaving(false);

    if (error) {
      setNotice(error.message);
      return;
    }

    setNotice(status === "rejected"
      ? "Application rejected."
      : "Application moved to review.");

    setSelected(null);
    await loadLoans();
  }

  async function approveLoan() {
    if (!selected) return;

    const principal = Number(approvedAmount);
    const rate = Number(interestRate);
    const months = Number(repaymentTerm);

    if (
      !Number.isFinite(principal) ||
      principal <= 0 ||
      !Number.isFinite(rate) ||
      rate < 0 ||
      !Number.isInteger(months) ||
      months < 1 ||
      months > 120
    ) {
      setNotice("Enter a valid approved amount, interest rate and repayment period.");
      return;
    }

    if (principal > Number(selected.requested_amount)) {
      setNotice("Approved amount cannot exceed the requested amount.");
      return;
    }

    const repayment = calculateRepayment(principal, rate, months);

    const confirmed = window.confirm(
      `Approve ${money(principal, selected.currency)} over ${months} months?\n\n` +
      `Monthly installment: ${money(repayment.installment, selected.currency)}\n` +
      `Total repayment: ${money(repayment.total, selected.currency)}`
    );

    if (!confirmed) return;

    setSaving(true);
    setNotice("");

    const { data: authData } = await supabase.auth.getUser();

    const { error: updateError } = await supabase
      .from("loan_applications")
      .update({
        status: "approved",
        approved_amount: principal,
        annual_interest_rate: rate,
        repayment_term_months: months,
        monthly_installment: repayment.installment,
        total_repayment: repayment.total,
        admin_note: adminNote.trim() || null,
        reviewed_by: authData.user?.id || null,
        reviewed_at: new Date().toISOString(),
        disbursement_status: "not_disbursed"
      })
      .eq("id", selected.id);

    if (updateError) {
      setSaving(false);
      setNotice(updateError.message);
      return;
    }

    const { error: deleteError } = await supabase
      .from("loan_repayments")
      .delete()
      .eq("loan_application_id", selected.id);

    if (deleteError) {
      setSaving(false);
      setNotice(
        "Approval was saved, but the old repayment schedule could not be cleared: " +
        deleteError.message
      );
      await loadLoans();
      return;
    }

    const firstDueDate = new Date();
    firstDueDate.setDate(1);
    firstDueDate.setMonth(firstDueDate.getMonth() + 1);

    const schedule = Array.from({ length: months }, (_, index) => {
      const dueDate = new Date(firstDueDate);
      dueDate.setMonth(firstDueDate.getMonth() + index);

      return {
        loan_application_id: selected.id,
        customer_id: selected.customer_id,
        installment_number: index + 1,
        due_date: dueDate.toISOString().slice(0, 10),
        amount_due: repayment.installment,
        amount_paid: 0,
        status: "scheduled"
      };
    });

    const { error: scheduleError } = await supabase
      .from("loan_repayments")
      .insert(schedule);

    setSaving(false);

    if (scheduleError) {
      setNotice(
        "Loan approved, but repayment schedule creation failed: " +
        scheduleError.message
      );
      await loadLoans();
      return;
    }

    setNotice("Loan application approved and repayment schedule created.");
    setSelected(null);
    await loadLoans();
  }

  async function updateDisbursement(status: string) {
    if (!selected) return;

    const { error } = await supabase
      .from("loan_applications")
      .update({ disbursement_status: status })
      .eq("id", selected.id);

    if (error) {
      setNotice(error.message);
      return;
    }

    setNotice("Disbursement status updated.");
    await loadLoans();

    const refreshed = loans.find(item => item.id === selected.id);
    if (refreshed) {
      setSelected({ ...refreshed, disbursement_status: status });
    }
  }

  const visibleLoans = loans.filter(loan =>
    filter === "All" || loan.status === filter.toLowerCase()
  );

  return (
    <div style={{ color: "#fff" }}>
      <h2 style={{ color: "#f0d28d" }}>Loans Management</h2>

      <p style={{ color: "#a9bad1", fontSize: 13 }}>
        Review applications, set loan terms and manage repayment schedules.
      </p>

      <div style={{ ...card, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <div>
          <strong>{loans.length}</strong>
          <div style={{ color: "#a9bad1", fontSize: 12 }}>Total Applications</div>
        </div>
        <div>
          <strong>{loans.filter(item => item.status === "pending").length}</strong>
          <div style={{ color: "#a9bad1", fontSize: 12 }}>Pending</div>
        </div>
        <div>
          <strong>{loans.filter(item => item.status === "approved").length}</strong>
          <div style={{ color: "#a9bad1", fontSize: 12 }}>Approved</div>
        </div>
      </div>

      {notice && (
        <p style={{ color: "#f0d28d", padding: 10 }}>{notice}</p>
      )}

      <div style={{ marginBottom: 15 }}>
        <label style={{ color: "#a9bad1" }}>Filter applications</label>
        <select
          style={input}
          value={filter}
          onChange={event => setFilter(event.target.value)}
        >
          <option>All</option>
          <option>Pending</option>
          <option>Under_review</option>
          <option>Approved</option>
          <option>Rejected</option>
        </select>
        <button style={button} onClick={() => void loadLoans()}>
          Refresh Applications
        </button>
      </div>

      {loading && <p>Loading loan applications...</p>}

      {!loading && visibleLoans.length === 0 && (
        <div style={card}>No loan applications found.</div>
      )}

      {visibleLoans.map(loan => {
        const customer = customerFor(loan.customer_id);

        return (
          <div key={loan.id} style={card}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
              flexWrap: "wrap"
            }}>
              <strong>{customer?.full_name || "Customer"}</strong>
              <strong style={{ color: "#f0d28d" }}>
                {loan.status.replace("_", " ").toUpperCase()}
              </strong>
            </div>

            <p style={{ color: "#a9bad1", fontSize: 13 }}>
              {customer?.email || loan.customer_id}
            </p>

            <h3>{money(loan.requested_amount, loan.currency)}</h3>

            <p style={{ color: "#a9bad1", fontSize: 13 }}>
              {loan.term_months} months · {loan.employment_status}
            </p>

            <button style={button} onClick={() => openLoan(loan)}>
              View Application
            </button>
          </div>
        );
      })}

      {selected && (
        <div style={{
          position: "fixed",
          inset: 0,
          zIndex: 99999,
          background: "rgba(0,0,0,0.88)",
          overflowY: "auto",
          padding: 15
        }}>
          <div style={{
            ...card,
            maxWidth: 650,
            margin: "20px auto"
          }}>
            <h2 style={{ color: "#f0d28d" }}>Loan Application Details</h2>

            <p><strong>Customer:</strong> {customerFor(selected.customer_id)?.full_name || "Customer"}</p>
            <p><strong>Email:</strong> {customerFor(selected.customer_id)?.email || "—"}</p>
            <p><strong>Account Number:</strong> {customerFor(selected.customer_id)?.account_number || "—"}</p>
            <p><strong>Requested Amount:</strong> {money(selected.requested_amount, selected.currency)}</p>
            <p><strong>Purpose:</strong> {selected.purpose}</p>
            <p><strong>Monthly Income:</strong> {money(selected.monthly_income, selected.currency)}</p>
            <p><strong>Employment:</strong> {selected.employment_status}</p>
            <p><strong>Requested Term:</strong> {selected.term_months} months</p>
            <p><strong>Submitted:</strong> {new Date(selected.created_at).toLocaleString()}</p>

            <hr style={{ borderColor: "#354c6c", margin: "20px 0" }} />

            <h3 style={{ color: "#f0d28d" }}>Loan Decision</h3>

            <label>Approved Amount</label>
            <input
              style={input}
              type="number"
              min="0"
              value={approvedAmount}
              onChange={event => setApprovedAmount(event.target.value)}
            />

            <label>Annual Interest Rate (%)</label>
            <input
              style={input}
              type="number"
              min="0"
              step="0.01"
              value={interestRate}
              onChange={event => setInterestRate(event.target.value)}
            />

            <label>Repayment Period (months)</label>
            <input
              style={input}
              type="number"
              min="1"
              max="120"
              value={repaymentTerm}
              onChange={event => setRepaymentTerm(event.target.value)}
            />

            <label>Administrator Note</label>
            <textarea
              style={{ ...input, minHeight: 90 }}
              value={adminNote}
              onChange={event => setAdminNote(event.target.value)}
              placeholder="Add a note for the customer..."
            />

            <button
              style={button}
              disabled={saving}
              onClick={() => void approveLoan()}
            >
              {saving ? "Saving..." : "Approve Loan"}
            </button>

            <button
              style={button}
              disabled={saving}
              onClick={() => void updateStatus("under_review")}
            >
              Mark Under Review
            </button>

            <button
              style={{
                ...button,
                background: "#812d3a",
                color: "#fff"
              }}
              disabled={saving}
              onClick={() => void updateStatus("rejected")}
            >
              Reject Application
            </button>

            {selected.status === "approved" && (
              <>
                <hr style={{ borderColor: "#354c6c", margin: "20px 0" }} />
                <h3 style={{ color: "#f0d28d" }}>Disbursement Tracking</h3>
                <p>
                  Current status: {selected.disbursement_status}
                </p>

                <select
                  style={input}
                  value={selected.disbursement_status}
                  onChange={event => void updateDisbursement(event.target.value)}
                >
                  <option value="not_disbursed">Not Disbursed</option>
                  <option value="processing">Processing</option>
                  <option value="disbursed">Disbursed</option>
                  <option value="failed">Failed</option>
                </select>
              </>
            )}

            <button
              style={{
                ...button,
                background: "#263c58",
                color: "#fff"
              }}
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}