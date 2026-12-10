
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

const countries = [
  { name: "Nigeria", flag: "🇳🇬", currency: "NGN" },
  { name: "Brazil", flag: "🇧🇷", currency: "BRL" },
  { name: "United Kingdom", flag: "🇬🇧", currency: "GBP" },
  { name: "United States", flag: "🇺🇸", currency: "USD" },
  { name: "Portugal", flag: "🇵🇹", currency: "EUR" },
  { name: "France", flag: "🇫🇷", currency: "EUR" },
  { name: "Germany", flag: "🇩🇪", currency: "EUR" },
  { name: "Canada", flag: "🇨🇦", currency: "CAD" },
  { name: "Spain", flag: "🇪🇸", currency: "EUR" },
  { name: "Mexico", flag: "🇲🇽", currency: "MXN" }
];

const bankDirectory: Record<string, string[]> = {
  Nigeria: [
    "Access Bank",
    "Citibank Nigeria",
    "Ecobank Nigeria",
    "Fidelity Bank",
    "First Bank of Nigeria",
    "First City Monument Bank",
    "Globus Bank",
    "Guaranty Trust Bank",
    "Keystone Bank",
    "Lotus Bank",
    "Moniepoint MFB",
    "Optimus Bank",
    "Parallex Bank",
    "Polaris Bank",
    "Premium Trust Bank",
    "Providus Bank",
    "Stanbic IBTC Bank",
    "Standard Chartered Bank",
    "Sterling Bank",
    "SunTrust Bank",
    "TAJBank",
    "The Alternative Bank",
    "Union Bank",
    "United Bank for Africa",
    "Unity Bank",
    "Wema Bank",
    "Zenith Bank",
    "Jaiz Bank"
  ],
  Brazil: [
    "Banco do Brasil",
    "Caixa Econômica Federal",
    "Itaú Unibanco",
    "Bradesco",
    "Santander Brasil",
    "Nubank",
    "Banco Inter",
    "C6 Bank",
    "BTG Pactual",
    "Sicredi",
    "Sicoob"
  ],
  "United Kingdom": [
    "Barclays",
    "HSBC UK",
    "Lloyds Bank",
    "NatWest",
    "Royal Bank of Scotland",
    "Santander UK",
    "Nationwide",
    "TSB",
    "Monzo",
    "Starling Bank"
  ],
  "United States": [
    "JPMorgan Chase",
    "Bank of America",
    "Wells Fargo",
    "Citibank",
    "U.S. Bank",
    "PNC Bank",
    "Capital One",
    "TD Bank",
    "Truist Bank",
    "Goldman Sachs"
  ],
  Portugal: [
    "Caixa Geral de Depósitos",
    "Millennium BCP",
    "Santander Portugal",
    "Novo Banco",
    "Banco BPI",
    "ActivoBank",
    "Bankinter Portugal"
  ],
  France: [
    "BNP Paribas",
    "Crédit Agricole",
    "Société Générale",
    "Groupe BPCE",
    "La Banque Postale",
    "Crédit Mutuel",
    "CIC",
    "Boursorama Banque"
  ],
  Germany: [
    "Deutsche Bank",
    "Commerzbank",
    "DZ Bank",
    "KfW",
    "Sparkasse",
    "Volksbank",
    "ING Germany",
    "N26",
    "DKB",
    "Postbank"
  ],
  Canada: [
    "Royal Bank of Canada",
    "TD Canada Trust",
    "Scotiabank",
    "Bank of Montreal",
    "CIBC",
    "National Bank of Canada",
    "Desjardins",
    "Tangerine"
  ],
  Spain: [
    "Banco Santander",
    "BBVA",
    "CaixaBank",
    "Banco Sabadell",
    "Bankinter",
    "Unicaja Banco",
    "Abanca",
    "ING Spain"
  ],
  Mexico: [
    "BBVA México",
    "Banorte",
    "Santander México",
    "Citibanamex",
    "HSBC México",
    "Scotiabank México",
    "Banco Azteca",
    "Inbursa",
    "Banco del Bajío"
  ]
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
  const [paymentMethod, setPaymentMethod] =
    useState("Local Bank Transfer");
  const [bank, setBank] = useState("");
  const [beneficiary, setBeneficiary] = useState("");
  const [account, setAccount] = useState("");
  const [currency, setCurrency] = useState("NGN");

  const [swiftBic, setSwiftBic] = useState("");
  const [pixKeyType, setPixKeyType] = useState("Phone");
  const [pixKey, setPixKey] = useState("");

  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState("");

function verifyBeneficiary() {
  if (!bank.trim() || !beneficiary.trim()) {
    setVerificationMessage("Enter the bank and beneficiary name first.");
    return;
  }

  if (paymentMethod === "PIX" && !pixKey.trim()) {
    setVerificationMessage("Enter the PIX key first.");
    return;
  }

  if (paymentMethod === "SWIFT") {
    if (!swiftBic.trim() || !account.trim()) {
      setVerificationMessage("Enter the SWIFT/BIC and account or IBAN.");
      return;
    }

    if (!/^[A-Za-z0-9]{8}([A-Za-z0-9]{3})?$/.test(swiftBic.trim())) {
      setVerificationMessage("Please check the SWIFT/BIC format.");
      return;
    }
  }

  if (paymentMethod === "Local Bank Transfer" && !account.trim()) {
    setVerificationMessage("Enter the bank account number first.");
    return;
  }

  setVerificationMessage(
    "Details checked for completeness and format. External account ownership cannot yet be confirmed."
  );
}

  const localCurrency =
    countryCurrencies[country || ""] || "USD";

  const amountCurrency =
    page === "Internal Transfer"
      ? localCurrency
      : currency.toUpperCase();

  const methods =
    bankCountry === "Brazil"
      ? ["PIX", "SWIFT"]
      : ["Local Bank Transfer", "SWIFT"];

  function changeCountry(value: string) {
    const selected = countries.find(c => c.name === value);
    setBankCountry(value);
    setCurrency(selected?.currency || "USD");
    setBank("");
    setAccount("");
    setSwiftBic("");
    setPixKey("");
    setPaymentMethod(value === "Brazil" ? "PIX" : "Local Bank Transfer");
    setMessage("");
  }

  async function verifyRecipient() {
    setMessage("");
    setRecipientName("");

    const { data, error } = await supabase.rpc(
      "verify_recipient",
      { p_recipient_account: recipient.trim() }
    );

    if (error || !data || !data.length) {
      setMessage("Account not found.");
      return;
    }

    if (data[0].account_status?.toLowerCase() !== "active") {
      setMessage("Account is not active.");
      return;
    }

    setRecipientName(data[0].full_name);
    setMessage("Recipient verified successfully.");
  }

  async function sendInternal() {
    if (!recipientName || Number(amount) <= 0) {
      setMessage("Verify recipient and enter a valid amount.");
      return;
    }

    const amountUSD = convertToUSD(
      Number(amount),
      country,
      exchangeRates
    );

    if (amountUSD === null) {
      setMessage("Exchange rates are unavailable. Please try again.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const { error } = await supabase.rpc("internal_transfer", {
        p_recipient_account: recipient.trim(),
        p_amount: amountUSD,
        p_description: note || "Western Bill transfer"
      });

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

  async function sendExternal() {
    if (
      !bank.trim() ||
      !beneficiary.trim() ||
      Number(amount) <= 0
    ) {
      setMessage("Complete all required details correctly.");
      return;
    }

    if (paymentMethod === "PIX" && !pixKey.trim()) {
      setMessage("Enter the PIX key.");
      return;
    }

    if (
      paymentMethod === "SWIFT" &&
      (!swiftBic.trim() || !account.trim())
    ) {
      setMessage("Enter the SWIFT/BIC code and account or IBAN.");
      return;
    }

    if (
      paymentMethod === "Local Bank Transfer" &&
      !account.trim()
    ) {
      setMessage("Enter the beneficiary bank account number.");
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
          beneficiary_account:
            paymentMethod === "PIX" ? pixKey : account,
          amount: Number(amount),
          currency: currency.toUpperCase(),
          description: note,
          status: "pending",
          payment_method: paymentMethod,
          swift_bic: paymentMethod === "SWIFT" ? swiftBic : null,
          pix_key_type: paymentMethod === "PIX" ? pixKeyType : null,
          pix_key: paymentMethod === "PIX" ? pixKey : null
        });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("External transfer request is Pending.");

        setAmount("");
        setNote("");
        setAccount("");
        setPixKey("");
        setSwiftBic("");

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

          {recipientName && <p>Recipient: {recipientName}</p>}
        </>
      ) : (
        <>
          <label>Destination country</label>
          <select
            value={bankCountry}
            onChange={e => changeCountry(e.target.value)}
          >
            {countries.map(c => (
              <option key={c.name} value={c.name}>
                {c.flag} {c.name}
              </option>
            ))}
          </select>

          <label>Payment method</label>
          <select
            value={paymentMethod}
            onChange={e => setPaymentMethod(e.target.value)}
          >
            {methods.map(method => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>

          <label>Bank name</label>
          <input
            list="western-bill-banks"
            placeholder="Search or enter bank name"
            value={bank}
            onChange={e => setBank(e.target.value)}
          />
          <datalist id="western-bill-banks">
            {(bankDirectory[bankCountry] || []).map(name => (
              <option key={name} value={name} />
            ))}
          </datalist>

          <label>Beneficiary name</label>
          <input
            placeholder="Account holder name"
            value={beneficiary}
            onChange={e => setBeneficiary(e.target.value)}
          />

          {paymentMethod === "PIX" ? (
            <>
              <label>PIX key type</label>
              <select
                value={pixKeyType}
                onChange={e => setPixKeyType(e.target.value)}
              >
                <option>Phone</option>
                <option>Email</option>
                <option>Random key</option>
              </select>

              <label>PIX key</label>
              <input
                placeholder="Enter PIX key"
                value={pixKey}
                onChange={e => setPixKey(e.target.value)}
              />
            </>
          ) : (
            <>
              {paymentMethod === "SWIFT" && (
                <>
                  <label>SWIFT / BIC code</label>
                  <input
                    placeholder="Enter SWIFT/BIC code"
                    value={swiftBic}
                    onChange={e => setSwiftBic(e.target.value)}
                  />
                </>
              )}

              <label>
                {paymentMethod === "SWIFT"
                  ? "Account number / IBAN"
                  : "Bank account number"}
              </label>
              <input
                placeholder="Enter account number"
                value={account}
                onChange={e => setAccount(e.target.value)}
              />
            </>
          )}

          <label>Destination currency</label>
          <input
            value={currency}
            onChange={e => setCurrency(e.target.value)}
            placeholder="Example: NGN, BRL, EUR"
          />
        </>
      )}

      <label>Amount ({amountCurrency})</label>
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

      {message && <p className="message">{message}</p>}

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
