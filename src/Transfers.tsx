
import { useState } from "react";
import { supabase } from "./supabase";
import { countryCurrencies } from "./currency";
import { t } from "./translations";

type Props = {
  user: any;
  externalRequests: any[];
  page: string;
  language?: string;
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
  { name: "Mexico", flag: "🇲🇽", currency: "MXN" },
  { name: "Nicaragua", flag: "🇳🇮", currency: "NIO" }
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
  ],
  Nicaragua: [
    "BAC Credomatic",
    "Banco de Finanzas (BDF)",
    "Banco LAFISE Bancentro",
    "Banco de la Producción (Banpro)",
    "Banco Ficohsa Nicaragua",
    "Banco Atlántida Nicaragua"
  ]
};

const styles = `
.wb-transfer {
  width:100%; max-width:760px; margin:0 auto;
  color:#17243b; font-family:inherit;
}
.wb-transfer * { box-sizing:border-box; }

.wb-hero {
  background:linear-gradient(135deg,#06162e 0%,#0b2d55 55%,#145b91 100%);
  color:white; padding:27px 23px; border-radius:22px;
  margin-bottom:20px; position:relative; overflow:hidden;
  box-shadow:0 12px 28px rgba(5,25,55,.18);
}
.wb-hero:after {
  content:""; position:absolute; width:170px; height:170px;
  right:-55px; top:-65px; border:1px solid rgba(220,178,91,.3);
  border-radius:50%; box-shadow:0 0 0 18px rgba(220,178,91,.06),
  0 0 0 38px rgba(220,178,91,.04);
}
.wb-hero small {
  color:#e3c27d; letter-spacing:2px;
  font-size:10px; font-weight:900;
}
.wb-hero h2 {
  color:white!important; font-size:26px;
  margin:12px 0 8px; font-weight:850;
}
.wb-hero p {
  color:#d6e4f4; font-size:13px;
  margin:0; line-height:1.7; max-width:440px;
}
.wb-secure {
  display:inline-block; margin-top:17px;
  background:rgba(224,190,119,.13);
  border:1px solid rgba(224,190,119,.35);
  color:#f1d99f; padding:8px 13px;
  border-radius:30px; font-size:11px; font-weight:800;
}
.wb-card {
  background:#fff; border:1px solid #e5eaf1;
  border-radius:19px; padding:21px; margin-bottom:17px;
  box-shadow:0 7px 22px rgba(10,30,60,.055);
}
.wb-card-title {
  display:flex; align-items:center; gap:12px;
  margin-bottom:18px;
}
.wb-step {
  width:38px; height:38px; border-radius:12px;
  display:grid; place-items:center; color:#9a7029;
  background:linear-gradient(145deg,#fff8e9,#f5e7c7);
  border:1px solid #ead8ad; font-weight:900;
  flex-shrink:0;
}
.wb-card-title strong {
  display:block; font-size:15px;
  color:#102746; font-weight:850;
}
.wb-card-title small {
  display:block; color:#8793a4;
  font-size:11px; margin-top:4px;
}
.wb-transfer label {
  display:block; color:#34465f; font-size:12px;
  font-weight:800; margin:16px 0 8px;
}
.wb-transfer input,
.wb-transfer select,
.wb-transfer textarea {
  width:100%; min-height:49px;
  border:1px solid #dce3ec; border-radius:12px;
  background:#f9fbfd; padding:12px 14px;
  color:#172b47; font-size:14px; outline:none;
}
.wb-transfer textarea { min-height:88px; resize:vertical; }
.wb-transfer input:focus,
.wb-transfer select:focus,
.wb-transfer textarea:focus {
  border-color:#b48a43;
  box-shadow:0 0 0 3px rgba(180,138,67,.12);
  background:white;
}
.wb-methods {
  display:grid; grid-template-columns:repeat(2,minmax(0,1fr));
  gap:11px;
}
.wb-methods button {
  border:1px solid #dce3ec; background:#f8fafc;
  color:#34465f; border-radius:12px;
  padding:15px 9px; font-weight:800;
  font-size:12px; cursor:pointer;
}
.wb-methods button.active {
  border:1.5px solid #b48a43;
  background:linear-gradient(145deg,#fff9eb,#f5e8ca);
  color:#76551f;
}
.wb-primary,.wb-submit {
  width:100%; border:0; border-radius:13px;
  padding:16px; margin-top:16px;
  background:linear-gradient(110deg,#092344,#124d80);
  color:white; font-weight:900; font-size:14px;
  cursor:pointer; box-shadow:0 7px 16px rgba(8,42,78,.16);
}
.wb-primary:disabled,.wb-check:disabled {
  opacity:.55; cursor:not-allowed;
}
.wb-track-shortcut {
  display:inline-flex;
  align-items:center;
  gap:10px;
  margin-top:16px;
  padding:9px 13px 9px 9px;
  border:1px solid rgba(224,190,119,.45);
  border-radius:13px;
  background:rgba(4,20,42,.55);
  color:#f5dfae;
  font-size:12px;
  font-weight:850;
  cursor:pointer;
  position:relative;
  z-index:1;
}

.wb-track-icon {
  width:34px;
  height:34px;
  display:grid;
  place-items:center;
  border-radius:10px;
  background:#f2dfb5;
  color:#092344;
}

.wb-track-icon svg {
  width:19px;
  height:19px;
}

.wb-track-arrow {
  font-size:20px;
  line-height:1;
  margin-left:3px;
}
.wb-check {
  width:100%; border:1px solid #c9ad73;
  background:#fff8e9; color:#76551f;
  border-radius:12px; padding:14px;
  margin-top:14px; font-size:13px;
  font-weight:850; cursor:pointer;
}
.wb-back {
  width:100%; border:1px solid #dce3ec;
  border-radius:12px; padding:14px;
  margin-top:10px; color:#34465f;
  background:#f8fafc; font-weight:800; cursor:pointer;
}
.wb-message {
  padding:13px; border-radius:11px;
  background:#f3f6fa; border:1px solid #e1e7ef;
  color:#46566f; font-size:12px;
  line-height:1.6; margin:13px 0;
  overflow-wrap:anywhere;
}
.wb-success {
  padding:13px; border-radius:11px;
  background:#edf8f1; border:1px solid #c9e8d3;
  color:#23683d; font-size:12px; margin-top:13px;
}
.wb-amount-preview {
  display:flex; justify-content:space-between;
  gap:10px; padding:14px; margin-top:11px;
  border-radius:12px; background:#f7f1e4;
  border:1px solid #eadbb9; color:#66532f; font-size:12px;
}
.wb-amount-preview strong { color:#76551f; }
.wb-warning {
  padding:13px; border-radius:11px;
  background:#fff8e9; border:1px solid #f0dfb7;
  color:#806222; font-size:11px;
  line-height:1.6; margin-top:13px;
}
.wb-wait,.wb-receipt-overlay {
  position:fixed; inset:0; z-index:9999;
  background:#071a33; display:flex;
  align-items:center; justify-content:center;
  padding:18px; overflow-y:auto;
}
.wb-wait-card,.wb-receipt {
  width:100%; max-width:430px; background:white;
  border:1px solid #e5d6b5; border-radius:23px;
  padding:26px; text-align:center;
  box-shadow:0 18px 50px rgba(0,0,0,.25);
}
.wb-spinner {
  width:62px; height:62px; border:5px solid #f1e8d6;
  border-top-color:#b48a43; border-radius:50%;
  margin:5px auto 20px; animation:wbspin 1s linear infinite;
}
@keyframes wbspin { to { transform:rotate(360deg); } }
.wb-wait h2 { color:#102746; margin:0 0 8px; }
.wb-wait p {
  color:#718096; font-size:13px; line-height:1.7;
}
.wb-receipt-header {
  padding-bottom:19px; border-bottom:1px dashed #d8e1ec;
}
.wb-receipt-logo {
  color:#9a7029; font-size:12px;
  font-weight:950; letter-spacing:2px;
}
.wb-receipt-header h2 {
  color:#102746; margin:12px 0 5px;
}
.wb-receipt-header p {
  color:#8995a5; font-size:12px; margin:0;
}
.wb-receipt-status { padding:21px 0 15px; }
.wb-receipt-check {
  width:57px; height:57px; margin:auto;
  display:grid; place-items:center; border-radius:50%;
  background:#e8f7ed; color:#219653;
  font-size:28px; font-weight:900;
}
.wb-receipt-status h3 { color:#168044; margin:11px 0 5px; }
.wb-receipt-status p {
  color:#7b8797; font-size:12px; margin:0;
}
.wb-receipt-details { text-align:left; margin-top:8px; }
.wb-receipt-details div {
  display:flex; justify-content:space-between;
  gap:12px; padding:11px 0;
  border-bottom:1px solid #edf0f4; font-size:12px;
}
.wb-receipt-details span { color:#7b8797; }
.wb-receipt-details strong {
  color:#1b2d47; text-align:right; overflow-wrap:anywhere;
}
@media(max-width:480px) {
  .wb-hero { padding:23px 18px; }
  .wb-card { padding:17px; }
  .wb-hero h2 { font-size:23px; }
  .wb-wait-card,.wb-receipt { padding:21px; }
}
`;

