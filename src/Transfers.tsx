import { useState } from "react";
import { supabase } from "./supabase";
import { countryCurrencies } from "./currency";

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
.wb-methods {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: 10px;
}
.wb-methods button {
  border: 1px solid #dce3ed;
  background: #fbfcfe;
  color: #35445b;
  border-radius: 11px;
  padding: 13px 8px;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
}
.wb-methods button.active {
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
  onNavigate,
  onRefresh,
  country = "Nigeria",
  exchangeRates
}: Props) {
  const [external, setExternal] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [recipient, setRecipient] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [destination, setDestination] = useState(country);
  const [bank, setBank] = useState("");
  const [method, setMethod] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [swiftBic, setSwiftBic] = useState("");
  const [pixKeyType, setPixKeyType] = useState("phone");
  const [pixKey, setPixKey] = useState("");
  const [message, setMessage] = useState("");
  const [pendingReceipt, setPendingReceipt] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [verified, setVerified] = useState(false);

  const selectedCountry =
    countries.find(item => item.name === destination) || countries[0];

  const amountCurrency = external
    ? selectedCountry.currency
    : countryCurrencies[country] || "USD";

  const numericAmount = Number(amount);
  const validAmount = Number.isFinite(numericAmount) && numericAmount > 0;

  function resetVerification() {
    setVerified(false);
    setMessage("");
  }

  function convertAmountToUSD(
    value: number,
    currency: string
  ): number {
    if (currency === "USD") return value;

    const rate = exchangeRates?.[currency];

    if (!rate || rate <= 0) {
      throw new Error("Exchange rate unavailable. Please try again.");
    }

    return value / rate;
  }

  function displayAmount(value: number, currency: string) {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency
    }).format(value);
  }

  async function checkRecipient() {
    setMessage("");
    setVerified(false);

    if (!recipient.trim()) {
      setMessage("Enter the recipient's Western Bill account number.");
      return;
    }

    setChecking(true);

    try {
      const { data, error } = await supabase.rpc(
        "verify_recipient",
        { recipient_account: recipient.trim() }
      );

      if (error) throw error;

      const result = Array.isArray(data) ? data[0] : data;

      if (!result || result.exists === false || result.valid === false) {
        setMessage("Western Bill account could not be verified.");
        return;
      }

      setRecipientName(
        result.full_name || result.name || "Verified recipient"
      );
      setVerified(true);
      setMessage("Recipient account verified successfully.");
    } catch (error: any) {
      setMessage(error.message || "Unable to verify recipient.");
    } finally {
      setChecking(false);
    }
  }

  async function sendInternal() {
    setMessage("");

    if (!recipient.trim() || !verified) {
      setMessage("Verify the recipient's account before continuing.");
      return;
    }

    if (!validAmount) {
      setMessage("Enter a valid transfer amount.");
      return;
    }

    setBusy(true);

    try {
      const usdAmount = convertAmountToUSD(
        numericAmount,
        amountCurrency
      );

      const { error } = await supabase.rpc("internal_transfer", {
        recipient_account: recipient.trim(),
        transfer_amount: usdAmount,
        transfer_note: note.trim()
      });

      if (error) throw error;

      setMessage("Transfer successful.");
      setAmount("");
      setNote("");
      setRecipient("");
      setRecipientName("");
      setVerified(false);
      onRefresh();
    } catch (error: any) {
      setMessage(error.message || "Transfer could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  async function sendExternal() {
    setMessage("");

    if (!validAmount) {
      setMessage("Enter a valid transfer amount.");
      return;
    }

    if (!method || !bank || !accountName.trim()) {
      setMessage("Choose a payment method and bank, then enter the beneficiary name.");
      return;
    }

    if (destination === "Brazil" && method === "PIX") {
      if (!pixKey.trim()) {
        setMessage("Enter the PIX key.");
        return;
      }
    } else if (!accountNumber.trim()) {
      setMessage("Enter the beneficiary account number.");
      return;
    }

    if (method === "SWIFT" && !swiftBic.trim()) {
      setMessage("Enter the SWIFT/BIC code.");
      return;
    }

    setBusy(true);

    try {
      const usdAmount = convertAmountToUSD(
        numericAmount,
        amountCurrency
      );

      const { error } = await supabase
        .from("external_transfer_requests")
        .insert({
          user_id: user.id,
          country: destination,
          bank_name: bank,
          beneficiary_name: accountName.trim(),
          account_number: accountNumber.trim() || null,
          amount: usdAmount,
          currency: amountCurrency,
          payment_method: method,
          swift_bic: swiftBic.trim() || null,
          pix_key_type:
            destination === "Brazil" && method === "PIX"
              ? pixKeyType
              : null,
          pix_key:
            destination === "Brazil" && method === "PIX"
              ? pixKey.trim()
              : null,
          note: note.trim() || null,
          status: "pending"
        });

      if (error) throw error;

      setPendingReceipt({
  reference: `WB-${Date.now()}`,
  date: new Date().toLocaleString(),
  status: "Pending",
  beneficiary: accountName.trim(),
  country: destination,
  bank: bank,
  amount: numericAmount,
  currency: amountCurrency,
  method: method,
  account: isBrazilPix ? pixKey.trim() : accountNumber.trim(),
  note: note.trim()
});
setMessage("");
      setAmount("");
      setNote("");
      setAccountNumber("");
      setAccountName("");
      setSwiftBic("");
      setPixKey("");
      setBank("");
      setMethod("");
      onRefresh();
    } catch (error: any) {
      setMessage(error.message || "Transfer request could not be submitted.");
    } finally {
      setBusy(false);
    }
  }

  const isBrazilPix = destination === "Brazil" && method === "PIX";
  const isSwift = method === "SWIFT";
  const banks = bankDirectory[destination] || [];

  return (
    <>
      <style>{styles}</style>

      <div className="wb-transfer">
        <div className="wb-hero">
          <small>WESTERN BILL • PAYMENTS</small>
          <h2>Secure Transfers</h2>
          <p>
            Send funds to another Western Bill customer or submit
            an external bank transfer request.
          </p>
          <div className="wb-secure">
            <span>✦</span> Secure demo transfer service
          </div>
        </div>

        <div className="wb-card">
          <div className="wb-card-title">
            <div className="wb-step">01</div>
            <div>
              <strong>Choose transfer type</strong>
              <small>Select where you want to send funds</small>
            </div>
          </div>

          <div className="wb-methods">
            <button
              type="button"
              className={!external ? "active" : ""}
              onClick={() => {
                setExternal(false);
                setMessage("");
              }}
            >
              Western Bill
            </button>

            <button
              type="button"
              className={external ? "active" : ""}
              onClick={() => {
                setExternal(true);
                setMessage("");
              }}
            >
              Bank Transfer
            </button>
          </div>
        </div>

        {external && (
          <div className="wb-card">
            <div className="wb-card-title">
              <div className="wb-step">02</div>
              <div>
                <strong>Destination details</strong>
                <small>Choose the receiving country and bank</small>
              </div>
            </div>

            <label>Destination country</label>
            <select
              value={destination}
              onChange={e => {
                setDestination(e.target.value);
                setBank("");
                setMethod("");
                setAccountNumber("");
                setAccountName("");
                setSwiftBic("");
                setPixKey("");
                resetVerification();
              }}
            >
              {countries.map(item => (
                <option key={item.name} value={item.name}>
                  {item.flag} {item.name}
                </option>
              ))}
            </select>

            <label>Payment method</label>
            <select
              value={method}
              onChange={e => {
                setMethod(e.target.value);
                setBank("");
                setAccountNumber("");
                setSwiftBic("");
                setPixKey("");
                resetVerification();
              }}
            >
              <option value="">Choose payment method</option>
              {destination === "Brazil" && (
                <option value="PIX">PIX</option>
              )}
              <option value="Local Bank Transfer">
                Local Bank Transfer
              </option>
              <option value="SWIFT">SWIFT</option>
            </select>

            <label>Receiving bank</label>
            <select
              value={bank}
              onChange={e => setBank(e.target.value)}
            >
              <option value="">Choose bank</option>
              {banks.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {isBrazilPix && (
              <>
                <label>PIX key type</label>
                <select
                  value={pixKeyType}
                  onChange={e => setPixKeyType(e.target.value)}
                >
                  <option value="phone">Phone</option>
                  <option value="email">Email</option>
                  <option value="random">Random key</option>
                </select>

                <label>PIX key</label>
                <input
                  value={pixKey}
                  onChange={e => setPixKey(e.target.value)}
                  placeholder="Enter PIX key"
                />
              </>
            )}

            {!isBrazilPix && (
              <>
                <label>Beneficiary account number</label>
                <input
                  value={accountNumber}
                  onChange={e => setAccountNumber(e.target.value)}
                  placeholder="Enter account number"
                />
              </>
            )}

            {isSwift && (
              <>
                <label>SWIFT / BIC code</label>
                <input
                  value={swiftBic}
                  onChange={e => setSwiftBic(e.target.value)}
                  placeholder="Enter SWIFT/BIC code"
                />
              </>
            )}

            <label>Beneficiary full name</label>
            <input
              value={accountName}
              onChange={e => setAccountName(e.target.value)}
              placeholder="Enter beneficiary name"
            />
          </div>
        )}

        {!external && (
          <div className="wb-card">
            <div className="wb-card-title">
              <div className="wb-step">02</div>
              <div>
                <strong>Recipient details</strong>
                <small>Send to another Western Bill customer</small>
              </div>
            </div>

            <label>Recipient account number</label>
            <input
              value={recipient}
              onChange={e => {
                setRecipient(e.target.value);
                setRecipientName("");
                resetVerification();
              }}
              placeholder="Enter Western Bill account number"
            />

            <button
              type="button"
              className="wb-secondary"
              onClick={checkRecipient}
              disabled={checking || !recipient.trim()}
            >
              {checking ? "Checking..." : "Verify recipient"}
            </button>

            {verified && (
              <div className="wb-success">
                ✓ {recipientName}
              </div>
            )}
          </div>
        )}

        <div className="wb-card">
          <div className="wb-card-title">
            <div className="wb-step">{external ? "03" : "03"}</div>
            <div>
              <strong>Transfer amount</strong>
              <small>Enter the amount you want to send</small>
            </div>
          </div>

          <label>Amount ({amountCurrency})</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="0.00"
          />

          {validAmount && (
            <div className="wb-amount-preview">
              Transfer amount
              <strong>
                {displayAmount(numericAmount, amountCurrency)}
              </strong>
            </div>
          )}

          <label>Transfer note (optional)</label>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Add a short note"
            rows={3}
          />

          <button
            type="button"
            className="wb-primary"
            disabled={busy || !validAmount}
            onClick={external ? sendExternal : sendInternal}
          >
            {busy
              ? "Processing..."
              : external
                ? "Submit transfer request"
                : "Send money"}
          </button>

          {message && (
            <div
              className={
                message.toLowerCase().includes("success") ||
                message.toLowerCase().includes("submitted")
                  ? "wb-success"
                  : "wb-message"
              }
            >
              {message}
            </div>
          )}
        </div>
        
{pendingReceipt && (
  <div style={{
    background: "#fff",
    border: "1px solid #d9c79b",
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 22,
    boxShadow: "0 12px 35px rgba(10,30,60,.13)"
  }}>
    <div style={{
      background: "linear-gradient(135deg,#071b35,#173c68)",
      padding: "25px 20px",
      textAlign: "center",
      borderBottom: "4px solid #c9a34e"
    }}>
      <div style={{
        color: "#d9b65e",
        fontSize: 12,
        letterSpacing: 3,
        fontWeight: 800
      }}>
        WESTERN BILL
      </div>
      <h2 style={{
        color: "#fff",
        margin: "12px 0 5px",
        fontSize: 23
      }}>
        Transfer Receipt
      </h2>
      <div style={{
        display: "inline-block",
        marginTop: 10,
        padding: "6px 17px",
        borderRadius: 30,
        background: "rgba(226,179,77,.16)",
        color: "#f0c96e",
        fontSize: 12,
        fontWeight: 800,
        letterSpacing: 1
      }}>
        PENDING
      </div>
    </div>

    <div style={{padding: 20}}>
      <div style={{
        background: "#f5f7fa",
        borderRadius: 14,
        padding: 17,
        textAlign: "center",
        marginBottom: 20
      }}>
        <div style={{color: "#718096",fontSize: 12}}>
          TRANSFER AMOUNT
        </div>
        <div style={{
          color: "#102d50",
          fontSize: 27,
          fontWeight: 800,
          marginTop: 7
        }}>
          {pendingReceipt.currency}{" "}
          {pendingReceipt.amount.toLocaleString()}
        </div>
      </div>

      <div style={{
        color: "#b18a3d",
        fontSize: 12,
        fontWeight: 800,
        letterSpacing: 1,
        marginBottom: 12
      }}>
        TRANSACTION DETAILS
      </div>

      {[
        ["Reference", pendingReceipt.reference],
        ["Date", pendingReceipt.date],
        ["Beneficiary", pendingReceipt.beneficiary],
        ["Country", pendingReceipt.country],
        ["Bank", pendingReceipt.bank],
        ["Payment method", pendingReceipt.method],
        ["Account / PIX key", pendingReceipt.account]
      ].map(([label, value]) => (
        <div key={label} style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          padding: "11px 0",
          borderBottom: "1px solid #edf0f4",
          fontSize: 13
        }}>
          <span style={{color: "#718096"}}>{label}</span>
          <strong style={{
            color: "#172f4d",
            textAlign: "right",
            overflowWrap: "anywhere"
          }}>
            {value}
          </strong>
        </div>
      ))}

      {pendingReceipt.note && (
        <div style={{padding: "12px 0",fontSize: 13}}>
          <span style={{color: "#718096"}}>Note: </span>
          <strong>{pendingReceipt.note}</strong>
        </div>
      )}

      <div style={{
        textAlign: "center",
        color: "#9a7836",
        fontSize: 11,
        margin: "20px 0"
      }}>
        WESTERN BILL • OFFICIAL TRANSACTION RECEIPT
      </div>

      <button
        type="button"
        className="wb-primary"
        style={{width: "100%"}}
        onClick={() => setPendingReceipt(null)}
      >
        Done
      </button>
    </div>
  </div>
)}


        <button
          type="button"
          className="wb-back"
          onClick={() => onNavigate("Home")}
        >
          ← Back to dashboard
        </button>
      </div>
    </>
  );
}