import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type Application = {
  id: string;
  customer_id: string;
  upgrade_tier: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  country: string | null;
  residential_address: string | null;
  date_of_birth: string | null;
  reason: string | null;
  selfie_path: string | null;
  signature_path: string | null;
  service_fee: number | null;
  service_fee_currency: string | null;
  status: string;
  admin_note: string | null;
  created_at: string;
};

type Payment = {
  id: string;
  application_id: string;
  amount: number;
  currency: string;
  bitcoin_txid: string;
  status: string;
};

export default function AccountUpgradeAdmin() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [fees, setFees] = useState<Record<string, string>>({});
  const [currencies, setCurrencies] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedTiers, setSelectedTiers] = useState<Record<string, string>>({});
const [changingTier, setChangingTier] = useState("");

  async function loadApplications() {
    setLoading(true);
    setError("");

    const [appResult, paymentResult] = await Promise.all([
      supabase
        .from("account_upgrade_applications")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("account_upgrade_payments")
        .select("*")
        .order("created_at", { ascending: false })
    ]);

    if (appResult.error) {
      setError(appResult.error.message);
    } else {
      setApplications((appResult.data || []) as Application[]);
    }

    if (paymentResult.error) {
      setError(paymentResult.error.message);
    } else {
      setPayments((paymentResult.data || []) as Payment[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadApplications();
  }, []);

  async function saveFee(application: Application) {
    const amount = Number(fees[application.id]);
    const currency = (currencies[application.id] || "").trim().toUpperCase();

    if (!Number.isFinite(amount) || amount <= 0 || !currency) {
      setError("Enter a valid service fee and currency.");
      return;
    }

    const { error } = await supabase
      .from("account_upgrade_applications")
      .update({
        service_fee: amount,
        service_fee_currency: currency
      })
      .eq("id", application.id)
      .eq("status", "PENDING");

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Upgrade service fee saved.");
    await loadApplications();
  }

  async function previewDocument(path: string | null) {
    if (!path) {
      setError("This document has not been uploaded.");
      return;
    }

    const { data, error } = await supabase.storage
      .from("account-upgrade-documents")
      .createSignedUrl(path, 300);

    if (error || !data?.signedUrl) {
      setError(error?.message || "Unable to open document.");
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function verifyPayment(payment: Payment) {
    const confirmed = window.confirm(
      "Have you checked the Bitcoin transaction, receiving address, exact amount and confirmations?"
    );

    if (!confirmed) return;

    const { error } = await supabase.rpc(
      "verify_account_upgrade_payment",
      { p_payment_id: payment.id }
    );

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Payment marked as verified.");
    await loadApplications();
  }

  async function approveApplication(application: Application) {
    const confirmed = window.confirm(
      "Approve this upgrade? The customer's account tier will change."
    );

    if (!confirmed) return;

    const { error } = await supabase.rpc(
      "approve_account_upgrade",
      { p_application_id: application.id }
    );

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Account upgrade approved successfully.");
    await loadApplications();
  }

  async function rejectApplication(application: Application) {
    const note = window.prompt(
      "Enter the reason for rejecting this application:"
    );

    if (note === null) return;

    const { error } = await supabase.rpc(
      "reject_account_upgrade",
      {
        p_application_id: application.id,
        p_note: note
      }
    );

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Application rejected.");
    await loadApplications();
  }
    async function changeMembership(application: Application) {
  const newTier = selectedTiers[application.id];

  if (!newTier) {
    setError("Please select a membership level.");
    return;
  }

  const confirmed = window.confirm(
    `Change this customer's membership to ${newTier}?`
  );

  if (!confirmed) return;

  setChangingTier(application.id);
  setError("");

  const { error } = await supabase
    .from("profiles")
    .update({ account_tier: newTier })
    .eq("id", application.customer_id);

  setChangingTier("");

  if (error) {
    setError(error.message);
    return;
  }

  setMessage(`Customer membership changed to ${newTier}.`);
  setSelectedTiers(old => ({
    ...old,
    [application.id]: ""
  }));
}

  const card: React.CSSProperties = {
    background: "linear-gradient(145deg,#142642,#0d192d)",
    border: "1px solid #344967",
    borderRadius: 15,
    padding: 18,
    marginBottom: 16,
    color: "#fff"
  };

  const input: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: 11,
    marginTop: 7,
    marginBottom: 12,
    borderRadius: 8,
    border: "1px solid #405574",
    background: "#0c192d",
    color: "#fff"
  };

  const button: React.CSSProperties = {
    padding: "10px 13px",
    border: 0,
    borderRadius: 8,
    margin: "4px",
    cursor: "pointer",
    fontWeight: 700
  };

  return (
    <div>
      <h2 style={{ color: "#e4c47e" }}>
        Account Upgrade Applications
      </h2>

      <p style={{ color: "#9eafc8" }}>
        Review customer details, set service fees and verify payments.
      </p>

      <button
        style={{ ...button, background: "#e1bd70", color: "#101827" }}
        onClick={loadApplications}
        disabled={loading}
      >
        {loading ? "Refreshing..." : "Refresh Applications"}
      </button>

      {error && <p style={{ color: "#ff8793" }}>{error}</p>}
      {message && <p style={{ color: "#69d6a5" }}>{message}</p>}

      {applications.length === 0 && !loading && (
        <div style={card}>No upgrade applications yet.</div>
      )}

      {applications.map(application => {
        const payment = payments.find(
          item => item.application_id === application.id
        );

        return (
          <div key={application.id} style={card}>
            <h3 style={{ color: "#e4c47e" }}>
              {application.upgrade_tier} Upgrade
            </h3>

            <p>Status: <strong>{application.status}</strong></p>
            <p>Customer: {application.full_name}</p>
            <p>Email: {application.email || "Not provided"}</p>
            <p>Phone: {application.phone || "Not provided"}</p>
            <p>Country: {application.country || "Not provided"}</p>
            <p>Address: {application.residential_address || "Not provided"}</p>
            <p>Date of birth: {application.date_of_birth || "Not provided"}</p>
            <p>Reason: {application.reason || "Not provided"}</p>
            <p>Submitted: {new Date(application.created_at).toLocaleString()}</p>

            <button
              style={{ ...button, background: "#2468ad", color: "#fff" }}
              onClick={() => previewDocument(application.selfie_path)}
            >
              View Live Selfie
            </button>

            <button
              style={{ ...button, background: "#2468ad", color: "#fff" }}
              onClick={() => previewDocument(application.signature_path)}
            >
              View Signature
            </button>

            <hr style={{ borderColor: "#344967", margin: "18px 0" }} />

            <h4>Set Customer Service Fee</h4>

            <label>Fee amount</label>
            <input
              style={input}
              type="number"
              min="0"
              step="0.01"
              placeholder="Example: 100"
              value={
                fees[application.id] ??
                String(application.service_fee ?? "")
              }
              onChange={event =>
                setFees(old => ({
                  ...old,
                  [application.id]: event.target.value
                }))
              }
            />

            <label>Customer currency</label>
            <input
              style={input}
              placeholder="Example: NGN, BRL, USD"
              value={
                currencies[application.id] ??
                application.service_fee_currency ??
                ""
              }
              onChange={event =>
                setCurrencies(old => ({
                  ...old,
                  [application.id]: event.target.value
                }))
              }
            />

            {application.status === "PENDING" && (
              <button
                style={{
                  ...button,
                  background: "#e1bd70",
                  color: "#101827"
                }}
                onClick={() => saveFee(application)}
              >
                Save Service Fee
              </button>
            )}

            <hr style={{ borderColor: "#344967", margin: "18px 0" }} />

            <h4>Bitcoin Payment</h4>

            {!payment ? (
              <p style={{ color: "#9eafc8" }}>
                Customer has not submitted a payment yet.
              </p>
            ) : (
              <>
                <p>
                  Submitted amount: {payment.currency} {payment.amount}
                </p>
                <p style={{ overflowWrap: "anywhere" }}>
                  Transaction ID: {payment.bitcoin_txid}
                </p>
                <p>Payment status: <strong>{payment.status}</strong></p>

                <a
                  href={`https://mempool.space/tx/${encodeURIComponent(payment.bitcoin_txid)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#70b8ff" }}
                >
                  Check Bitcoin Transaction
                </a>

                {payment.status === "PENDING" && (
                  <div>
                    <button
                      style={{
                        ...button,
                        background: "#23875b",
                        color: "#fff"
                      }}
                      onClick={() => verifyPayment(payment)}
                    >
                      Verify Payment
                    </button>
                  </div>
                )}
              </>
            )}

            {application.status === "PENDING" && (
              <div style={{ marginTop: 14 }}>
                <button
                  style={{
                    ...button,
                    background: "#23875b",
                    color: "#fff"
                  }}
                  disabled={payment?.status !== "VERIFIED"}
                  onClick={() => approveApplication(application)}
                >
                  Approve Upgrade
                </button>

                <button
                  style={{
                    ...button,
                    background: "#8f2937",
                    color: "#fff"
                  }}
                  onClick={() => rejectApplication(application)}
                >
                  Reject Application
                </button>
              </div>
                        )}

            <hr style={{ borderColor: "#344967", margin: "18px 0" }} />

            <h4 style={{ color: "#e4c47e" }}>
              Manage Customer Membership
            </h4>

            <select
              style={input}
              value={selectedTiers[application.id] || ""}
              onChange={event =>
                setSelectedTiers(old => ({
                  ...old,
                  [application.id]: event.target.value
                }))
              }
            >
              <option value="">Choose membership level</option>
              <option value="STANDARD">Standard</option>
              <option value="GOLD">Gold</option>
              <option value="PLATINUM">Platinum</option>
            </select>

            <button
              style={{
                ...button,
                background: "#e1bd70",
                color: "#101827",
                width: "100%"
              }}
              disabled={changingTier === application.id}
              onClick={() => changeMembership(application)}
            >
              {changingTier === application.id
                ? "Updating..."
                : "Change Membership"}
            </button>
          </div>
        );
      })}
    </div>
  );
}