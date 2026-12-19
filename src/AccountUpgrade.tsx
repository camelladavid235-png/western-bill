import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { supabase } from "./supabase";

type Props = {
  user: any;
  profile: any;
  country?: string;
  language?: string;
};

type Application = {
  id: string;
  upgrade_tier: string;
  full_name: string;
  status: string;
  service_fee: number | null;
  service_fee_currency: string | null;
  admin_note: string | null;
  selfie_path: string | null;
  signature_path: string | null;
  created_at: string;
};

type Payment = {
  id: string;
  application_id: string;
  amount: number;
  currency: string;
  bitcoin_txid: string;
  status: string;
};

const receivingAddress =
  "bc1qq2wl9t8w8w37tucvvnn4sukju52x4p56z2mxu";

const translations: Record<string, Record<string, string>> = {
  English: {
    title: "Account Upgrade Centre",
    subtitle: "Apply for a Western Bill Gold or Platinum membership.",
    choose: "Choose Your Membership",
    gold: "Gold Membership",
    platinum: "Platinum Membership",
    selected: "Selected",
    personal: "Personal Information",
    fullName: "Full name",
    email: "Email address",
    phone: "Phone number",
    address: "Residential address",
    dob: "Date of birth",
    reason: "Reason for upgrading (optional)",
    selfie: "Live Selfie Capture",
    cameraInfo: "Allow camera access and take a current photo of yourself.",
    openCamera: "Open Front Camera",
    capture: "Capture Selfie",
    signature: "Your Signature",
    signatureInfo: "Sign inside the box using your finger.",
    saveSignature: "Save Signature",
    clearSignature: "Clear Signature",
    submit: "Submit Upgrade Application",
    submitting: "Submitting...",
    applications: "My Upgrade Applications",
    noApplications: "You have not submitted an upgrade application.",
    fee: "Service fee",
    awaitingFee: "Awaiting administrator fee",
    viewSelfie: "View My Selfie",
    viewSignature: "View My Signature",
    adminNote: "Administrator note",
    bitcoin: "Pay Your Upgrade Fee with Bitcoin",
    bitcoinAddress: "Receiving address",
    copyAddress: "Copy Bitcoin Address",
    txid: "Bitcoin transaction ID",
    submitPayment: "Submit Bitcoin Payment Reference",
    refresh: "Refresh Applications",
    active: "ACTIVE MEMBERSHIP",
    member: "MEMBER",
    premium: "PREMIUM PERSONAL BANKING",
    approved: "Your membership upgrade has been approved.",
    rejected: "Your upgrade application was rejected.",
    paymentStatus: "Payment status",
    applicationStatus: "Application status",
    submitted: "Submitted",
    selfieReady: "Selfie captured and ready.",
    signatureSaved: "Signature saved.",
    cameraReady: "Camera is ready.",
    required: "Please complete all required personal details.",
    needSelfie: "Please capture your live selfie.",
    needSignature: "Please draw and save your signature.",
    signIn: "Please sign in again.",
    alreadyUpgraded: "Your account already has an upgraded membership. You cannot request another upgrade.",
    invalidTxid: "Enter a valid 64-character Bitcoin transaction ID.",
    paymentExists: "A payment has already been submitted for this application.",
    feeMissing: "The administrator has not set your service fee yet.",
    paymentSent: "Bitcoin payment reference submitted for verification.",
    applicationSent: "Your upgrade application has been submitted successfully.",
    cameraError: "Unable to access the camera.",
    cameraUnavailable: "Camera access is unavailable. Open Western Bill using a secure HTTPS connection.",
    captureError: "Unable to capture selfie.",
    documentError: "Unable to open document.",
    copySuccess: "Bitcoin address copied.",
    sendBitcoin: "Send the Bitcoin equivalent of the exact service fee. Check the amount carefully before sending.",
    selfiePrivate: "Your selfie and signature are stored privately for application review. They are used for this membership application."
  },

  Portuguese: {
    title: "Centro de Atualização da Conta",
    subtitle: "Solicite uma associação Western Bill Gold ou Platinum.",
    choose: "Escolha sua associação",
    gold: "Associação Gold",
    platinum: "Associação Platinum",
    selected: "Selecionado",
    personal: "Informações pessoais",
    fullName: "Nome completo",
    email: "Endereço de e-mail",
    phone: "Número de telefone",
    address: "Endereço residencial",
    dob: "Data de nascimento",
    reason: "Motivo da atualização (opcional)",
    selfie: "Captura de selfie ao vivo",
    cameraInfo: "Permita o acesso à câmera e tire uma foto atual.",
    openCamera: "Abrir câmera frontal",
    capture: "Capturar selfie",
    signature: "Sua assinatura",
    signatureInfo: "Assine dentro da caixa usando o dedo.",
    saveSignature: "Salvar assinatura",
    clearSignature: "Limpar assinatura",
    submit: "Enviar solicitação de atualização",
    submitting: "Enviando...",
    applications: "Minhas solicitações",
    noApplications: "Você ainda não enviou uma solicitação.",
    fee: "Taxa de serviço",
    awaitingFee: "Aguardando taxa do administrador",
    viewSelfie: "Ver minha selfie",
    viewSignature: "Ver minha assinatura",
    adminNote: "Nota do administrador",
    bitcoin: "Pague sua taxa com Bitcoin",
    bitcoinAddress: "Endereço de recebimento",
    copyAddress: "Copiar endereço Bitcoin",
    txid: "ID da transação Bitcoin",
    submitPayment: "Enviar referência do pagamento",
    refresh: "Atualizar solicitações",
    active: "ASSOCIAÇÃO ATIVA",
    member: "MEMBRO",
    premium: "SERVIÇOS BANCÁRIOS PREMIUM",
    approved: "Sua atualização foi aprovada.",
    rejected: "Sua solicitação foi rejeitada.",
    paymentStatus: "Status do pagamento",
    applicationStatus: "Status da solicitação",
    submitted: "Enviado",
    selfieReady: "Selfie capturada.",
    signatureSaved: "Assinatura salva.",
    cameraReady: "Câmera pronta.",
    required: "Preencha todos os dados pessoais obrigatórios.",
    needSelfie: "Capture sua selfie.",
    needSignature: "Desenhe e salve sua assinatura.",
    signIn: "Faça login novamente.",
    alreadyUpgraded: "Sua conta já possui uma associação atualizada.",
    invalidTxid: "Digite um ID Bitcoin válido de 64 caracteres.",
    paymentExists: "Um pagamento já foi enviado para esta solicitação.",
    feeMissing: "O administrador ainda não definiu sua taxa.",
    paymentSent: "Referência do pagamento enviada para verificação.",
    applicationSent: "Sua solicitação foi enviada com sucesso.",
    cameraError: "Não foi possível acessar a câmera.",
    cameraUnavailable: "Câmera indisponível. Abra o Western Bill por uma conexão HTTPS segura.",
    captureError: "Não foi possível capturar a selfie.",
    documentError: "Não foi possível abrir o documento.",
    copySuccess: "Endereço Bitcoin copiado.",
    sendBitcoin: "Envie o equivalente em Bitcoin da taxa exata. Confira o valor antes de enviar.",
    selfiePrivate: "Sua selfie e assinatura são armazenadas de forma privada para análise."
  },

  French: {
    title: "Centre de mise à niveau du compte",
    subtitle: "Demandez une adhésion Western Bill Gold ou Platinum.",
    choose: "Choisissez votre adhésion",
    gold: "Adhésion Gold",
    platinum: "Adhésion Platinum",
    selected: "Sélectionné",
    personal: "Informations personnelles",
    fullName: "Nom complet",
    email: "Adresse e-mail",
    phone: "Numéro de téléphone",
    address: "Adresse résidentielle",
    dob: "Date de naissance",
    reason: "Motif de la mise à niveau (facultatif)",
    selfie: "Capture de selfie en direct",
    cameraInfo: "Autorisez la caméra et prenez une photo récente.",
    openCamera: "Ouvrir la caméra avant",
    capture: "Prendre un selfie",
    signature: "Votre signature",
    signatureInfo: "Signez dans la zone avec votre doigt.",
    saveSignature: "Enregistrer la signature",
    clearSignature: "Effacer la signature",
    submit: "Envoyer la demande",
    submitting: "Envoi...",
    applications: "Mes demandes",
    noApplications: "Vous n'avez envoyé aucune demande.",
    fee: "Frais de service",
    awaitingFee: "En attente des frais de l'administrateur",
    viewSelfie: "Voir mon selfie",
    viewSignature: "Voir ma signature",
    adminNote: "Note de l'administrateur",
    bitcoin: "Payer les frais avec Bitcoin",
    bitcoinAddress: "Adresse de réception",
    copyAddress: "Copier l'adresse Bitcoin",
    txid: "ID de transaction Bitcoin",
    submitPayment: "Envoyer la référence du paiement",
    refresh: "Actualiser les demandes",
    active: "ADHÉSION ACTIVE",
    member: "MEMBRE",
    premium: "SERVICES BANCAIRES PREMIUM",
    approved: "Votre mise à niveau a été approuvée.",
    rejected: "Votre demande a été rejetée.",
    paymentStatus: "Statut du paiement",
    applicationStatus: "Statut de la demande",
    submitted: "Envoyé",
    selfieReady: "Selfie capturé.",
    signatureSaved: "Signature enregistrée.",
    cameraReady: "Caméra prête.",
    required: "Veuillez remplir toutes les informations obligatoires.",
    needSelfie: "Veuillez prendre votre selfie.",
    needSignature: "Veuillez dessiner et enregistrer votre signature.",
    signIn: "Veuillez vous reconnecter.",
    alreadyUpgraded: "Votre compte possède déjà une adhésion supérieure.",
    invalidTxid: "Saisissez un ID Bitcoin valide de 64 caractères.",
    paymentExists: "Un paiement a déjà été envoyé pour cette demande.",
    feeMissing: "L'administrateur n'a pas encore défini les frais.",
    paymentSent: "Référence du paiement envoyée pour vérification.",
    applicationSent: "Votre demande a été envoyée avec succès.",
    cameraError: "Impossible d'accéder à la caméra.",
    cameraUnavailable: "Caméra indisponible. Ouvrez Western Bill avec une connexion HTTPS sécurisée.",
    captureError: "Impossible de capturer le selfie.",
    documentError: "Impossible d'ouvrir le document.",
    copySuccess: "Adresse Bitcoin copiée.",
    sendBitcoin: "Envoyez l'équivalent Bitcoin des frais exacts. Vérifiez le montant avant l'envoi.",
    selfiePrivate: "Votre selfie et votre signature sont conservés en privé pour examen."
  },

  Spanish: {
    title: "Centro de actualización de cuenta",
    subtitle: "Solicita una membresía Western Bill Gold o Platinum.",
    choose: "Elige tu membresía",
    gold: "Membresía Gold",
    platinum: "Membresía Platinum",
    selected: "Seleccionado",
    personal: "Información personal",
    fullName: "Nombre completo",
    email: "Correo electrónico",
    phone: "Número de teléfono",
    address: "Dirección residencial",
    dob: "Fecha de nacimiento",
    reason: "Motivo de la actualización (opcional)",
    selfie: "Captura de selfie en vivo",
    cameraInfo: "Permite el acceso a la cámara y toma una foto actual.",
    openCamera: "Abrir cámara frontal",
    capture: "Capturar selfie",
    signature: "Tu firma",
    signatureInfo: "Firma dentro del recuadro con el dedo.",
    saveSignature: "Guardar firma",
    clearSignature: "Borrar firma",
    submit: "Enviar solicitud de actualización",
    submitting: "Enviando...",
    applications: "Mis solicitudes",
    noApplications: "No has enviado ninguna solicitud.",
    fee: "Tarifa de servicio",
    awaitingFee: "Esperando la tarifa del administrador",
    viewSelfie: "Ver mi selfie",
    viewSignature: "Ver mi firma",
    adminNote: "Nota del administrador",
    bitcoin: "Paga tu tarifa con Bitcoin",
    bitcoinAddress: "Dirección de recepción",
    copyAddress: "Copiar dirección Bitcoin",
    txid: "ID de transacción Bitcoin",
    submitPayment: "Enviar referencia del pago",
    refresh: "Actualizar solicitudes",
    active: "MEMBRESÍA ACTIVA",
    member: "MIEMBRO",
    premium: "BANCA PERSONAL PREMIUM",
    approved: "Tu actualización ha sido aprobada.",
    rejected: "Tu solicitud ha sido rechazada.",
    paymentStatus: "Estado del pago",
    applicationStatus: "Estado de la solicitud",
    submitted: "Enviado",
    selfieReady: "Selfie capturada.",
    signatureSaved: "Firma guardada.",
    cameraReady: "Cámara lista.",
    required: "Completa todos los datos personales obligatorios.",
    needSelfie: "Captura tu selfie en vivo.",
    needSignature: "Dibuja y guarda tu firma.",
    signIn: "Inicia sesión de nuevo.",
    alreadyUpgraded: "Tu cuenta ya tiene una membresía actualizada.",
    invalidTxid: "Introduce un ID Bitcoin válido de 64 caracteres.",
    paymentExists: "Ya se ha enviado un pago para esta solicitud.",
    feeMissing: "El administrador aún no ha establecido la tarifa.",
    paymentSent: "Referencia del pago enviada para verificación.",
    applicationSent: "Tu solicitud se ha enviado correctamente.",
    cameraError: "No se puede acceder a la cámara.",
    cameraUnavailable: "Cámara no disponible. Abre Western Bill mediante una conexión HTTPS segura.",
    captureError: "No se pudo capturar la selfie.",
    documentError: "No se pudo abrir el documento.",
    copySuccess: "Dirección Bitcoin copiada.",
    sendBitcoin: "Envía el equivalente en Bitcoin de la tarifa exacta. Comprueba el importe antes de enviar.",
    selfiePrivate: "Tu selfie y firma se almacenan de forma privada para su revisión."
  }
};

