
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
    "Access Bank", "Citibank Nigeria", "Ecobank Nigeria",
    "Fidelity Bank", "First Bank of Nigeria",
    "First City Monument Bank", "Globus Bank",
    "Guaranty Trust Bank", "Keystone Bank", "Lotus Bank",
    "Moniepoint MFB", "Optimus Bank", "Parallex Bank",
    "Polaris Bank", "Premium Trust Bank", "Providus Bank",
    "Stanbic IBTC Bank", "Standard Chartered Bank",
    "Sterling Bank", "SunTrust Bank", "TAJBank",
    "The Alternative Bank", "Union Bank",
    "United Bank for Africa", "Unity Bank", "Wema Bank",
    "Zenith Bank", "Jaiz Bank"
  ],
  Brazil: [
    "Banco do Brasil", "Caixa Econômica Federal",
    "Itaú Unibanco", "Bradesco", "Santander Brasil",
    "Nubank", "Banco Inter", "C6 Bank", "BTG Pactual",
    "Sicredi", "Sicoob"
  ],
  "United Kingdom": [
    "Barclays", "HSBC UK", "Lloyds Bank", "NatWest",
    "Royal Bank of Scotland", "Santander UK",
    "Nationwide", "TSB", "Monzo", "Starling Bank"
  ],
  "United States": [
    "JPMorgan Chase", "Bank of America", "Wells Fargo",
    "Citibank", "U.S. Bank", "PNC Bank", "Capital One",
    "TD Bank", "Truist Bank", "Goldman Sachs"
  ],
  Portugal: [
    "Caixa Geral de Depósitos", "Millennium BCP",
    "Santander Portugal", "Novo Banco", "Banco BPI",
    "ActivoBank", "Bankinter Portugal"
  ],
  France: [
    "BNP Paribas", "Crédit Agricole", "Société Générale",
    "Groupe BPCE", "La Banque Postale", "Crédit Mutuel",
    "CIC", "Boursorama Banque"
  ],
  Germany: [
    "Deutsche Bank", "Commerzbank", "DZ Bank", "KfW",
    "Sparkasse", "Volksbank", "ING Germany", "N26",
    "DKB", "Postbank"
  ],
  Canada: [
    "Royal Bank of Canada", "TD Canada Trust",
    "Scotiabank", "Bank of Montreal", "CIBC",
    "National Bank of Canada", "Desjardins", "Tangerine"
  ],
  Spain: [
    "Banco Santander", "BBVA", "CaixaBank",
    "Banco Sabadell", "Bankinter", "Unicaja Banco",
    "Abanca", "ING Spain"
  ],
  Mexico: [
    "BBVA México", "Banorte", "Santander México",
    "Citibanamex", "HSBC México", "Scotiabank México",
    "Banco Azteca", "Inbursa", "Banco del Bajío"
  ]
};

