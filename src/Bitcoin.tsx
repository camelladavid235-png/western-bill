
import { useState } from "react";
import { countryCurrencies } from "./currency";

type Props = {
  country?: string;
};

const receivingAddress =
  "bc1qq2wl8t9w8w37tucvvnn4sukju52x4p56z2mxu0";

export default function Bitcoin({ country = "Nigeria" }: Props) {
  const [feeAmount, setFeeAmount] = useState("");

  const currency = countryCurrencies[country] || "USD";
  const isNigeria = country === "Nigeria";

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(receivingAddress);
      alert("Bitcoin address copied.");
    } catch {
      alert("Please copy the Bitcoin address manually.");
    }
  }

  return (
    <div style={{
      maxWidth: 600,
      margin: "0 auto",
      padding: 16,
      color: "#173451"
    }}>
      <div style={{
        background: "linear-gradient(135deg,#0B2545,#1769aa)",
        color: "white",
        borderRadius: 18,
        padding: 22,
        marginBottom: 20
      }}>
        <h2 style={{ margin: 0 }}>Bitcoin Service Fee</h2>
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
        <h3>1. Enter your service fee</h3>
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

        <button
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
        padding: 18
      }}>
        <h3>3. Buy Bitcoin</h3>

        {isNigeria ? (
          <>
            <p style={{ color: "#718096", fontSize: 13 }}>
              Nigerian customers can visit Nexodius to buy Bitcoin
              and send it to an external wallet address.
            </p>
            <a
              href="https://nexodius.ng/buy-crypto/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "block",
                textAlign: "center",
                padding: 14,
                borderRadius: 10,
                background: "#1769aa",
                color: "white",
                textDecoration: "none",
                fontWeight: 700
              }}
            >
              Continue to Nexodius
            </a>
          </>
        ) : (
          <p style={{ color: "#718096", fontSize: 13 }}>
            Bitcoin providers for {country} are being verified.
            Please check back soon.
          </p>
        )}

        <p style={{
          color: "#a15c00",
          fontSize: 12,
          marginTop: 16
        }}>
          Only send Bitcoin on the Bitcoin network. Check the
          amount and receiving address carefully before confirming.
        </p>
      </div>
    </div>
  );
}
