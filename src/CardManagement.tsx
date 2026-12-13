
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type CardApplication = {
  id: string;
  customer_id: string;
  card_type: "virtual" | "physical";
  card_design: string;
  delivery_address?: string;
  delivery_city?: string;
  delivery_country?: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  order_status?: string;
tracking_number?: string;
shipped_at?: string;
delivered_at?: string;
};

export default function CardManagement() {
  const [applications, setApplications] = useState<CardApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function loadApplications() {
    setLoading(true);

    const { data, error } = await supabase
      .from("card_applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setApplications((data || []) as CardApplication[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadApplications();
  }, []);

  async function approveApplication(application: CardApplication) {
    if (processing) return;

    const confirmed = window.confirm(
      "Approve this application and issue a non-payment demo card?"
    );

    if (!confirmed) return;

    setProcessing(application.id);
    setMessage("");

    try {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", application.customer_id)
        .single();

      if (profileError) throw profileError;

      const randomId = crypto.randomUUID()
        .replace(/-/g, "")
        .slice(0, 12)
        .toUpperCase();

      const demoCardNumber = `WB-DEMO-${randomId}`;

      const expiry = new Date();
      expiry.setFullYear(expiry.getFullYear() + 3);

      const { error: approvalError } = await supabase
        .from("card_applications")
        .update({ status: "approved", updated_at: new Date().toISOString() })
        .eq("id", application.id);

      if (approvalError) throw approvalError;

      const { error: cardError } = await supabase
        .from("customer_cards")
        .insert({
          application_id: application.id,
          customer_id: application.customer_id,
          card_type: application.card_type,
          card_design: application.card_design,
          cardholder_name: profile?.full_name || "WESTERN BILL CUSTOMER",
          card_number: demoCardNumber,
          expiry_month: expiry.getMonth() + 1,
          expiry_year: expiry.getFullYear(),
          security_code: String(Math.floor(100 + Math.random() * 900)),
          status: "active"
        });

      if (cardError) {
        await supabase
          .from("card_applications")
          .update({ status: "pending" })
          .eq("id", application.id);

        throw cardError;
      }

      setMessage("Application approved and demo card issued successfully.");
      await loadApplications();
    } catch (error: any) {
      setMessage(error.message || "Could not approve this application.");
    } finally {
      setProcessing(null);
    }
  }
async function updateDeliveryStatus(
  application: CardApplication,
  status: "processing" | "shipped" | "delivered"
) {
  const tracking =
    status === "shipped"
      ? window.prompt("Enter the physical card tracking number:")
      : application.tracking_number;

  if (status === "shipped" && !tracking?.trim()) {
    setMessage("Tracking number is required before shipping.");
    return;
  }

  setProcessing(application.id);
  setMessage("");

  const updates: Record<string, string> = {
    order_status: status,
    updated_at: new Date().toISOString()
  };

  if (status === "shipped") {
    updates.tracking_number = tracking!.trim();
    updates.shipped_at = new Date().toISOString();
  }

  if (status === "delivered") {
    updates.delivered_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("card_applications")
    .update(updates)
    .eq("id", application.id);

  if (error) {
    setMessage(error.message);
  } else {
    setMessage(`Physical card status updated to ${status}.`);
    await loadApplications();
  }

  setProcessing(null);
}

  async function rejectApplication(application: CardApplication) {
    if (processing) return;

    const confirmed = window.confirm(
      "Are you sure you want to reject this card application?"
    );

    if (!confirmed) return;

    setProcessing(application.id);
    setMessage("");

    const { error } = await supabase
      .from("card_applications")
      .update({
        status: "rejected",
        updated_at: new Date().toISOString()
      })
      .eq("id", application.id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Card application rejected.");
      await loadApplications();
    }

    setProcessing(null);
  }

  const cardBox: React.CSSProperties = {
    background: "#101d32",
    border: "1px solid #293b55",
    borderRadius: "14px",
    padding: "17px",
    marginBottom: "14px",
    color: "#ffffff"
  };

  const buttonStyle: React.CSSProperties = {
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    fontWeight: 700,
    cursor: "pointer",
    marginRight: "8px",
    marginTop: "10px"
  };

  return (
    <div style={{ color: "#ffffff" }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "10px",
        marginBottom: "18px"
      }}>
        <p style={{ color: "#aab8cc", margin: 0 }}>
          Review customer virtual and physical card applications.
        </p>

        <button
          onClick={loadApplications}
          style={{
            ...buttonStyle,
            background: "#d8b56c",
            color: "#101d32"
          }}
        >
          Refresh
        </button>
      </div>

      {message && (
        <p style={{
          background: "#1b2c43",
          padding: "12px",
          borderRadius: "8px",
          overflowWrap: "anywhere"
        }}>
          {message}
        </p>
      )}

      {loading ? (
        <p>Loading card applications...</p>
      ) : applications.length === 0 ? (
        <p style={{ color: "#aab8cc" }}>
          No card applications yet.
        </p>
      ) : (
        applications.map((application) => (
          <div key={application.id} style={cardBox}>
            <h3 style={{ color: "#e4c47e", marginTop: 0 }}>
              {application.card_type === "virtual"
                ? "Virtual Card Application"
                : "Physical Card Application"}
            </h3>

            <p>
              <strong>Customer ID:</strong> {application.customer_id}
            </p>

            <p>
              <strong>Card Design:</strong> {application.card_design}
            </p>

            {application.card_type === "physical" && (
              <>
                <p>
                  <strong>Delivery Address:</strong>{" "}
                  {application.delivery_address || "Not provided"}
                </p>
                <p>
                  <strong>City:</strong>{" "}
                  {application.delivery_city || "Not provided"}
                </p>
                <p>
                  <strong>Country:</strong>{" "}
                  {application.delivery_country || "Not provided"}
                </p>
              </>
            )}

            <p>
              <strong>Submitted:</strong>{" "}
              {new Date(application.created_at).toLocaleString()}
            </p>

            <p>
  <strong>Application Status:</strong>{" "}
  {application.status.toUpperCase()}
</p>

{application.card_type === "physical" &&
 application.status === "approved" && (
  <div style={{
    background: "#172941",
    padding: "14px",
    borderRadius: "10px",
    marginTop: "12px"
  }}>
    <p>
      <strong>Delivery Status:</strong>{" "}
      {(application.order_status || "pending").toUpperCase()}
    </p>

    {application.tracking_number && (
      <p>
        <strong>Tracking Number:</strong>{" "}
        {application.tracking_number}
      </p>
    )}

    <button
      disabled={processing !== null}
      onClick={() => updateDeliveryStatus(application, "processing")}
      style={{
        ...buttonStyle,
        background: "#d8b56c",
        color: "#101d32"
      }}
    >
      Processing
    </button>

    <button
      disabled={processing !== null}
      onClick={() => updateDeliveryStatus(application, "shipped")}
      style={{
        ...buttonStyle,
        background: "#5ca7ed",
        color: "#ffffff"
      }}
    >
      Shipped
    </button>

    <button
      disabled={processing !== null}
      onClick={() => updateDeliveryStatus(application, "delivered")}
      style={{
        ...buttonStyle,
        background: "#62c5a0",
        color: "#10251e"
      }}
    >
      Delivered
    </button>
  </div>
)}

            {application.status === "pending" && (
              <div>
                <button
                  disabled={processing !== null}
                  onClick={() => approveApplication(application)}
                  style={{
                    ...buttonStyle,
                    background: "#62c5a0",
                    color: "#10251e",
                    opacity: processing ? 0.6 : 1
                  }}
                >
                  {processing === application.id ? "Processing..." : "Approve"}
                </button>

                <button
                  disabled={processing !== null}
                  onClick={() => rejectApplication(application)}
                  style={{
                    ...buttonStyle,
                    background: "#a94444",
                    color: "#ffffff",
                    opacity: processing ? 0.6 : 1
                  }}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
