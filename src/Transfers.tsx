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
  background: linear-gradient(135deg,#092b55,#1265ad);
  color: white;
  padding: 25px 22px;
  border-radius: 20px;
  margin-bottom: 20px;
}
.wb-hero small {
  color: #b9dcff;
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
  color: #e0edfb;
  font-size: 13px;
  margin: 0;
  line-height: 1.6;
}
.wb-secure {
  display: inline-block;
  margin-top: 16px;
  background: rgba(255,255,255,.13);
  color: #e3f1ff;
  padding: 8px 12px;
  border-radius: 30px;
  font-size: 11px;
  font-weight: 700;
}
.wb-card {
  background: white;
  border: 1px solid #e3eaf3;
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
  color: #1265ad;
  background: #eaf4ff;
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
.wb-transfer select,
.wb-transfer textarea {
  width: 100%;
  min-height: 48px;
  border: 1px solid #dce3ed;
  border-radius: 11px;
  background: #fbfcfe;
  padding: 12px 13px;
  color: #182943;
  font-size: 14px;
  outline: none;
}
.wb-transfer textarea {
  min-height: 85px;
  resize: vertical;
}
.wb-transfer input:focus,
.wb-transfer select:focus,
.wb-transfer textarea:focus {
  border-color: #2383d2;
  box-shadow: 0 0 0 3px rgba(35,131,210,.12);
  background: white;
}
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
  border: 1.5px solid #1676c5;
  background: #eaf4ff;
  color: #075da5;
}
.wb-primary {
  width: 100%;
  border: 0;
  border-radius: 12px;
  padding: 15px;
  background: linear-gradient(135deg,#1265ad,#2388d5);
  color: white;
  font-weight: 900;
  font-size: 14px;
  cursor: pointer;
  margin-top: 15px;
}
.wb-primary:disabled,
.wb-check:disabled {
  opacity: .6;
  cursor: not-allowed;
}
.wb-check {
  width: 100%;
  border: 1px solid #1676c5;
  background: #eaf4ff;
  color: #075da5;
  border-radius: 11px;
  padding: 13px;
  margin-top: 14px;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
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
.wb-success {
  padding: 12px;
  border-radius: 10px;
  background: #eff8f2;
  border: 1px solid #cce8d5;
  color: #27633b;
  font-size: 12px;
  margin-top: 12px;
}
.wb-amount-preview {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 12px;
  margin-top: 10px;
  border-radius: 10px;
  background: #edf6ff;
  color: #315b82;
  font-size: 12px;
}
.wb-amount-preview strong { color: #075da5; }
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

type ReceiptData = {
  reference: string;
  date: string;
  status: string;
  beneficiary: string;
  country: string;
  bank: string;
  amount: number;
  currency: string;
  method: string;
  account: string;
  note: string;
};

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
  const [pendingReceipt, setPendingReceipt] =
    useState<ReceiptData | null>(null);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [verified, setVerified] = useState(false);

  const selectedCountry =
    countries.find(item => item.name === destination) || countries[0];

  const amountCurrency = external
    ? selectedCountry.currency
    : countryCurrencies[country] || "USD";

  const numericAmount = Number(amount);
  const validAmount =
    Number.isFinite(numericAmount) && numericAmount > 0;

  const isBrazilPix = destination === "Brazil" && method === "PIX";
  const isSwift = method === "SWIFT";
  const banks = bankDirectory[destination] || [];

  function resetVerification() {
    setVerified(false);
    setRecipientName("");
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
    setRecipientName("");

    if (!recipient.trim()) {
      setMessage("Enter the recipient's Western Bill account number.");
      return;
    }

    setChecking(true);

    try {
      const { data, error } = await supabase.rpc(
        "verify_recipient",
        { p_recipient_account: recipient.trim() }
      );

      if (error) throw error;

      const result = Array.isArray(data) ? data[0] : data;

      if (!result || !result.account_number) {
        setMessage("Western Bill account could not be verified.");
        return;
      }

      if (result.account_status?.toLowerCase() !== "active") {
        setMessage("This recipient account is not active.");
        return;
      }

      setRecipientName(result.full_name || "Western Bill customer");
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

      setPendingReceipt({
        reference: `WB-${Date.now()}`,
        date: new Date().toLocaleString(),
        status: "Successful",
        beneficiary: recipientName,
        country: "Western Bill",
        bank: "Western Bill",
        amount: numericAmount,
        currency: amountCurrency,
        method: "Internal Transfer",
        account: recipient.trim(),
        note: note.trim()
      });

      setMessage("");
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
      setMessage(
        "Choose a payment method and bank, then enter the beneficiary name."
      );
      return;
    }

    if (isBrazilPix) {
      if (!pixKey.trim()) {
        setMessage("Enter the PIX key.");
        return;
      }
    } else if (!accountNumber.trim()) {
      setMessage("Enter the beneficiary account number.");
      return;
    }

    if (isSwift && !swiftBic.trim()) {
      setMessage("Enter the SWIFT/BIC code.");
      return;
    }

    setBusy(true);

    try {
      const usdAmount = convertAmountToUSD(
        numericAmount,
        amountCurrency
      );

      const beneficiaryAccount = isBrazilPix
        ? pixKey.trim()
        : accountNumber.trim();

      const { error } = await supabase
        .from("external_transfer_requests")
        .insert({
          sender_id: user.id,
          user_id: user.id,
          bank_country: destination,
          country: destination,
          bank_name: bank,
          beneficiary_name: accountName.trim(),
          beneficiary_account: beneficiaryAccount,
          account_number: beneficiaryAccount,
          amount: usdAmount,
          currency: amountCurrency,
          description: note.trim() || null,
          note: note.trim() || null,
          payment_method: method,
          swift_bic: swiftBic.trim() || null,
          pix_key_type: isBrazilPix ? pixKeyType : null,
          pix_key: isBrazilPix ? pixKey.trim() : null,
          status: "pending"
        });

      if (error) throw error;

      setPendingReceipt({
        reference: `WB-${Date.now()}`,
        date: new Date().toLocaleString(),
        status: "Pending Admin Review",
        beneficiary: accountName.trim(),
        country: destination,
        bank,
        amount: numericAmount,
        currency: amountCurrency,
        method,
        account: beneficiaryAccount,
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
      setMessage(
        error.message || "Transfer request could not be submitted."
      );
    } finally {
      setBusy(false);
    }
  }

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
            ✦ Secure demo transfer service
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
                setMessage("");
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

            <div className="wb-warning">
              External bank transfers are demo requests and require
              administrator review. No real bank payment is made.
            </div>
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
                resetVerification();
              }}
              placeholder="Enter Western Bill account number"
            />

            <button
              type="button"
              className="wb-check"
              onClick={checkRecipient}
              disabled={checking || !recipient.trim()}
            >
              {checking ? "Checking..." : "Verify recipient"}
            </button>

            {verified && (
              <div className="wb-success">
                ✓ Verified recipient: {recipientName}
              </div>
            )}
          </div>
        )}

        <div className="wb-card">
          <div className="wb-card-title">
            <div className="wb-step">03</div>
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
            disabled={
              busy ||
              !validAmount ||
              (!external && !verified)
            }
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
                message.toLowerCase().includes("success")
                  ? "wb-success"
                  : "wb-message"
              }
            >
              {message}
            </div>
          )}
        </div>
        {pendingReceipt && (
          <div
            style={{
              background: "#fff",
              border: "1px solid #dce8f5",
              borderRadius: 20,
              overflow: "hidden",
              marginBottom: 22,
              boxShadow: "0 12px 35px rgba(10,30,60,.10)"
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg,#092b55,#1265ad)",
                padding: "25px 20px",
                textAlign: "center"
              }}
            >
              <div
                style={{
                  color: "#c8e4ff",
                  fontSize: 12,
                  letterSpacing: 3,
                  fontWeight: 800
                }}
              >
                WESTERN BILL
              </div>

              <h2
                style={{
                  color: "#fff",
                  margin: "12px 0 5px",
                  fontSize: 23
                }}
              >
                Transfer Receipt
              </h2>

              <div
                style={{
                  display: "inline-block",
                  marginTop: 10,
                  padding: "6px 17px",
                  borderRadius: 30,
                  background: "rgba(255,255,255,.15)",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: 1
                }}
              >
                {pendingReceipt.status.toUpperCase()}
              </div>
            </div>

            <div style={{ padding: 20 }}>
              <div
                style={{
                  background: "#f0f6fc",
                  borderRadius: 14,
                  padding: 17,
                  textAlign: "center",
                  marginBottom: 20
                }}
              >
                <div style={{ color: "#718096", fontSize: 12 }}>
                  TRANSFER AMOUNT
                </div>

                <div
                  style={{
                    color: "#102d50",
                    fontSize: 27,
                    fontWeight: 800,
                    marginTop: 7
                  }}
                >
                  {pendingReceipt.currency}{" "}
                  {pendingReceipt.amount.toLocaleString()}
                </div>
              </div>

              <div
                style={{
                  color: "#1265ad",
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: 1,
                  marginBottom: 12
                }}
              >
                TRANSACTION DETAILS
              </div>

              {[
                ["Reference", pendingReceipt.reference],
                ["Date", pendingReceipt.date],
                ["Status", pendingReceipt.status],
                ["Beneficiary", pendingReceipt.beneficiary],
                ["Country", pendingReceipt.country],
                ["Bank", pendingReceipt.bank],
                ["Payment method", pendingReceipt.method],
                ["Account / PIX key", pendingReceipt.account]
              ].map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "11px 0",
                    borderBottom: "1px solid #edf0f4",
                    fontSize: 13
                  }}
                >
                  <span style={{ color: "#718096" }}>
                    {label}
                  </span>

                  <strong
                    style={{
                      color: "#172f4d",
                      textAlign: "right",
                      overflowWrap: "anywhere"
                    }}
                  >
                    {value}
                  </strong>
                </div>
              ))}

              {pendingReceipt.note && (
                <div style={{ padding: "12px 0", fontSize: 13 }}>
                  <span style={{ color: "#718096" }}>Note: </span>
                  <strong>{pendingReceipt.note}</strong>
                </div>
              )}

              <div
                style={{
                  textAlign: "center",
                  color: "#718096",
                  fontSize: 11,
                  margin: "20px 0"
                }}
              >
                WESTERN BILL • TRANSACTION RECEIPT
              </div>

              <button
                type="button"
                className="wb-primary"
                style={{ width: "100%" }}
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