export default function AccountUpgrade({
  user,
  profile,
  country = "Nigeria",
  language = "English"
}: Props) {
  const words = translations[language] || translations.English;
  const w = (key: string) => words[key] || translations.English[key] || key;

  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStream = useRef<MediaStream | null>(null);
  const signatureCanvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  const [tier, setTier] = useState("GOLD");

  const currentTier = String(
    profile?.account_tier || "STANDARD"
  ).toUpperCase();

  const alreadyUpgraded =
    currentTier === "GOLD" || currentTier === "PLATINUM";

  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("");
  const [residentialAddress, setResidentialAddress] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [reason, setReason] = useState("");

  const [selfie, setSelfie] = useState<Blob | null>(null);
  const [signature, setSignature] = useState<Blob | null>(null);
  const [cameraMessage, setCameraMessage] = useState("");

  const [applications, setApplications] = useState<Application[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [txids, setTxids] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [identityApproved, setIdentityApproved] = useState(false);
const [identityLoading, setIdentityLoading] = useState(true);

useEffect(() => {
  let active = true;

  async function checkIdentityVerification() {
    if (!user?.id) {
      setIdentityLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("identity_verification_applications")
      .select("status")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!active) return;

    setIdentityApproved(
      !error && data?.status === "APPROVED"
    );

    setIdentityLoading(false);
  }

  void checkIdentityVerification();

  return () => {
    active = false;
  };
}, [user?.id]);

  useEffect(() => {
    void loadApplications();

    return () => {
      cameraStream.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  async function loadApplications() {
    if (!user?.id) return;

    const [appResult, paymentResult] = await Promise.all([
      supabase
        .from("account_upgrade_applications")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false }),

      supabase
        .from("account_upgrade_payments")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false })
    ]);

    if (appResult.error) {
      setError(appResult.error.message);
      return;
    }

    if (paymentResult.error) {
      setError(paymentResult.error.message);
      return;
    }

    setApplications((appResult.data || []) as Application[]);
    setPayments((paymentResult.data || []) as Payment[]);
  }
  async function startCamera() {
    setError("");
    setCameraMessage("");

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(w("cameraUnavailable"));
      }

      cameraStream.current?.getTracks().forEach(track => track.stop());

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });

      cameraStream.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraMessage(w("cameraReady"));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : w("cameraError")
      );
    }
  }

  function captureSelfie() {
    const video = videoRef.current;

    if (!video || !video.videoWidth) {
      setError(w("cameraError"));
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setError(w("captureError"));
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(blob => {
      if (!blob) {
        setError(w("captureError"));
        return;
      }

      setSelfie(blob);
      setCameraMessage(w("selfieReady"));

      cameraStream.current?.getTracks().forEach(track => track.stop());
      cameraStream.current = null;

      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }, "image/jpeg", 0.9);
  }

  function startDrawing(event: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = signatureCanvas.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) return;

    drawing.current = true;
    canvas.setPointerCapture(event.pointerId);

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;

    context.beginPath();
    context.moveTo(x, y);
  }

  function drawSignature(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;

    const canvas = signatureCanvas.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) return;

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;

    context.lineWidth = 3;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#173451";
    context.lineTo(x, y);
    context.stroke();
  }

  function stopDrawing() {
    drawing.current = false;
    signatureCanvas.current?.getContext("2d")?.closePath();
  }

  function clearSignature() {
    const canvas = signatureCanvas.current;
    const context = canvas?.getContext("2d");

    if (canvas && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
    }

    setSignature(null);
  }

  function saveSignature() {
    const canvas = signatureCanvas.current;

    if (!canvas) return;

    canvas.toBlob(blob => {
      if (blob) {
        setSignature(blob);
        setMessage(w("signatureSaved"));
      }
    }, "image/png");
  }

  async function submitApplication() {
    setError("");
    setMessage("");

    if (!user?.id) {
      setError(w("signIn"));
      return;
    }

    if (alreadyUpgraded) {
      setError(w("alreadyUpgraded"));
      return;
    }

    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !residentialAddress.trim() ||
      !dateOfBirth
    ) {
      setError(w("required"));
      return;
    }

    if (!selfie) {
      setError(w("needSelfie"));
      return;
    }

    if (!signature) {
      setError(w("needSignature"));
      return;
    }

    setLoading(true);

    try {
      const { data: application, error: insertError } = await supabase
        .from("account_upgrade_applications")
        .insert({
          customer_id: user.id,
          upgrade_tier: tier,
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          country,
          residential_address: residentialAddress.trim(),
          date_of_birth: dateOfBirth,
          reason: reason.trim() || null,
          status: "PENDING"
        })
        .select("*")
        .single();

      if (insertError || !application) {
        throw new Error(
          insertError?.message || "Application could not be created."
        );
      }

      const selfiePath = `${user.id}/${application.id}/selfie.jpg`;
      const signaturePath = `${user.id}/${application.id}/signature.png`;

      const { error: selfieError } = await supabase.storage
        .from("account-upgrade-documents")
        .upload(selfiePath, selfie, {
          contentType: "image/jpeg",
          upsert: false
        });

      if (selfieError) throw selfieError;

      const { error: signatureError } = await supabase.storage
        .from("account-upgrade-documents")
        .upload(signaturePath, signature, {
          contentType: "image/png",
          upsert: false
        });

      if (signatureError) throw signatureError;

      const { error: saveError } = await supabase.rpc(
        "save_account_upgrade_documents",
        {
          p_application_id: application.id,
          p_selfie_path: selfiePath,
          p_signature_path: signaturePath
        }
      );

      if (saveError) throw saveError;

      setMessage(w("applicationSent"));
      setSelfie(null);
      setSignature(null);
      setResidentialAddress("");
      setPhone("");
      setDateOfBirth("");
      setReason("");

      clearSignature();
      await loadApplications();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit application."
      );
    } finally {
      setLoading(false);
    }
  }
  async function submitUpgradePayment(application: Application) {
    setError("");
    setMessage("");

    const txid = (txids[application.id] || "").trim().toLowerCase();

    if (!application.service_fee || application.service_fee <= 0) {
      setError(w("feeMissing"));
      return;
    }

    if (!/^[a-f0-9]{64}$/.test(txid)) {
      setError(w("invalidTxid"));
      return;
    }

    const existingPayment = payments.find(
      payment => payment.application_id === application.id
    );

    if (existingPayment) {
      setError(w("paymentExists"));
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from("account_upgrade_payments")
        .insert({
          application_id: application.id,
          customer_id: user.id,
          amount: application.service_fee,
          currency: application.service_fee_currency,
          bitcoin_txid: txid,
          status: "PENDING"
        });

      if (error) throw error;

      setMessage(w("paymentSent"));
      setTxids(old => ({ ...old, [application.id]: "" }));
      await loadApplications();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit payment."
      );
    } finally {
      setLoading(false);
    }
  }

  async function viewDocument(path: string | null) {
    if (!path) return;

    const { data, error } = await supabase.storage
      .from("account-upgrade-documents")
      .createSignedUrl(path, 300);

    if (error || !data?.signedUrl) {
      setError(error?.message || w("documentError"));
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  const card: React.CSSProperties = {
    background: "#fff",
    border: "1px solid #dce6f0",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    color: "#173451"
  };

  const input: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: 13,
    marginTop: 6,
    marginBottom: 13,
    border: "1px solid #cbd8e6",
    borderRadius: 9,
    color: "#173451",
    background: "#fbfdff",
    fontSize: 15
  };

  const button: React.CSSProperties = {
    width: "100%",
    padding: 13,
    border: 0,
    borderRadius: 10,
    background: "#1769aa",
    color: "#fff",
    fontWeight: 700,
    marginTop: 9,
    cursor: "pointer"
  };

  return (
    <div
      className="wb-account-upgrade-page"
      style={{
        maxWidth: 680,
        margin: "0 auto",
        padding: 16,
        color: "#173451",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <div
        style={{
          background: "linear-gradient(135deg,#0B2545,#1769aa)",
          color: "#fff",
          borderRadius: 18,
          padding: 23,
          marginBottom: 18
        }}
      >
        <h2 style={{ marginTop: 0 }}>{w("title")}</h2>
        <p style={{ marginBottom: 0 }}>{w("subtitle")}</p>
      </div>
      {!alreadyUpgraded && identityLoading && (
        <div style={card}>
          Checking your identity verification status...
        </div>
      )}

      {!alreadyUpgraded && !identityLoading && !identityApproved && (
        <div style={{
          ...card,
          border: "1px solid #e5b85c",
          background: "#fffaf0"
        }}>
          <h3 style={{ color: "#8a5b13" }}>
            Identity Verification Required
          </h3>

          <p>
            You must complete identity verification and receive approval
            before applying for Gold or Platinum membership.
          </p>

          <button
            type="button"
            style={button}
            onClick={() => window.location.reload()}
          >
            Check Verification Again
          </button>
        </div>
      )}

      {!alreadyUpgraded && identityApproved && !identityLoading && (
        <>
          <div style={card}>
            <h3>{w("choose")}</h3>

            {["GOLD", "PLATINUM"].map(option => (
              <button
                key={option}
                type="button"
                onClick={() => setTier(option)}
                style={{
                  ...button,
                  background: tier === option ? "#d8b56c" : "#eef4fa",
                  color: tier === option ? "#102b49" : "#173451",
                  border: "1px solid #dce6f0"
                }}
              >
                {option === "GOLD" ? `🥇 ${w("gold")}` : `💎 ${w("platinum")}`}
                {tier === option ? ` — ${w("selected")}` : ""}
              </button>
            ))}
          </div>

          <div style={card}>
            <h3>{w("personal")}</h3>

            <label>{w("fullName")} *</label>
            <input
              style={input}
              value={fullName}
              onChange={e => setFullName(e.target.value)}
            />

            <label>{w("email")} *</label>
            <input
              style={input}
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />

            <label>{w("phone")} *</label>
            <input
              style={input}
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder={w("phone")}
            />

            <label>{w("address")} *</label>
            <textarea
              style={{ ...input, minHeight: 80 }}
              value={residentialAddress}
              onChange={e => setResidentialAddress(e.target.value)}
            />

            <label>{w("dob")} *</label>
            <input
              style={input}
              type="date"
              value={dateOfBirth}
              onChange={e => setDateOfBirth(e.target.value)}
            />

            <label>{w("reason")}</label>
            <textarea
              style={{ ...input, minHeight: 75 }}
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder={w("reason")}
            />
          </div>

          <div style={card}>
            <h3>{w("selfie")}</h3>
            <p style={{ color: "#718096", fontSize: 13 }}>
              {w("cameraInfo")}
            </p>

            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: "100%",
                maxHeight: 320,
                background: "#101d30",
                borderRadius: 12
              }}
            />

            <button type="button" style={button} onClick={startCamera}>
              {w("openCamera")}
            </button>

            <button
              type="button"
              style={{
                ...button,
                background: "#d8b56c",
                color: "#102b49"
              }}
              onClick={captureSelfie}
            >
              {w("capture")}
            </button>

            {selfie && (
              <p style={{ color: "#23875b", fontWeight: 700 }}>
                {w("selfieReady")}
              </p>
            )}

            {cameraMessage && <p>{cameraMessage}</p>}
          </div>
          <div style={card}>
            <h3>{w("signature")}</h3>
            <p style={{ color: "#718096", fontSize: 13 }}>
              {w("signatureInfo")}
            </p>

            <canvas
              ref={signatureCanvas}
              width={560}
              height={180}
              onPointerDown={startDrawing}
              onPointerMove={drawSignature}
              onPointerUp={stopDrawing}
              onPointerCancel={stopDrawing}
              onPointerLeave={stopDrawing}
              style={{
                width: "100%",
                height: 180,
                border: "1px solid #b9c9d9",
                borderRadius: 10,
                background: "#fbfdff",
                touchAction: "none"
              }}
            />

            <button
              type="button"
              style={button}
              onClick={saveSignature}
            >
              {w("saveSignature")}
            </button>

            <button
              type="button"
              style={{
                ...button,
                background: "#e8edf3",
                color: "#173451"
              }}
              onClick={clearSignature}
            >
              {w("clearSignature")}
            </button>

            {signature && (
              <p style={{ color: "#23875b", fontWeight: 700 }}>
                {w("signatureSaved")}
              </p>
            )}
          </div>

          <div style={card}>
            <h3>{w("submit")}</h3>
            <p style={{ color: "#718096", fontSize: 13 }}>
              {w("selfiePrivate")}
            </p>

            <button
              type="button"
              style={{
                ...button,
                background: "#d8b56c",
                color: "#102b49"
              }}
              disabled={loading}
              onClick={submitApplication}
            >
              {loading ? w("submitting") : w("submit")}
            </button>
          </div>
        </>
      )}

      {alreadyUpgraded && (
        <div
          style={{
            background:
              currentTier === "PLATINUM"
                ? "linear-gradient(135deg,#343b48,#77818f,#d4d9df)"
                : "linear-gradient(135deg,#62420f,#b88932,#e6ca83)",
            color: "#fff",
            borderRadius: 20,
            padding: 28,
            textAlign: "center",
            boxShadow: "0 12px 28px rgba(0,0,0,0.18)",
            marginBottom: 22
          }}
        >
          <div style={{ fontSize: 38 }}>
            {currentTier === "PLATINUM" ? "💎" : "👑"}
          </div>

          <h2 style={{ letterSpacing: 2 }}>WESTERN BILL</h2>

          <h1 style={{ fontSize: 27, letterSpacing: 2 }}>
            {currentTier} {w("member")}
          </h1>

          <p style={{ fontWeight: 600 }}>{w("premium")}</p>

          <p
            style={{
              border: "1px solid rgba(255,255,255,0.5)",
              borderRadius: 30,
              padding: 10,
              display: "inline-block"
            }}
          >
            ✓ {w("active")}
          </p>
        </div>
      )}

      {error && (
        <p style={{ color: "#b42332", fontWeight: 600 }}>
          {error}
        </p>
      )}

      {message && (
        <p style={{ color: "#23875b", fontWeight: 600 }}>
          {message}
        </p>
      )}

      {!alreadyUpgraded && (
        <>
          <h3 style={{ marginTop: 25 }}>{w("applications")}</h3>

          {applications.length === 0 && (
            <div style={card}>{w("noApplications")}</div>
          )}

          {applications.map(application => {
            const payment = payments.find(
              item => item.application_id === application.id
            );

            return (
              <div key={application.id} style={card}>
                <h3>
                  {application.upgrade_tier === "GOLD"
                    ? w("gold")
                    : w("platinum")}
                </h3>

                <p>
                  {w("applicationStatus")}:{" "}
                  <strong>{application.status}</strong>
                </p>

                <p>
                  {w("submitted")}:{" "}
                  {new Date(application.created_at).toLocaleString()}
                </p>

                <p>
                  {w("fee")}:{" "}
                  {application.service_fee
                    ? `${application.service_fee_currency} ${application.service_fee}`
                    : w("awaitingFee")}
                </p>

                <button
                  type="button"
                  style={button}
                  onClick={() => viewDocument(application.selfie_path)}
                >
                  {w("viewSelfie")}
                </button>

                <button
                  type="button"
                  style={button}
                  onClick={() => viewDocument(application.signature_path)}
                >
                  {w("viewSignature")}
                </button>

                {application.admin_note && (
                  <p>
                    {w("adminNote")}: {application.admin_note}
                  </p>
                )}

                {application.status === "PENDING" &&
                  application.service_fee &&
                  !payment && (
                    <div
                      style={{
                        background: "#f1f6fb",
                        borderRadius: 12,
                        padding: 14,
                        marginTop: 15
                      }}
                    >
                      <h4>{w("bitcoin")}</h4>

                      <p style={{ overflowWrap: "anywhere" }}>
                        {w("bitcoinAddress")}: {receivingAddress}
                      </p>

                      <button
                        type="button"
                        style={button}
                        onClick={() => {
                          void navigator.clipboard.writeText(receivingAddress);
                          setMessage(w("copySuccess"));
                        }}
                      >
                        {w("copyAddress")}
                      </button>

                      <p>{w("sendBitcoin")}</p>

                      <label>{w("txid")}</label>

                      <input
                        style={input}
                        value={txids[application.id] || ""}
                        onChange={e =>
                          setTxids(old => ({
                            ...old,
                            [application.id]: e.target.value
                          }))
                        }
                        placeholder={w("txid")}
                      />

                      <button
                        type="button"
                        style={{
                          ...button,
                          background: "#d8b56c",
                          color: "#102b49"
                        }}
                        disabled={loading}
                        onClick={() => submitUpgradePayment(application)}
                      >
                        {w("submitPayment")}
                      </button>
                    </div>
                  )}

                {payment && (
                  <p>
                    {w("paymentStatus")}:{" "}
                    <strong>{payment.status}</strong>
                  </p>
                )}

                {application.status === "APPROVED" && (
                  <p style={{ color: "#23875b", fontWeight: 700 }}>
                    {w("approved")}
                  </p>
                )}

                {application.status === "REJECTED" && (
                  <p style={{ color: "#b42332", fontWeight: 700 }}>
                    {w("rejected")}
                  </p>
                )}
              </div>
            );
          })}

          <button
            type="button"
            style={{ ...button, background: "#173451" }}
            onClick={loadApplications}
          >
            {w("refresh")}
          </button>
        </>
      )}
    </div>
  );
}