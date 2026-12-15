
import { useState } from "react";
import { supabase } from "./supabase";
import { countryCurrencies, formatCurrency } from "./currency";

type Props = {
  country?: string;
  exchangeRates?: Record<string, number> | null;
  cardPayment?: {
    applicationId: string;
    feeUsd: number;
  } | null;
  onCardPaymentComplete?: () => void;
};

const receivingAddress =
  "bc1qq2wl9t8w8w37tucvvnn4sukju52x4p56z2mxu";

const mercuryoCountries = [
  "Nigeria", "Brazil", "Ghana", "South Africa",
  "Portugal", "Mozambique", "Cabo Verde",
  "United Kingdom", "USA", "Canada", "Australia",
  "New Zealand", "Ireland", "India", "Jamaica",
  "Kenya", "Uganda", "Tanzania", "Cameroon",
  "France", "Belgium", "Switzerland", "Luxembourg",
  "Monaco", "Senegal", "Benin", "Togo",
  "Madagascar", "Niger", "Argentina", "Mexico",
  "Paraguay", "Peru", "Dominican Republic",
  "El Salvador", "Germany", "Spain"
];

const rampCountries = [
  "Brazil", "Canada", "Chile", "Costa Rica",
  "Mexico", "Paraguay", "Peru", "Portugal",
  "South Africa", "Spain", "United Kingdom",
  "France", "Germany", "Ireland", "Australia",
  "New Zealand", "Switzerland", "Belgium",
  "USA", "Argentina", "Uruguay"
];

