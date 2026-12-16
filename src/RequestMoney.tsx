
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { t } from "./translations";

type Props = {
  profile: any;
  language?: string;
  onNavigate: (page: string) => void;
  onRefresh?: () => void;
};

export default function RequestMoney({
  profile,
  language = "English",
  onNavigate,
  onRefresh
}: Props) {
  const tr = (key: string) => t(language, key);
  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [incoming, setIncoming] = useState<any[]>([]);
  const [outgoing, setOutgoing] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [payingId, setPayingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadRequests() {
    if (!profile?.id) return;

    setLoading(true);

    try {
      const [incomingResult, outgoingResult] = await Promise.all([
        supabase
          .from("money_requests")
          .select("*")
          .eq("payer_id", profile.id)
          .order("created_at", { ascending: false }),

        supabase
          .from("money_requests")
          .select("*")
          .eq("requester_id", profile.id)
          .order("created_at", { ascending: false })
      ]);

      if (incomingResult.error) throw incomingResult.error;
      if (outgoingResult.error) throw outgoingResult.error;

      setIncoming(incomingResult.data || []);
      setOutgoing(outgoingResult.data || []);
    } catch (err: any) {
      setError(err.message || "Unable to load money requests.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, [profile?.id]);

  async function sendRequest() {
    setError("");
    setSuccess("");

    const requestAmount = Number(amount);
    const targetAccount = accountNumber.trim();

    if (!targetAccount || !requestAmount || requestAmount <= 0) {
      setError("Enter a valid account number and amount.");
      return;
    }

    if (!profile?.id) {
      setError("Your account profile could not be loaded.");
      return;
    }

    setSending(true);

    try {
      const { data: recipient, error: lookupError } = await supabase
        .from("profiles")
        .select("id, full_name, account_number, account_status")
        .eq("account_number", targetAccount)
        .maybeSingle();

      if (lookupError) throw lookupError;

      if (!recipient) {
        throw new Error("Western Bill account was not found.");
      }

      if (recipient.id === profile.id) {
        throw new Error("You cannot request money from yourself.");
      }

      if (recipient.account_status !== "active") {
        throw new Error("This customer account is not active.");
      }

      const { error: insertError } = await supabase
        .from("money_requests")
        .insert({
          requester_id: profile.id,
          payer_id: recipient.id,
          amount_usd: requestAmount,
          display_currency: "USD",
          display_amount: requestAmount,
          description: description.trim() || "Money request",
          status: "pending"
        });

      if (insertError) throw insertError;

      setSuccess("Money request sent successfully.");
      setAccountNumber("");
      setAmount("");
      setDescription("");

      await loadRequests();
      onRefresh?.();
    } catch (err: any) {
      setError(err.message || "Unable to send money request.");
    } finally {
      setSending(false);
    }
  }

  async function payRequest(requestId: string) {
    setError("");
    setSuccess("");
    setPayingId(requestId);

    try {
      const { error: paymentError } = await supabase.rpc(
        "pay_money_request",
        { p_request_id: requestId }
      );

      if (paymentError) throw paymentError;

      setSuccess("Payment completed successfully.");

      await loadRequests();
      onRefresh?.();
    } catch (err: any) {
      setError(err.message || "Unable to complete payment.");
    } finally {
      setPayingId("");
    }
  }

  async function manageRequest(
    requestId: string,
    action: "decline" | "cancel"
  ) {
    setError("");
    setSuccess("");
    setPayingId(requestId);

    try {
      const { error: actionError } = await supabase.rpc(
        "manage_money_request",
        {
          p_request_id: requestId,
          p_action: action
        }
      );

      if (actionError) throw actionError;

      setSuccess(
        action === "decline"
          ? "Payment request declined."
          : "Payment request cancelled."
      );

      await loadRequests();
      onRefresh?.();
    } catch (err: any) {
      setError(err.message || "Unable to update request.");
    } finally {
      setPayingId("");
    }
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleString();
  }

  function requestCard(request: any, isIncoming: boolean) {
    return (
      <div
        key={request.id}
        style={{
          background: "#ffffff",
          border: "1px solid #dce4ee",
          borderRadius: "14px",
          padding: "15px",
          marginBottom: "12px",
          color: "#102137"
        }}
      >
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "10px",
          flexWrap: "wrap"
        }}>
          <strong>
            {isIncoming
              ? "Payment requested from you"
              : "You requested"}
          </strong>

          <span style={{
            fontSize: "12px",
            fontWeight: 800,
            textTransform: "uppercase",
            color:
              request.status === "paid" ? "#16834a" :
              request.status === "pending" ? "#b17b18" :
              "#68788d"
          }}>
            {request.status}
          </span>
        </div>

        <h2 style={{
          margin: "12px 0 5px",
          color: "#102b4c"
        }}>
          ${Number(request.amount_usd).toFixed(2)} USD
        </h2>

        <p style={{
          margin: "5px 0",
          color: "#53657b"
        }}>
          {request.description || "Money request"}
        </p>

        <small style={{ color: "#718096" }}>
          {formatDate(request.created_at)}
        </small>

        {request.status === "pending" && (
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "9px",
            marginTop: "14px"
          }}>
            {isIncoming ? (
              <>
                <button
                  onClick={() => payRequest(request.id)}
                  disabled={payingId === request.id}
                  style={{
                    width: "100%",
                    padding: "13px",
                    border: "none",
                    borderRadius: "10px",
                    background: "#d6b45c",
                    color: "#102137",
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  {payingId === request.id
                    ? "Processing..."
                    : "Pay Now"}
                </button>

                <button
                  onClick={() =>
                    manageRequest(request.id, "decline")
                  }
                  disabled={payingId === request.id}
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #dc5555",
                    borderRadius: "10px",
                    background: "#fff0f0",
                    color: "#b42323",
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  Decline Request
                </button>
              </>
            ) : (
              <button
                onClick={() =>
                  manageRequest(request.id, "cancel")
                }
                disabled={payingId === request.id}
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "1px solid #dc5555",
                  borderRadius: "10px",
                  background: "#fff0f0",
                  color: "#b42323",
                  fontWeight: 800,
                  cursor: "pointer"
                }}
              >
                Cancel Request
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{
      padding: "16px",
      maxWidth: "700px",
      margin: "0 auto",
      color: "#ffffff"
    }}>
      <button
        onClick={() => onNavigate("Dashboard")}
        style={{
          background: "transparent",
          border: "none",
          color: "#d6b45c",
          fontWeight: 700,
          padding: "8px 0",
          cursor: "pointer"
        }}
      >
        ← Back
      </button>

      <h2 style={{ marginBottom: "5px" }}>
        Request Money
      </h2>

      <p style={{
        color: "#aebed1",
        marginTop: 0
      }}>
        Request payments from other Western Bill customers.
      </p>

      <div style={{
        background: "#102b4c",
        border: "1px solid #344967",
        borderRadius: "16px",
        padding: "18px",
        marginTop: "18px"
      }}>
        <h3 style={{ marginTop: 0 }}>
          Create a Request
        </h3>

        <label>Customer Account Number</label>

        <input
          value={accountNumber}
          onChange={e => setAccountNumber(e.target.value)}
          placeholder="Enter Western Bill account number"
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "13px",
            margin: "8px 0 15px",
            borderRadius: "9px",
            border: "1px solid #60738b",
            background: "#ffffff",
            color: "#102137"
          }}
        />

        <label>Amount (USD)</label>

        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          placeholder="Enter amount in USD"
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "13px",
            margin: "8px 0 15px",
            borderRadius: "9px",
            border: "1px solid #60738b",
            background: "#ffffff",
            color: "#102137"
          }}
        />

        <label>Description</label>

        <input
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="What is this payment for?"
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "13px",
            margin: "8px 0 15px",
            borderRadius: "9px",
            border: "1px solid #60738b",
            background: "#ffffff",
            color: "#102137"
          }}
        />

        <button
          onClick={sendRequest}
          disabled={sending}
          style={{
            width: "100%",
            padding: "14px",
            border: "none",
            borderRadius: "10px",
            background: "#d6b45c",
            color: "#102137",
            fontWeight: 800,
            cursor: "pointer"
          }}
        >
          {sending
            ? "Sending Request..."
            : "Send Money Request"}
        </button>
      </div>

      {error && (
        <p style={{
          color: "#ff8585",
          marginTop: "15px"
        }}>
          {error}
        </p>
      )}

      {success && (
        <p style={{
          color: "#75e0a4",
          marginTop: "15px"
        }}>
          {success}
        </p>
      )}

      <div style={{ marginTop: "25px" }}>
        <h3>Incoming Requests</h3>

        {loading ? (
          <p>Loading requests...</p>
        ) : incoming.length ? (
          incoming.map(request =>
            requestCard(request, true)
          )
        ) : (
          <p style={{ color: "#aebed1" }}>
            No incoming requests yet.
          </p>
        )}
      </div>

      <div style={{ marginTop: "25px" }}>
        <h3>Outgoing Requests</h3>

        {loading ? (
          <p>Loading requests...</p>
        ) : outgoing.length ? (
          outgoing.map(request =>
            requestCard(request, false)
          )
        ) : (
          <p style={{ color: "#aebed1" }}>
            You haven't sent any requests yet.
          </p>
        )}
      </div>

      <button
        onClick={loadRequests}
        disabled={loading}
        style={{
          width: "100%",
          padding: "13px",
          marginTop: "12px",
          border: "1px solid #60738b",
          borderRadius: "10px",
          background: "transparent",
          color: "#ffffff",
          fontWeight: 700,
          cursor: "pointer"
        }}
      >
        {loading ? "Refreshing..." : "Refresh Requests"}
      </button>
    </div>
  );
}
