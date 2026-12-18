
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type VerificationApplication = {
  id: string;
  customer_id: string;
  country: string;
  full_name: string;
  date_of_birth: string;
  residential_address: string;
  document_type: string;
  document_front_path: string;
  document_back_path: string | null;
  selfie_path: string;
  status: string;
  created_at: string;
  updated_at?: string;
};

type Preview = {
  front?: string;
  back?: string;
  selfie?: string;
};

const bucketName = "identity-verification-private";

export default function IdentityVerificationAdmin() {
  const [applications, setApplications] =
    useState<VerificationApplication[]>([]);
  const [previews, setPreviews] =
    useState<Record<string, Preview>>({});
  const [notes, setNotes] =
    useState<Record<string, string>>({});
  const [filter, setFilter] = useState("PENDING");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selected, setSelected] =
    useState<VerificationApplication | null>(null);

  const cardStyle: React.CSSProperties = {
    background: "linear-gradient(145deg,#192e49,#0c192c)",
    border: "1px solid rgba(216,181,108,0.22)",
    borderRadius: "16px",
    padding: "17px",
    marginBottom: "14px"
  };

  const buttonStyle: React.CSSProperties = {
    border: "1px solid #38516e",
    borderRadius: "10px",
    padding: "10px 14px",
    color: "#ffffff",
    background: "#1b3453",
    cursor: "pointer",
    fontWeight: 700
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #405673",
    background: "#091629",
    color: "#ffffff",
    marginTop: "9px",
    fontSize: "14px"
  };

  async function createPreview(path?: string | null) {
    if (!path) return "";

    const { data, error } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(path, 300);

    if (error) {
      throw new Error(error.message);
    }

    return data.signedUrl;
  }

  async function loadApplications() {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("identity_verification_applications")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const rows = (data || []) as VerificationApplication[];
      setApplications(rows);

      const previewResults: Record<string, Preview> = {};

      await Promise.all(
        rows.map(async application => {
          try {
            const [front, back, selfie] = await Promise.all([
              createPreview(application.document_front_path),
              createPreview(application.document_back_path),
              createPreview(application.selfie_path)
            ]);

            previewResults[application.id] = {
              front,
              back,
              selfie
            };
          } catch (previewError) {
            console.error(
              "Could not create verification preview:",
              previewError
            );
          }
        })
      );

      setPreviews(previewResults);
    } catch (err: any) {
      setError(err?.message || "Could not load verification applications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, []);

  async function reviewApplication(
    application: VerificationApplication,
    decision: "APPROVED" | "REJECTED"
  ) {
    const adminResult = await supabase.auth.getUser();
    const adminId = adminResult.data.user?.id;

    if (adminResult.error || !adminId) {
      setError("Your admin session has expired. Please sign in again.");
      return;
    }

    if (
      !window.confirm(
        `Are you sure you want to ${decision.toLowerCase()} this application?`
      )
    ) {
      return;
    }

    setProcessing(application.id);
    setError("");
    setMessage("");

    try {
      const { error: updateError } = await supabase
        .from("identity_verification_applications")
        .update({
          status: decision,
          updated_at: new Date().toISOString()
        })
        .eq("id", application.id);

      if (updateError) throw updateError;

      const { error: reviewError } = await supabase
        .from("identity_verification_reviews")
        .insert({
          application_id: application.id,
          admin_id: adminId,
          review_note: notes[application.id]?.trim() || null
        });

      if (reviewError) {
        setMessage(
          `Application status changed to ${decision}, but the review note could not be saved: ${reviewError.message}`
        );
      } else {
        setMessage(
          `Application successfully ${decision.toLowerCase()}.`
        );
      }

      setSelected(null);
      await loadApplications();
    } catch (err: any) {
      setError(err?.message || "The review could not be completed.");
    } finally {
      setProcessing("");
    }
  }

  const filteredApplications = applications.filter(application =>
    filter === "ALL"
      ? true
      : application.status?.toUpperCase() === filter
  );

  function formatDate(value: string) {
    return new Date(value).toLocaleString();
  }

  function DocumentPreview({
    label,
    url
  }: {
    label: string;
    url?: string;
  }) {
    const isPdf = url?.toLowerCase().includes(".pdf");

    return (
      <div style={{
        background: "#091629",
        border: "1px solid #344967",
        borderRadius: "12px",
        padding: "12px",
        minWidth: 0
      }}>
        <strong style={{
          color: "#e8c982",
          display: "block",
          marginBottom: "10px"
        }}>
          {label}
        </strong>

        {!url ? (
          <p style={{ color: "#a9bad1", fontSize: "13px" }}>
            No preview available.
          </p>
        ) : isPdf ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            style={{ color: "#83bdff" }}
          >
            Open PDF document
          </a>
        ) : (
          <a href={url} target="_blank" rel="noreferrer">
            <img
              src={url}
              alt={label}
              style={{
                width: "100%",
                maxHeight: "260px",
                objectFit: "contain",
                borderRadius: "8px",
                background: "#ffffff"
              }}
            />
          </a>
        )}

        {url && (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            style={{
              color: "#83bdff",
              display: "block",
              marginTop: "10px",
              fontSize: "12px"
            }}
          >
            Open full size
          </a>
        )}
      </div>
    );
  }

  return (
    <section style={{
      color: "#ffffff",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px",
        marginBottom: "18px"
      }}>
        <div>
          <h2 style={{
            color: "#f0d28d",
            fontSize: "23px",
            margin: "0 0 6px"
          }}>
            Identity Verification
          </h2>
          <p style={{
            color: "#a9bad1",
            fontSize: "13px",
            margin: 0
          }}>
            Review customer identity submissions.
          </p>
        </div>

        <button
          style={buttonStyle}
          onClick={loadApplications}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {error && (
        <div style={{
          padding: "12px",
          background: "#54232c",
          color: "#ffd5d9",
          borderRadius: "10px",
          marginBottom: "14px"
        }}>
          {error}
        </div>
      )}

      {message && (
        <div style={{
          padding: "12px",
          background: "#173f37",
          color: "#a9f0d3",
          borderRadius: "10px",
          marginBottom: "14px"
        }}>
          {message}
        </div>
      )}

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,minmax(0,1fr))",
        gap: "9px",
        marginBottom: "18px"
      }}>
        {[
          {
            label: "Pending",
            value: applications.filter(a => a.status === "PENDING").length
          },
          {
            label: "Approved",
            value: applications.filter(a => a.status === "APPROVED").length
          },
          {
            label: "Rejected",
            value: applications.filter(a => a.status === "REJECTED").length
          }
        ].map(item => (
          <div key={item.label} style={{
            ...cardStyle,
            padding: "13px 9px",
            margin: 0,
            textAlign: "center"
          }}>
            <div style={{
              color: "#a9bad1",
              fontSize: "11px"
            }}>
              {item.label}
            </div>
            <strong style={{
              display: "block",
              color: "#f0d28d",
              fontSize: "24px",
              marginTop: "7px"
            }}>
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      <div style={{
        display: "flex",
        gap: "8px",
        flexWrap: "wrap",
        marginBottom: "16px"
      }}>
        {["PENDING", "APPROVED", "REJECTED", "ALL"].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            style={{
              ...buttonStyle,
              background: filter === status ? "#b88739" : "#152943",
              color: filter === status ? "#142238" : "#ffffff"
            }}
          >
            {status === "ALL" ? "All Applications" : status}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={cardStyle}>Loading applications...</div>
      ) : filteredApplications.length === 0 ? (
        <div style={cardStyle}>
          <p style={{ color: "#a9bad1" }}>
            No {filter === "ALL" ? "" : filter.toLowerCase()} applications found.
          </p>
        </div>
      ) : (
        filteredApplications.map(application => (
          <div key={application.id} style={cardStyle}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap"
            }}>
              <div>
                <strong style={{ fontSize: "16px" }}>
                  {application.full_name}
                </strong>
                <p style={{
                  color: "#a9bad1",
                  fontSize: "12px",
                  margin: "6px 0"
                }}>
                  {application.country} · {application.document_type}
                </p>
                <p style={{
                  color: "#a9bad1",
                  fontSize: "11px",
                  margin: 0
                }}>
                  Submitted: {formatDate(application.created_at)}
                </p>
              </div>

              <span style={{
                alignSelf: "flex-start",
                padding: "7px 11px",
                borderRadius: "20px",
                background:
                  application.status === "APPROVED" ? "#174b39" :
                  application.status === "REJECTED" ? "#572832" : "#59451e",
                color:
                  application.status === "APPROVED" ? "#91edbd" :
                  application.status === "REJECTED" ? "#ffabb3" : "#f4d68f",
                fontSize: "11px",
                fontWeight: 800
              }}>
                {application.status}
              </span>
            </div>

            <button
              style={{
                ...buttonStyle,
                marginTop: "14px",
                width: "100%"
              }}
              onClick={() => setSelected(application)}
            >
              View Application →
            </button>
          </div>
        ))
      )}

      {selected && (
        <div style={{
          position: "fixed",
          inset: 0,
          zIndex: 10000,
          background: "rgba(0,0,0,0.88)",
          overflowY: "auto",
          padding: "16px",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start"
        }}>
          <div style={{
            width: "100%",
            maxWidth: "720px",
            background: "#10223a",
            border: "1px solid rgba(216,181,108,0.35)",
            borderRadius: "17px",
            padding: "18px",
            margin: "12px 0 30px"
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px"
            }}>
              <h2 style={{
                color: "#f0d28d",
                fontSize: "20px",
                margin: 0
              }}>
                Application Details
              </h2>

              <button
                style={buttonStyle}
                onClick={() => setSelected(null)}
              >
                ✕ Close
              </button>
            </div>

            <div style={{
              ...cardStyle,
              marginTop: "18px"
            }}>
              {[
                ["Full name", selected.full_name],
                ["Date of birth", selected.date_of_birth],
                ["Country", selected.country],
                ["Residential address", selected.residential_address],
                ["Document type", selected.document_type],
                ["Customer ID", selected.customer_id],
                ["Application ID", selected.id],
                ["Submitted", formatDate(selected.created_at)],
                ["Status", selected.status]
              ].map(([label, value]) => (
                <div key={label} style={{
                  marginBottom: "13px",
                  overflowWrap: "anywhere"
                }}>
                  <small style={{ color: "#a9bad1" }}>
                    {label}
                  </small>
                  <div style={{ marginTop: "4px", fontSize: "14px" }}>
                    {value || "Not provided"}
                  </div>
                </div>
              ))}
            </div>

            <h3 style={{ color: "#f0d28d" }}>
              Submitted Documents
            </h3>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))",
              gap: "12px"
            }}>
              <DocumentPreview
                label="Document Front"
                url={previews[selected.id]?.front}
              />

              <DocumentPreview
                label="Document Back"
                url={previews[selected.id]?.back}
              />

              <DocumentPreview
                label="Live Selfie"
                url={previews[selected.id]?.selfie}
              />
            </div>

            {selected.status === "PENDING" ? (
              <div style={{ marginTop: "20px" }}>
                <label style={{
                  color: "#e8c982",
                  fontWeight: 700
                }}>
                  Admin Review Note
                </label>

                <textarea
                  style={{
                    ...inputStyle,
                    minHeight: "105px",
                    resize: "vertical"
                  }}
                  placeholder="Enter an optional review note..."
                  value={notes[selected.id] || ""}
                  onChange={event =>
                    setNotes(old => ({
                      ...old,
                      [selected.id]: event.target.value
                    }))
                  }
                />

                <div style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginTop: "14px"
                }}>
                  <button
                    disabled={processing === selected.id}
                    onClick={() =>
                      reviewApplication(selected, "APPROVED")
                    }
                    style={{
                      ...buttonStyle,
                      flex: 1,
                      minWidth: "130px",
                      background: "#176b49",
                      borderColor: "#2a9a6c"
                    }}
                  >
                    {processing === selected.id ? "Processing..." : "✓ Approve"}
                  </button>

                  <button
                    disabled={processing === selected.id}
                    onClick={() =>
                      reviewApplication(selected, "REJECTED")
                    }
                    style={{
                      ...buttonStyle,
                      flex: 1,
                      minWidth: "130px",
                      background: "#8b2938",
                      borderColor: "#c34b5b"
                    }}
                  >
                    {processing === selected.id ? "Processing..." : "✕ Reject"}
                  </button>
                </div>
              </div>
            ) : (
              <p style={{
                color: "#a9bad1",
                marginTop: "20px"
              }}>
                This application has already been reviewed.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
