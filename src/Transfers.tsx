
import { useState } from "react";
import { supabase } from "./supabase";
import {
  convertToUSD,
  countryCurrencies,
  formatCurrency
} from "./currency";

type Props = {
  user: any;
  page: string;
  onNavigate: (page: string) => void;
  onRefresh: () => void;
  country?: string;
  exchangeRates: Record<string, number> | null;
};

export default function Transfers({
  user,
  page,
  onNavigate,
  onRefresh,
  country,
  exchangeRates
}: Props) {
  const [recipient, setRecipient] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [bankCountry, setBankCountry] = useState("Nigeria");
  const [bank, setBank] = useState("");
  const [beneficiary, setBeneficiary] = useState("");
  const [account, setAccount] = useState("");
  const [currency, setCurrency] = useState("NGN");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const localCurrency =
    countryCurrencies[country || ""] || "USD";

  const amountCurrency =
    page === "Internal Transfer"
      ? localCurrency
      : currency.toUpperCase();

  // VERIFY RECIPIENT
  async function verifyRecipient() {
    setMessage("");
    setRecipientName("");

    const { data, error } = await supabase.rpc(
      "verify_recipient",
      {
        p_recipient_account: recipient.trim()
      }
    );

    if (error || !data || !data.length) {
      setMessage("Account not found.");
      return;
    }

    if (
      data[0].account_status?.toLowerCase() !== "active"
    ) {
      setMessage("Account is not active.");
      return;
    }

    setRecipientName(data[0].full_name);
    setMessage("Recipient verified successfully.");
  }

  // INTERNAL TRANSFER
  async function sendInternal() {
    if (!recipientName || Number(amount) <= 0) {
      setMessage(
        "Verify recipient and enter a valid amount."
      );
      return;
    }

    const amountUSD = convertToUSD(
      Number(amount),
      country,
      exchangeRates
    );

    if (amountUSD === null) {
      setMessage(
        "Exchange rates are unavailable. Please try again."
      );
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const { error } = await supabase.rpc(
        "internal_transfer",
        {
          p_recipient_account: recipient.trim(),
          p_amount: amountUSD,
          p_description: note || "Western Bill transfer"
        }
      );

      if (error) {
        setMessage(error.message);
      } else {
        const sentAmount = formatCurrency(
          amountUSD,
          country,
          exchangeRates
        );

        setMessage(
          `Transfer successful! ${sentAmount} sent to ${recipientName}.`
        );

        setAmount("");
        setRecipient("");
        setRecipientName("");
        setNote("");

        await onRefresh();
      }
    } catch {
      setMessage("Transfer could not be completed. Please try again.");
    }

    setBusy(false);
  }

  // EXTERNAL TRANSFER
  async function sendExternal() {
    if (
      !bankCountry.trim() ||
      !bank.trim() ||
      !beneficiary.trim() ||
      !account.trim() ||
      !currency.trim() ||
      Number(amount) <= 0
    ) {
      setMessage("Complete all details correctly.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const { error } = await supabase
        .from("external_transfer_requests")
        .insert({
          sender_id: user.id,
          bank_country: bankCountry,
          bank_name: bank,
          beneficiary_name: beneficiary,
          beneficiary_account: account,
          amount: Number(amount),
          currency: currency.toUpperCase(),
          description: note,
          status: "pending"
        });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage(
          "External transfer request is Pending."
        );

        setAmount("");
        setNote("");

        await onRefresh();
        onNavigate("Transactions");
      }
    } catch {
      setMessage("Request could not be submitted. Please try again.");
    }

    setBusy(false);
  }

  return (
    <section className="form-section">
      <h2>
        {page === "Internal Transfer"
          ? "Western Bill Transfer"
          : "External Bank Transfer"}
      </h2>

      {page === "Internal Transfer" ? (
        <>
          <label>Recipient account number</label>

          <input
            placeholder="Enter account number"
            value={recipient}
            onChange={e => {
              setRecipient(e.target.value);
              setRecipientName("");
            }}
          />

          <button
            className="secondary-button"
            onClick={verifyRecipient}
            disabled={busy}
          >
            Verify Recipient
          </button>

          {recipientName && (
            <p>Recipient: {recipientName}</p>
          )}
        </>
      ) : (
        <>
          <label>Country</label>

          <input
            value={bankCountry}
            onChange={e =>
              setBankCountry(e.target.value)
            }
          />

          <label>Bank name</label>

          <input
            value={bank}
            onChange={e => setBank(e.target.value)}
          />

          <label>Beneficiary name</label>

          <input
            value={beneficiary}
            onChange={e =>
              setBeneficiary(e.target.value)
            }
          />

          <label>Bank account number</label>

          <input
            value={account}
            onChange={e =>
              setAccount(e.target.value)
            }
          />

          <label>Destination currency</label>

          <input
            value={currency}
            onChange={e =>
              setCurrency(e.target.value)
            }
            placeholder="Example: NGN, BRL, GBP"
          />
        </>
      )}

      <label>
        Amount ({amountCurrency})
      </label>

      <input
        type="number"
        min="0"
        step="any"
        placeholder={`Enter amount in ${amountCurrency}`}
        value={amount}
        onChange={e => setAmount(e.target.value)}
      />

      <label>Transfer note</label>

      <input
        placeholder="Optional note"
        value={note}
        onChange={e => setNote(e.target.value)}
      />

      {message && (
        <p className="message">{message}</p>
      )}

      <button
        className="primary-button"
        disabled={busy}
        onClick={
          page === "Internal Transfer"
            ? sendInternal
            : sendExternal
        }
      >
        {busy ? "Processing..." : "Continue"}
      </button>

      <button
        className="text-button"
        onClick={() => onNavigate("Home")}
        disabled={busy}
      >
        Back to Home
      </button>
    </section>
  );
}
