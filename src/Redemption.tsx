import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type RedemptionProps = {
  user: any;
  onBack: () => void;
  language?: string;
};

type RedemptionRequest = {
  id: string;
  card_name: string;
  status: string;
  admin_note: string | null;
  created_at: string;
};

const translations: Record<string, Record<string, string>> = {
  English: {
    back: "Back",
    title: "Redeem Gift Card",
    subtitle: "Submit your gift card code or card picture for administrator review.",
    details: "Gift Card Details",
    cardName: "Gift Card Name",
    cardNamePlaceholder: "e.g. Amazon, Apple, Google Play",
    cardCode: "Gift Card Code",
    codePlaceholder: "Enter your gift card code",
    orUpload: "OR UPLOAD A PICTURE",
    cardPicture: "Card Picture",
    selected: "Selected",
    maxSize: "Maximum image size: 5MB.",
    note: "Submit only gift cards that you own. Your submission will remain pending until an administrator reviews it.",
    submitting: "Submitting...",
    submit: "Submit Gift Card",
    history: "My Submissions",
    submission: "submission",
    submissions: "submissions",
    empty: "You have not submitted any gift cards yet.",
    enterName: "Please enter the gift card name.",
    enterCode: "Enter your gift card code or upload a card picture.",
    validImage: "Please upload a valid image.",
    imageSize: "Image size must not exceed 5MB.",
    success: "Your gift card has been submitted successfully.",
    submitError: "Unable to submit gift card. Please try again.",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    underReview: "Under Review"
  },
  Portuguese: {
    back: "Voltar",
    title: "Resgatar Cartão-presente",
    subtitle: "Envie o código ou uma foto do seu cartão-presente para análise do administrador.",
    details: "Detalhes do Cartão-presente",
    cardName: "Nome do Cartão-presente",
    cardNamePlaceholder: "Ex.: Amazon, Apple, Google Play",
    cardCode: "Código do Cartão-presente",
    codePlaceholder: "Digite o código do cartão-presente",
    orUpload: "OU ENVIE UMA FOTO",
    cardPicture: "Foto do Cartão",
    selected: "Selecionado",
    maxSize: "Tamanho máximo da imagem: 5MB.",
    note: "Envie apenas cartões-presente que pertençam a você. O envio ficará pendente até ser analisado por um administrador.",
    submitting: "Enviando...",
    submit: "Enviar Cartão-presente",
    history: "Meus Envios",
    submission: "envio",
    submissions: "envios",
    empty: "Você ainda não enviou nenhum cartão-presente.",
    enterName: "Digite o nome do cartão-presente.",
    enterCode: "Digite o código ou envie uma foto do cartão.",
    validImage: "Envie uma imagem válida.",
    imageSize: "A imagem não pode exceder 5MB.",
    success: "Seu cartão-presente foi enviado com sucesso.",
    submitError: "Não foi possível enviar o cartão. Tente novamente.",
    pending: "Pendente",
    approved: "Aprovado",
    rejected: "Rejeitado",
    underReview: "Em análise"
  },
  French: {
    back: "Retour",
    title: "Échanger une carte cadeau",
    subtitle: "Envoyez le code ou une photo de votre carte cadeau pour examen par l'administrateur.",
    details: "Détails de la carte cadeau",
    cardName: "Nom de la carte cadeau",
    cardNamePlaceholder: "Ex. : Amazon, Apple, Google Play",
    cardCode: "Code de la carte cadeau",
    codePlaceholder: "Saisissez le code de votre carte cadeau",
    orUpload: "OU ENVOYEZ UNE PHOTO",
    cardPicture: "Photo de la carte",
    selected: "Sélectionné",
    maxSize: "Taille maximale de l'image : 5 Mo.",
    note: "Envoyez uniquement les cartes cadeaux qui vous appartiennent. Votre demande restera en attente jusqu'à son examen par un administrateur.",
    submitting: "Envoi en cours...",
    submit: "Envoyer la carte cadeau",
    history: "Mes demandes",
    submission: "demande",
    submissions: "demandes",
    empty: "Vous n'avez encore envoyé aucune carte cadeau.",
    enterName: "Veuillez saisir le nom de la carte cadeau.",
    enterCode: "Saisissez le code ou envoyez une photo de la carte.",
    validImage: "Veuillez envoyer une image valide.",
    imageSize: "La taille de l'image ne doit pas dépasser 5 Mo.",
    success: "Votre carte cadeau a été envoyée avec succès.",
    submitError: "Impossible d'envoyer la carte cadeau. Veuillez réessayer.",
    pending: "En attente",
    approved: "Approuvé",
    rejected: "Rejeté",
    underReview: "En cours d'examen"
  },
  Spanish: {
    back: "Volver",
    title: "Canjear tarjeta de regalo",
    subtitle: "Envía el código o una foto de tu tarjeta de regalo para que el administrador la revise.",
    details: "Detalles de la tarjeta de regalo",
    cardName: "Nombre de la tarjeta de regalo",
    cardNamePlaceholder: "Ej.: Amazon, Apple, Google Play",
    cardCode: "Código de la tarjeta de regalo",
    codePlaceholder: "Introduce el código de tu tarjeta de regalo",
    orUpload: "O SUBE UNA FOTO",
    cardPicture: "Foto de la tarjeta",
    selected: "Seleccionado",
    maxSize: "Tamaño máximo de imagen: 5MB.",
    note: "Envía únicamente tarjetas de regalo que te pertenezcan. Tu solicitud quedará pendiente hasta que un administrador la revise.",
    submitting: "Enviando...",
    submit: "Enviar tarjeta de regalo",
    history: "Mis envíos",
    submission: "envío",
    submissions: "envíos",
    empty: "Todavía no has enviado ninguna tarjeta de regalo.",
    enterName: "Introduce el nombre de la tarjeta de regalo.",
    enterCode: "Introduce el código o sube una foto de la tarjeta.",
    validImage: "Sube una imagen válida.",
    imageSize: "La imagen no debe superar los 5MB.",
    success: "Tu tarjeta de regalo se ha enviado correctamente.",
    submitError: "No se pudo enviar la tarjeta. Inténtalo de nuevo.",
    pending: "Pendiente",
    approved: "Aprobado",
    rejected: "Rechazado",
    underReview: "En revisión"
  }
};

