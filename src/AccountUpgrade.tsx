
import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { supabase } from "./supabase";

type Props = {
  user: any;
  profile: any;
  country?: string;
};

type Application = {
  id: string;
  upgrade_tier: string;
  full_name: string;
  status: string;
  service_fee: number | null;
  service_fee_currency: string | null;
  admin_note: string | null;
  selfie_path: string | null;
  signature_path: string | null;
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

const receivingAddress =
  "bc1qq2wl8t9w8w37tucvvnn4sukju52x4p56z2mxu";

export default function AccountUpgrade({
  user,
  profile,
  country = "Nigeria"
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStream = useRef<MediaStream | null>(null);
  const signatureCanvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  const [tier, setTier] = useState("GOLD");
const currentTier = String(profile?.account_tier || "STANDARD").toUpperCase();
const alreadyUpgraded = currentTier === "GOLD" || currentTier === "PLATINUM";
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("");
  const [residentialAddress, setResidentialAddress] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [reason, setReason] = useState("");

  const [selfie, setSelfie] = useState<Blob | null>(null);
  const [signature, setSignature] = useState<Blob | null>(null);
  const [cameraMessage, setCameraMessage] = useState("");
  const [applications, setApplications] = useState<Application[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [txids, setTxids] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void loadApplications();

    return () => {
      cameraStream.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  async function loadApplications() {
    if (!user?.id) return;

    const [appResult, paymentResult] = await Promise.all([
      supabase
        .from("account_upgrade_applications")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false }),

      supabase
        .from("account_upgrade_payments")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false })
    ]);

    if (appResult.error) {
      setError(appResult.error.message);
      return;
    }

    if (paymentResult.error) {
      setError(paymentResult.error.message);
      return;
    }

    setApplications((appResult.data || []) as Application[]);
    setPayments((paymentResult.data || []) as Payment[]);
  }

  async function startCamera() {
    setError("");
    setCameraMessage("");

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Camera access is unavailable. Open Western Bill using a secure HTTPS connection."
        );
      }

      cameraStream.current?.getTracks().forEach(track => track.stop());

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });

      cameraStream.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraMessage("Camera is ready.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to access the camera."
      );
    }
  }

  function captureSelfie() {
    const video = videoRef.current;

    if (!video || !video.videoWidth) {
      setError("Start the camera before taking your selfie.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setError("Unable to capture selfie.");
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(blob => {
      if (!blob) {
        setError("Unable to create selfie image.");
        return;
      }

      setSelfie(blob);
      setCameraMessage("Selfie captured successfully.");
      cameraStream.current?.getTracks().forEach(track => track.stop());
      cameraStream.current = null;

      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }, "image/jpeg", 0.9);
  }

  function startDrawing(event: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = signatureCanvas.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) return;

    drawing.current = true;
    canvas.setPointerCapture(event.pointerId);

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;

    context.beginPath();
    context.moveTo(x, y);
  }

  function drawSignature(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;

    const canvas = signatureCanvas.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) return;

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;

    context.lineWidth = 3;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#173451";
    context.lineTo(x, y);
    context.stroke();
  }

  function stopDrawing() {
    drawing.current = false;
    const canvas = signatureCanvas.current;
    canvas?.getContext("2d")?.closePath();
  }

  function clearSignature() {
    const canvas = signatureCanvas.current;
    const context = canvas?.getContext("2d");

    if (canvas && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
    }

    setSignature(null);
  }

  function saveSignature() {
    const canvas = signatureCanvas.current;

    if (!canvas) return;

    canvas.toBlob(blob => {
      if (blob) {
        setSignature(blob);
        setMessage("Signature saved.");
      }
    }, "image/png");
  }

  async function submitApplication() {
    setError("");
    setMessage("");

    if (!user?.id) {
      setError("Please sign in again.");
      return;
    }
if (alreadyUpgraded) {
  setError("Your account already has an upgraded membership. You cannot request another upgrade.");
  return;
}

    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !residentialAddress.trim() ||
      !dateOfBirth
    ) {
      setError("Please complete all required personal details.");
      return;
    }

    if (!selfie) {
      setError("Please capture your live selfie.");
      return;
    }

    if (!signature) {
      setError("Please draw and save your signature.");
      return;
    }

    setLoading(true);

    try {
      const { data: application, error: insertError } = await supabase
        .from("account_upgrade_applications")
        .insert({
          customer_id: user.id,
          upgrade_tier: tier,
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          country,
          residential_address: residentialAddress.trim(),
          date_of_birth: dateOfBirth,
          reason: reason.trim() || null,
          status: "PENDING"
        })
        .select("*")
        .single();

      if (insertError || !application) {
        throw new Error(insertError?.message || "Application could not be created.");
      }

      const selfiePath =
        `${user.id}/${application.id}/selfie.jpg`;

      const signaturePath =
        `${user.id}/${application.id}/signature.png`;

      const { error: selfieError } = await supabase.storage
        .from("account-upgrade-documents")
        .upload(selfiePath, selfie, {
          contentType: "image/jpeg",
          upsert: false
        });

      if (selfieError) throw selfieError;

      const { error: signatureError } = await supabase.storage
        .from("account-upgrade-documents")
        .upload(signaturePath, signature, {
          contentType: "image/png",
          upsert: false
        });

      if (signatureError) throw signatureError;

      const { error: saveError } = await supabase.rpc(
        "save_account_upgrade_documents",
        {
          p_application_id: application.id,
          p_selfie_path: selfiePath,
          p_signature_path: signaturePath
        }
      );

      if (saveError) throw saveError;

      setMessage("Your upgrade application has been submitted successfully.");
      setSelfie(null);
      setSignature(null);
      setResidentialAddress("");
      setPhone("");
      setDateOfBirth("");
      setReason("");

      clearSignature();
      await loadApplications();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit application."
      );
    } finally {
      setLoading(false);
    }
  }

  async function submitUpgradePayment(application: Application) {
    setError("");
    setMessage("");

    const txid = (txids[application.id] || "").trim().toLowerCase();

    if (!application.service_fee || application.service_fee <= 0) {
      setError("The administrator has not set your service fee yet.");
      return;
    }

    if (!/^[a-f0-9]{64}$/.test(txid)) {
      setError("Enter a valid 64-character Bitcoin transaction ID.");
      return;
    }

    const existingPayment = payments.find(
      payment => payment.application_id === application.id
    );

    if (existingPayment) {
      setError("A payment has already been submitted for this application.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from("account_upgrade_payments")
        .insert({
          application_id: application.id,
          customer_id: user.id,
          amount: application.service_fee,
          currency: application.service_fee_currency,
          bitcoin_txid: txid,
          status: "PENDING"
        });

      if (error) throw error;

      setMessage("Bitcoin payment reference submitted for verification.");
      setTxids(old => ({ ...old, [application.id]: "" }));
      await loadApplications();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit payment."
      );
    } finally {
      setLoading(false);
    }
  }

  async function viewDocument(path: string | null) {
    if (!path) return;

    const { data, error } = await supabase.storage
      .from("account-upgrade-documents")
      .createSignedUrl(path, 300);

    if (error || !data?.signedUrl) {
      setError(error?.message || "Unable to open document.");
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  const card: React.CSSProperties = {
    background: "#fff",
    border: "1px solid #dce6f0",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    color: "#173451"
  };

  const input: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: 13,
    marginTop: 6,
    marginBottom: 13,
    border: "1px solid #cbd8e6",
    borderRadius: 9,
    color: "#173451",
    background: "#fbfdff",
    fontSize: 15
  };

  const button: React.CSSProperties = {
    width: "100%",
    padding: 13,
    border: 0,
    borderRadius: 10,
    background: "#1769aa",
    color: "#fff",
    fontWeight: 700,
    marginTop: 9,
    cursor: "pointer"
  };

  return (
    <div className="wb-account-upgrade-page" style={{
      maxWidth: 680,
      margin: "0 auto",
      padding: 16,
      color: "#173451",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{
        background: "linear-gradient(135deg,#0B2545,#1769aa)",
        color: "#fff",
        borderRadius: 18,
        padding: 23,
        marginBottom: 18
      }}>
        <h2 style={{ marginTop: 0 }}>Account Upgrade Centre</h2>
        <p style={{ marginBottom: 0 }}>
          Apply for a Western Bill Gold or Platinum membership.
        </p>
      </div>

            {!alreadyUpgraded && (
        <>

      <div style={card}>
        <h3>Choose Your Membership</h3>

        {["GOLD", "PLATINUM"].map(option => (
          <button
            key={option}
            type="button"
            onClick={() => setTier(option)}
            style={{
              ...button,
              background: tier === option ? "#d8b56c" : "#eef4fa",
              color: tier === option ? "#102b49" : "#173451",
              border: "1px solid #dce6f0"
            }}
          >
            {option === "GOLD" ? "🥇 Gold Membership" : "💎 Platinum Membership"}
            {tier === option ? " — Selected" : ""}
          </button>
        ))}
      </div>

      <div style={card}>
        <h3>Personal Information</h3>

        <label>Full name *</label>
        <input style={input} value={fullName}
          onChange={e => setFullName(e.target.value)} />

        <label>Email address *</label>
        <input style={input} type="email" value={email}
          onChange={e => setEmail(e.target.value)} />

        <label>Phone number *</label>
        <input style={input} value={phone}
          onChange={e => setPhone(e.target.value)}
          placeholder="Enter phone number" />

        <label>Residential address *</label>
        <textarea
          style={{ ...input, minHeight: 80 }}
          value={residentialAddress}
          onChange={e => setResidentialAddress(e.target.value)}
        />

        <label>Date of birth *</label>
        <input style={input} type="date" value={dateOfBirth}
          onChange={e => setDateOfBirth(e.target.value)} />

        <label>Reason for upgrading (optional)</label>
        <textarea
          style={{ ...input, minHeight: 75 }}
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="Tell us why you want to upgrade"
        />
      </div>

      <div style={card}>
        <h3>Live Selfie Capture</h3>
        <p style={{ color: "#718096", fontSize: 13 }}>
          Allow camera access and take a current photo of yourself.
        </p>

        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: "100%",
            maxHeight: 320,
            background: "#101d30",
            borderRadius: 12
          }}
        />

        <button type="button" style={button} onClick={startCamera}>
          Open Front Camera
        </button>

        <button type="button" style={{
          ...button,
          background: "#d8b56c",
          color: "#102b49"
        }} onClick={captureSelfie}>
          Capture Selfie
        </button>

        {selfie && (
          <p style={{ color: "#23875b", fontWeight: 700 }}>
            Selfie captured and ready.
          </p>
        )}

        {cameraMessage && <p>{cameraMessage}</p>}
      </div>

      <div style={card}>
        <h3>Your Signature</h3>
        <p style={{ color: "#718096", fontSize: 13 }}>
          Sign inside the box using your finger.
        </p>

        <canvas
          ref={signatureCanvas}
          width={560}
          height={180}
          onPointerDown={startDrawing}
          onPointerMove={drawSignature}
          onPointerUp={stopDrawing}
          onPointerCancel={stopDrawing}
          onPointerLeave={stopDrawing}
          style={{
            width: "100%",
            height: 180,
            border: "1px solid #b9c9d9",
            borderRadius: 10,
            background: "#fbfdff",
            touchAction: "none"
          }}
        />

        <button type="button" style={button} onClick={saveSignature}>
          Save Signature
        </button>

        <button type="button" style={{
          ...button,
          background: "#e8edf3",
          color: "#173451"
        }} onClick={clearSignature}>
          Clear Signature
        </button>

        {signature && (
          <p style={{ color: "#23875b", fontWeight: 700 }}>
            Signature saved.
          </p>
        )}
      </div>

      <div style={card}>
        <h3>Submit Upgrade Application</h3>
        <p style={{ color: "#718096", fontSize: 13 }}>
          Your selfie and signature are stored privately for application review.
          They are used for this membership application.
        </p>

        <button
          type="button"
          style={{ ...button, background: "#d8b56c", color: "#102b49" }}
          disabled={loading}
          onClick={submitApplication}
        >
          {loading ? "Submitting..." : "Submit Application"}
                </button>
            </div>
        </>
      )}

            {alreadyUpgraded && (
        <div style={{
          background: currentTier === "PLATINUM"
            ? "linear-gradient(135deg,#343b48,#77818f,#d4d9df)"
            : "linear-gradient(135deg,#62420f,#b88932,#e6ca83)",
          color: "#fff",
          borderRadius: 20,
          padding: 28,
          textAlign: "center",
          boxShadow: "0 12px 28px rgba(0,0,0,0.18)",
          marginBottom: 22
        }}>
          <div style={{ fontSize: 38 }}>
            {currentTier === "PLATINUM" ? "💎" : "👑"}
          </div>
          <h2 style={{ letterSpacing: 2 }}>WESTERN BILL</h2>
          <h1 style={{ fontSize: 27, letterSpacing: 2 }}>
            {currentTier} MEMBER
          </h1>
          <p style={{ fontWeight: 600 }}>
            PREMIUM PERSONAL BANKING
          </p>
          <p style={{
            border: "1px solid rgba(255,255,255,0.5)",
            borderRadius: 30,
            padding: 10,
            display: "inline-block"
          }}>
            ✓ ACTIVE MEMBERSHIP
          </p>
        </div>
      )}

      {error && (

      
        <p style={{ color: "#b42332", fontWeight: 600 }}>{error}</p>
      )}

      {message && (
        <p style={{ color: "#23875b", fontWeight: 600 }}>{message}</p>
      )}

{!alreadyUpgraded && (
  <>

      <h3 style={{ marginTop: 25 }}>My Upgrade Applications</h3>

      {applications.length === 0 && (
        <div style={card}>You have not submitted an upgrade application.</div>
      )}

      {applications.map(application => {
        const payment = payments.find(
          item => item.application_id === application.id
        );

        return (
          <div key={application.id} style={card}>
            <h3>{application.upgrade_tier} Membership</h3>
            <p>Application status: <strong>{application.status}</strong></p>
            <p>
              Submitted: {new Date(application.created_at).toLocaleString()}
            </p>

            <p>
              Service fee:{" "}
              {application.service_fee
                ? `${application.service_fee_currency} ${application.service_fee}`
                : "Awaiting administrator fee"}
            </p>

            <button
              type="button"
              style={button}
              onClick={() => viewDocument(application.selfie_path)}
            >
              View My Selfie
            </button>

            <button
              type="button"
              style={button}
              onClick={() => viewDocument(application.signature_path)}
            >
              View My Signature
            </button>

            {application.admin_note && (
              <p>Administrator note: {application.admin_note}</p>
            )}

            {application.status === "PENDING" &&
              application.service_fee &&
              !payment && (
                <div style={{
                  background: "#f1f6fb",
                  borderRadius: 12,
                  padding: 14,
                  marginTop: 15
                }}>
                  <h4>Pay Your Upgrade Fee with Bitcoin</h4>

                  <p style={{ overflowWrap: "anywhere" }}>
                    Receiving address: {receivingAddress}
                  </p>

                  <button
                    type="button"
                    style={button}
                    onClick={() => {
                      void navigator.clipboard.writeText(receivingAddress);
                      setMessage("Bitcoin address copied.");
                    }}
                  >
                    Copy Bitcoin Address
                  </button>

                  <p>
                    Send the Bitcoin equivalent of the exact service fee.
                    Check the amount carefully before sending.
                  </p>

                  <label>Bitcoin transaction ID</label>
                  <input
                    style={input}
                    value={txids[application.id] || ""}
                    onChange={e => setTxids(old => ({
                      ...old,
                      [application.id]: e.target.value
                    }))}
                    placeholder="Paste your 64-character transaction ID"
                  />

                  <button
                    type="button"
                    style={{
                      ...button,
                      background: "#d8b56c",
                      color: "#102b49"
                    }}
                    disabled={loading}
                    onClick={() => submitUpgradePayment(application)}
                  >
                    Submit Bitcoin Payment Reference
                  </button>
                </div>
              )}

            {payment && (
              <p>
                Payment status: <strong>{payment.status}</strong>
              </p>
            )}

            {application.status === "APPROVED" && (
              <p style={{ color: "#23875b", fontWeight: 700 }}>
                Your membership upgrade has been approved.
              </p>
            )}

            {application.status === "REJECTED" && (
              <p style={{ color: "#b42332", fontWeight: 700 }}>
                Your upgrade application was rejected.
              </p>
            )}
          </div>
        );
      })}

      <button
        type="button"
        style={{ ...button, background: "#173451" }}
        onClick={loadApplications}
      >
        Refresh Applications
      </button>
        </>
      )}
    </div>
  );
}