type ReceiptData = {
  reference: string;
  date: string;
  status: "Successful" | "Pending";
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
  externalRequests,
  onNavigate,
  onRefresh,
  country = "Nigeria",
  exchangeRates,
  language = "English"
}: Props) {
  const tr = (key: string) => t(language, key);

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
  const [preparingUpgrade, setPreparingUpgrade] = useState(false);

async function beginUpgradeFlow() {
  setPreparingUpgrade(true);

  await new Promise(resolve => setTimeout(resolve, 7000));

  setPreparingUpgrade(false);
  onNavigate("Identity Verification");
}
  const [pendingReceipt, setPendingReceipt] =
    useState<ReceiptData | null>(null);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [verified, setVerified] = useState(false);
  const [trackingRequest, setTrackingRequest] = useState<any | null>(null);
const [showTrackingList, setShowTrackingList] = useState(false);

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

  const receiptText = {
    successful: {
      English: "Successful",
      Portuguese: "Bem-sucedida",
      French: "Réussie",
      Spanish: "Exitosa"
    },
    pending: {
      English: "Pending",
      Portuguese: "Pendente",
      French: "En attente",
      Spanish: "Pendiente"
    },
    localBank: {
      English: "Local Bank Transfer",
      Portuguese: "Transferência bancária local",
      French: "Virement bancaire local",
      Spanish: "Transferencia bancaria local"
    },
    internal: {
      English: "Internal Transfer",
      Portuguese: "Transferência interna",
      French: "Virement interne",
      Spanish: "Transferencia interna"
    },
    amount: {
      English: "Amount",
      Portuguese: "Valor",
      French: "Montant",
      Spanish: "Importe"
    }
  };

  const languageKey = (
    ["Portuguese", "French", "Spanish"].includes(language)
      ? language
      : "English"
  ) as "English" | "Portuguese" | "French" | "Spanish";

  function resetVerification() {
    setVerified(false);
    setRecipientName("");
    setMessage("");
  }

  function convertAmountToUSD(value: number, currency: string): number {
    if (currency === "USD") return value;

    const rate = exchangeRates?.[currency];

    if (!rate || rate <= 0) {
      throw new Error(tr("exchangeRateUnavailable"));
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
      setMessage(tr("enterRecipientAccount"));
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
        setMessage(tr("recipientNotVerified"));
        return;
      }

      if (result.account_status?.toLowerCase() !== "active") {
        setMessage(tr("recipientInactive"));
        return;
      }

      setRecipientName(
        result.full_name || `Western Bill ${tr("customer").toLowerCase()}`
      );

      setVerified(true);
      setMessage(tr("recipientVerified"));
    } catch (error: any) {
      setMessage(error.message || tr("unableVerifyRecipient"));
    } finally {
      setChecking(false);
    }
  }

  async function sendInternal() {
    setMessage("");

    if (!recipient.trim() || !verified) {
      setMessage(tr("verifyBeforeContinue"));
      return;
    }

    if (!validAmount) {
      setMessage(tr("validTransferAmount"));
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

      await new Promise(resolve => setTimeout(resolve, 6000));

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
      setMessage(error.message || tr("transferFailed"));
    } finally {
      setBusy(false);
    }
  }

  async function sendExternal() {
    setMessage("");

    if (!validAmount) {
      setMessage(tr("validTransferAmount"));
      return;
    }

    if (!method || !bank || !accountName.trim()) {
      setMessage(tr("chooseMethodBankName"));
      return;
    }

    if (isBrazilPix && !pixKey.trim()) {
      setMessage(tr("enterPix"));
      return;
    }

    if (!isBrazilPix && !accountNumber.trim()) {
      setMessage(tr("enterBeneficiaryAccount"));
      return;
    }

    if (isSwift && !swiftBic.trim()) {
      setMessage(tr("enterSwift"));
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
        status: "Pending",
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
      setMessage(error.message || tr("requestFailed"));
    } finally {
      setBusy(false);
    }
  }

  if (busy) {
    return (
      <>
        <style>{styles}</style>
        <div className="wb-wait">
          <div className="wb-wait-card">
            <div className="wb-spinner" />
            <h2>{tr("transferProcessing")}</h2>
            <p>{tr("processingMessage")}</p>
          </div>
        </div>
      </>
    );
  }
