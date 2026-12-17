
import { useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";
import { countryCurrencies } from "./currency";
import QRCode from "qrcode";
import { Html5QrcodeScanner } from "html5-qrcode";


type Props = {
  user: any;
  profile: any;
  country?: string;
  language?: string;
  exchangeRates: Record<string, number> | null;
  onNavigate: (page: string) => void;
  onRefresh: () => void;
};

type Recipient = {
  account_number: string;
  full_name: string;
  account_status: string;
};

const qrTranslations: Record<string, Record<string, string>> = {
  English: {
    back: "Back to dashboard",
    title: "QR Code Payments",
    intro: "Receive payments with your personal QR code or scan another Western Bill customer's code to pay.",
    myQR: "My Payment QR",
    scanPay: "Scan & Pay",
    personalQR: "Your Personal Payment QR",
    personalInfo: "Let another Western Bill customer scan this code to identify your account.",
    generating: "Generating your QR code...",
    accountNumber: "YOUR ACCOUNT NUMBER",
    unavailable: "Not available",
    copyAccount: "Copy Account Number",
    downloadQR: "Download QR Card",
    shareQR: "Share QR Card",
    scanEnter: "Scan or Enter Account",
    openScanner: "Open QR Scanner",
    closeScanner: "Close Scanner",
    orEnter: "OR ENTER ACCOUNT NUMBER",
    recipientPlaceholder: "Enter recipient account number",
    verifying: "Verifying...",
    verify: "Verify Recipient",
    verified: "VERIFIED RECIPIENT",
    amount: "Amount",
    amountPlaceholder: "Enter payment amount",
    description: "Payment Description (Optional)",
    descriptionPlaceholder: "What is this payment for?",
    continue: "Continue to Payment",
    confirmTitle: "Confirm QR Payment",
    recipient: "Recipient",
    account: "Account",
    descriptionLabel: "Description",
    warning: "Please check the recipient and amount carefully before confirming. This payment transfers funds between Western Bill customer accounts.",
    processing: "Processing Payment...",
    confirmPay: "Confirm & Pay",
    cancel: "Cancel",
    success: "Payment Successful",
    successMessage: "Your payment of",
    to: "to",
    processed: "Your payment has been processed through Western Bill's internal account transfer system.",
    another: "Make Another Payment",
    history: "View Transaction History",
    qrError: "Unable to generate your payment QR code.",
    exchangeError: "Exchange rate is unavailable. Please try again later.",
    enterAccount: "Enter or scan a Western Bill account number.",
    ownAccount: "You cannot make a QR payment to your own account.",
    accountNotFound: "Account not found. Check the account number.",
    inactive: "This recipient account is not active.",
    verifiedMessage: "Recipient verified successfully.",
    verifyError: "Unable to verify this recipient.",
    verifyFirst: "Verify the recipient first.",
    validAmount: "Enter a valid payment amount.",
    ownPay: "You cannot pay your own account.",
    scanned: "QR code scanned. Verify the recipient to continue.",
    paymentSuccess: "Your QR payment was successful.",
    paymentFailed: "Payment failed. Please try again.",
    copied: "Account number copied.",
    copyFailed: "Unable to copy account number.",
    qrNotReady: "Your QR code is not ready yet.",
    cardError: "Unable to create payment card.",
    qrLoadError: "Unable to load QR code.",
    cardGenerateError: "Unable to generate payment card.",
    downloadError: "Unable to download payment card.",
    shareUnsupported: "Image sharing is not supported on this device. Please download your QR card instead.",
    shareTitle: "My Western Bill Payment QR",
    shareText: "Scan my Western Bill QR code to pay me.",
    shareError: "Unable to share payment card.",
    accountLabel: "ACCOUNT NUMBER",
    scanInstruction: "Scan to pay this Western Bill account",
    paymentCardError: "Unable to create payment card."
  },
  Portuguese: {
    back: "Voltar ao painel",
    title: "Pagamentos por QR Code",
    intro: "Receba pagamentos com o seu código QR pessoal ou digitalize o código de outro cliente Western Bill para pagar.",
    myQR: "Meu QR de pagamento",
    scanPay: "Digitalizar e pagar",
    personalQR: "O seu QR de pagamento pessoal",
    personalInfo: "Permita que outro cliente Western Bill digitalize este código para identificar a sua conta.",
    generating: "A gerar o seu código QR...",
    accountNumber: "NÚMERO DA SUA CONTA",
    unavailable: "Indisponível",
    copyAccount: "Copiar número da conta",
    downloadQR: "Descarregar cartão QR",
    shareQR: "Partilhar cartão QR",
    scanEnter: "Digitalizar ou inserir conta",
    openScanner: "Abrir leitor QR",
    closeScanner: "Fechar leitor",
    orEnter: "OU INSIRA O NÚMERO DA CONTA",
    recipientPlaceholder: "Insira o número da conta do destinatário",
    verifying: "A verificar...",
    verify: "Verificar destinatário",
    verified: "DESTINATÁRIO VERIFICADO",
    amount: "Valor",
    amountPlaceholder: "Insira o valor do pagamento",
    description: "Descrição do pagamento (opcional)",
    descriptionPlaceholder: "Para que serve este pagamento?",
    continue: "Continuar para pagamento",
    confirmTitle: "Confirmar pagamento QR",
    recipient: "Destinatário",
    account: "Conta",
    descriptionLabel: "Descrição",
    warning: "Verifique cuidadosamente o destinatário e o valor antes de confirmar. Este pagamento transfere fundos entre contas de clientes Western Bill.",
    processing: "A processar pagamento...",
    confirmPay: "Confirmar e pagar",
    cancel: "Cancelar",
    success: "Pagamento realizado com sucesso",
    successMessage: "O seu pagamento de",
    to: "para",
    processed: "O seu pagamento foi processado através do sistema interno de transferências da Western Bill.",
    another: "Fazer outro pagamento",
    history: "Ver histórico de transações",
    qrError: "Não foi possível gerar o seu código QR de pagamento.",
    exchangeError: "A taxa de câmbio não está disponível. Tente novamente mais tarde.",
    enterAccount: "Insira ou digitalize um número de conta Western Bill.",
    ownAccount: "Não pode fazer um pagamento QR para a sua própria conta.",
    accountNotFound: "Conta não encontrada. Verifique o número da conta.",
    inactive: "Esta conta do destinatário não está ativa.",
    verifiedMessage: "Destinatário verificado com sucesso.",
    verifyError: "Não foi possível verificar este destinatário.",
    verifyFirst: "Verifique primeiro o destinatário.",
    validAmount: "Insira um valor de pagamento válido.",
    ownPay: "Não pode pagar para a sua própria conta.",
    scanned: "Código QR digitalizado. Verifique o destinatário para continuar.",
    paymentSuccess: "O seu pagamento QR foi realizado com sucesso.",
    paymentFailed: "Falha no pagamento. Tente novamente.",
    copied: "Número da conta copiado.",
    copyFailed: "Não foi possível copiar o número da conta.",
    qrNotReady: "O seu código QR ainda não está pronto.",
    cardError: "Não foi possível criar o cartão de pagamento.",
    qrLoadError: "Não foi possível carregar o código QR.",
    cardGenerateError: "Não foi possível gerar o cartão de pagamento.",
    downloadError: "Não foi possível descarregar o cartão de pagamento.",
    shareUnsupported: "A partilha de imagens não é suportada neste dispositivo. Descarregue o seu cartão QR.",
    shareTitle: "O meu QR de pagamento Western Bill",
    shareText: "Digitalize o meu código QR Western Bill para me pagar.",
    shareError: "Não foi possível partilhar o cartão de pagamento.",
    accountLabel: "NÚMERO DA CONTA",
    scanInstruction: "Digitalize para pagar esta conta Western Bill",
    paymentCardError: "Não foi possível criar o cartão de pagamento."
  },
  French: {
    back: "Retour au tableau de bord",
    title: "Paiements par QR code",
    intro: "Recevez des paiements avec votre QR code personnel ou scannez le code d'un autre client Western Bill pour payer.",
    myQR: "Mon QR de paiement",
    scanPay: "Scanner et payer",
    personalQR: "Votre QR de paiement personnel",
    personalInfo: "Permettez à un autre client Western Bill de scanner ce code pour identifier votre compte.",
    generating: "Génération de votre QR code...",
    accountNumber: "VOTRE NUMÉRO DE COMPTE",
    unavailable: "Indisponible",
    copyAccount: "Copier le numéro de compte",
    downloadQR: "Télécharger la carte QR",
    shareQR: "Partager la carte QR",
    scanEnter: "Scanner ou saisir un compte",
    openScanner: "Ouvrir le scanner QR",
    closeScanner: "Fermer le scanner",
    orEnter: "OU SAISISSEZ LE NUMÉRO DE COMPTE",
    recipientPlaceholder: "Saisissez le numéro de compte du destinataire",
    verifying: "Vérification...",
    verify: "Vérifier le destinataire",
    verified: "DESTINATAIRE VÉRIFIÉ",
    amount: "Montant",
    amountPlaceholder: "Saisissez le montant du paiement",
    description: "Description du paiement (facultatif)",
    descriptionPlaceholder: "Quel est l'objet de ce paiement ?",
    continue: "Continuer vers le paiement",
    confirmTitle: "Confirmer le paiement QR",
    recipient: "Destinataire",
    account: "Compte",
    descriptionLabel: "Description",
    warning: "Vérifiez attentivement le destinataire et le montant avant de confirmer. Ce paiement transfère des fonds entre les comptes clients Western Bill.",
    processing: "Traitement du paiement...",
    confirmPay: "Confirmer et payer",
    cancel: "Annuler",
    success: "Paiement réussi",
    successMessage: "Votre paiement de",
    to: "à",
    processed: "Votre paiement a été traité via le système interne de transfert de compte Western Bill.",
    another: "Effectuer un autre paiement",
    history: "Voir l'historique des transactions",
    qrError: "Impossible de générer votre QR code de paiement.",
    exchangeError: "Le taux de change est indisponible. Veuillez réessayer plus tard.",
    enterAccount: "Saisissez ou scannez un numéro de compte Western Bill.",
    ownAccount: "Vous ne pouvez pas effectuer un paiement QR vers votre propre compte.",
    accountNotFound: "Compte introuvable. Vérifiez le numéro de compte.",
    inactive: "Le compte de ce destinataire n'est pas actif.",
    verifiedMessage: "Destinataire vérifié avec succès.",
    verifyError: "Impossible de vérifier ce destinataire.",
    verifyFirst: "Vérifiez d'abord le destinataire.",
    validAmount: "Saisissez un montant valide.",
    ownPay: "Vous ne pouvez pas payer votre propre compte.",
    scanned: "QR code scanné. Vérifiez le destinataire pour continuer.",
    paymentSuccess: "Votre paiement QR a réussi.",
    paymentFailed: "Échec du paiement. Veuillez réessayer.",
    copied: "Numéro de compte copié.",
    copyFailed: "Impossible de copier le numéro de compte.",
    qrNotReady: "Votre QR code n'est pas encore prêt.",
    cardError: "Impossible de créer la carte de paiement.",
    qrLoadError: "Impossible de charger le QR code.",
    cardGenerateError: "Impossible de générer la carte de paiement.",
    downloadError: "Impossible de télécharger la carte de paiement.",
    shareUnsupported: "Le partage d'images n'est pas pris en charge sur cet appareil. Veuillez télécharger votre carte QR.",
    shareTitle: "Mon QR de paiement Western Bill",
    shareText: "Scannez mon QR code Western Bill pour me payer.",
    shareError: "Impossible de partager la carte de paiement.",
    accountLabel: "NUMÉRO DE COMPTE",
    scanInstruction: "Scannez pour payer ce compte Western Bill",
    paymentCardError: "Impossible de créer la carte de paiement."
  },
  Spanish: {
    back: "Volver al panel",
    title: "Pagos con código QR",
    intro: "Recibe pagos con tu código QR personal o escanea el código de otro cliente de Western Bill para pagar.",
    myQR: "Mi QR de pago",
    scanPay: "Escanear y pagar",
    personalQR: "Tu código QR de pago personal",
    personalInfo: "Permite que otro cliente de Western Bill escanee este código para identificar tu cuenta.",
    generating: "Generando tu código QR...",
    accountNumber: "TU NÚMERO DE CUENTA",
    unavailable: "No disponible",
    copyAccount: "Copiar número de cuenta",
    downloadQR: "Descargar tarjeta QR",
    shareQR: "Compartir tarjeta QR",
    scanEnter: "Escanear o introducir cuenta",
    openScanner: "Abrir escáner QR",
    closeScanner: "Cerrar escáner",
    orEnter: "O INTRODUCE EL NÚMERO DE CUENTA",
    recipientPlaceholder: "Introduce el número de cuenta del destinatario",
    verifying: "Verificando...",
    verify: "Verificar destinatario",
    verified: "DESTINATARIO VERIFICADO",
    amount: "Importe",
    amountPlaceholder: "Introduce el importe del pago",
    description: "Descripción del pago (opcional)",
    descriptionPlaceholder: "¿Para qué es este pago?",
    continue: "Continuar al pago",
    confirmTitle: "Confirmar pago QR",
    recipient: "Destinatario",
    account: "Cuenta",
    descriptionLabel: "Descripción",
    warning: "Comprueba cuidadosamente el destinatario y el importe antes de confirmar. Este pago transfiere fondos entre cuentas de clientes de Western Bill.",
    processing: "Procesando pago...",
    confirmPay: "Confirmar y pagar",
    cancel: "Cancelar",
    success: "Pago realizado correctamente",
    successMessage: "Tu pago de",
    to: "a",
    processed: "Tu pago se ha procesado mediante el sistema interno de transferencias de Western Bill.",
    another: "Realizar otro pago",
    history: "Ver historial de transacciones",
    qrError: "No se pudo generar tu código QR de pago.",
    exchangeError: "El tipo de cambio no está disponible. Inténtalo de nuevo más tarde.",
    enterAccount: "Introduce o escanea un número de cuenta de Western Bill.",
    ownAccount: "No puedes realizar un pago QR a tu propia cuenta.",
    accountNotFound: "Cuenta no encontrada. Comprueba el número de cuenta.",
    inactive: "La cuenta del destinatario no está activa.",
    verifiedMessage: "Destinatario verificado correctamente.",
    verifyError: "No se pudo verificar este destinatario.",
    verifyFirst: "Primero verifica al destinatario.",
    validAmount: "Introduce un importe válido.",
    ownPay: "No puedes pagar a tu propia cuenta.",
    scanned: "Código QR escaneado. Verifica al destinatario para continuar.",
    paymentSuccess: "Tu pago QR se ha realizado correctamente.",
    paymentFailed: "El pago ha fallado. Inténtalo de nuevo.",
    copied: "Número de cuenta copiado.",
    copyFailed: "No se pudo copiar el número de cuenta.",
    qrNotReady: "Tu código QR aún no está listo.",
    cardError: "No se pudo crear la tarjeta de pago.",
    qrLoadError: "No se pudo cargar el código QR.",
    cardGenerateError: "No se pudo generar la tarjeta de pago.",
    downloadError: "No se pudo descargar la tarjeta de pago.",
    shareUnsupported: "Este dispositivo no admite compartir imágenes. Descarga tu tarjeta QR.",
    shareTitle: "Mi QR de pago de Western Bill",
    shareText: "Escanea mi código QR de Western Bill para pagarme.",
    shareError: "No se pudo compartir la tarjeta de pago.",
    accountLabel: "NÚMERO DE CUENTA",
    scanInstruction: "Escanea para pagar esta cuenta de Western Bill",
    paymentCardError: "No se pudo crear la tarjeta de pago."
  }
};


export default function QRPayments({
  profile,
  country,
  language = "English",
  exchangeRates,
  onNavigate,
  onRefresh
}: Props) {
  const words = qrTranslations[language] || qrTranslations.English;

  const tr = (key: string) =>
    words[key] || qrTranslations.English[key] || key;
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

    if (!ctx) {
      throw new Error("Unable to create payment card.");
    }

    // Premium navy background
    ctx.fillStyle = "#071426";
    ctx.fillRect(0, 0, 900, 1100);

    // Gold border
    ctx.strokeStyle = "#d6b45c";
    ctx.lineWidth = 8;
    ctx.strokeRect(35, 35, 830, 1030);

    // Western Bill branding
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
    ctx.fillText(
      profile?.full_name || "Western Bill Customer",
      450,
      295
    );

    // Load QR image
    const qr = new Image();
    qr.src = qrImage;

    await new Promise<void>((resolve, reject) => {
      qr.onload = () => resolve();
      qr.onerror = () => reject(
        new Error("Unable to load QR code.")
      );
    });

    // White QR background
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
    ctx.fillText(
      "Scan to pay this Western Bill account",
      450,
      945
    );

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(
            new Error("Unable to generate payment card.")
          );
        }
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

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err: any) {
      setError(
        err.message || "Unable to download payment card."
      );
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
        setError(
          "Image sharing is not supported on this device. Please download your QR card instead."
        );
        return;
      }

      await navigator.share({
        title: "My Western Bill Payment QR",
        text: "Scan my Western Bill QR code to pay me.",
        files: [file]
      });
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setError(
          err.message || "Unable to share payment card."
        );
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
