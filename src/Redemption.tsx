import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type RedemptionProps = {
  user: any;
  onBack: () => void;
};

type RedemptionRequest = {
  id: string;
  card_name: string;
  status: string;
  admin_note: string | null;
  created_at: string;
};

export default function Redemption({ user, onBack }: RedemptionProps) {
  const [cardName, setCardName] = useState("");
  const [cardCode, setCardCode] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [requests, setRequests] = useState<RedemptionRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadRequests() {
    const { data, error } = await supabase
      .from("redemption_requests")
      .select("id, card_name, status, admin_note, created_at")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false });

    if (!error) setRequests(data || []);
  }

  useEffect(() => {
    loadRequests();
  }, [user.id]);

  async function submitCard() {
    setMessage("");
    setError("");

    if (!cardName.trim()) {
      setError("Please enter the gift card name.");
      return;
    }

    if (!cardCode.trim() && !file) {
      setError("Enter your gift card code or upload a card picture.");
      return;
    }

    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("Please upload a valid image.");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("Image size must not exceed 5MB.");
        return;
      }
    }

    setLoading(true);

    let imagePath: string | null = null;

    try {
      if (file) {
        const extension = file.name.split(".").pop() || "jpg";
        imagePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("redemption-cards")
          .upload(imagePath, file);

        if (uploadError) throw uploadError;
      }

      const { error: insertError } = await supabase
        .from("redemption_requests")
        .insert({
          customer_id: user.id,
          card_name: cardName.trim(),
          card_code: cardCode.trim() || null,
          image_path: imagePath,
          status: "pending",
        });

      if (insertError) {
        if (imagePath) {
          await supabase.storage
            .from("redemption-cards")
            .remove([imagePath]);
        }
        throw insertError;
      }

      setCardName("");
      setCardCode("");
      setFile(null);
      setMessage("Your gift card has been submitted successfully.");
      await loadRequests();
    } catch (err: any) {
      setError(err.message || "Unable to submit gift card. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  const getStatusStyle = (status: string) => {
    const value = status.toLowerCase();

    if (value === "approved") {
      return { color: "#168653", background: "#e8f7ef" };
    }

    if (value === "rejected") {
      return { color: "#c43d3d", background: "#fff0f0" };
    }

    return { color: "#a07832", background: "#fff6e4" };
  };

  return (
    <div className="wb-redemption-page">
      <style>{`
        .wb-redemption-page {
          width: 100%;
          max-width: 760px;
          margin: 0 auto;
          padding: 18px 15px 40px;
          color: #17243b;
          font-family: Arial, Helvetica, sans-serif;
        }

        .wb-redemption-back {
          border: 0;
          background: transparent;
          color: #263b5c;
          font-size: 14px;
          font-weight: 700;
          padding: 9px 0;
          margin-bottom: 14px;
          cursor: pointer;
        }

        .wb-redemption-hero {
          background: linear-gradient(135deg, #101f3d, #1d355d);
          border: 1px solid #344968;
          border-radius: 20px;
          padding: 25px 21px;
          color: white;
          margin-bottom: 20px;
          box-shadow: 0 9px 24px rgba(16, 31, 61, .13);
        }

        .wb-redemption-hero-icon {
          width: 49px;
          height: 49px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 15px;
          background: rgba(210, 176, 105, .16);
          border: 1px solid rgba(210, 176, 105, .45);
          font-size: 25px;
          margin-bottom: 15px;
        }

        .wb-redemption-hero h2 {
          margin: 0 0 8px;
          font-size: 21px;
          font-weight: 700;
          letter-spacing: -.3px;
        }

        .wb-redemption-hero p {
          margin: 0;
          color: #d5deec;
          font-size: 14px;
          line-height: 1.6;
        }

        .wb-redemption-card {
          background: #fff;
          border: 1px solid #e5eaf1;
          border-radius: 19px;
          padding: 21px 18px;
          margin-bottom: 19px;
          box-shadow: 0 5px 18px rgba(24, 43, 72, .045);
        }

        .wb-redemption-card h3 {
          font-size: 17px;
          color: #172b4d;
          margin: 0 0 19px;
          font-weight: 700;
        }

        .wb-redemption-field {
          margin-bottom: 17px;
        }

        .wb-redemption-field label {
          display: block;
          font-size: 13px;
          font-weight: 700;
          color: #34445e;
          margin-bottom: 8px;
        }

        .wb-redemption-field input {
          width: 100%;
          min-height: 48px;
          border: 1px solid #dce3ed;
          background: #f9fbfd;
          border-radius: 11px;
          padding: 12px 13px;
          font-size: 14px;
          color: #17243b;
          outline: none;
          box-sizing: border-box;
        }

        .wb-redemption-field input:focus {
          border-color: #b99450;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(185, 148, 80, .12);
        }

        .wb-redemption-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 18px 0;
          color: #8792a3;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .wb-redemption-divider::before,
        .wb-redemption-divider::after {
          content: "";
          height: 1px;
          flex: 1;
          background: #e8edf3;
        }

        .wb-redemption-upload {
          border: 1.5px dashed #c5cfdd;
          border-radius: 13px;
          padding: 17px 13px;
          background: #f8fafd;
        }

        .wb-redemption-upload input {
          width: 100%;
          font-size: 13px;
          color: #56647a;
        }

        .wb-redemption-upload small {
          display: block;
          color: #8792a3;
          font-size: 12px;
          line-height: 1.5;
          margin-top: 9px;
        }

        .wb-redemption-note {
          background: #f6f8fb;
          border-left: 3px solid #c5a15d;
          border-radius: 7px;
          padding: 12px;
          color: #647187;
          font-size: 12px;
          line-height: 1.6;
          margin: 17px 0;
        }

        .wb-redemption-message {
          padding: 12px;
          border-radius: 10px;
          font-size: 13px;
          margin-bottom: 14px;
          line-height: 1.5;
        }

        .wb-redemption-success {
          color: #147849;
          background: #eaf7ef;
        }

        .wb-redemption-error {
          color: #b83232;
          background: #fff0f0;
        }

        .wb-redemption-submit {
          width: 100%;
          min-height: 49px;
          border: 0;
          border-radius: 12px;
          color: #fff;
          background: linear-gradient(110deg, #142747, #263f65);
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 5px 13px rgba(20, 39, 71, .16);
        }

        .wb-redemption-submit:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .wb-redemption-history {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 15px;
        }

        .wb-redemption-history h3 {
          margin: 0;
        }

        .wb-redemption-count {
          background: #f2f5f9;
          color: #53647e;
          border-radius: 20px;
          padding: 5px 10px;
          font-size: 11px;
          font-weight: 700;
        }

        .wb-redemption-item {
          border: 1px solid #e8edf3;
          border-radius: 13px;
          padding: 14px;
          margin-top: 11px;
          background: #fff;
        }

        .wb-redemption-item-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .wb-redemption-item strong {
          color: #1b2d4b;
          font-size: 14px;
        }

        .wb-redemption-status {
          border-radius: 20px;
          padding: 5px 9px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .wb-redemption-date {
          display: block;
          color: #8a95a5;
          font-size: 11px;
          margin-top: 9px;
        }

        .wb-redemption-admin-note {
          margin-top: 11px;
          padding: 10px;
          border-radius: 8px;
          background: #f6f8fb;
          color: #58677d;
          font-size: 12px;
          line-height: 1.5;
        }

        .wb-redemption-empty {
          text-align: center;
          padding: 25px 12px;
          color: #7e8a9c;
          font-size: 13px;
          line-height: 1.6;
        }

        @media (max-width: 480px) {
          .wb-redemption-page {
            padding: 12px 12px 30px;
          }

          .wb-redemption-hero {
            padding: 22px 18px;
          }

          .wb-redemption-card {
            padding: 18px 15px;
          }
        }
      `}</style>

      <button className="wb-redemption-back" onClick={onBack}>
        ← Back
      </button>

      <section className="wb-redemption-hero">
        <div className="wb-redemption-hero-icon">🎁</div>
        <h2>Redeem Gift Card</h2>
        <p>
          Submit your gift card code or card picture for administrator review.
        </p>
      </section>

      <section className="wb-redemption-card">
        <h3>Gift Card Details</h3>

        <div className="wb-redemption-field">
          <label>Gift Card Name</label>
          <input
            type="text"
            placeholder="e.g. Amazon, Apple, Google Play"
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
          />
        </div>

        <div className="wb-redemption-field">
          <label>Gift Card Code</label>
          <input
            type="text"
            placeholder="Enter your gift card code"
            value={cardCode}
            onChange={(e) => setCardCode(e.target.value)}
          />
        </div>

        <div className="wb-redemption-divider">OR UPLOAD A PICTURE</div>

        <div className="wb-redemption-field">
          <label>Card Picture</label>
          <div className="wb-redemption-upload">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <small>
              {file ? `Selected: ${file.name}` : "Maximum image size: 5MB."}
            </small>
          </div>
        </div>

        <div className="wb-redemption-note">
          Submit only gift cards that you own. Your submission will remain
          pending until an administrator reviews it.
        </div>

        {message && (
          <div className="wb-redemption-message wb-redemption-success">
            {message}
          </div>
        )}

        {error && (
          <div className="wb-redemption-message wb-redemption-error">
            {error}
          </div>
        )}

        <button
          className="wb-redemption-submit"
          onClick={submitCard}
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit Gift Card"}
        </button>
      </section>

      <section className="wb-redemption-card">
        <div className="wb-redemption-history">
          <h3>My Submissions</h3>
          <span className="wb-redemption-count">
            {requests.length} {requests.length === 1 ? "submission" : "submissions"}
          </span>
        </div>

        {requests.length === 0 ? (
          <div className="wb-redemption-empty">
            <div style={{ fontSize: 27, marginBottom: 8 }}>🎁</div>
            You have not submitted any gift cards yet.
          </div>
        ) : (
          requests.map((request) => (
            <div className="wb-redemption-item" key={request.id}>
              <div className="wb-redemption-item-top">
                <strong>{request.card_name}</strong>
                <span
                  className="wb-redemption-status"
                  style={getStatusStyle(request.status)}
                >
                  {request.status}
                </span>
              </div>

              <span className="wb-redemption-date">
                {new Date(request.created_at).toLocaleString()}
              </span>

              {request.admin_note && (
                <div className="wb-redemption-admin-note">
                  {request.admin_note}
                </div>
              )}
            </div>
          ))
        )}
      </section>
    </div>
  );
}