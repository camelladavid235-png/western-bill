
import React, { useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";

type Props = {
  user: any;
  profile?: any;
  country?: string;
  language?: string;
  onClose?: () => void;
};

type Language = "en" | "pt" | "fr" | "es";

const translations: Record<Language, Record<string, string>> = {
  en: {
    title: "Digital Identity Centre",
    subtitle: "Securely verify your identity",
    step: "Step", of: "of",
    start: "Start verification",
    intro: "Complete these five steps to submit your identity verification.",
    consent: "I confirm that the information and documents I provide are accurate and belong to me.",
    agree: "I agree and want to continue",
    continue: "Continue", back: "Back",
    personal: "Personal information",
    fullName: "Full legal name", dob: "Date of birth",
    address: "Residential address", country: "Country",
    document: "Identity document", documentType: "Document type",
    front: "Upload front of document",
    backDocument: "Upload back of document (if applicable)",
    selfie: "Live selfie",
    selfieInfo: "Use your camera to take a clear live selfie.",
    camera: "Open camera", capture: "Take selfie",
    retake: "Retake selfie", review: "Review your information",
    submit: "Submit verification",
    processing: "Submitting your verification securely...",
    pending: "PENDING", already: "Your latest verification status",
    approved: "Your identity has been verified.",
    rejected: "Your previous application was rejected. You may submit a new application.",
    required: "Please complete all required fields.",
    consentRequired: "Please accept the declaration to continue.",
    cameraError: "Camera access failed. Please allow camera permission and try again.",
    selfieRequired: "Please take a live selfie before continuing.",
    uploadError: "We could not submit your verification.",
    fileError: "Choose a JPG, PNG, WebP or PDF file under 10 MB.",
    noCamera: "Camera access is not available on this device.",
    submitted: "Your application has been submitted.",
    name: "Name", date: "Date of birth",
    addressLabel: "Address", type: "Document",
    photoTaken: "Selfie captured", change: "Change",
    invalidDate: "Please enter a valid date of birth that is not in the future.",
    updateSelfie: "Update Selfie",
    updateIntro: "Update your identity details and capture a new live selfie.",
    updateStart: "Start selfie update",
    identityVerified: "Verified",
  },
  pt: {
    title: "Centro de Identidade Digital",
    subtitle: "Verifique sua identidade com segurança",
    step: "Etapa", of: "de",
    start: "Iniciar verificação",
    intro: "Conclua estas cinco etapas para enviar sua verificação de identidade.",
    consent: "Confirmo que as informações e os documentos fornecidos são verdadeiros e pertencem a mim.",
    agree: "Concordo e quero continuar",
    continue: "Continuar", back: "Voltar",
    personal: "Informações pessoais",
    fullName: "Nome completo legal", dob: "Data de nascimento",
    address: "Endereço residencial", country: "País",
    document: "Documento de identidade", documentType: "Tipo de documento",
    front: "Enviar frente do documento",
    backDocument: "Enviar verso do documento (se aplicável)",
    selfie: "Selfie ao vivo",
    selfieInfo: "Use sua câmera para tirar uma selfie nítida.",
    camera: "Abrir câmera", capture: "Tirar selfie",
    retake: "Tirar outra selfie", review: "Revise suas informações",
    submit: "Enviar verificação",
    processing: "Enviando sua verificação com segurança...",
    pending: "PENDING", already: "Status da sua última verificação",
    approved: "Sua identidade foi verificada.",
    rejected: "Sua solicitação anterior foi rejeitada. Você pode enviar outra.",
    required: "Preencha todos os campos obrigatórios.",
    consentRequired: "Aceite a declaração para continuar.",
    cameraError: "Falha no acesso à câmera. Permita o acesso e tente novamente.",
    selfieRequired: "Tire uma selfie ao vivo antes de continuar.",
    uploadError: "Não foi possível enviar sua verificação.",
    fileError: "Escolha um arquivo JPG, PNG, WebP ou PDF com menos de 10 MB.",
    noCamera: "O acesso à câmera não está disponível neste dispositivo.",
    submitted: "Sua solicitação foi enviada.",
    name: "Nome", date: "Data de nascimento",
    addressLabel: "Endereço", type: "Documento",
    photoTaken: "Selfie capturada", change: "Alterar",
    invalidDate: "Insira uma data de nascimento válida que não seja futura.",
         updateSelfie: "Atualizar selfie",
    updateIntro: "Atualize os seus dados de identidade e tire uma nova selfie ao vivo.",
    updateStart: "Iniciar atualização da selfie",
   identityVerified: "Verificado",
  },
  fr: {
    title: "Centre d’identité numérique",
    subtitle: "Vérifiez votre identité en toute sécurité",
    step: "Étape", of: "sur",
    start: "Commencer la vérification",
    intro: "Complétez ces cinq étapes pour envoyer votre vérification d’identité.",
    consent: "Je confirme que les informations et documents fournis sont exacts et m’appartiennent.",
    agree: "J’accepte et je souhaite continuer",
    continue: "Continuer", back: "Retour",
    personal: "Informations personnelles",
    fullName: "Nom légal complet", dob: "Date de naissance",
    address: "Adresse résidentielle", country: "Pays",
    document: "Pièce d’identité", documentType: "Type de document",
    front: "Téléverser le recto du document",
    backDocument: "Téléverser le verso du document (si nécessaire)",
    selfie: "Selfie en direct",
    selfieInfo: "Utilisez votre caméra pour prendre un selfie net.",
    camera: "Ouvrir la caméra", capture: "Prendre un selfie",
    retake: "Reprendre le selfie", review: "Vérifier vos informations",
    submit: "Envoyer la vérification",
    processing: "Envoi sécurisé de votre vérification...",
    pending: "PENDING", already: "Statut de votre dernière vérification",
    approved: "Votre identité a été vérifiée.",
    rejected: "Votre demande précédente a été rejetée. Vous pouvez en envoyer une nouvelle.",
    required: "Veuillez remplir tous les champs obligatoires.",
    consentRequired: "Veuillez accepter la déclaration pour continuer.",
    cameraError: "L’accès à la caméra a échoué. Autorisez l’accès et réessayez.",
    selfieRequired: "Veuillez prendre un selfie en direct avant de continuer.",
    uploadError: "Impossible d’envoyer votre vérification.",
    fileError: "Choisissez un fichier JPG, PNG, WebP ou PDF de moins de 10 Mo.",
    noCamera: "L’accès à la caméra n’est pas disponible sur cet appareil.",
    submitted: "Votre demande a été envoyée.",
    name: "Nom", date: "Date de naissance",
    addressLabel: "Adresse", type: "Document",
    photoTaken: "Selfie capturé", change: "Modifier",
    invalidDate: "Veuillez saisir une date de naissance valide qui n’est pas dans le futur.",
         updateSelfie: "Mettre à jour le selfie",
    updateIntro: "Mettez à jour vos informations et prenez un nouveau selfie en direct.",
    updateStart: "Commencer la mise à jour du selfie",
identityVerified: "Vérifié",
  },
  es: {
    title: "Centro de Identidad Digital",
    subtitle: "Verifica tu identidad de forma segura",
    step: "Paso", of: "de",
    start: "Iniciar verificación",
    intro: "Completa estos cinco pasos para enviar tu verificación de identidad.",
    consent: "Confirmo que la información y los documentos proporcionados son correctos y me pertenecen.",
    agree: "Acepto y quiero continuar",
    continue: "Continuar", back: "Volver",
    personal: "Información personal",
    fullName: "Nombre legal completo", dob: "Fecha de nacimiento",
    address: "Dirección residencial", country: "País",
    document: "Documento de identidad", documentType: "Tipo de documento",
    front: "Subir la parte frontal del documento",
    backDocument: "Subir la parte posterior (si corresponde)",
    selfie: "Selfie en directo",
    selfieInfo: "Usa tu cámara para tomar un selfie nítido.",
    camera: "Abrir cámara", capture: "Tomar selfie",
    retake: "Repetir selfie", review: "Revisar tu información",
    submit: "Enviar verificación",
    processing: "Enviando tu verificación de forma segura...",
    pending: "PENDING", already: "Estado de tu última verificación",
    approved: "Tu identidad ha sido verificada.",
    rejected: "Tu solicitud anterior fue rechazada. Puedes enviar una nueva.",
    required: "Completa todos los campos obligatorios.",
    consentRequired: "Acepta la declaración para continuar.",
    cameraError: "No se pudo acceder a la cámara. Permite el acceso e inténtalo de nuevo.",
    selfieRequired: "Toma un selfie en directo antes de continuar.",
    uploadError: "No se pudo enviar tu verificación.",
    fileError: "Elige un archivo JPG, PNG, WebP o PDF de menos de 10 MB.",
    noCamera: "La cámara no está disponible en este dispositivo.",
    submitted: "Tu solicitud ha sido enviada.",
    name: "Nombre", date: "Fecha de nacimiento",
    addressLabel: "Dirección", type: "Documento",
    photoTaken: "Selfie capturado", change: "Cambiar",
    invalidDate: "Introduce una fecha de nacimiento válida que no sea futura.",
    updateSelfie: "Actualizar selfie",
    updateIntro: "Actualiza tus datos de identidad y toma un nuevo selfie en directo.",
    updateStart: "Iniciar actualización del selfie",
    identityVerified: "Verificado",
  },
};

const countryDocuments: Record<string, string[]> = {
  Nigeria: ["National ID", "International Passport", "Driver's Licence"],
  Brazil: ["National ID", "Passport", "Driver's Licence"],
  "United States": ["State ID", "Passport", "Driver's Licence"],
  USA: ["State ID", "Passport", "Driver's Licence"],
  UK: ["Passport", "Driver's Licence", "Residence Permit"],
  "United Kingdom": ["Passport", "Driver's Licence", "Residence Permit"],
  Portugal: ["Citizen Card", "Passport", "Residence Permit"],
  France: ["National Identity Card", "Passport", "Residence Permit"],
  Germany: ["Identity Card", "Passport", "Residence Permit"],
  Canada: ["Provincial ID", "Passport", "Driver's Licence"],
  Spain: ["National Identity Card", "Passport", "Residence Permit"],
  Mexico: ["National ID", "Passport", "Driver's Licence"],
  Nicaragua: ["National Identity Card", "Passport"],
  Australia: ["Passport", "Driver's Licence", "Photo ID"],
  Ghana: ["Ghana Card", "Passport", "Driver's Licence"],
  "South Africa": ["Smart ID Card", "Passport", "Driver's Licence"],
  Angola: ["National Identity Card", "Passport"],
};

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const maxFileSize = 10 * 1024 * 1024;
const bucketName = "identity-verification-private";

function getReadableError(value: unknown): string {
  if (value instanceof Error) {
    const details = value as Error & Record<string, any>;
    return [
      details.message,
      details.code ? `Code: ${details.code}` : "",
      details.status ? `Status: ${details.status}` : "",
      details.statusCode ? `Status code: ${details.statusCode}` : "",
      details.details ? `Details: ${details.details}` : "",
      details.hint ? `Hint: ${details.hint}` : "",
    ].filter(Boolean).join(" | ");
  }

  if (value && typeof value === "object") {
    const details = value as Record<string, any>;
    return [
      details.message || details.error_description || "",
      details.error ? `Error: ${typeof details.error === "string" ? details.error : JSON.stringify(details.error)}` : "",
      details.code ? `Code: ${details.code}` : "",
      details.status ? `Status: ${details.status}` : "",
      details.statusCode ? `Status code: ${details.statusCode}` : "",
      details.details ? `Details: ${details.details}` : "",
      details.hint ? `Hint: ${details.hint}` : "",
    ].filter(Boolean).join(" | ") || JSON.stringify(details);
  }

  return String(value || "Unknown error");
}

function getFileExtension(file: File | Blob): string {
  if (file instanceof File) {
    const existing = file.name.split(".").pop()?.toLowerCase();
    if (existing && existing !== file.name.toLowerCase()) {
      return existing.replace(/[^a-z0-9]/g, "") || "bin";
    }
  }

  if (file.type === "image/jpeg") return "jpg";
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  if (file.type === "application/pdf") return "pdf";
  return "bin";
}

export default function IdentityVerification({
  user,
  profile,
  country: countryProp,
    language: languageProp,
  onClose,
}: Props) {
  const languageCode = String(
  languageProp || profile?.language || "English"
).trim().toLowerCase();

const lang: Language =
  ["pt", "portuguese", "português"].some(value => languageCode.startsWith(value)) ? "pt" :
  ["fr", "french", "français"].some(value => languageCode.startsWith(value)) ? "fr" :
  ["es", "spanish", "español"].some(value => languageCode.startsWith(value)) ? "es" : "en";

const w = (key: string) =>
  translations[lang][key] || translations.en[key] || key;

  const lang: Language =
    languageCode.startsWith("pt") ? "pt" :
    languageCode.startsWith("fr") ? "fr" :
    languageCode.startsWith("es") ? "es" : "en";

    const languageCode = String(
    languageProp || profile?.language || "English"
  ).trim().toLowerCase();

  const lang: Language =
    ["pt", "portuguese", "português"].some(value => languageCode.startsWith(value)) ? "pt" :
    ["fr", "french", "français"].some(value => languageCode.startsWith(value)) ? "fr" :
    ["es", "spanish", "español"].some(value => languageCode.startsWith(value)) ? "es" : "en";

  const t = (key: string) =>
    translations[lang][key] || translations.en[key] || key;

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [dob, setDob] = useState("");
  const [address, setAddress] = useState("");
  const [country, setCountry] = useState(
    countryProp || profile?.country || "Nigeria"
  );
  const [documentType, setDocumentType] = useState("");
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [selfieBlob, setSelfieBlob] = useState<Blob | null>(null);
  const [selfiePreview, setSelfiePreview] = useState("");
  const [application, setApplication] = useState<any>(null);
    const [updateMode, setUpdateMode] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const documents = countryDocuments[country] || [
    "National Identity Card",
    "Passport",
    "Driver's Licence",
  ];

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOpen(false);
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  useEffect(() => {
    let active = true;

    const loadApplication = async () => {
      if (!user?.id) return;

      const { data, error: queryError } = await supabase
        .from("identity_verification_applications")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active) return;

      if (queryError) {
        console.error("Identity application lookup failed:", queryError);
        return;
      }

      setApplication(data || null);
    };

    loadApplication();

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [user?.id]);
  useEffect(() => {
    if (
      String(application?.status || "").toUpperCase() === "APPROVED" &&
      !updateMode
    ) {
      onClose?.();
    }
  }, [application?.status, updateMode, onClose]);

  const validateFile = (file: File | null) => {
    if (!file) return true;
    return allowedTypes.includes(file.type) && file.size > 0 && file.size <= maxFileSize;
  };

  const openCamera = async () => {
    setError("");

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(t("noCamera"));
        return;
      }

      stopCamera();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });

      streamRef.current = stream;
      setCameraOpen(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (cameraError) {
      console.error("Camera error:", cameraError);
      setError(`${t("cameraError")} (${getReadableError(cameraError)})`);
    }
  };

  const captureSelfie = () => {
    const video = videoRef.current;

    if (!video || !video.videoWidth || !video.videoHeight) {
      setError(t("cameraError"));
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    if (!context) {
      setError(t("cameraError"));
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (!blob) {
        setError(t("cameraError"));
        return;
      }

      if (selfiePreview) URL.revokeObjectURL(selfiePreview);
      setSelfieBlob(blob);
      setSelfiePreview(URL.createObjectURL(blob));
      stopCamera();
      setError("");
    }, "image/jpeg", 0.9);
  };

  const goNext = async () => {
    setError("");

    if (step === 0 && !consent) {
      setError(t("consentRequired"));
      return;
    }

    if (step === 1) {
      if (!fullName.trim() || !dob || !address.trim()) {
        setError(t("required"));
        return;
      }

      const birthDate = new Date(`${dob}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (Number.isNaN(birthDate.getTime()) || birthDate > today) {
        setError(t("invalidDate"));
        return;
      }
    }

    if (step === 2) {
      if (!documentType || !frontFile) {
        setError(t("required"));
        return;
      }

      if (!validateFile(frontFile) || !validateFile(backFile)) {
        setError(t("fileError"));
        return;
      }
    }

    if (step === 3 && !selfieBlob) {
      setError(t("selfieRequired"));
      return;
    }

    setTransitioning(true);
    await new Promise((resolve) => setTimeout(resolve, 3000));
    setStep((current) => Math.min(current + 1, 4));
    setTransitioning(false);
    stopCamera();
  };

  const submitVerification = async () => {
    setError("");

    if (!user?.id || !frontFile || !selfieBlob) {
      setError(t("required"));
      return;
    }

    if (!fullName.trim() || !dob || !address.trim() || !documentType) {
      setError(t("required"));
      return;
    }

    const birthDate = new Date(`${dob}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (Number.isNaN(birthDate.getTime()) || birthDate > today) {
      setError(t("invalidDate"));
      return;
    }

    if (!validateFile(frontFile) || !validateFile(backFile)) {
      setError(t("fileError"));
      return;
    }

    setLoading(true);
const submissionStartedAt = Date.now();

    try {
      // Confirm that the customer still has an authenticated session.
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!sessionData.session?.user?.id) {
        throw new Error(
          "Your login session has expired. Please sign in again."
        );
      }

      if (sessionData.session.user.id !== user.id) {
        throw new Error(
          "The signed-in account does not match this verification."
        );
      }

      const appId = crypto.randomUUID();
      const uploadedPaths: string[] = [];

      const uploadFile = async (
        file: File | Blob,
        label: string
      ): Promise<string> => {
        const extension = getFileExtension(file);
        const path = `${user.id}/${appId}/${label}.${extension}`;

        const { data: uploadData, error: storageError } =
          await supabase.storage
            .from(bucketName)
            .upload(path, file, {
              cacheControl: "3600",
              upsert: false,
              contentType: file.type || "application/octet-stream",
            });

        if (storageError) {
          console.error(
            `Identity verification ${label} upload error:`,
            storageError
          );

          throw new Error(
            `${label} upload failed: ${getReadableError(storageError)}`
          );
        }

        if (!uploadData?.path) {
          throw new Error(
            `${label} upload did not return a storage path.`
          );
        }

        uploadedPaths.push(uploadData.path);
        return uploadData.path;
      };

      // Upload the document front.
      const frontPath = await uploadFile(
        frontFile,
        "document-front"
      );

      // Upload the document back only when provided.
      let backPath: string | null = null;

      if (backFile) {
        backPath = await uploadFile(
          backFile,
          "document-back"
        );
      }

      // Upload the captured selfie.
      const selfiePath = await uploadFile(
        selfieBlob,
        "live-selfie"
      );

      // Save the application after all required files are uploaded.
      const { data: insertedApplication, error: insertError } =
        await supabase
          .from("identity_verification_applications")
          .insert({
            id: appId,
            customer_id: user.id,
            country,
            full_name: fullName.trim(),
            date_of_birth: dob,
            residential_address: address.trim(),
            document_type: documentType,
            document_front_path: frontPath,
            document_back_path: backPath,
            selfie_path: selfiePath,
            status: "PENDING",
          })
          .select()
          .single();

      if (insertError) {
        console.error(
          "Identity application database insert error:",
          insertError
        );

        throw new Error(
          `Application database save failed: ${getReadableError(insertError)}`
        );
      }

      if (!insertedApplication) {
        throw new Error(
          "The database did not return the saved application."
        );
      }

      setApplication(insertedApplication);
      stopCamera();

      const elapsed = Date.now() - submissionStartedAt;
const remaining = Math.max(0, 7000 - elapsed);

if (remaining > 0) {
  await new Promise((resolve) => setTimeout(resolve, remaining));
}

setStep(5);

    } catch (submitError: unknown) {
      console.error(
        "Identity verification submission failed:",
        submitError
      );

      const message = getReadableError(submitError);

      setError(`${t("uploadError")} (${message})`);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (selfiePreview) {
        URL.revokeObjectURL(selfiePreview);
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [selfiePreview]);

  const pageTitles = [
    t("title"),
    t("personal"),
    t("document"),
    t("selfie"),
    t("review"),
  ];

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "13px 14px",
    border: "1px solid #d7dce5",
    borderRadius: 12,
    background: "white",
    color: "#17243b",
    fontSize: 15,
    boxSizing: "border-box",
    marginTop: 7,
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontWeight: 600,
    color: "#25334a",
    marginTop: 16,
    fontSize: 14,
  };

  const primaryButton: React.CSSProperties = {
    width: "100%",
    padding: "14px",
    border: "none",
    borderRadius: 12,
    background: "linear-gradient(135deg,#10294d,#c49a45)",
    color: "white",
    fontWeight: 700,
    fontSize: 15,
    cursor: "pointer",
    marginTop: 20,
  };

  const secondaryButton: React.CSSProperties = {
    width: "100%",
    padding: "13px",
    border: "1px solid #d7dce5",
    borderRadius: 12,
    background: "white",
    color: "#17243b",
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
    marginTop: 12,
  };

    if (
    String(application?.status || "").toUpperCase() === "APPROVED" &&
    !updateMode
  ) {
    return (
      <div className="identity-page">
        <div className="identity-card">
          <div className="identity-success-icon">✓</div>
          <h2>{t("title")}</h2>
          <p>{t("approved")}</p>

          <span className="identity-status identity-approved">
            {t("identityVerified")}
          </span>

          <button
            style={primaryButton}
            onClick={() => {
              setFullName(application.full_name || profile?.full_name || "");
              setCountry(application.country || countryProp || "Nigeria");
              setDob(application.date_of_birth || "");
              setAddress(application.residential_address || "");
              setDocumentType("");
              setFrontFile(null);
              setBackFile(null);
              setSelfieBlob(null);
              setSelfiePreview("");
              setConsent(false);
              setError("");
              setStep(0);
              setUpdateMode(true);
            }}
          >
            {t("updateSelfie")}
          </button>
        </div>
      </div>
    );
  }

  if (application?.status === "PENDING" && step !== 5) {
    return (
      <div className="identity-page">
        <div className="identity-card">
          <div className="identity-lock-icon">◆</div>
          <h2>{t("title")}</h2>
          <p>{t("already")}</p>
          <span className="identity-status identity-pending">
            PENDING
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="identity-page">
      <div className="identity-card">
        <div className="identity-brand">WESTERN BILL</div>

        <h2>{t("title")}</h2>
        <p className="identity-subtitle">{t("subtitle")}</p>

        {step >= 1 && step <= 4 && (
          <>
            <div className="identity-progress">
              <div
                className="identity-progress-fill"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>

            <p className="identity-step-label">
              {t("step")} {step} {t("of")} 4
            </p>

            <h3>{pageTitles[step]}</h3>
          </>
        )}

        {error && (
          <div className="identity-error" role="alert">
            {error}
          </div>
        )}

        {transitioning || loading ? (
          <div className="identity-loading">
            <div className="identity-spinner" />
            <h3>
              {loading ? t("processing") : t("continue")}
            </h3>
          </div>
        ) : step === 0 ? (
          <div className="identity-intro">
            <div className="identity-shield">◆</div>
                        <p>{updateMode ? t("updateIntro") : t("intro")}</p>

            <label className="identity-consent">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) =>
                  setConsent(event.target.checked)
                }
              />
              <span>{t("consent")}</span>
            </label>

            <button style={primaryButton} onClick={goNext}>
                            {updateMode ? t("updateStart") : t("start")}
            </button>
          </div>
        ) : step === 1 ? (
          <div>
            <label style={labelStyle}>{t("fullName")}</label>
            <input
              style={inputStyle}
              value={fullName}
              onChange={(event) =>
                setFullName(event.target.value)
              }
              autoComplete="name"
            />

            <label style={labelStyle}>{t("dob")}</label>
            <input
              style={inputStyle}
              type="date"
              max={new Date().toISOString().split("T")[0]}
              value={dob}
              onChange={(event) => setDob(event.target.value)}
            />

            <label style={labelStyle}>{t("address")}</label>
            <textarea
              style={{
                ...inputStyle,
                minHeight: 85,
                resize: "vertical",
              }}
              value={address}
              onChange={(event) =>
                setAddress(event.target.value)
              }
            />

            <label style={labelStyle}>{t("country")}</label>
            <select
              style={inputStyle}
              value={country}
              onChange={(event) => {
                setCountry(event.target.value);
                setDocumentType("");
              }}
            >
              {Object.keys(countryDocuments).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button style={primaryButton} onClick={goNext}>
              {t("continue")}
            </button>

            <button
              style={secondaryButton}
              onClick={() => setStep(0)}
            >
              {t("back")}
            </button>
          </div>
        ) : step === 2 ? (
          <div>
            <label style={labelStyle}>{t("documentType")}</label>
            <select
              style={inputStyle}
              value={documentType}
              onChange={(event) =>
                setDocumentType(event.target.value)
              }
            >
              <option value="">
                -- {t("documentType")} --
              </option>

              {documents.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <label style={labelStyle}>{t("front")}</label>
            <input
              style={inputStyle}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(event) =>
                setFrontFile(event.target.files?.[0] || null)
              }
            />

            <label style={labelStyle}>{t("backDocument")}</label>
            <input
              style={inputStyle}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(event) =>
                setBackFile(event.target.files?.[0] || null)
              }
            />

            <button style={primaryButton} onClick={goNext}>
              {t("continue")}
            </button>

            <button
              style={secondaryButton}
              onClick={() => setStep(1)}
            >
              {t("back")}
            </button>
          </div>
        ) : step === 3 ? (
          <div>
            <p>{t("selfieInfo")}</p>

            {!selfiePreview && (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="identity-camera"
                />

                {!cameraOpen ? (
                  <button
                    style={secondaryButton}
                    onClick={openCamera}
                  >
                    {t("camera")}
                  </button>
                ) : (
                  <button
                    style={primaryButton}
                    onClick={captureSelfie}
                  >
                    {t("capture")}
                  </button>
                )}
              </>
            )}

            {selfiePreview && (
              <div className="identity-selfie-preview">
                <img
                  src={selfiePreview}
                  alt="Captured selfie"
                />

                <p>✓ {t("photoTaken")}</p>

                <button
                  style={secondaryButton}
                  onClick={() => {
                    if (selfiePreview) {
                      URL.revokeObjectURL(selfiePreview);
                    }
                    setSelfieBlob(null);
                    setSelfiePreview("");
                    openCamera();
                  }}
                >
                  {t("retake")}
                </button>
              </div>
            )}

            <button style={primaryButton} onClick={goNext}>
              {t("continue")}
            </button>

            <button
              style={secondaryButton}
              onClick={() => {
                stopCamera();
                setStep(2);
              }}
            >
              {t("back")}
            </button>
          </div>
        ) : step === 4 ? (
          <div>
            <div className="identity-review-row">
              <strong>{t("name")}</strong>
              <span>{fullName}</span>
            </div>

            <div className="identity-review-row">
              <strong>{t("date")}</strong>
              <span>{dob}</span>
            </div>

            <div className="identity-review-row">
              <strong>{t("addressLabel")}</strong>
              <span>{address}</span>
            </div>

            <div className="identity-review-row">
              <strong>{t("country")}</strong>
              <span>{country}</span>
            </div>

            <div className="identity-review-row">
              <strong>{t("type")}</strong>
              <span>{documentType}</span>
            </div>

            <div className="identity-review-row">
              <strong>{t("front")}</strong>
              <span>{frontFile?.name}</span>
            </div>

            {backFile && (
              <div className="identity-review-row">
                <strong>{t("backDocument")}</strong>
                <span>{backFile.name}</span>
              </div>
            )}

            <div className="identity-review-row">
              <strong>{t("photoTaken")}</strong>
              <span>{selfieBlob ? "✓" : "—"}</span>
            </div>

            <button
              style={primaryButton}
              onClick={submitVerification}
              disabled={loading}
            >
              {t("submit")}
            </button>

            <button
              style={secondaryButton}
              onClick={() => setStep(3)}
            >
              {t("back")}
            </button>
          </div>
        ) : step === 5 ? (
          <div className="identity-result">
            <div className="identity-pending-icon">✓</div>
            <h3>{t("submitted")}</h3>
            <span className="identity-status identity-pending">
              PENDING
            </span>
          </div>
        ) : null}

        {application?.status === "REJECTED" && (
          <div className="identity-rejected">
            {t("rejected")}
          </div>
        )}
      </div>
    </div>
  );
}