if (preparingUpgrade) {
  return (
    <>
      <style>{styles}</style>

      <div className="wb-wait">
        <div className="wb-wait-card">
          <div className="wb-spinner" />
          <h2>Preparing your account upgrade...</h2>
          <p>
            Please wait while we securely open identity verification.
          </p>
        </div>
      </div>
    </>
  );
}
if (message && message.toLowerCase().includes("limit")) {
  return (
    <>
      <style>{styles}</style>

      <div className="wb-receipt-overlay">
        <div className="wb-receipt">
          <div className="wb-receipt-header">
            <div className="wb-receipt-logo">WESTERN BILL</div>
            <h2>Transfer Limit Notice</h2>
            <p>Important account information</p>
          </div>

          <div className="wb-receipt-status">
            <div
              className="wb-receipt-check"
              style={{
                background: "#fff4df",
                color: "#b47b16"
              }}
            >
              !
            </div>

            <h3 style={{ color: "#b47b16" }}>
              Transfer Limit Reached
            </h3>

            <p>{message}</p>
          </div>

          <button
            className="wb-submit"
            type="button"
            onClick={() => setMessage("")}
          >
            Close
          </button>

          <button
            className="wb-back"
            type="button"
            onClick={beginUpgradeFlow}
          >
            Upgrade Account
          </button>
        </div>
      </div>
    </>
  );
}

  if (pendingReceipt) {
    const translatedStatus =
      pendingReceipt.status === "Successful"
        ? receiptText.successful[languageKey]
        : receiptText.pending[languageKey];

    const translatedMethod =
      pendingReceipt.method === "Internal Transfer"
        ? receiptText.internal[languageKey]
        : pendingReceipt.method === "Local Bank Transfer"
          ? receiptText.localBank[languageKey]
          : pendingReceipt.method;

    return (
      <>
        <style>{styles}</style>

        <div className="wb-receipt-overlay">
          <div className="wb-receipt">
            <div className="wb-receipt-header">
              <div className="wb-receipt-logo">WESTERN BILL</div>
              <h2>{tr("transferReceipt")}</h2>
              <p>{tr("transactionConfirmation")}</p>
            </div>

            <div className="wb-receipt-status">
              <div className="wb-receipt-check">
                {pendingReceipt.status === "Successful" ? "✓" : "◷"}
              </div>

              <h3
                style={{
                  color:
                    pendingReceipt.status === "Successful"
                      ? "#168044"
                      : "#b47b16"
                }}
              >
                {translatedStatus}
              </h3>

              <p>{tr("requestRecorded")}</p>
            </div>

            <div className="wb-receipt-details">
              <div>
                <span>{tr("referenceLabel")}</span>
                <strong>{pendingReceipt.reference}</strong>
              </div>

              <div>
                <span>{tr("dateLabel")}</span>
                <strong>{pendingReceipt.date}</strong>
              </div>

              <div>
                <span>{tr("statusLabel")}</span>
                <strong>{translatedStatus}</strong>
              </div>

              <div>
                <span>{tr("beneficiaryLabel")}</span>
                <strong>{pendingReceipt.beneficiary}</strong>
              </div>

              <div>
                <span>{tr("countryLabel")}</span>
                <strong>{pendingReceipt.country}</strong>
              </div>

              <div>
                <span>{tr("bankLabel")}</span>
                <strong>{pendingReceipt.bank}</strong>
              </div>

              <div>
                <span>{tr("paymentMethod")}</span>
                <strong>{translatedMethod}</strong>
              </div>

              <div>
                <span>{tr("accountPixKey")}</span>
                <strong>{pendingReceipt.account}</strong>
              </div>

              <div>
                <span>{tr("amountLabel")}</span>
                <strong>
                  {displayAmount(
                    pendingReceipt.amount,
                    pendingReceipt.currency
                  )}
                </strong>
              </div>

              {pendingReceipt.note && (
                <div>
                  <span>{tr("noteLabel")}</span>
                  <strong>{pendingReceipt.note}</strong>
                </div>
              )}
            </div>

            <button
              className="wb-submit"
              onClick={() => setPendingReceipt(null)}
            >
              {tr("done")}
            </button>

            <button
              className="wb-back"
              onClick={() => onNavigate("Home")}
            >
              {tr("backDashboard")}
            </button>
          </div>
        </div>
      </>
    );
  }
  if (trackingRequest) {
    const request = trackingRequest;
    const history = Array.isArray(request.tracking_history)
      ? request.tracking_history
      : [];

    return (
      <>
        <style>{styles}</style>

        <div className="wb-transfer">
          <div className="wb-hero">
            <small>WESTERN BILL • TRANSFERS</small>
            <h2>Transfer Tracking</h2>
            <p>Follow the latest updates on your bank transfer request.</p>
          </div>

          <div className="wb-card">
            <button
              className="wb-back"
              onClick={() => setTrackingRequest(null)}
            >
              ← Back to Bank Transfer
            </button>

            <h3>{request.beneficiary_name}</h3>
            <p>Bank: {request.bank_name}</p>
            <p>Destination: {request.bank_country}</p>
            <p>Request Status: <strong>{request.status}</strong></p>
            <p>
              Processing Stage:{" "}
              <strong>{request.tracking_stage || "Request Received"}</strong>
            </p>

            {request.tracking_note && (
              <div className="wb-success">{request.tracking_note}</div>
            )}

            {Number(request.fee_amount) > 0 && (
              <p>Transfer Fee: {request.fee_amount}</p>
            )}

            {request.exchange_rate && (
              <p>Exchange Rate: {request.exchange_rate}</p>
            )}

            {request.estimated_delivery && (
              <p>
                Estimated Delivery:{" "}
                {new Date(request.estimated_delivery).toLocaleDateString()}
              </p>
            )}

            <h3>Tracking History</h3>

            {history.length === 0 ? (
              <p className="wb-message">
                Tracking updates will appear here when your transfer is updated.
              </p>
            ) : (
              history.map((item: any, index: number) => (
                <div
                  key={`${request.id}-${index}`}
                  style={{
                    borderLeft: "3px solid #c9a45c",
                    paddingLeft: "13px",
                    marginTop: "16px"
                  }}
                >
                  <strong>{item.stage}</strong>
                  {item.note && <p>{item.note}</p>}
                  {item.date && (
                    <small>{new Date(item.date).toLocaleString()}</small>
                  )}
                </div>
              ))
            )}

            <small style={{ display: "block", marginTop: "18px" }}>
              Submitted: {new Date(request.created_at).toLocaleString()}
            </small>
          </div>
        </div>
      </>
    );
  }
  
  if (showTrackingList && !trackingRequest) {
    return (
      <>
        <style>{styles}</style>
        <div className="wb-transfer">
          <div className="wb-hero">
            <small>WESTERN BILL • TRANSFERS</small>
            <h2>Track Transfer</h2>
            <p>Choose a submitted bank transfer to view its latest tracking updates.</p>
          </div>

          <div className="wb-card">
            <button
              type="button"
              className="wb-back"
              onClick={() => setShowTrackingList(false)}
            >
              ← Back to Bank Transfer
            </button>

            {externalRequests.length === 0 ? (
              <p className="wb-message">
                You have no submitted bank transfer requests yet.
              </p>
            ) : (
              externalRequests.map((request: any) => (
                <div
                  key={request.id}
                  style={{
                    border: "1px solid #e5eaf1",
                    borderRadius: "13px",
                    padding: "14px",
                    marginTop: "12px"
                  }}
                >
                  <strong>{request.beneficiary_name}</strong>
                  <p>{request.bank_name} • {request.bank_country}</p>
                  <p>
                    Status: <strong>{request.status}</strong>
                  </p>
                  <button
                    type="button"
                    className="wb-check"
                    onClick={() => setTrackingRequest(request)}
                  >
                    View Tracking Details →
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>

      <div className="wb-transfer">
        <div className="wb-hero">
          <small>WESTERN BILL • PAYMENTS</small>

          <h2>{tr("secureTransfers")}</h2>

          <p>{tr("transferDescription")}</p>

          
           
        <div className="wb-secure">
          {tr("secureService")}
        </div>

        {external && externalRequests.length > 0 && (
          <button
            type="button"
            className="wb-track-shortcut"
            onClick={() => setShowTrackingList(true)}
          >
            <span className="wb-track-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
            </span>
            <span>Track Transfer</span>
            <span className="wb-track-arrow">›</span>
          </button>
        )}
      </div>

      <div className="wb-card">

          
          <div className="wb-card-title">
            <div className="wb-step">01</div>

            <div>
              <strong>{tr("chooseTransferType")}</strong>
              <small>{tr("selectWhereToSend")}</small>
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
              {tr("westernBill")}
            </button>

            <button
              type="button"
              className={external ? "active" : ""}
              onClick={() => {
                setExternal(true);
                setMessage("");
              }}
            >
              {tr("bankTransferOption")}
            </button>
          </div>
        </div>

        {external && (
          <div className="wb-card">
            <div className="wb-card-title">
              <div className="wb-step">02</div>

              <div>
                <strong>{tr("destinationDetails")}</strong>
                <small>{tr("chooseReceivingCountry")}</small>
              </div>
            </div>

            <label>{tr("destinationCountry")}</label>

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

            <label>{tr("paymentMethodLabel")}</label>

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
              <option value="">
                {tr("choosePaymentMethod")}
              </option>

              {destination === "Brazil" && (
                <option value="PIX">PIX</option>
              )}

              <option value="Local Bank Transfer">
                {receiptText.localBank[languageKey]}
              </option>

              <option value="SWIFT">SWIFT</option>
            </select>

            <label>{tr("receivingBank")}</label>

            <select
              value={bank}
              onChange={e => setBank(e.target.value)}
            >
              <option value="">{tr("chooseBank")}</option>

              {banks.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {isBrazilPix && (
              <>
                <label>{tr("pixKeyType")}</label>

                <select
                  value={pixKeyType}
                  onChange={e => setPixKeyType(e.target.value)}
                >
                  <option value="phone">{tr("phone")}</option>
                  <option value="email">{tr("email")}</option>
                  <option value="random">{tr("randomKey")}</option>
                </select>

                <label>{tr("pixKey")}</label>

                <input
                  value={pixKey}
                  onChange={e => setPixKey(e.target.value)}
                  placeholder={tr("enterPixKey")}
                />
              </>
            )}

            {!isBrazilPix && (
              <>
                <label>{tr("beneficiaryAccountNumber")}</label>

                <input
                  value={accountNumber}
                  onChange={e => setAccountNumber(e.target.value)}
                  placeholder={tr("enterAccountNumber")}
                />
              </>
            )}

            {isSwift && (
              <>
                <label>{tr("swiftCode")}</label>

                <input
                  value={swiftBic}
                  onChange={e => setSwiftBic(e.target.value)}
                  placeholder={tr("enterSwiftCode")}
                />
              </>
            )}

            <label>{tr("beneficiaryFullName")}</label>

            <input
              value={accountName}
              onChange={e => setAccountName(e.target.value)}
              placeholder={tr("enterBeneficiaryName")}
            />
          </div>
        )}

      
        {!external && (
          <div className="wb-card">
            <div className="wb-card-title">
              <div className="wb-step">02</div>

              <div>
                <strong>{tr("recipientDetails")}</strong>
                <small>{tr("sendWesternBillCustomer")}</small>
              </div>
            </div>

            <label>{tr("recipientAccountNumber")}</label>

            <input
              value={recipient}
              onChange={e => {
                setRecipient(e.target.value);
                resetVerification();
              }}
              placeholder={tr("enterWesternBillAccount")}
            />

            <button
              type="button"
              className="wb-check"
              onClick={checkRecipient}
              disabled={checking || !recipient.trim()}
            >
              {checking
                ? tr("checking")
                : tr("verifyRecipient")}
            </button>

            {verified && (
              <div className="wb-success">
                ✓ {tr("verifiedRecipient")}: {recipientName}
              </div>
            )}
          </div>
        )}

        <div className="wb-card">
          <div className="wb-card-title">
            <div className="wb-step">03</div>

            <div>
              <strong>{tr("transferAmount")}</strong>
              <small>{tr("enterAmountToSend")}</small>
            </div>
          </div>

          <label>
            {receiptText.amount[languageKey]} ({amountCurrency})
          </label>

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
              {tr("transferAmountLabel")}

              <strong>
                {displayAmount(numericAmount, amountCurrency)}
              </strong>
            </div>
          )}

          <label>{tr("optionalNote")}</label>

          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder={tr("addShortNote")}
            rows={3}
          />

          <button
            type="button"
            className="wb-primary"
            disabled={
              !validAmount ||
              (!external && !verified)
            }
            onClick={external ? sendExternal : sendInternal}
          >
            {external
              ? tr("submitTransfer")
              : tr("sendMoneyButton")}
          </button>

          {message && (
  message.toLowerCase().includes("limit") ? (
    <div
      className="wb-message"
      style={{
        border: "1px solid #e6ce98",
        background: "#fff8e9",
        color: "#76551f",
        padding: 18,
        borderRadius: 14
      }}
    >
      <strong
        style={{
          display: "block",
          fontSize: 15,
          marginBottom: 10
        }}
      >
        Transfer Limit Reached
      </strong>

      <div style={{ marginBottom: 16 }}>
        {message}
      </div>

      <button
        type="button"
        onClick={() => setMessage("")}
        style={{
          width: "100%",
          padding: 12,
          marginBottom: 10,
          borderRadius: 10,
          border: "1px solid #c9b17e",
          background: "#ffffff",
          color: "#76551f",
          fontWeight: 700
        }}
      >
        Close
      </button>

      <button
        type="button"
        className="wb-check"
        onClick={beginUpgradeFlow}
        disabled={preparingUpgrade}
      >
        Upgrade Account
      </button>
    </div>
  ) : (
    <div
      className={
        message.toLowerCase().includes("success")
          ? "wb-success"
          : "wb-message"
      }
    >
      {message}
    </div>
  )
)}
        </div>
      </div>
    </>
  );
}