export default function Bitcoin({
  country = "Nigeria",
  exchangeRates = null,
  cardPayment = null,
  onCardPaymentComplete
}: Props) {
  const [feeAmount, setFeeAmount] = useState("");
  const [txid, setTxid] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const currency = countryCurrencies[country] || "USD";
  const isNigeria = country === "Nigeria";
  const showMercuryo = mercuryoCountries.includes(country);
  const showRamp = rampCountries.includes(country);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(receivingAddress);
      setMessage("Bitcoin address copied.");
    } catch {
      setMessage("Please copy the address manually.");
    }
  }

  async function submitPayment() {
    setMessage("");

    const amount = Number(feeAmount);
    const transactionId = txid.trim().toLowerCase();

    if (!cardPayment && (!Number.isFinite(amount) || amount <= 0)) {
      setMessage("Enter a valid service fee amount.");
      return;
    }

    if (!/^[a-f0-9]{64}$/.test(transactionId)) {
      setMessage("Enter a valid 64-character Bitcoin transaction ID.");
      return;
    }

    setSubmitting(true);

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        setMessage("Please sign in again before submitting.");
        return;
      }

      if (cardPayment) {
        const { error: paymentError } = await supabase
          .from("card_bitcoin_payments")
          .insert({
            application_id: cardPayment.applicationId,
            customer_id: userData.user.id,
            fee_amount_usd: cardPayment.feeUsd,
            currency,
            bitcoin_txid: transactionId,
            status: "pending"
          });

        if (paymentError) {
          setMessage(
            paymentError.code === "23505"
              ? "A Bitcoin payment has already been submitted for this application."
              : paymentError.message
          );
          return;
        }

        const { error: applicationError } = await supabase
          .from("card_applications")
          .update({
            payment_method: "bitcoin",
            payment_status: "awaiting_verification"
          })
          .eq("id", cardPayment.applicationId)
          .eq("customer_id", userData.user.id);

        if (applicationError) {
          setMessage(applicationError.message);
          return;
        }

        setSubmitted(true);
        setTxid("");
        setMessage("Bitcoin payment submitted. Awaiting verification.");

        onCardPaymentComplete?.();
        return;
      }

      const { error } = await supabase
        .from("bitcoin_payment_requests")
        .insert({
          customer_id: userData.user.id,
          fee_amount: amount,
          currency,
          bitcoin_txid: transactionId,
          status: "PENDING"
        });

      if (error) {
        setMessage(
          error.code === "23505"
            ? "This transaction ID has already been submitted."
            : error.message
        );
        return;
      }

      setSubmitted(true);
      setFeeAmount("");
      setTxid("");
      setMessage(
        "Your Bitcoin payment request has been submitted. It is now PENDING verification."
      );
    } catch {
      setMessage("Unable to submit your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const linkStyle = {
    display: "block",
    textAlign: "center" as const,
    padding: 14,
    borderRadius: 10,
    background: "#1769aa",
    color: "white",
    textDecoration: "none",
    fontWeight: 700,
    marginBottom: 10
  };

  return (
    <div
      className="wb-bitcoin-page"
      style={{
        maxWidth: 680,
        margin: "0 auto",
        padding: 18,
        color: "#173451",
        minHeight: "100%"
      }}
    >
      <style>{`
        .wb-bitcoin-page {
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .wb-bitcoin-page > div {
          box-shadow: 0 8px 26px rgba(17, 54, 91, .07);
        }
        .wb-bitcoin-page > div:not(:first-of-type) {
          border-radius: 20px !important;
          padding: 22px !important;
        }
        .wb-bitcoin-page h2 {
          font-size: 25px;
          letter-spacing: -.5px;
        }
        .wb-bitcoin-page h3 {
          color: #102f50;
          font-size: 17px;
          margin-top: 0;
          margin-bottom: 10px;
        }
        .wb-bitcoin-page input {
          min-height: 48px;
          background: #fbfdff;
        }
        .wb-bitcoin-page input:focus {
          outline: none;
          border-color: #1769aa !important;
          box-shadow: 0 0 0 3px rgba(23,105,170,.13);
        }
        .wb-bitcoin-page button {
          min-height: 48px;
          font-size: 14px;
        }
        @media (max-width: 480px) {
          .wb-bitcoin-page {
            padding: 12px !important;
          }
          .wb-bitcoin-page > div:not(:first-of-type) {
            padding: 17px !important;
          }
          .wb-bitcoin-page h2 {
            font-size: 22px;
          }
        }
      `}</style>

      <div style={{
        background: "linear-gradient(135deg,#0B2545,#1769aa)",
        color: "white",
        borderRadius: 18,
        padding: 22,
        marginBottom: 20
      }}>
        <h2 style={{ margin: 0, color: "white" }}>
          Bitcoin Service Fee
        </h2>
        <p style={{ marginBottom: 0, opacity: 0.9 }}>
          Pay your Western Bill service fee using Bitcoin.
        </p>
      </div>

      <div style={{
        background: "white",
        border: "1px solid #dce6f0",
        borderRadius: 16,
        padding: 18,
        marginBottom: 18
      }}>
        <h3>
          1. {cardPayment
            ? "ATM Card Service Fee"
            : "Enter your service fee"}
        </h3>

        {cardPayment ? (
          <div style={{
            background: "#eef4fa",
            padding: 16,
            borderRadius: 12
          }}>
            <p style={{
              margin: 0,
              color: "#718096",
              fontSize: 13
            }}>
              Amount due
            </p>

            <h2 style={{
              margin: "8px 0",
              color: "#173451"
            }}>
              {formatCurrency(
                cardPayment.feeUsd,
                country,
                exchangeRates
              )}
            </h2>

            <p style={{
              margin: 0,
              fontSize: 12,
              color: "#718096"
            }}>
              Your ATM card application fee
            </p>
          </div>
        ) : (
          <>
            <p style={{ color: "#718096", fontSize: 13 }}>
              Enter the amount in your country's currency ({currency}).
            </p>

            <input
              type="number"
              min="0"
              step="any"
              value={feeAmount}
              onChange={event => setFeeAmount(event.target.value)}
              placeholder={`Enter amount in ${currency}`}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: 14,
                border: "1px solid #cbd8e6",
                borderRadius: 10,
                fontSize: 16,
                color: "#173451"
              }}
            />
          </>
        )}
      </div>

      <div style={{
        background: "white",
        border: "1px solid #dce6f0",
        borderRadius: 16,
        padding: 18,
        marginBottom: 18
      }}>
        <h3>2. Bitcoin receiving address</h3>

        <p style={{ color: "#718096", fontSize: 13 }}>
          Send your Bitcoin payment to this address.
        </p>

        <div style={{
          padding: 12,
          background: "#eef4fa",
          borderRadius: 10,
          overflowWrap: "anywhere",
          fontSize: 13,
          fontWeight: 700
        }}>
          {receivingAddress}
        </div>

        <div style={{
          display: "flex",
          justifyContent: "center",
          padding: 18,
          marginTop: 14,
          marginBottom: 10,
          background: "#f4f8fc",
          borderRadius: 14
        }}>
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`bitcoin:${receivingAddress}`)}`}
            alt="Western Bill Bitcoin receiving QR code"
            width="220"
            height="220"
            style={{
              maxWidth: "100%",
              borderRadius: 8
            }}
          />
        </div>

        <button
          type="button"
          onClick={copyAddress}
          style={{
            width: "100%",
            marginTop: 12,
            padding: 13,
            border: 0,
            borderRadius: 10,
            background: "#1769aa",
            color: "white",
            fontWeight: 700
          }}
        >
          Copy Bitcoin Address
        </button>
      </div>

      <div style={{
        background: "white",
        border: "1px solid #dce6f0",
        borderRadius: 16,
        padding: 18,
        marginBottom: 18
      }}>
        <h3>3. Buy Bitcoin</h3>

        <p style={{ color: "#718096", fontSize: 13 }}>
          Choose a provider listed for {country}. Payment methods and
          Bitcoin withdrawal options depend on your account and local rules.
        </p>

        {isNigeria && (
          <a
            href="https://nexodius.ng/buy-crypto/"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
          >
            Continue to Nexodius
          </a>
        )}

        {showMercuryo && (
          <a
            href="https://mercuryo.io/"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
          >
            Continue to Mercuryo
          </a>
        )}

        {showRamp && (
          <a
            href="https://ramp.network/buy"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
          >
            Continue to Ramp Network
          </a>
        )}

        {!isNigeria && !showMercuryo && !showRamp && (
          <p style={{ color: "#718096", fontSize: 13 }}>
            We don't currently have a verified Bitcoin buying provider
            listed for {country}.
          </p>
        )}

        <p style={{
          color: "#718096",
          fontSize: 12,
          marginTop: 12
        }}>
          Before paying, check that BTC withdrawals to an external wallet
          and your preferred payment method are supported in your country.
          Never send funds until the provider confirms these details.
        </p>

        <div style={{
          background: "#eef4fa",
          borderRadius: 12,
          padding: 15,
          marginTop: 16
        }}>
          <h4 style={{ marginTop: 0, color: "#173451" }}>
            Payment Instructions
          </h4>

          <ol style={{
            color: "#52677d",
            fontSize: 13,
            lineHeight: 1.9,
            paddingLeft: 20
          }}>
            <li>Open one of the listed Bitcoin providers.</li>
            <li>Choose Bitcoin (BTC) and enter the amount you want to purchase.</li>
            <li>Choose your available payment method.</li>
            <li>Paste the Western Bill Bitcoin receiving address.</li>
            <li>Confirm the address and Bitcoin network before sending.</li>
            <li>After payment, return here and submit your transaction ID.</li>
          </ol>

          <p style={{
            color: "#b45309",
            fontSize: 12,
            marginBottom: 0
          }}>
            Important: Only send Bitcoin on the Bitcoin network.
            Check the receiving address carefully before confirming.
          </p>
        </div>
      </div>

      <div style={{
        background: "white",
        border: "1px solid #dce6f0",
        borderRadius: 16,
        padding: 18
      }}>
        <h3>4. Submit your Bitcoin transaction</h3>

        <p style={{ color: "#718096", fontSize: 13 }}>
          After sending Bitcoin, enter its transaction ID below.
        </p>

        <input
          type="text"
          value={txid}
          onChange={event => setTxid(event.target.value)}
          placeholder="Paste your 64-character transaction ID"
          autoComplete="off"
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: 14,
            border: "1px solid #cbd8e6",
            borderRadius: 10,
            fontSize: 13,
            color: "#173451"
          }}
        />

        <button
          type="button"
          disabled={submitting}
          onClick={submitPayment}
          style={{
            width: "100%",
            marginTop: 14,
            padding: 14,
            border: 0,
            borderRadius: 10,
            background: submitting ? "#829bb3" : "#1769aa",
            color: "white",
            fontWeight: 700,
            cursor: submitting ? "wait" : "pointer"
          }}
        >
          {submitting ? "Submitting..." : "Submit Payment"}
        </button>

        {message && (
          <p style={{
            marginTop: 14,
            color: submitted ? "#16834a" : "#b45309",
            fontSize: 13,
            overflowWrap: "anywhere"
          }}>
            {message}
          </p>
        )}

        <p style={{
          color: "#718096",
          fontSize: 12,
          marginTop: 16
        }}>
          Your request remains PENDING until an administrator verifies
          the transaction on the Bitcoin network. Submitting a transaction
          ID does not confirm payment.
        </p>
      </div>
    </div>
  );
}