export default function Redemption({
  user,
  onBack,
  language = "English"
}: RedemptionProps) {
  const words = translations[language] || translations.English;
  const w = (key: string) => words[key] || translations.English[key] || key;

  const [cardName, setCardName] = useState("");
  const [cardCode, setCardCode] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [requests, setRequests] = useState<RedemptionRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadRequests() {
    const { data, error } = await supabase
      .from("redemption_requests")
      .select("id, card_name, status, admin_note, created_at")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false });

    if (!error) setRequests(data || []);
  }

  useEffect(() => {
    loadRequests();
  }, [user.id]);

  async function submitCard() {
    setMessage("");
    setError("");

    if (!cardName.trim()) {
      setError(w("enterName"));
      return;
    }

    if (!cardCode.trim() && !file) {
      setError(w("enterCode"));
      return;
    }

    if (file) {
      if (!file.type.startsWith("image/")) {
        setError(w("validImage"));
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError(w("imageSize"));
        return;
      }
    }

    setLoading(true);
    let imagePath: string | null = null;

    try {
      if (file) {
        const extension = file.name.split(".").pop() || "jpg";
        imagePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("redemption-cards")
          .upload(imagePath, file);

        if (uploadError) throw uploadError;
      }

      const { error: insertError } = await supabase
        .from("redemption_requests")
        .insert({
          customer_id: user.id,
          card_name: cardName.trim(),
          card_code: cardCode.trim() || null,
          image_path: imagePath,
          status: "pending"
        });

      if (insertError) {
        if (imagePath) {
          await supabase.storage
            .from("redemption-cards")
            .remove([imagePath]);
        }
        throw insertError;
      }

      setCardName("");
      setCardCode("");
      setFile(null);
      setMessage(w("success"));
      await loadRequests();
    } catch (err: any) {
      setError(err.message || w("submitError"));
    } finally {
      setLoading(false);
    }
  }

  const getStatusStyle = (status: string) => {
    const value = status.toLowerCase();

    if (value === "approved") {
      return { color: "#168653", background: "#e8f7ef" };
    }

    if (value === "rejected") {
      return { color: "#c43d3d", background: "#fff0f0" };
    }

    return { color: "#a07832", background: "#fff6e4" };
  };

  const getStatusLabel = (status: string) => {
    const value = status.toLowerCase();
    if (value === "approved") return w("approved");
    if (value === "rejected") return w("rejected");
    if (value === "pending") return w("pending");
    return status;
  };

  const dateLocale =
    language === "Portuguese" ? "pt-PT" :
    language === "French" ? "fr-FR" :
    language === "Spanish" ? "es-ES" : "en-US";

  return (
    <div className="wb-redemption-page">
      <style>{`
        .wb-redemption-page {
          width: 100%;
          max-width: 760px;
          margin: 0 auto;
          padding: 18px 15px 40px;
          color: #17243b;
          font-family: Arial, Helvetica, sans-serif;
        }
        .wb-redemption-back {
          border: 0;
          background: transparent;
          color: #263b5c;
          font-size: 14px;
          font-weight: 700;
          padding: 9px 0;
          margin-bottom: 14px;
          cursor: pointer;
        }
        .wb-redemption-hero {
          background: linear-gradient(135deg, #101f3d, #1d355d);
          border: 1px solid #344968;
          border-radius: 20px;
          padding: 25px 21px;
          color: white;
          margin-bottom: 20px;
          box-shadow: 0 9px 24px rgba(16, 31, 61, .13);
        }
        .wb-redemption-hero-icon {
          width: 49px;
          height: 49px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 15px;
          background: rgba(210, 176, 105, .16);
          border: 1px solid rgba(210, 176, 105, .45);
          font-size: 25px;
          margin-bottom: 15px;
        }
        .wb-redemption-hero h2 {
          margin: 0 0 8px;
          font-size: 21px;
          font-weight: 700;
          letter-spacing: -.3px;
        }
        .wb-redemption-hero p {
          margin: 0;
          color: #d5deec;
          font-size: 14px;
          line-height: 1.6;
        }
        .wb-redemption-card {
          background: #fff;
          border: 1px solid #e5eaf1;
          border-radius: 19px;
          padding: 21px 18px;
          margin-bottom: 19px;
          box-shadow: 0 5px 18px rgba(24, 43, 72, .045);
        }
        .wb-redemption-card h3 {
          font-size: 17px;
          color: #172b4d;
          margin: 0 0 19px;
          font-weight: 700;
        }
        .wb-redemption-field {
          margin-bottom: 17px;
        }
        .wb-redemption-field label {
          display: block;
          font-size: 13px;
          font-weight: 700;
          color: #34445e;
          margin-bottom: 8px;
        }
        .wb-redemption-field input {
          width: 100%;
          min-height: 48px;
          border: 1px solid #dce3ed;
          background: #f9fbfd;
          border-radius: 11px;
          padding: 12px 13px;
          font-size: 14px;
          color: #17243b;
          outline: none;
          box-sizing: border-box;
        }
        .wb-redemption-field input:focus {
          border-color: #b99450;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(185, 148, 80, .12);
        }
        .wb-redemption-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 18px 0;
          color: #8792a3;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
        }
        .wb-redemption-divider::before,
        .wb-redemption-divider::after {
          content: "";
          height: 1px;
          flex: 1;
          background: #e8edf3;
        }
        .wb-redemption-upload {
          border: 1.5px dashed #c5cfdd;
          border-radius: 13px;
          padding: 17px 13px;
          background: #f8fafd;
        }
        .wb-redemption-upload input {
          width: 100%;
          font-size: 13px;
          color: #56647a;
        }
        .wb-redemption-upload small {
          display: block;
          color: #8792a3;
          font-size: 12px;
          line-height: 1.5;
          margin-top: 9px;
        }
        .wb-redemption-note {
          background: #f6f8fb;
          border-left: 3px solid #c5a15d;
          border-radius: 7px;
          padding: 12px;
          color: #647187;
          font-size: 12px;
          line-height: 1.6;
          margin: 17px 0;
        }
        .wb-redemption-message {
          padding: 12px;
          border-radius: 10px;
          font-size: 13px;
          margin-bottom: 14px;
          line-height: 1.5;
        }
        .wb-redemption-success {
          color: #147849;
          background: #eaf7ef;
        }
        .wb-redemption-error {
          color: #b83232;
          background: #fff0f0;
        }
        .wb-redemption-submit {
          width: 100%;
          min-height: 49px;
          border: 0;
          border-radius: 12px;
          color: #fff;
          background: linear-gradient(110deg, #142747, #263f65);
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 5px 13px rgba(20, 39, 71, .16);
        }
        .wb-redemption-submit:disabled {
          opacity: .6;
          cursor: not-allowed;
        }
        .wb-redemption-history {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 15px;
        }
        .wb-redemption-history h3 {
          margin: 0;
        }
        .wb-redemption-count {
          background: #f2f5f9;
          color: #53647e;
          border-radius: 20px;
          padding: 5px 10px;
          font-size: 11px;
          font-weight: 700;
        }
        .wb-redemption-item {
          border: 1px solid #e8edf3;
          border-radius: 13px;
          padding: 14px;
          margin-top: 11px;
          background: #fff;
        }
        .wb-redemption-item-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }
        .wb-redemption-item strong {
          color: #1b2d4b;
          font-size: 14px;
        }
        .wb-redemption-status {
          border-radius: 20px;
          padding: 5px 9px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .wb-redemption-date {
          display: block;
          color: #8a95a5;
          font-size: 11px;
          margin-top: 9px;
        }
        .wb-redemption-admin-note {
          margin-top: 11px;
          padding: 10px;
          border-radius: 8px;
          background: #f6f8fb;
          color: #58677d;
          font-size: 12px;
          line-height: 1.5;
        }
        .wb-redemption-empty {
          text-align: center;
          padding: 25px 12px;
          color: #7e8a9c;
          font-size: 13px;
          line-height: 1.6;
        }
        @media (max-width: 480px) {
          .wb-redemption-page {
            padding: 12px 12px 30px;
          }
          .wb-redemption-hero {
            padding: 22px 18px;
          }
          .wb-redemption-card {
            padding: 18px 15px;
          }
        }
      `}</style>

      <button className="wb-redemption-back" onClick={onBack}>
        ← {w("back")}
      </button>

      <section className="wb-redemption-hero">
        <div className="wb-redemption-hero-icon">🎁</div>
        <h2>{w("title")}</h2>
        <p>{w("subtitle")}</p>
      </section>

      <section className="wb-redemption-card">
        <h3>{w("details")}</h3>

        <div className="wb-redemption-field">
          <label>{w("cardName")}</label>
          <input
            type="text"
            placeholder={w("cardNamePlaceholder")}
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
          />
        </div>

        <div className="wb-redemption-field">
          <label>{w("cardCode")}</label>
          <input
            type="text"
            placeholder={w("codePlaceholder")}
            value={cardCode}
            onChange={(e) => setCardCode(e.target.value)}
          />
        </div>

        <div className="wb-redemption-divider">
          {w("orUpload")}
        </div>

        <div className="wb-redemption-field">
          <label>{w("cardPicture")}</label>
          <div className="wb-redemption-upload">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <small>
              {file
                ? `${w("selected")}: ${file.name}`
                : w("maxSize")}
            </small>
          </div>
        </div>

        <div className="wb-redemption-note">
          {w("note")}
        </div>

        {message && (
          <div className="wb-redemption-message wb-redemption-success">
            {message}
          </div>
        )}

        {error && (
          <div className="wb-redemption-message wb-redemption-error">
            {error}
          </div>
        )}

        <button
          className="wb-redemption-submit"
          onClick={submitCard}
          disabled={loading}
        >
          {loading ? w("submitting") : w("submit")}
        </button>
      </section>

      <section className="wb-redemption-card">
        <div className="wb-redemption-history">
          <h3>{w("history")}</h3>
          <span className="wb-redemption-count">
            {requests.length}{" "}
            {requests.length === 1
              ? w("submission")
              : w("submissions")}
          </span>
        </div>

        {requests.length === 0 ? (
          <div className="wb-redemption-empty">
            <div style={{ fontSize: 27, marginBottom: 8 }}>🎁</div>
            {w("empty")}
          </div>
        ) : (
          requests.map((request) => (
            <div className="wb-redemption-item" key={request.id}>
              <div className="wb-redemption-item-top">
                <strong>{request.card_name}</strong>
                <span
                  className="wb-redemption-status"
                  style={getStatusStyle(request.status)}
                >
                  {getStatusLabel(request.status)}
                </span>
              </div>

              <span className="wb-redemption-date">
                {new Date(request.created_at).toLocaleString(dateLocale)}
              </span>

              {request.admin_note && (
                <div className="wb-redemption-admin-note">
                  {request.admin_note}
                </div>
              )}
            </div>
          ))
        )}
      </section>
    </div>
  );
}