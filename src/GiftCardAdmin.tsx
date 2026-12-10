
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type RedemptionRequest = {
  id: string;
  customer_id: string;
  card_name: string;
  card_code: string | null;
  image_path: string | null;
  status: string;
  admin_note: string | null;
  created_at: string;
  customer_name?: string;
  customer_email?: string;
  image_url?: string;
};

export default function GiftCardAdmin() {
  const [requests, setRequests] = useState<RedemptionRequest[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadRequests() {
    setLoading(true);
    setError("");

    const { data, error: requestError } = await supabase
      .from("redemption_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (requestError) {
      setError(requestError.message);
      setLoading(false);
      return;
    }

    const rows = (data || []) as RedemptionRequest[];
    const customerIds = [...new Set(rows.map(item => item.customer_id))];

    let profiles: any[] = [];

    if (customerIds.length > 0) {
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", customerIds);

      if (profileError) {
        setError(profileError.message);
      } else {
        profiles = profileData || [];
      }
    }

    const prepared = await Promise.all(
      rows.map(async item => {
        const customer = profiles.find(
          profile => profile.id === item.customer_id
        );

        let imageUrl = "";

        if (item.image_path) {
          const { data: signedData } = await supabase.storage
            .from("redemption-cards")
            .createSignedUrl(item.image_path, 300);

          imageUrl = signedData?.signedUrl || "";
        }

        return {
          ...item,
          customer_name: customer?.full_name || "Customer",
          customer_email: customer?.email || "",
          image_url: imageUrl
        };
      })
    );

    setRequests(prepared);
    setLoading(false);
  }

  useEffect(() => {
    void loadRequests();
  }, []);

  async function reviewRequest(
    item: RedemptionRequest,
    status: "approved" | "rejected"
  ) {
    if (item.status !== "pending") {
      setError("This submission has already been reviewed.");
      return;
    }

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      setError("Admin session not found. Please sign in again.");
      return;
    }

    setBusyId(item.id);
    setError("");
    setMessage("");

    const note = (notes[item.id] || "").trim();

    const { data, error: updateError } = await supabase
      .from("redemption_requests")
      .update({
        status,
        admin_note: note || null,
        reviewed_by: authData.user.id,
        reviewed_at: new Date().toISOString()
      })
      .eq("id", item.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (updateError || !data) {
      setError(updateError?.message || "This submission could not be updated.");
      setBusyId("");
      return;
    }

    const title =
      status === "approved"
        ? "Gift card submission approved"
        : "Gift card submission rejected";

    const customerMessage =
      status === "approved"
        ? "Your gift card submission has been approved."
        : "Your gift card submission has been rejected.";

    const { error: notificationError } = await supabase
      .from("customer_notifications")
      .insert({
        customer_id: item.customer_id,
        title,
        message: note
          ? `${customerMessage} Admin note: ${note}`
          : customerMessage,
        notification_type: "account"
      });

    setBusyId("");

    if (notificationError) {
      setMessage("Review saved, but the customer notification could not be sent.");
    } else {
      setMessage(`Gift card submission ${status}.`);
    }

    await loadRequests();
  }

  const visibleRequests = requests.filter(item =>
    filter === "all" ? true : item.status === filter
  );

  const pendingCount = requests.filter(
    item => item.status === "pending"
  ).length;

  return (
    <div>
      <div style={{
        background: "#14243d",
        color: "white",
        padding: 18,
        borderRadius: 14,
        marginBottom: 18
      }}>
        <h2 style={{ color: "#e6c477", marginTop: 0 }}>
          Gift Card Redemptions
        </h2>

        <p style={{ marginBottom: 0 }}>
          Review customer gift card codes and pictures.
        </p>

        <h3 style={{ marginBottom: 0 }}>
          {pendingCount} Pending Submission(s)
        </h3>
      </div>

      <div style={{
        display: "flex",
        gap: 8,
        flexWrap: "wrap",
        marginBottom: 18
      }}>
        {["all", "pending", "approved", "rejected"].map(value => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            style={{
              padding: "10px 14px",
              border: "none",
              borderRadius: 8,
              background: filter === value ? "#14243d" : "#e1e7ef",
              color: filter === value ? "#e6c477" : "#14243d",
              fontWeight: 700
            }}
          >
            {value.toUpperCase()}
          </button>
        ))}

        <button
          onClick={() => void loadRequests()}
          style={{
            padding: "10px 14px",
            border: "none",
            borderRadius: 8,
            background: "#c5a45b",
            color: "#14243d",
            fontWeight: 700
          }}
        >
          Refresh
        </button>
      </div>

      {error && (
        <p style={{
          background: "#ffe8e8",
          color: "#a32121",
          padding: 12,
          borderRadius: 8
        }}>
          {error}
        </p>
      )}

      {message && (
        <p style={{
          background: "#e5f6eb",
          color: "#176b39",
          padding: 12,
          borderRadius: 8
        }}>
          {message}
        </p>
      )}

      {loading && <p>Loading submissions...</p>}

      {!loading && visibleRequests.length === 0 && (
        <div style={{
          background: "white",
          padding: 20,
          borderRadius: 12
        }}>
          No gift card submissions found.
        </div>
      )}

      {visibleRequests.map(item => (
        <div key={item.id} style={{
          background: "white",
          border: "1px solid #e0e6ee",
          borderRadius: 14,
          padding: 17,
          marginBottom: 16,
          overflowWrap: "anywhere"
        }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 10,
            flexWrap: "wrap"
          }}>
            <h3 style={{ marginTop: 0 }}>
              {item.card_name}
            </h3>

            <strong style={{
              color: item.status === "approved"
                ? "#237547"
                : item.status === "rejected"
                  ? "#bd3945"
                  : "#b38328"
            }}>
              {item.status.toUpperCase()}
            </strong>
          </div>

          <p><strong>Customer:</strong> {item.customer_name}</p>
          <p><strong>Email:</strong> {item.customer_email}</p>
          <p>
            <strong>Submitted:</strong>{" "}
            {new Date(item.created_at).toLocaleString()}
          </p>

          {item.card_code && (
            <div style={{
              background: "#f1f4f8",
              padding: 13,
              borderRadius: 9,
              marginTop: 12
            }}>
              <strong>Gift Card Code</strong>
              <p style={{
                fontSize: 17,
                fontWeight: 700,
                marginBottom: 0,
                wordBreak: "break-all"
              }}>
                {item.card_code}
              </p>
            </div>
          )}

          {item.image_path && (
            <div style={{ marginTop: 14 }}>
              <strong>Gift Card Picture</strong>

              {item.image_url ? (
                <a
                  href={item.image_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src={item.image_url}
                    alt="Customer gift card"
                    style={{
                      display: "block",
                      width: "100%",
                      maxWidth: 420,
                      maxHeight: 350,
                      objectFit: "contain",
                      marginTop: 10,
                      borderRadius: 10,
                      border: "1px solid #dce2eb"
                    }}
                  />
                </a>
              ) : (
                <p>Picture unavailable. Refresh to try again.</p>
              )}
            </div>
          )}

          {item.admin_note && (
            <p>
              <strong>Previous admin note:</strong> {item.admin_note}
            </p>
          )}

          {item.status === "pending" && (
            <>
              <label style={{
                display: "block",
                fontWeight: 700,
                marginTop: 18
              }}>
                Review Note (Optional)
              </label>

              <textarea
                value={notes[item.id] || ""}
                onChange={e =>
                  setNotes(old => ({
                    ...old,
                    [item.id]: e.target.value
                  }))
                }
                placeholder="Write a note for the customer..."
                rows={3}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: 12,
                  border: "1px solid #d8e0eb",
                  borderRadius: 9,
                  marginTop: 8,
                  marginBottom: 12
                }}
              />

              <div style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap"
              }}>
                <button
                  disabled={busyId === item.id}
                  onClick={() => void reviewRequest(item, "approved")}
                  style={{
                    flex: 1,
                    minWidth: 120,
                    padding: 12,
                    border: "none",
                    borderRadius: 9,
                    background: "#237547",
                    color: "white",
                    fontWeight: 700
                  }}
                >
                  {busyId === item.id ? "Saving..." : "Approve"}
                </button>

                <button
                  disabled={busyId === item.id}
                  onClick={() => void reviewRequest(item, "rejected")}
                  style={{
                    flex: 1,
                    minWidth: 120,
                    padding: 12,
                    border: "none",
                    borderRadius: 9,
                    background: "#a8323e",
                    color: "white",
                    fontWeight: 700
                  }}
                >
                  {busyId === item.id ? "Saving..." : "Reject"}
                </button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