const styles = `
.wb-transfer {
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  color: #17243b;
  font-family: inherit;
}
.wb-transfer * { box-sizing: border-box; }
.wb-hero {
  background: linear-gradient(135deg,#071a36,#102e56 65%,#183d68);
  color: white;
  padding: 25px 22px;
  border-radius: 20px;
  margin-bottom: 20px;
  position: relative;
  overflow: hidden;
}
.wb-hero:after {
  content: "";
  position: absolute;
  width: 180px;
  height: 180px;
  border: 1px solid rgba(221,184,93,.25);
  border-radius: 50%;
  right: -55px;
  top: -75px;
  box-shadow: 0 0 0 22px rgba(221,184,93,.05),
              0 0 0 45px rgba(221,184,93,.04);
}
.wb-hero small {
  color: #e4c77f;
  letter-spacing: 2px;
  font-size: 11px;
  font-weight: 800;
}
.wb-hero h2 {
  color: white !important;
  font-size: 25px;
  margin: 10px 0 7px;
  font-weight: 800;
}
.wb-hero p {
  color: #d5dfec;
  font-size: 13px;
  margin: 0;
  max-width: 430px;
  line-height: 1.6;
}
.wb-secure {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 17px;
  background: rgba(255,255,255,.1);
  color: #f0d58d;
  padding: 8px 12px;
  border-radius: 30px;
  font-size: 11px;
  font-weight: 700;
}
.wb-card {
  background: white;
  border: 1px solid #e8edf4;
  border-radius: 17px;
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: 0 5px 20px rgba(15,35,65,.045);
}
.wb-card-title {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 17px;
}
.wb-step {
  width: 34px;
  height: 34px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  color: #9a7428;
  background: #fbf4e4;
  font-weight: 800;
  flex-shrink: 0;
}
.wb-card-title strong {
  display: block;
  font-size: 15px;
  color: #142642;
}
.wb-card-title small {
  display: block;
  color: #8490a1;
  font-size: 11px;
  margin-top: 3px;
}
.wb-transfer label {
  display: block;
  color: #43516a;
  font-size: 12px;
  font-weight: 700;
  margin: 15px 0 7px;
}
.wb-transfer input,
.wb-transfer select {
  width: 100%;
  min-height: 49px;
  border: 1px solid #dce3ed;
  border-radius: 11px;
  background: #fbfcfe;
  padding: 12px 13px;
  color: #182943;
  font-size: 14px;
  outline: none;
}
.wb-transfer input:focus,
.wb-transfer select:focus {
  border-color: #b18a3b;
  box-shadow: 0 0 0 3px rgba(177,138,59,.12);
  background: white;
}
.wb-transfer input::placeholder { color: #a1aaba; }
.wb-transfer .wb-methods {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: 10px;
}
.wb-transfer .wb-methods button {
  border: 1px solid #dce3ed;
  background: #fbfcfe;
  color: #35445b;
  border-radius: 11px;
  padding: 13px 8px;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
}
.wb-transfer .wb-methods button.active {
  border: 1.5px solid #b18a3b;
  background: #fbf5e8;
  color: #805e1d;
}
.wb-hint {
  background: #f5f8fc;
  border: 1px solid #e7edf5;
  border-radius: 11px;
  padding: 12px;
  color: #68768b;
  font-size: 11px;
  line-height: 1.6;
  margin-top: 13px;
}
.wb-check {
  width: 100%;
  border: 1px solid #d5b76f;
  background: #fffaf0;
  color: #80601f;
  border-radius: 11px;
  padding: 13px;
  margin-top: 16px;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}
.wb-check:disabled,
.wb-primary:disabled {
  opacity: .6;
  cursor: not-allowed;
}
.wb-primary {
  width: 100%;
  border: 0;
  border-radius: 12px;
  padding: 15px;
  background: linear-gradient(135deg,#b58c3e,#d5b66d);
  color: #14243d;
  font-weight: 900;
  font-size: 14px;
  cursor: pointer;
  box-shadow: 0 5px 14px rgba(181,140,62,.18);
}
.wb-back {
  width: 100%;
  border: 1px solid #dce3ed;
  border-radius: 12px;
  padding: 13px;
  margin-top: 10px;
  color: #53627a;
  background: white;
  font-weight: 700;
  cursor: pointer;
}
.wb-message {
  padding: 12px;
  border-radius: 10px;
  background: #f3f6fb;
  border: 1px solid #e2e9f2;
  color: #46566f;
  font-size: 12px;
  line-height: 1.6;
  margin: 12px 0;
  overflow-wrap: anywhere;
}
.wb-message.success {
  background: #eff8f2;
  border-color: #cce8d5;
  color: #27633b;
}
.wb-summary {
  background: #f8f9fc;
  border: 1px solid #e8edf4;
  border-radius: 13px;
  padding: 14px;
  margin: 15px 0;
}
.wb-summary-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 0;
  border-bottom: 1px solid #e8edf4;
  font-size: 12px;
}
.wb-summary-row:last-child { border-bottom: 0; }
.wb-summary-row span { color: #7b8798; }
.wb-summary-row strong {
  color: #243650;
  text-align: right;
  overflow-wrap: anywhere;
}
.wb-warning {
  padding: 12px;
  border-radius: 11px;
  background: #fff8e9;
  border: 1px solid #f0dfb7;
  color: #806222;
  font-size: 11px;
  line-height: 1.6;
  margin-top: 13px;
}
@media(max-width:480px) {
  .wb-hero { padding: 22px 17px; }
  .wb-card { padding: 16px; }
  .wb-hero h2 { font-size: 22px; }
}
`;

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
  const [verificationMessage, setVerificationMessage] =
    useState("");
  const [detailsChecked, setDetailsChecked] = useState(false);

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

  function resetVerification() {
    setDetailsChecked(false);
    setVerificationMessage("");
  }

  function changeCountry(value: string) {
    const selected = countries.find(c => c.name === value);

    setBankCountry(value);
    setCurrency(selected?.currency || "USD");
    setBank("");
    setAccount("");
    setSwiftBic("");
    setPixKey("");
    setBeneficiary("");
    setPaymentMethod(
      value === "Brazil" ? "PIX" : "Local Bank Transfer"
    );
    setMessage("");
    resetVerification();
  }

  function verifyBeneficiary() {
    setMessage("");
    resetVerification();

    if (!bank.trim() || !beneficiary.trim()) {
      setVerificationMessage(
        "Select a bank and enter the beneficiary name first."
      );
      return;
    }

    if (paymentMethod === "PIX") {
      if (!pixKey.trim()) {
        setVerificationMessage("Enter the PIX key first.");
        return;
      }

      if (
        pixKeyType === "Email" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pixKey.trim())
      ) {
        setVerificationMessage(
          "Please check the PIX email format."
        );
        return;
      }
    }

    if (paymentMethod === "SWIFT") {
      if (!swiftBic.trim() || !account.trim()) {
        setVerificationMessage(
          "Enter the SWIFT/BIC and account or IBAN."
        );
        return;
      }

      if (
        !/^[A-Za-z0-9]{8}([A-Za-z0-9]{3})?$/.test(
          swiftBic.trim()
        )
      ) {
        setVerificationMessage(
          "Please check the SWIFT/BIC format."
        );
        return;
      }
    }

    if (
      paymentMethod === "Local Bank Transfer" &&
      !account.trim()
    ) {
      setVerificationMessage(
        "Enter the beneficiary bank account number."
      );
      return;
    }

    setDetailsChecked(true);
    setVerificationMessage(
      "Details checked for completeness and format. External bank account ownership has NOT been confirmed."
    );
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

    if (
      data[0].account_status?.toLowerCase() !== "active"
    ) {
      setMessage("Account is not active.");
      return;
    }

    setRecipientName(data[0].full_name);
    setMessage("Recipient verified successfully.");
  }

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
      setMessage(
        "Transfer could not be completed. Please try again."
      );
    }

    setBusy(false);
  }

  async function sendExternal() {
    if (
      !bank ||
      !beneficiary.trim() ||
      Number(amount) <= 0
    ) {
      setMessage(
        "Complete all required details correctly."
      );
      return;
    }

    if (!detailsChecked) {
      setMessage(
        "Please check the beneficiary details before continuing."
      );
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
          swift_bic:
            paymentMethod === "SWIFT" ? swiftBic : null,
          pix_key_type:
            paymentMethod === "PIX" ? pixKeyType : null,
          pix_key:
            paymentMethod === "PIX" ? pixKey : null
        });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage(
          "External transfer request submitted. Status: Pending Admin Review."
        );

        setAmount("");
        setNote("");
        setAccount("");
        setPixKey("");
        setSwiftBic("");
        setDetailsChecked(false);
        setVerificationMessage("");

        await onRefresh();
        onNavigate("Transactions");
      }
    } catch {
      setMessage(
        "Request could not be submitted. Please try again."
      );
    }

    setBusy(false);
  }

  const external = page !== "Internal Transfer";

  return (
    <div className="wb-transfer">
      <style>{styles}</style>

      <div className="wb-hero">
        <small>WESTERN BILL • TRANSFERS</small>
        <h2>
          {external
            ? "International Bank Transfer"
            : "Western Bill Transfer"}
        </h2>
        <p>
          {external
            ? "Send a transfer request to a bank account in your selected destination country."
            : "Send funds securely to another Western Bill customer."}
        </p>
        <div className="wb-secure">
          <span>◆</span> Secure transfer request
        </div>
      </div>

      {external ? (
        <>
          <div className="wb-card">
            <div className="wb-card-title">
              <div className="wb-step">01</div>
              <div>
                <strong>Destination details</strong>
                <small>Choose where the transfer is going</small>
              </div>
            </div>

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
            <div className="wb-methods">
              {methods.map(method => (
                <button
                  type="button"
                  key={method}
                  className={
                    paymentMethod === method ? "active" : ""
                  }
                  onClick={() => {
                    setPaymentMethod(method);
                    setAccount("");
                    setPixKey("");
                    setSwiftBic("");
                    resetVerification();
                  }}
                >
                  {method === "PIX" ? "PIX Payment" : method}
                </button>
              ))}
            </div>

            <label>Select bank</label>
            <select
              value={bank}
              onChange={e => {
                setBank(e.target.value);
                resetVerification();
              }}
            >
              <option value="">Choose a bank</option>
              {(bankDirectory[bankCountry] || []).map(name => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="wb-card">
            <div className="wb-card-title">
              <div className="wb-step">02</div>
              <div>
                <strong>Beneficiary information</strong>
                <small>Enter the recipient's bank details</small>
              </div>
            </div>

            <label>Beneficiary full name</label>
            <input
              placeholder="Enter account holder's name"
              value={beneficiary}
              onChange={e => {
                setBeneficiary(e.target.value);
                resetVerification();
              }}
            />

            {paymentMethod === "PIX" ? (
              <>
                <label>PIX key type</label>
                <select
                  value={pixKeyType}
                  onChange={e => {
                    setPixKeyType(e.target.value);
                    resetVerification();
                  }}
                >
                  <option>Phone</option>
                  <option>Email</option>
                  <option>Random key</option>
                </select>

                <label>PIX key</label>
                <input
                  placeholder="Enter recipient's PIX key"
                  value={pixKey}
                  onChange={e => {
                    setPixKey(e.target.value);
                    resetVerification();
                  }}
                />
              </>
            ) : (
              <>
                {paymentMethod === "SWIFT" && (
                  <>
                    <label>SWIFT / BIC code</label>
                    <input
                      placeholder="Enter 8 or 11 character SWIFT/BIC"
                      value={swiftBic}
                      onChange={e => {
                        setSwiftBic(e.target.value);
                        resetVerification();
                      }}
                    />
                  </>
                )}

                <label>
                  {paymentMethod === "SWIFT"
                    ? "Account number / IBAN"
                    : "Bank account number"}
                </label>
                <input
                  placeholder="Enter beneficiary account number"
                  value={account}
                  onChange={e => {
                    setAccount(e.target.value);
                    resetVerification();
                  }}
                />
              </>
            )}

            <div className="wb-hint">
              Your beneficiary details will be included in the
              transfer request for administrator review.
            </div>

            <button
              type="button"
              className="wb-check"
              onClick={verifyBeneficiary}
              disabled={busy}
            >
              {detailsChecked
                ? "✓ Details Checked"
                : "Check Beneficiary Details"}
            </button>

            {verificationMessage && (
              <p className={
                "wb-message" +
                (detailsChecked ? " success" : "")
              }>
                {verificationMessage}
              </p>
            )}

            <div className="wb-warning">
              <strong>Verification notice:</strong> This check
              validates required details and basic formatting.
              It does not confirm ownership of the external bank
              account.
            </div>
          </div>

          <div className="wb-card">
            <div className="wb-card-title">
              <div className="wb-step">03</div>
              <div>
                <strong>Transfer amount</strong>
                <small>Enter the amount and payment note</small>
              </div>
            </div>

            <label>Destination currency</label>
            <input
              value={currency}
              onChange={e => {
                setCurrency(e.target.value.toUpperCase());
                resetVerification();
              }}
              placeholder="Example: NGN, BRL, EUR"
            />

            <label>Amount ({amountCurrency})</label>
            <input
              type="number"
              min="0"
              step="any"
              placeholder={`Enter amount in ${amountCurrency}`}
              value={amount}
              onChange={e => setAmount(e.target.value)}
            />

            <label>Transfer note (optional)</label>
            <input
              placeholder="Add a payment description"
              value={note}
              onChange={e => setNote(e.target.value)}
            />

            <div className="wb-summary">
              <div className="wb-summary-row">
                <span>Destination</span>
                <strong>
                  {countries.find(c => c.name === bankCountry)?.flag}{" "}
                  {bankCountry}
                </strong>
              </div>
              <div className="wb-summary-row">
                <span>Payment method</span>
                <strong>{paymentMethod}</strong>
              </div>
              <div className="wb-summary-row">
                <span>Selected bank</span>
                <strong>{bank || "Not selected"}</strong>
              </div>
              <div className="wb-summary-row">
                <span>Beneficiary</span>
                <strong>{beneficiary || "Not entered"}</strong>
              </div>
              <div className="wb-summary-row">
                <span>Transfer amount</span>
                <strong>
                  {amount
                    ? `${currency} ${Number(amount).toLocaleString()}`
                    : "Not entered"}
                </strong>
              </div>
              <div className="wb-summary-row">
                <span>Request status</span>
                <strong>Pending Admin Review</strong>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="wb-card">
          <div className="wb-card-title">
            <div className="wb-step">01</div>
            <div>
              <strong>Recipient information</strong>
              <small>Send to another Western Bill customer</small>
            </div>
          </div>

          <label>Recipient account number</label>
          <input
            placeholder="Enter Western Bill account number"
            value={recipient}
            onChange={e => {
              setRecipient(e.target.value);
              setRecipientName("");
              setMessage("");
            }}
          />

          <button
            type="button"
            className="wb-check"
            onClick={verifyRecipient}
            disabled={busy}
          >
            Verify Western Bill Recipient
          </button>

          {recipientName && (
            <p className="wb-message success">
              ✓ Recipient verified: {recipientName}
            </p>
          )}
        </div>
      )}

      {!external && (
        <div className="wb-card">
          <div className="wb-card-title">
            <div className="wb-step">02</div>
            <div>
              <strong>Transfer amount</strong>
              <small>Enter the amount to send</small>
            </div>
          </div>
        </div>
      )}

      <div className="wb-card">
        <label>Amount ({amountCurrency})</label>
        <input
          type="number"
          min="0"
          step="any"
          placeholder={`Enter amount in ${amountCurrency}`}
          value={external ? undefined : amount}
          onChange={external ? undefined : e => setAmount(e.target.value)}
          readOnly={external}
          style={external ? { display: "none" } : undefined}
        />

        {!external && (
          <>
            <label>Transfer note (optional)</label>
            <input
              placeholder="Add a payment description"
              value={note}
              onChange={e => setNote(e.target.value)}
            />
          </>
        )}

        {message && (
          <p className={
            "wb-message" +
            (message.includes("successful") ||
            message.includes("submitted") ? " success" : "")
          }>
            {message}
          </p>
        )}

        <button
          type="button"
          className="wb-primary"
          disabled={busy}
          onClick={external ? sendExternal : sendInternal}
        >
          {busy
            ? "Processing..."
            : external
              ? "Submit Transfer Request"
              : "Continue Transfer"}
        </button>

        
      
      {!external && (
        <div className="wb-card">
          <div className="wb-card-title">
            <div className="wb-step">02</div>
            <div>
              <strong>Transfer amount</strong>
              <small>Enter the amount to send</small>
            </div>
          </div>

          <label>Amount ({amountCurrency})</label>
          <input
            type="number"
            min="0"
            step="any"
            placeholder={`Enter amount in ${amountCurrency}`}
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />

          <label>Transfer note (optional)</label>
          <input
            placeholder="Add a payment description"
            value={note}
            onChange={e => setNote(e.target.value)}
          />
        </div>
      )}

      <div className="wb-card">
        {message && (
          <p className={
            "wb-message" +
            (message.includes("successful") ||
            message.includes("submitted") ? " success" : "")
          }>
            {message}
          </p>
        )}

        <button
          type="button"
          className="wb-primary"
          disabled={busy}
          onClick={external ? sendExternal : sendInternal}
        >
          {busy
            ? "Processing..."
            : external
              ? "Submit Transfer Request"
              : "Continue Transfer"}
        </button>

        {external && (
          <div className="wb-hint">
            External transfer requests are submitted for
            administrator review. No actual bank transfer is
            performed by this demo application.
          </div>
        )}

        <button
          type="button"
          className="wb-back"
          onClick={() => onNavigate("Home")}
          disabled={busy}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
