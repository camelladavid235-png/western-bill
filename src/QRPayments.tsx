
import { useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";
import { countryCurrencies } from "./currency";
import QRCode from "qrcode";
import { Html5QrcodeScanner } from "html5-qrcode";

type Props = {
  user: any;
  profile: any;
  country?: string;
  exchangeRates: Record<string, number> | null;
  onNavigate: (page: string) => void;
  onRefresh: () => void;
};

type Recipient = {
  account_number: string;
  full_name: string;
  account_status: string;
};

export default function QRPayments({
  profile,
  country,
  exchangeRates,
  onNavigate,
  onRefresh
}: Props) {
  const [activeTab, setActiveTab] = useState<"myqr" | "pay">("myqr");
  const [qrImage, setQrImage] = useState("");
  const [recipientAccount, setRecipientAccount] = useState("");
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [scanning, setScanning] = useState(false);

  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  const currency = countryCurrencies[country || ""] || "USD";

  const accountNumber = String(profile?.account_number || "");

  useEffect(() => {
    let cancelled = false;

    async function generateQR() {
      if (!accountNumber) return;

      try {
        const image = await QRCode.toDataURL(`WB:${accountNumber}`, {
          width: 280,
          margin: 2,
          errorCorrectionLevel: "H"
        });

        if (!cancelled) setQrImage(image);
      } catch {
        if (!cancelled) {
          setError("Unable to generate your payment QR code.");
        }
      }
    }

    generateQR();

    return () => {
      cancelled = true;
    };
  }, [accountNumber]);

  useEffect(() => {
    if (!scanning) return;

    const scanner = new Html5QrcodeScanner(
  "western-bill-qr-reader",
  {
    fps: 10,
    qrbox: { width: 220, height: 220 },
    videoConstraints: {
      facingMode: { ideal: "environment" }
    }
  },
  false
);

    scannerRef.current = scanner;

    scanner.render(
      (decodedText) => {
        const account = decodedText.startsWith("WB:")
          ? decodedText.slice(3).trim()
          : decodedText.trim();

        setRecipientAccount(account);
        setScanning(false);
        setMessage("QR code scanned. Verify the recipient to continue.");

        scanner.clear().catch(() => {});
        scannerRef.current = null;
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
      scannerRef.current = null;
    };
  }, [scanning]);

  function convertAmountToUSD(value: number): number {
    if (currency === "USD") return value;

    const rate = exchangeRates?.[currency];

    if (!rate || rate <= 0) {
      throw new Error("Exchange rate is unavailable. Please try again later.");
    }

    return value / rate;
  }

  async function verifyRecipient() {
    setError("");
    setMessage("");
    setRecipient(null);

    const account = recipientAccount.trim();

    if (!account) {
      setError("Enter or scan a Western Bill account number.");
      return;
    }

    if (account === accountNumber) {
      setError("You cannot make a QR payment to your own account.");
      return;
    }

    setVerifying(true);

    try {
      const { data, error: verifyError } = await supabase.rpc(
        "verify_recipient",
        { p_recipient_account: account }
      );

      if (verifyError) throw verifyError;

      const result = Array.isArray(data) ? data[0] : data;

      if (!result?.account_number) {
        throw new Error("Account not found. Check the account number.");
      }

      if (result.account_status !== "active") {
        throw new Error("This recipient account is not active.");
      }

      setRecipient({
        account_number: result.account_number,
        full_name: result.full_name,
        account_status: result.account_status
      });

      setMessage("Recipient verified successfully.");
    } catch (err: any) {
      setError(err.message || "Unable to verify this recipient.");
    } finally {
      setVerifying(false);
    }
  }

  function continueToConfirmation() {
    setError("");
    setMessage("");

    const paymentAmount = Number(amount);

    if (!recipient) {
      setError("Verify the recipient first.");
      return;
    }

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      setError("Enter a valid payment amount.");
      return;
    }

    if (recipient.account_number === accountNumber) {
      setError("You cannot pay your own account.");
      return;
    }

    setShowConfirmation(true);
  }

  async function makePayment() {
    if (!recipient || loading) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const paymentAmount = Number(amount);
      const usdAmount = convertAmountToUSD(paymentAmount);

      const { error: paymentError } = await supabase.rpc(
        "internal_transfer",
        {
          recipient_account: recipient.account_number,
          transfer_amount: usdAmount,
          transfer_note: `QR payment${note.trim() ? `: ${note.trim()}` : ""}`
        }
      );

      if (paymentError) throw paymentError;

      setPaymentComplete(true);
      setShowConfirmation(false);
      setMessage("Your QR payment was successful.");

      onRefresh();
    } catch (err: any) {
      setError(err.message || "Payment failed. Please try again.");
      setShowConfirmation(false);
    } finally {
      setLoading(false);
    }
  }

  function resetPayment() {
    setRecipientAccount("");
    setRecipient(null);
    setAmount("");
    setNote("");
    setError("");
    setMessage("");
    setPaymentComplete(false);
    setShowConfirmation(false);
    setScanning(false);
  }

  function copyAccountNumber() {
    if (navigator.clipboard && accountNumber) {
      navigator.clipboard.writeText(accountNumber)
        .then(() => setMessage("Account number copied."))
        .catch(() => setError("Unable to copy account number."));
    }
  }

  async function createPaymentCard(): Promise<Blob> {
    if (!qrImage) {
      throw new Error("Your QR code is not ready yet.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1100;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to create payment card.");

    // Premium navy background
    ctx.fillStyle = "#071426";
    ctx.fillRect(0, 0, 900, 1100);

    // Gold border
    ctx.strokeStyle = "#d6b45c";
    ctx.lineWidth = 8;
    ctx.strokeRect(35, 35, 830, 1030);

    // Brand
    ctx.fillStyle = "#d6b45c";
    ctx.font = "bold 48px Arial";
    ctx.textAlign = "center";
    ctx.fillText("WESTERN BILL", 450, 135);

    ctx.fillStyle = "#ffffff";
    ctx.font = "32px Arial";
    ctx.fillText("MY PAYMENT QR", 450, 205);

    // Customer name
    ctx.fillStyle = "#d6b45c";
    ctx.font = "bold 38px Arial";
    ctx.fillText(profile?.full_name || "Western Bill Customer", 450, 295);

    // QR code
    const qr = new Image();
    qr.src = qrImage;

    await new Promise<void>((resolve, reject) => {
      qr.onload = () => resolve();
      qr.onerror = () => reject(new Error("Unable to load QR code."));
    });

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(270, 345, 360, 360);
    ctx.drawImage(qr, 290, 365, 320, 320);

    // Account number
    ctx.fillStyle = "#aebed1";
    ctx.font = "26px Arial";
    ctx.fillText("ACCOUNT NUMBER", 450, 790);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px Arial";
    ctx.fillText(accountNumber, 450, 850);

    ctx.fillStyle = "#aebed1";
    ctx.font = "23px Arial";
    ctx.fillText("Scan to pay this Western Bill account", 450, 945);

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Unable to generate payment card."));
      }, "image/png");
    });
  }

  async function downloadPaymentCard() {
    try {
      const blob = await createPaymentCard();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "Western-Bill-Payment-QR.png";
      link.click();

      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message || "Unable to download payment card.");
    }
  }

  async function createPaymentCard(): Promise<Blob> {
    if (!qrImage) {
      throw new Error("Your QR code is not ready yet.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1100;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to create payment card.");

    // Premium navy background
    ctx.fillStyle = "#071426";
    ctx.fillRect(0, 0, 900, 1100);

    // Gold border
    ctx.strokeStyle = "#d6b45c";
    ctx.lineWidth = 8;
    ctx.strokeRect(35, 35, 830, 1030);

    // Brand
    ctx.fillStyle = "#d6b45c";
    ctx.font = "bold 48px Arial";
    ctx.textAlign = "center";
    ctx.fillText("WESTERN BILL", 450, 135);

    ctx.fillStyle = "#ffffff";
    ctx.font = "32px Arial";
    ctx.fillText("MY PAYMENT QR", 450, 205);

    // Customer name
    ctx.fillStyle = "#d6b45c";
    ctx.font = "bold 38px Arial";
    ctx.fillText(profile?.full_name || "Western Bill Customer", 450, 295);

    // QR code
    const qr = new Image();
    qr.src = qrImage;

    await new Promise<void>((resolve, reject) => {
      qr.onload = () => resolve();
      qr.onerror = () => reject(new Error("Unable to load QR code."));
    });

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(270, 345, 360, 360);
    ctx.drawImage(qr, 290, 365, 320, 320);

    // Account number
    ctx.fillStyle = "#aebed1";
    ctx.font = "26px Arial";
    ctx.fillText("ACCOUNT NUMBER", 450, 790);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px Arial";
    ctx.fillText(accountNumber, 450, 850);

    ctx.fillStyle = "#aebed1";
    ctx.font = "23px Arial";
    ctx.fillText("Scan to pay this Western Bill account", 450, 945);

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Unable to generate payment card."));
      }, "image/png");
    });
  }

  async function downloadPaymentCard() {
    try {
      const blob = await createPaymentCard();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "Western-Bill-Payment-QR.png";
      link.click();

      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message || "Unable to download payment card.");
    }
  }

  async function sharePaymentCard() {
    try {
      const blob = await createPaymentCard();
      const file = new File(
        [blob],
        "Western-Bill-Payment-QR.png",
        { type: "image/png" }
      );

      if (
        !navigator.share ||
        !navigator.canShare ||
        !navigator.canShare({ files: [file] })
      ) {
        setError("Image sharing is not supported on this device. Please download your QR card instead.");
        return;
      }

      await navigator.share({
        title: "My Western Bill Payment QR",
        text: "Scan my Western Bill QR code to pay me.",
        files: [file]
      });
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setError(err.message || "Unable to share payment card.");
      }
    }
  }


  return (
    <div style={{
      minHeight: "100vh",
      padding: "20px 16px 40px",
      background: "var(--wb-page-bg, #071426)",
      color: "var(--wb-text, #ffffff)"
    }}>
      <div style={{
        maxWidth: "650px",
        margin: "0 auto"
      }}>
        <button
          onClick={() => onNavigate("Home")}
          style={{
            background: "transparent",
            border: "none",
            color: "#d6b45c",
            fontSize: "14px",
            cursor: "pointer",
            marginBottom: "18px"
          }}
        >
          ← Back to dashboard
        </button>

        <div style={{
          padding: "24px",
          borderRadius: "22px",
          background: "linear-gradient(135deg, #102b4c, #071426)",
          border: "1px solid #b9974b",
          marginBottom: "22px"
        }}>
          <div style={{
            color: "#d6b45c",
            fontSize: "12px",
            fontWeight: 800,
            letterSpacing: "2px"
          }}>
            WESTERN BILL
          </div>

          <h2 style={{
            fontSize: "25px",
            margin: "12px 0 8px"
          }}>
            QR Code Payments
          </h2>

          <p style={{
            color: "#b8c8dc",
            fontSize: "14px",
            lineHeight: 1.6,
            margin: 0
          }}>
            Receive payments with your personal QR code or scan another
            Western Bill customer's code to pay.
          </p>
        </div>

        <div style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px"
        }}>
          <button
            onClick={() => {
              setActiveTab("myqr");
              resetPayment();
            }}
            style={{
              flex: 1,
              padding: "14px 8px",
              borderRadius: "12px",
              border: activeTab === "myqr"
                ? "1px solid #d6b45c"
                : "1px solid #30435d",
              background: activeTab === "myqr" ? "#18385c" : "#102137",
              color: "#ffffff",
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            My Payment QR
          </button>

          <button
            onClick={() => {
              setActiveTab("pay");
              resetPayment();
            }}
            style={{
              flex: 1,
              padding: "14px 8px",
              borderRadius: "12px",
              border: activeTab === "pay"
                ? "1px solid #d6b45c"
                : "1px solid #30435d",
              background: activeTab === "pay" ? "#18385c" : "#102137",
              color: "#ffffff",
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            Scan & Pay
          </button>
        </div>

        {error && (
          <div style={{
            padding: "13px",
            borderRadius: "10px",
            background: "#54252b",
            color: "#ffd8dc",
            marginBottom: "15px",
            fontSize: "14px"
          }}>
            {error}
          </div>
        )}

        {message && (
          <div style={{
            padding: "13px",
            borderRadius: "10px",
            background: "#173d35",
            color: "#b8f3d6",
            marginBottom: "15px",
            fontSize: "14px"
          }}>
            {message}
          </div>
        )}

        {activeTab === "myqr" && (
          <div style={{
            padding: "24px 18px",
            borderRadius: "20px",
            background: "#ffffff",
            color: "#102137",
            textAlign: "center"
          }}>
            <h3 style={{ marginTop: 0 }}>
              Your Personal Payment QR
            </h3>

            <p style={{
              color: "#607087",
              fontSize: "14px"
            }}>
              Let another Western Bill customer scan this code to identify
              your account.
            </p>

            {qrImage ? (
              <img
                src={qrImage}
                alt="Your Western Bill payment QR code"
                style={{
                  width: "250px",
                  maxWidth: "100%",
                  display: "block",
                  margin: "18px auto",
                  borderRadius: "12px"
                }}
              />
            ) : (
              <p>Generating your QR code...</p>
            )}

            <div style={{
              padding: "14px",
              background: "#edf2f8",
              borderRadius: "12px",
              marginTop: "15px"
            }}>
              <div style={{
                color: "#607087",
                fontSize: "12px",
                marginBottom: "6px"
              }}>
                YOUR ACCOUNT NUMBER
              </div>

              <strong style={{
                fontSize: "19px",
                letterSpacing: "1px"
              }}>
                {accountNumber || "Not available"}
              </strong>
            </div>

            
            <button
              onClick={copyAccountNumber}
              disabled={!accountNumber}
              style={{
                width: "100%",
                padding: "14px",
                marginTop: "15px",
                border: "none",
                borderRadius: "11px",
                background: "#102b4c",
                color: "#ffffff",
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Copy Account Number
            </button>

            <button
              onClick={downloadPaymentCard}
              disabled={!qrImage}
              style={{
                width: "100%",
                padding: "14px",
                marginTop: "12px",
                border: "none",
                borderRadius: "11px",
                background: "#d6b45c",
                color: "#102137",
                fontWeight: 800,
                cursor: "pointer"
              }}
            >
              Download QR Card
            </button>

            <button
              onClick={sharePaymentCard}
              disabled={!qrImage}
              style={{
                width: "100%",
                padding: "14px",
                marginTop: "10px",
                border: "1px solid #102b4c",
                borderRadius: "11px",
                background: "#edf2f8",
                color: "#102137",
                fontWeight: 800,
                cursor: "pointer"
              }}
            >
              Share QR Card
            </button>
          </div>
        )}


        {activeTab === "pay" && !paymentComplete && (
          <div style={{
            padding: "22px 18px",
            borderRadius: "20px",
            background: "#102137",
            border: "1px solid #30435d"
          }}>
            <h3 style={{ marginTop: 0 }}>
              Scan or Enter Account
            </h3>

            <button
              onClick={() => {
                setError("");
                setMessage("");
                setScanning(true);
              }}
              style={{
                width: "100%",
                padding: "15px",
                borderRadius: "12px",
                border: "1px solid #d6b45c",
                background: "#18385c",
                color: "#ffffff",
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Open QR Scanner
            </button>

            {scanning && (
              <div style={{
                marginTop: "18px",
                padding: "12px",
                borderRadius: "12px",
                background: "#ffffff"
              }}>
                <div id="western-bill-qr-reader" />
                <button
                  onClick={() => setScanning(false)}
                  style={{
                    marginTop: "10px",
                    padding: "10px",
                    width: "100%",
                    border: "none",
                    borderRadius: "8px",
                    background: "#102b4c",
                    color: "#ffffff"
                  }}
                >
                  Close Scanner
                </button>
              </div>
            )}

            <div style={{
              textAlign: "center",
              color: "#9fb1c8",
              margin: "18px 0"
            }}>
              OR ENTER ACCOUNT NUMBER
            </div>

            <input
              value={recipientAccount}
              onChange={(e) => {
                setRecipientAccount(e.target.value);
                setRecipient(null);
                setMessage("");
              }}
              placeholder="Enter recipient account number"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "15px",
                borderRadius: "11px",
                border: "1px solid #405673",
                background: "#071426",
                color: "#ffffff",
                fontSize: "15px",
                marginBottom: "12px"
              }}
            />

            <button
              onClick={verifyRecipient}
              disabled={verifying}
              style={{
                width: "100%",
                padding: "14px",
                border: "none",
                borderRadius: "11px",
                background: "#d6b45c",
                color: "#102137",
                fontWeight: 800,
                cursor: "pointer"
              }}
            >
              {verifying ? "Verifying..." : "Verify Recipient"}
            </button>

            {recipient && (
              <div style={{
                marginTop: "20px",
                padding: "16px",
                borderRadius: "13px",
                background: "#173d35",
                border: "1px solid #3a806a"
              }}>
                <div style={{
                  color: "#a9d9c8",
                  fontSize: "12px"
                }}>
                  VERIFIED RECIPIENT
                </div>

                <h3 style={{ margin: "8px 0" }}>
                  {recipient.full_name}
                </h3>

                <div style={{ color: "#c2d8d0", fontSize: "13px" }}>
                  Account: {recipient.account_number}
                </div>

                <label style={{
                  display: "block",
                  marginTop: "18px",
                  marginBottom: "7px",
                  fontSize: "13px"
                }}>
                  Amount ({currency})
                </label>

                <input
                  type="number"
                  min="0"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter payment amount"
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "14px",
                    borderRadius: "10px",
                    border: "1px solid #527b6c",
                    background: "#071426",
                    color: "#ffffff",
                    fontSize: "16px"
                  }}
                />

                <label style={{
                  display: "block",
                  marginTop: "14px",
                  marginBottom: "7px",
                  fontSize: "13px"
                }}>
                  Payment Description (Optional)
                </label>

                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="What is this payment for?"
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "14px",
                    borderRadius: "10px",
                    border: "1px solid #527b6c",
                    background: "#071426",
                    color: "#ffffff",
                    fontSize: "14px"
                  }}
                />

                <button
                  onClick={continueToConfirmation}
                  style={{
                    width: "100%",
                    padding: "15px",
                    marginTop: "18px",
                    border: "none",
                    borderRadius: "11px",
                    background: "#d6b45c",
                    color: "#102137",
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  Continue to Payment
                </button>
              </div>
            )}
          </div>
        )}

        {showConfirmation && recipient && (
          <div style={{
            marginTop: "20px",
            padding: "22px",
            borderRadius: "18px",
            background: "#18385c",
            border: "1px solid #d6b45c"
          }}>
            <h3>Confirm QR Payment</h3>

            <p>Recipient: <strong>{recipient.full_name}</strong></p>
            <p>Account: {recipient.account_number}</p>
            <p>Amount: <strong>{amount} {currency}</strong></p>
            {note && <p>Description: {note}</p>}

            <p style={{
              color: "#f5d98b",
              fontSize: "13px",
              lineHeight: 1.5
            }}>
              Please check the recipient and amount carefully before
              confirming. This payment transfers funds between Western
              Bill customer accounts.
            </p>

            <button
              onClick={makePayment}
              disabled={loading}
              style={{
                width: "100%",
                padding: "15px",
                border: "none",
                borderRadius: "11px",
                background: "#d6b45c",
                color: "#102137",
                fontWeight: 800
              }}
            >
              {loading ? "Processing Payment..." : "Confirm & Pay"}
            </button>

            <button
              onClick={() => setShowConfirmation(false)}
              disabled={loading}
              style={{
                width: "100%",
                padding: "13px",
                marginTop: "10px",
                border: "1px solid #8299b4",
                borderRadius: "11px",
                background: "transparent",
                color: "#ffffff"
              }}
            >
              Cancel
            </button>
          </div>
        )}

        {paymentComplete && (
          <div style={{
            marginTop: "20px",
            padding: "24px",
            borderRadius: "18px",
            background: "#173d35",
            border: "1px solid #4caa82",
            textAlign: "center"
          }}>
            <div style={{ fontSize: "42px" }}>✓</div>
            <h2>Payment Successful</h2>
            <p>
              Your payment of {amount} {currency} to{" "}
              {recipient?.full_name} was successful.
            </p>
            <p style={{ fontSize: "13px", color: "#b8d8cb" }}>
              Your payment has been processed through Western Bill's
              internal account transfer system.
            </p>

            <button
              onClick={resetPayment}
              style={{
                width: "100%",
                padding: "14px",
                border: "none",
                borderRadius: "11px",
                background: "#d6b45c",
                color: "#102137",
                fontWeight: 800
              }}
            >
              Make Another Payment
            </button>

            <button
              onClick={() => onNavigate("Transactions")}
              style={{
                width: "100%",
                padding: "13px",
                marginTop: "10px",
                border: "1px solid #8299b4",
                borderRadius: "11px",
                background: "transparent",
                color: "#ffffff"
              }}
            >
              View Transaction History
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
