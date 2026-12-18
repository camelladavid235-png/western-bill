import React, { useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";

type Props = {
  user: any;
  profile: any;
  country?: string;
  language?: string;
};

const translations: Record<string, Record<string, string>> = {
  English: {
    title: "Digital Identity Centre",
    intro: "Verify your identity securely with Western Bill.",
    start: "Start verification",
    personal: "Personal information",
    document: "Identity document",
    selfie: "Live selfie",
    review: "Review and submit",
    fullName: "Full legal name",
    dob: "Date of birth",
    address: "Residential address",
    country: "Country",
    documentType: "Document type",
    passport: "International passport",
    nationalId: "National identity card",
    driver: "Driver's licence",
    residence: "Residence permit",
    front: "Upload document front",
    back: "Upload document back (if available)",
    camera: "Open camera",
    capture: "Capture selfie",
    retake: "Retake selfie",
    cameraHelp: "Position your face inside the camera frame and take a live selfie.",
    continue: "Continue",
    backButton: "Back",
    submit: "Submit verification",
    processing: "Submitting your information securely...",
    pending: "PENDING",
    approved: "APPROVED",
    rejected: "REJECTED",
    already: "Your verification application",
    required: "Please complete all required fields.",
    uploadError: "Upload failed. Please check your files and try again.",
    submitError: "We could not submit your application. Please try again.",
    cameraError: "Camera access failed. Please allow camera permission and try again.",
    fileError: "Files must be JPG, PNG, WebP or PDF and no larger than 10MB.",
    consent: "I confirm that the information and documents I provide are accurate and belong to me.",
    success: "Your application has been submitted.",
    countryHelp: "Available document options depend on your selected country.",
    noCamera: "Your device camera is not available.",
    waiting: "Your application is being processed.",
    retry: "You can submit a new application after a rejected result."
  },
  Portuguese: {
    title: "Centro de Identidade Digital",
    intro: "Verifique sua identidade com segurança no Western Bill.",
    start: "Iniciar verificação",
    personal: "Informações pessoais",
    document: "Documento de identidade",
    selfie: "Selfie ao vivo",
    review: "Revisar e enviar",
    fullName: "Nome legal completo",
    dob: "Data de nascimento",
    address: "Endereço residencial",
    country: "País",
    documentType: "Tipo de documento",
    passport: "Passaporte internacional",
    nationalId: "Carteira de identidade",
    driver: "Carteira de motorista",
    residence: "Permissão de residência",
    front: "Enviar frente do documento",
    back: "Enviar verso do documento (se disponível)",
    camera: "Abrir câmera",
    capture: "Tirar selfie",
    retake: "Tirar outra selfie",
    cameraHelp: "Posicione seu rosto na câmera e tire uma selfie ao vivo.",
    continue: "Continuar",
    backButton: "Voltar",
    submit: "Enviar verificação",
    processing: "Enviando suas informações com segurança...",
    pending: "PENDENTE",
    approved: "APROVADO",
    rejected: "REJEITADO",
    already: "Sua solicitação de verificação",
    required: "Preencha todos os campos obrigatórios.",
    uploadError: "Falha no envio. Verifique os arquivos e tente novamente.",
    submitError: "Não foi possível enviar sua solicitação. Tente novamente.",
    cameraError: "Falha no acesso à câmera. Permita o acesso e tente novamente.",
    fileError: "Os arquivos devem ser JPG, PNG, WebP ou PDF e ter até 10MB.",
    consent: "Confirmo que as informações e documentos fornecidos são verdadeiros e pertencem a mim.",
    success: "Sua solicitação foi enviada.",
    countryHelp: "Os documentos disponíveis dependem do país selecionado.",
    noCamera: "A câmera do dispositivo não está disponível.",
    waiting: "Sua solicitação está sendo processada.",
    retry: "Você poderá enviar uma nova solicitação após uma rejeição."
  },
  French: {
    title: "Centre d'identité numérique",
    intro: "Vérifiez votre identité en toute sécurité avec Western Bill.",
    start: "Commencer la vérification",
    personal: "Informations personnelles",
    document: "Pièce d'identité",
    selfie: "Selfie en direct",
    review: "Vérifier et envoyer",
    fullName: "Nom légal complet",
    dob: "Date de naissance",
    address: "Adresse résidentielle",
    country: "Pays",
    documentType: "Type de document",
    passport: "Passeport international",
    nationalId: "Carte nationale d'identité",
    driver: "Permis de conduire",
    residence: "Titre de séjour",
    front: "Téléverser le recto du document",
    back: "Téléverser le verso du document (si disponible)",
    camera: "Ouvrir la caméra",
    capture: "Prendre un selfie",
    retake: "Reprendre le selfie",
    cameraHelp: "Placez votre visage dans le cadre et prenez un selfie en direct.",
    continue: "Continuer",
    backButton: "Retour",
    submit: "Envoyer la vérification",
    processing: "Envoi sécurisé de vos informations...",
    pending: "EN ATTENTE",
    approved: "APPROUVÉ",
    rejected: "REJETÉ",
    already: "Votre demande de vérification",
    required: "Veuillez remplir tous les champs obligatoires.",
    uploadError: "Échec du téléversement. Vérifiez vos fichiers et réessayez.",
    submitError: "Impossible d'envoyer votre demande. Veuillez réessayer.",
    cameraError: "Accès à la caméra impossible. Autorisez l'accès et réessayez.",
    fileError: "Les fichiers doivent être JPG, PNG, WebP ou PDF et ne pas dépasser 10 Mo.",
    consent: "Je confirme que les informations et documents fournis sont exacts et m'appartiennent.",
    success: "Votre demande a été envoyée.",
    countryHelp: "Les documents disponibles dépendent du pays sélectionné.",
    noCamera: "La caméra de votre appareil n'est pas disponible.",
    waiting: "Votre demande est en cours de traitement.",
    retry: "Vous pourrez envoyer une nouvelle demande après un rejet."
  },
  Spanish: {
    title: "Centro de Identidad Digital",
    intro: "Verifica tu identidad de forma segura con Western Bill.",
    start: "Iniciar verificación",
    personal: "Información personal",
    document: "Documento de identidad",
    selfie: "Selfie en directo",
    review: "Revisar y enviar",
    fullName: "Nombre legal completo",
    dob: "Fecha de nacimiento",
    address: "Dirección residencial",
    country: "País",
    documentType: "Tipo de documento",
    passport: "Pasaporte internacional",
    nationalId: "Documento nacional de identidad",
    driver: "Licencia de conducir",
    residence: "Permiso de residencia",
    front: "Subir el frente del documento",
    back: "Subir el reverso del documento (si está disponible)",
    camera: "Abrir cámara",
    capture: "Tomar selfie",
    retake: "Repetir selfie",
    cameraHelp: "Coloca tu rostro dentro del marco y toma una selfie en directo.",
    continue: "Continuar",
    backButton: "Atrás",
    submit: "Enviar verificación",
    processing: "Enviando tu información de forma segura...",
    pending: "PENDIENTE",
    approved: "APROBADO",
    rejected: "RECHAZADO",
    already: "Tu solicitud de verificación",
    required: "Completa todos los campos obligatorios.",
    uploadError: "Error al subir archivos. Comprueba los archivos e inténtalo de nuevo.",
    submitError: "No se pudo enviar la solicitud. Inténtalo de nuevo.",
    cameraError: "No se pudo acceder a la cámara. Permite el acceso e inténtalo de nuevo.",
    fileError: "Los archivos deben ser JPG, PNG, WebP o PDF y no superar 10MB.",
    consent: "Confirmo que la información y los documentos proporcionados son correctos y me pertenecen.",
    success: "Tu solicitud ha sido enviada.",
    countryHelp: "Los documentos disponibles dependen del país seleccionado.",
    noCamera: "La cámara de tu dispositivo no está disponible.",
    waiting: "Tu solicitud está siendo procesada.",
    retry: "Podrás enviar una nueva solicitud después de un rechazo."
  }
};

const countryDocuments: Record<string, string[]> = {
  Nigeria: ["passport", "nationalId", "driver"],
  Brazil: ["passport", "nationalId", "driver"],
  "United States": ["passport", "nationalId", "driver"],
  USA: ["passport", "nationalId", "driver"],
  UK: ["passport", "nationalId", "driver", "residence"],
  "United Kingdom": ["passport", "nationalId", "driver", "residence"],
  Portugal: ["passport", "nationalId", "driver", "residence"],
  France: ["passport", "nationalId", "driver", "residence"],
  Germany: ["passport", "nationalId", "driver", "residence"],
  Canada: ["passport", "nationalId", "driver"],
  Spain: ["passport", "nationalId", "driver", "residence"],
  Mexico: ["passport", "nationalId", "driver"],
  Nicaragua: ["passport", "nationalId", "driver"],
  Australia: ["passport", "nationalId", "driver"],
  Ghana: ["passport", "nationalId", "driver"],
  "South Africa": ["passport", "nationalId", "driver"],
  Angola: ["passport", "nationalId", "driver"]
};

export default function IdentityVerification({
  user,
  profile,
  country,
  language
}: Props) {
  const lang = language || profile?.language || "English";
  const t = translations[lang] || translations.English;
  const selectedCountry = country || profile?.country || "Nigeria";
  const documentOptions = countryDocuments[selectedCountry] || ["passport"];

  const [step, setStep] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [application, setApplication] = useState<any>(null);
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [dob, setDob] = useState("");
  const [address, setAddress] = useState("");
  const [documentType, setDocumentType] = useState(documentOptions[0]);
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<Blob | null>(null);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    let active = true;

    const loadApplication = async () => {
      const { data } = await supabase
        .from("identity_verification_applications")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (active && data) setApplication(data);
    };

    loadApplication();
    return () => {
      active = false;
      stopCamera();
    };
  }, [user.id]);

  useEffect(() => {
    if (step !== 3 || application) {
      stopCamera();
    }
  }, [step, application]);

  const startCamera = async () => {
    setCameraError("");
    try {
      stopCamera();
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("camera");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setCameraError(t.cameraError);
    }
  };

  const captureSelfie = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      setCameraError(t.noCamera);
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    context?.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(blob => {
      if (blob) {
        setSelfie(blob);
        stopCamera();
      }
    }, "image/jpeg", 0.9);
  };

  const validateFile = (file: File | null) => {
    if (!file) return true;
    return (
      ["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type) &&
      file.size <= 10 * 1024 * 1024
    );
  };

  const goNext = () => {
    setError("");
    if (step === 1 && (!fullName.trim() || !dob || !address.trim())) {
      setError(t.required);
      return;
    }
    if (step === 2 && (!frontFile || !validateFile(frontFile) || !validateFile(backFile))) {
      setError(frontFile ? t.fileError : t.required);
      return;
    }
    if (step === 3 && !selfie) {
      setError(t.required);
      return;
    }
    setTransitioning(true);
    window.setTimeout(() => {
      setStep(current => Math.min(current + 1, 4));
      setTransitioning(false);
    }, 3000);
  };
  const submitApplication = async () => {
    if (!consent) {
      setError(t.required);
      return;
    }

    setError("");
    setProcessing(true);

    try {
      const appId = crypto.randomUUID();

      const uploadFile = async (file: File | Blob, name: string) => {
        const path = `${user.id}/${appId}/${name}`;
        const { error: uploadError } = await supabase.storage
          .from("identity-verification-private")
          .upload(path, file, { upsert: false });

        if (uploadError) throw uploadError;
        return path;
      };

      const frontPath = await uploadFile(frontFile!, `document-front-${Date.now()}`);
      let backPath: string | null = null;

      if (backFile) {
        backPath = await uploadFile(backFile, `document-back-${Date.now()}`);
      }

      const selfiePath = await uploadFile(selfie!, `live-selfie-${Date.now()}.jpg`);

      const { data, error: insertError } = await supabase
        .from("identity_verification_applications")
        .insert({
          id: appId,
          customer_id: user.id,
          country: selectedCountry,
          full_name: fullName.trim(),
          date_of_birth: dob,
          residential_address: address.trim(),
          document_type: documentType,
          document_front_path: frontPath,
          document_back_path: backPath,
          selfie_path: selfiePath,
          status: "PENDING"
        })
        .select()
        .single();

      if (insertError) throw insertError;

      setApplication(data);
      stopCamera();

      window.setTimeout(() => {
        setProcessing(false);
      }, 7000);
    } catch (err) {
      console.error("Identity verification submission error:", err);
      setProcessing(false);
      setError(t.submitError);
    }
  };

  const statusLabel = (status: string) => {
    if (status === "APPROVED") return t.approved;
    if (status === "REJECTED") return t.rejected;
    return t.pending;
  };

  const pageTitles = [
    t.title,
    t.personal,
    t.document,
    t.selfie,
    t.review
  ];

  const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px",
    marginTop: "7px",
    borderRadius: "10px",
    border: "1px solid #d7dce5",
    background: "#fff",
    color: "#17233b",
    fontSize: "15px"
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    color: "#263653",
    fontWeight: 600,
    marginTop: "16px",
    fontSize: "14px"
  };

  const buttonStyle: React.CSSProperties = {
    width: "100%",
    border: "none",
    borderRadius: "12px",
    padding: "15px",
    background: "#102b50",
    color: "#fff",
    fontWeight: 700,
    fontSize: "15px",
    cursor: "pointer",
    marginTop: "18px"
  };

  if (application && application.status !== "REJECTED") {
    return (
      <div style={{ maxWidth: 600, margin: "auto", padding: 18 }}>
        <div style={{
          background: "#fff",
          borderRadius: 18,
          padding: 24,
          boxShadow: "0 5px 25px rgba(0,0,0,.07)",
          textAlign: "center"
        }}>
          <div style={{ fontSize: 42, marginBottom: 12 }}>🛡️</div>
          <h2 style={{ color: "#102b50" }}>{t.already}</h2>
          <div style={{
            display: "inline-block",
            padding: "9px 20px",
            borderRadius: 30,
            background: application.status === "APPROVED" ? "#e4f6eb" : "#fff3d6",
            color: application.status === "APPROVED" ? "#16743a" : "#946200",
            fontWeight: 800,
            letterSpacing: 1
          }}>
            {statusLabel(application.status)}
          </div>
          <p style={{ color: "#64748b", marginTop: 16 }}>
            {application.status === "APPROVED" ? t.success : t.waiting}
          </p>
        </div>
      </div>
    );
  }

  if (processing) {
    return (
      <div style={{
        minHeight: "65vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: 25,
        textAlign: "center"
      }}>
        <div style={{
          width: 58,
          height: 58,
          border: "5px solid #dce5ef",
          borderTop: "5px solid #c49a42",
          borderRadius: "50%",
          animation: "wbIdentitySpin 1s linear infinite"
        }} />
        <h3 style={{ color: "#102b50", marginTop: 24 }}>{t.processing}</h3>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 620, margin: "auto", padding: 16 }}>
      <style>{`
        @keyframes wbIdentitySpin {
          to { transform: rotate(360deg); }
        }
        .wb-identity-card {
          background: #fff;
          border-radius: 18px;
          padding: 22px;
          box-shadow: 0 5px 25px rgba(0,0,0,.07);
        }
        .wb-identity-step {
          height: 5px;
          flex: 1;
          border-radius: 10px;
          background: #e3e8ef;
        }
        .wb-identity-step.active {
          background: #c49a42;
        }
      `}</style>

      <div className="wb-identity-card">
        <div style={{
          color: "#c49a42",
          fontWeight: 800,
          fontSize: 12,
          letterSpacing: 1.5
        }}>
          WESTERN BILL
        </div>

        <h2 style={{ color: "#102b50", marginBottom: 8 }}>
          {t.title}
        </h2>

        <div style={{ display: "flex", gap: 6, margin: "18px 0 22px" }}>
          {pageTitles.map((_, index) => (
            <div
              key={index}
              className={`wb-identity-step ${index <= step ? "active" : ""}`}
            />
          ))}
        </div>

        {transitioning ? (
          <div style={{ textAlign: "center", padding: "55px 10px" }}>
            <div style={{
              width: 45,
              height: 45,
              border: "4px solid #e3e8ef",
              borderTop: "4px solid #c49a42",
              borderRadius: "50%",
              margin: "auto",
              animation: "wbIdentitySpin 1s linear infinite"
            }} />
            <p style={{ color: "#64748b", marginTop: 18 }}>
              {t.processing}
            </p>
          </div>
        ) : (
          <>
            {step === 0 && (
              <div style={{ textAlign: "center", padding: "15px 0" }}>
                <div style={{ fontSize: 54 }}>🛡️</div>
                <h3 style={{ color: "#102b50" }}>{t.intro}</h3>
                <p style={{ color: "#64748b", lineHeight: 1.6 }}>
                  {t.countryHelp}
                </p>
                <p style={{ color: "#64748b", fontSize: 13 }}>
                  {selectedCountry}
                </p>
              </div>
            )}

            {step === 1 && (
              <div>
                <h3 style={{ color: "#102b50" }}>{t.personal}</h3>

                <label style={labelStyle}>
                  {t.fullName}
                  <input
                    style={inputStyle}
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    autoComplete="name"
                  />
                </label>

                <label style={labelStyle}>
                  {t.dob}
                  <input
                    style={inputStyle}
                    type="date"
                    value={dob}
                    onChange={e => setDob(e.target.value)}
                  />
                </label>

                <label style={labelStyle}>
                  {t.address}
                  <textarea
                    style={{ ...inputStyle, minHeight: 85 }}
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                  />
                </label>
              </div>
            )}

            {step === 2 && (
              <div>
                <h3 style={{ color: "#102b50" }}>{t.document}</h3>
                <p style={{ color: "#64748b", fontSize: 13 }}>
                  {t.countryHelp} ({selectedCountry})
                </p>

                <label style={labelStyle}>
                  {t.documentType}
                  <select
                    style={inputStyle}
                    value={documentType}
                    onChange={e => setDocumentType(e.target.value)}
                  >
                    {documentOptions.map(option => (
                      <option key={option} value={option}>
                        {t[option]}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={labelStyle}>
                  {t.front}
                  <input
                    style={inputStyle}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={e => setFrontFile(e.target.files?.[0] || null)}
                  />
                </label>

                <label style={labelStyle}>
                  {t.back}
                  <input
                    style={inputStyle}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={e => setBackFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            )}

            {step === 3 && (
              <div>
                <h3 style={{ color: "#102b50" }}>{t.selfie}</h3>
                <p style={{ color: "#64748b" }}>{t.cameraHelp}</p>

                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  style={{
                    display: selfie ? "none" : "block",
                    width: "100%",
                    maxHeight: 320,
                    background: "#101827",
                    borderRadius: 14,
                    objectFit: "cover",
                    marginTop: 14
                  }}
                />

                {selfie && (
                  <div style={{
                    padding: 20,
                    background: "#e8f7ee",
                    color: "#16743a",
                    borderRadius: 12,
                    textAlign: "center",
                    marginTop: 14
                  }}>
                    ✓ Selfie captured
                  </div>
                )}

                {cameraError && (
                  <p style={{ color: "#c62828" }}>{cameraError}</p>
                )}

                {!selfie ? (
                  <>
                    <button style={buttonStyle} onClick={startCamera}>
                      {t.camera}
                    </button>
                    <button
                      style={{ ...buttonStyle, background: "#c49a42", color: "#102b50" }}
                      onClick={captureSelfie}
                    >
                      {t.capture}
                    </button>
                  </>
                ) : (
                  <button
                    style={buttonStyle}
                    onClick={() => {
                      setSelfie(null);
                      startCamera();
                    }}
                  >
                    {t.retake}
                  </button>
                )}
              </div>
            )}

            {step === 4 && (
              <div>
                <h3 style={{ color: "#102b50" }}>{t.review}</h3>

                <div style={{
                  background: "#f4f6f9",
                  padding: 15,
                  borderRadius: 12,
                  lineHeight: 1.9,
                  color: "#263653",
                  fontSize: 14
                }}>
                  <p><strong>{t.fullName}:</strong> {fullName}</p>
                  <p><strong>{t.dob}:</strong> {dob}</p>
                  <p><strong>{t.country}:</strong> {selectedCountry}</p>
                  <p><strong>{t.documentType}:</strong> {t[documentType]}</p>
                  <p><strong>{t.front}:</strong> {frontFile?.name}</p>
                  <p><strong>{t.selfie}:</strong> {selfie ? "✓" : "—"}</p>
                </div>

                <label style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start",
                  marginTop: 18,
                  color: "#263653",
                  fontSize: 13,
                  lineHeight: 1.5
                }}>
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={e => setConsent(e.target.checked)}
                    style={{ marginTop: 3 }}
                  />
                  {t.consent}
                </label>
              </div>
            )}

            {error && (
              <p style={{
                color: "#c62828",
                background: "#fff0f0",
                padding: 11,
                borderRadius: 9,
                fontSize: 13
              }}>
                {error}
              </p>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              {step > 0 && (
                <button
                  style={{ ...buttonStyle, background: "#e8edf3", color: "#102b50" }}
                  onClick={() => {
                    setError("");
                    setStep(current => Math.max(current - 1, 0));
                  }}
                >
                  {t.backButton}
                </button>
              )}

              {step < 4 ? (
                <button style={buttonStyle} onClick={goNext}>
                  {step === 0 ? t.start : t.continue}
                </button>
              ) : (
                <button style={buttonStyle} onClick={submitApplication}>
                  {t.submit}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {application?.status === "REJECTED" && (
        <div style={{
          background: "#fff",
          borderRadius: 14,
          padding: 16,
          marginTop: 15,
          color: "#9b2525"
        }}>
          <strong>{t.rejected}</strong>
          <p>{t.retry}</p>
          <button
            style={buttonStyle}
            onClick={() => {
              setApplication(null);
              setStep(0);
              setError("");
            }}
          >
            {t.start}
          </button>
        </div>
      )}
    </div>
  );
}