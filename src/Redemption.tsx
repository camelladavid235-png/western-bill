
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type Props = {
  user: any;
  onBack: () => void;
};

export default function Redemption({ user, onBack }: Props) {
  const [cardName, setCardName] = useState("");
  const [cardCode, setCardCode] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadRequests() {
    const { data, error } = await supabase
      .from("redemption_requests")
      .select("id, card_name, status, admin_note, created_at")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setRequests(data || []);
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function submitCard() {
    setError("");
    setMessage("");

    if (!cardName.trim()) {
      setError("Enter the gift card name.");
      return;
    }

    if (!cardCode.trim() && !file) {
      setError("Enter a card code or upload a card picture.");
      return;
    }

    if (file && !file.type.startsWith("image/")) {
      setError("Please select an image.");
      return;
    }

    if (file && file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      return;
    }

    setLoading(true);

    let imagePath: string | null = null;

    if (file) {
      const extension = file.type.split("/")[1] || "jpg";
      imagePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("redemption-cards")
        .upload(imagePath, file, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) {
        setError(uploadError.message);
        setLoading(false);
        return;
      }
    }

    const { error: insertError } = await supabase
      .from("redemption_requests")
      .insert({
        customer_id: user.id,
        card_name: cardName.trim(),
        card_code: cardCode.trim() || null,
        image_path: imagePath,
        status: "pending"
      });

    if (insertError) {
      if (imagePath) {
        await supabase.storage
          .from("redemption-cards")
          .remove([imagePath]);
      }

      setError(insertError.message);
      setLoading(false);
      return;
    }

    setCardName("");
    setCardCode("");
    setFile(null);
    setMessage("Your gift card has been submitted for review.");
    setLoading(false);
    await loadRequests();
  }

  return (
    <div style={{
      maxWidth: 760,
      margin: "auto",
      padding: "22px 15px 100px",
      color: "var(--text-color, #14243d)"
    }}>
      <button onClick={onBack} style={{
        border: "none",
        background: "transparent",
        fontWeight: 700,
        padding: "10px 0",
        color: "inherit"
      }}>
        ← Back to Settings
      </button>

      <div style={{
        padding: 23,
        borderRadius: 20,
        background: "linear-gradient(135deg,#071b3a,#174575)",
        color: "white",
        border: "1px solid #d8ad55",
        marginBottom: 20
      }}>
        <div style={{ fontSize: 32 }}>🎁</div>
        <h2 style={{ color: "white", marginBottom: 7 }}>
          Redeem Gift Card
        </h2>
        <p style={{ color: "#dce6f5", margin: 0 }}>
          Submit your gift card code or card picture for administrator review.
        </p>
      </div>

      <div style={{
        background: "var(--card-bg, white)",
        borderRadius: 17,
        padding: 19,
        boxShadow: "0 5px 18px rgba(7,20,38,0.06)"
      }}>
        <label>Gift Card Name</label>
        <input
          value={cardName}
          onChange={e => setCardName(e.target.value)}
          placeholder="e.g. Amazon, Apple, Google Play"
          style={inputStyle}
        />

        <label>Gift Card Code</label>
        <input
          value={cardCode}
          onChange={e => setCardCode(e.target.value)}
          placeholder="Enter your gift card code"
          style={inputStyle}
        />

        <div style={{
          textAlign: "center",
          margin: "10px 0",
          color: "#8793a4"
        }}>
          OR UPLOAD A PICTURE
        </div>

        <label>Card Picture</label>
        <input
          type="file"
          accept="image/*"
          onChange={e => setFile(e.target.files?.[0] || null)}
          style={{ ...inputStyle, padding: 10 }}
        />

        {file && (
          <p style={{ fontSize: 13 }}>
            Selected: {file.name}
          </p>
        )}

        <p style={{
          fontSize: 12,
          color: "#8a94a5",
          lineHeight: 1.6
        }}>
          Maximum image size: 5MB. Submit only cards you own. Your submission
          will remain pending until an administrator reviews it.
        </p>

        {error && (
          <p style={{ color: "#c03945" }}>{error}</p>
        )}

        {message && (
          <p style={{ color: "#237547" }}>{message}</p>
        )}

        <button
          onClick={submitCard}
          disabled={loading}
          style={{
            width: "100%",
            padding: 14,
            border: "none",
            borderRadius: 11,
            background: "#142f52",
            color: "#f1cf83",
            fontWeight: 800,
            marginTop: 10
          }}
        >
          {loading ? "Submitting..." : "Submit Gift Card"}
        </button>
      </div>

      <h3 style={{ marginTop: 28 }}>My Submissions</h3>

      {requests.length === 0 && (
        <p style={{ color: "#8793a4" }}>
          You have not submitted any gift cards yet.
        </p>
      )}

      {requests.map(item => (
        <div key={item.id} style={{
          background: "var(--card-bg, white)",
          padding: 16,
          borderRadius: 14,
          marginBottom: 12,
          border: "1px solid #e5eaf1"
        }}>
          <strong>{item.card_name}</strong>

          <p style={{ margin: "8px 0" }}>
            Status: <strong style={{
              color: item.status === "approved"
                ? "#237547"
                : item.status === "rejected"
                  ? "#bd3945"
                  : "#b38328"
            }}>
              {item.status.toUpperCase()}
            </strong>
          </p>

          {item.admin_note && (
            <p>Admin note: {item.admin_note}</p>
          )}

          <small style={{ color: "#8793a4" }}>
            {new Date(item.created_at).toLocaleString()}
          </small>
        </div>
      ))}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: 13,
  border: "1px solid #d8e0eb",
  borderRadius: 10,
  marginTop: 8,
  marginBottom: 17,
  boxSizing: "border-box"
};
        
