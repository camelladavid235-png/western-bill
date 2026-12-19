import { useEffect, useMemo, useState, type ReactNode } from "react";
import { supabase } from "./supabase";
import { formatCurrency } from "./currency";

type Props = {
  user: any;
  profile: any;
  transactions: any[];
  language: string;
  country?: string;
  exchangeRates: Record<string, number> | null;
  onNavigate: (page: string) => void;
};

const dashboardTranslations: Record<string, Record<string, string>> = {
  English: {
    personalBanking: "PERSONAL BANKING",
    welcome: "Welcome",
    goodMorning: "Good morning",
    goodAfternoon: "Good afternoon",
    goodEvening: "Good evening",
    goodNight: "Good night",
    tagline: "Your finances, thoughtfully managed.",
    availableBalance: "TOTAL AVAILABLE BALANCE",
    accountHolder: "ACCOUNT HOLDER",
    accountNumber: "ACCOUNT NUMBER",
    notAvailable: "Not available",
    account: "Account",
    active: "Active",
    accountOverview: "Account overview",
    yourActivity: "Your activity",
    moneyReceived: "Money received",
    moneySent: "Money sent",
    transactions: "Transactions",
    bankingServices: "Banking services",
    explore: "Explore",
    internalTransfer: "Internal Transfer",
    bankTransfer: "Bank Transfer",
    giftCard: "Gift Card",
    cardCentre: "Card Centre",
    notifications: "Notifications",
    customerSupport: "Customer Support",
    securityPrivacy: "Security & Privacy",
    languageRegion: "Language & Region",
    appearance: "Appearance",
    accountSettings: "Account Settings",
    recentTransactions: "Recent transactions",
    viewAll: "View all",
    noTransactions: "No transactions yet.",
    recentActivityMessage: "Your recent account activity will appear here.",
    dateUnavailable: "Date unavailable",
    received: "Received",
    sent: "Sent",
    helpTitle: "We're here to help",
    helpMessage: "Get assistance from our customer support team.",
    contactSupport: "Contact support",
    hideBalance: "Hide balance",
    showBalance: "Show balance",
    customer: "Customer",
    qrPayments: "QR Payments",
requestMoney: "Request Money",
buyBitcoin: "Buy Bitcoin",
accountUpgrade: "Account Upgrade",
bankStatements: "Bank Statements",
    identityVerification: "Identity Verification",
    verifyIdentity: "Verify identity",
    identityPending: "Verification pending",
    identityVerified: "Verified",
    identityRejected: "Verification unsuccessful",
    updateSelfie: "Update Selfie",
    identityNotStarted: "Verify your identity to secure your account.",
    updateAvatar: "Update Avatar",
chooseAvatar: "Choose your avatar",
saveAvatar: "Save Avatar",
profileAvatar: "Profile Avatar",
savingAvatar: "Saving...",
avatarSaved: "Avatar saved successfully!",
useAvatar: "Built-in Avatar",
useVerifiedSelfie: "Verified Selfie",
  },
  Portuguese: {
    personalBanking: "BANCO PESSOAL",
    welcome: "Bem-vindo",
    goodMorning: "Bom dia",
    goodAfternoon: "Boa tarde",
    goodEvening: "Boa noite",
    goodNight: "Boa noite",
    tagline: "As suas finanças, geridas com cuidado.",
    availableBalance: "SALDO TOTAL DISPONÍVEL",
    accountHolder: "TITULAR DA CONTA",
    accountNumber: "NÚMERO DA CONTA",
    notAvailable: "Indisponível",
    account: "Conta",
    active: "Ativa",
    accountOverview: "Resumo da conta",
    yourActivity: "A sua atividade",
    moneyReceived: "Dinheiro recebido",
    moneySent: "Dinheiro enviado",
    transactions: "Transações",
    bankingServices: "Serviços bancários",
    explore: "Explorar",
    internalTransfer: "Transferência interna",
    bankTransfer: "Transferência bancária",
    giftCard: "Cartão-presente",
    cardCentre: "Centro de cartões",
    notifications: "Notificações",
    customerSupport: "Apoio ao cliente",
    securityPrivacy: "Segurança e privacidade",
    languageRegion: "Idioma e região",
    appearance: "Aparência",
    accountSettings: "Configurações da conta",
    recentTransactions: "Transações recentes",
    viewAll: "Ver tudo",
    noTransactions: "Ainda não há transações.",
    recentActivityMessage: "A atividade recente da sua conta aparecerá aqui.",
    dateUnavailable: "Data indisponível",
    received: "Recebido",
    sent: "Enviado",
    helpTitle: "Estamos aqui para ajudar",
    helpMessage: "Obtenha ajuda da nossa equipa de apoio ao cliente.",
    contactSupport: "Contactar suporte",
    hideBalance: "Ocultar saldo",
    showBalance: "Mostrar saldo",
    customer: "Cliente",
    qrPayments: "Pagamentos por QR",
requestMoney: "Solicitar dinheiro",
buyBitcoin: "Comprar Bitcoin",
accountUpgrade: "Atualização da conta",
bankStatements: "Extratos bancários",
    identityVerification: "Verificação de identidade",
    verifyIdentity: "Verificar identidade",
    identityPending: "Verificação pendente",
    identityVerified: "Verificado",
    identityRejected: "Verificação não concluída",
    updateSelfie: "Atualizar selfie",
    identityNotStarted: "Verifique a sua identidade para proteger a sua conta.",
updateAvatar: "Atualizar avatar",
chooseAvatar: "Escolha o seu avatar",
saveAvatar: "Guardar avatar",
  profileAvatar: "Avatar do perfil",
savingAvatar: "A guardar...",
avatarSaved: "Avatar guardado com sucesso!",
useAvatar: "Avatar integrado",
useVerifiedSelfie: "Selfie verificada",
  },
  French: {
    personalBanking: "BANQUE PERSONNELLE",
    welcome: "Bienvenue",
    goodMorning: "Bonjour",
    goodAfternoon: "Bon après-midi",
    goodEvening: "Bonsoir",
    goodNight: "Bonsoir",
    tagline: "Vos finances, gérées avec attention.",
    availableBalance: "SOLDE TOTAL DISPONIBLE",
    accountHolder: "TITULAIRE DU COMPTE",
    accountNumber: "NUMÉRO DE COMPTE",
    notAvailable: "Indisponible",
    account: "Compte",
    active: "Actif",
    accountOverview: "Aperçu du compte",
    yourActivity: "Votre activité",
    moneyReceived: "Argent reçu",
    moneySent: "Argent envoyé",
    transactions: "Transactions",
    bankingServices: "Services bancaires",
    explore: "Explorer",
    internalTransfer: "Virement interne",
    bankTransfer: "Virement bancaire",
    giftCard: "Carte cadeau",
    cardCentre: "Centre de cartes",
    notifications: "Notifications",
    customerSupport: "Service client",
    securityPrivacy: "Sécurité et confidentialité",
    languageRegion: "Langue et région",
    appearance: "Apparence",
    accountSettings: "Paramètres du compte",
    recentTransactions: "Transactions récentes",
    viewAll: "Tout voir",
    noTransactions: "Aucune transaction pour le moment.",
    recentActivityMessage: "Votre activité récente apparaîtra ici.",
    dateUnavailable: "Date indisponible",
    received: "Reçu",
    sent: "Envoyé",
    helpTitle: "Nous sommes là pour vous aider",
    helpMessage: "Obtenez de l'aide auprès de notre équipe d'assistance.",
    contactSupport: "Contacter l'assistance",
    hideBalance: "Masquer le solde",
    showBalance: "Afficher le solde",
    customer: "Client",
    qrPayments: "Paiements QR",
requestMoney: "Demander de l'argent",
buyBitcoin: "Acheter du Bitcoin",
accountUpgrade: "Mise à niveau du compte",
bankStatements: "Relevés bancaires",
    identityVerification: "Vérification d'identité",
    verifyIdentity: "Vérifier l'identité",
    identityPending: "Vérification en attente",
    identityVerified: "Vérifié",
    identityRejected: "Vérification non aboutie",
    updateSelfie: "Mettre à jour le selfie",
    identityNotStarted: "Vérifiez votre identité pour sécuriser votre compte.",
    updateAvatar: "Modifier l’avatar",
chooseAvatar: "Choisissez votre avatar",
saveAvatar: "Enregistrer l’avatar",
profileAvatar: "Avatar du profil",
savingAvatar: "Enregistrement...",
avatarSaved: "Avatar enregistré avec succès !",
useAvatar: "Avatar intégré",
useVerifiedSelfie: "Selfie vérifié",
  },
  Spanish: {
    personalBanking: "BANCA PERSONAL",
    welcome: "Bienvenido",
    goodMorning: "Buenos días",
    goodAfternoon: "Buenas tardes",
    goodEvening: "Buenas noches",
    goodNight: "Buenas noches",
    tagline: "Tus finanzas, gestionadas con cuidado.",
    availableBalance: "SALDO TOTAL DISPONIBLE",
    accountHolder: "TITULAR DE LA CUENTA",
    accountNumber: "NÚMERO DE CUENTA",
    notAvailable: "No disponible",
    account: "Cuenta",
    active: "Activa",
    accountOverview: "Resumen de cuenta",
    yourActivity: "Tu actividad",
    moneyReceived: "Dinero recibido",
    moneySent: "Dinero enviado",
    transactions: "Transacciones",
    bankingServices: "Servicios bancarios",
    explore: "Explorar",
    internalTransfer: "Transferencia interna",
    bankTransfer: "Transferencia bancaria",
    giftCard: "Tarjeta regalo",
    cardCentre: "Centro de tarjetas",
    notifications: "Notificaciones",
    customerSupport: "Atención al cliente",
    securityPrivacy: "Seguridad y privacidad",
    languageRegion: "Idioma y región",
    appearance: "Apariencia",
    accountSettings: "Configuración de la cuenta",
    recentTransactions: "Transacciones recientes",
    viewAll: "Ver todo",
    noTransactions: "Todavía no hay transacciones.",
    recentActivityMessage: "Tu actividad reciente aparecerá aquí.",
    dateUnavailable: "Fecha no disponible",
    received: "Recibido",
    sent: "Enviado",
    helpTitle: "Estamos aquí para ayudarte",
    helpMessage: "Recibe ayuda de nuestro equipo de atención al cliente.",
    contactSupport: "Contactar con soporte",
    hideBalance: "Ocultar saldo",
    showBalance: "Mostrar saldo",
    customer: "Cliente",
    qrPayments: "Pagos QR",
requestMoney: "Solicitar dinero",
buyBitcoin: "Comprar Bitcoin",
accountUpgrade: "Actualización de cuenta",
bankStatements: "Extractos bancarios",
    identityVerification: "Verificación de identidad",
    verifyIdentity: "Verificar identidad",
    identityPending: "Verificación pendiente",
    identityVerified: "Verificado",
    identityRejected: "Verificación no completada",
    updateSelfie: "Actualizar selfie",
    identityNotStarted: "Verifica tu identidad para proteger tu cuenta.",
updateAvatar: "Actualizar avatar",
chooseAvatar: "Elige tu avatar",
saveAvatar: "Guardar avatar",
profileAvatar: "Avatar del perfil",
savingAvatar: "Guardando...",
avatarSaved: "¡Avatar guardado correctamente!",
useAvatar: "Avatar integrado",
useVerifiedSelfie: "Selfie verificada",
  }
};



function BankIcon({ name, size = 22 }: { name: string; size?: number }) {
  const icons: Record<string, ReactNode> = {
    transfer: (
      <>
        <path d="M4 8h15l-3-3m3 3-3 3M20 16H5l3 3m-3-3 3-3" />
      </>
    ),
    bank: (
      <>
        <path d="m3 9 9-6 9 6M5 10h14M6 10v9m4-9v9m4-9v9m4-9v9M3 21h18" />
      </>
    ),
    qr: (
      <>
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <path d="M14 14h3v3h-3zM20 14v2M14 20h2M19 19h2v2h-2z" />
      </>
    ),
    request: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v10m-4-4 4 4 4-4M7 4l-2 2" />
      </>
    ),
    bitcoin: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9 7h4.5a2.5 2.5 0 0 1 0 5H9h5a2.5 2.5 0 0 1 0 5H9M11 5v14M14 5v14" />
      </>
    ),
    history: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2" />
      </>
    ),
    gift: (
      <>
        <rect x="3" y="9" width="18" height="12" rx="2" />
        <path d="M2 9h20v4H2zM12 9v12M12 9H7a2.5 2.5 0 1 1 2.5-2.5V9ZM12 9h5a2.5 2.5 0 1 0-2.5-2.5V9Z" />
      </>
    ),
    card: (
      <>
        <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
        <path d="M3 10h18M7 15h4" />
      </>
    ),
    bell: (
      <>
        <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),
    support: (
      <>
        <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
        <rect x="3" y="12" width="4" height="7" rx="2" />
        <rect x="17" y="12" width="4" height="7" rx="2" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19 13 2 1-2 4-2-1-2 1-1 2h-4l-1-2-2-1-2 1-2-4 2-1v-2l-2-1 2-4 2 1 2-1 1-2h4l1 2 2 1 2-1 2 4-2 1z" />
      </>
    ),
    received: (
      <>
        <path d="M12 3v14m-6-6 6 6 6-6M4 21h16" />
      </>
    ),
    sent: (
      <>
        <path d="M12 21V7m-6 6 6-6 6 6M4 3h16" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    eyeOff: (
      <>
        <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3 3.7M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1.4 0 2.6-.3 3.7-.8" />
      </>
    ),
    copy: (
      <>
        <rect x="8" y="8" width="12" height="12" rx="2" />
        <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
      </>
    )
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: "block", flexShrink: 0 }}
    >
      {icons[name] || icons.bank}
    </svg>
  );
}



export default function Dashboard({
  user,
  profile,
  transactions,
  language,
  country,
  exchangeRates,
  onNavigate
}: Props) {
  const [showBalance, setShowBalance] = useState(true);
  const tr = (key: string) =>
    dashboardTranslations[language]?.[key] ||
    dashboardTranslations.English[key] ||
    key;
  const [identityApplication, setIdentityApplication] = useState<any>(null);
  const [identityPhotoUrl, setIdentityPhotoUrl] = useState("");
const [avatarKey, setAvatarKey] = useState(
  profile?.avatar_key || "blue"
);
const [showAvatarPicker, setShowAvatarPicker] = useState(false);
const [avatarSaving, setAvatarSaving] = useState(false);
const [profilePictureMode, setProfilePictureMode] = useState(
  profile?.profile_picture_mode || "avatar"
);
const avatarOptions = [
  { key: "blue", emoji: "👨🏽", color: "#DCEBFA" },
  { key: "rose", emoji: "👩🏽", color: "#FCE4EC" },
  { key: "purple", emoji: "🧑🏻", color: "#E8E2FA" },
  { key: "gold", emoji: "🧔🏾", color: "#FCE8D5" },
  { key: "green", emoji: "👩🏻", color: "#DDF3E6" },
  { key: "navy", emoji: "👨🏻", color: "#D9E5F5" },
  { key: "pink", emoji: "👩🏾", color: "#F8DCEB" },
  { key: "silver", emoji: "🧑🏽", color: "#E5E7EB" }
];

const selectedAvatar =
  avatarOptions.find(item => item.key === avatarKey) ||
  avatarOptions[0];


useEffect(() => {
  let active = true;

  async function loadAvatar() {
    if (!user?.id) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("avatar_key, profile_picture_mode")
      .eq("id", user.id)
      .maybeSingle();

    if (!active) return;

    if (!error && data) {
      if (data.avatar_key) {
        setAvatarKey(data.avatar_key);
      }

      if (data.profile_picture_mode) {
        setProfilePictureMode(data.profile_picture_mode);
      }
    }
  }

  loadAvatar();

  return () => {
    active = false;
  };
}, [user?.id]);

useEffect(() => {
  let active = true;


    async function loadIdentityProfile() {
      if (!user?.id) return;

      const { data, error } = await supabase
        .from("identity_verification_applications")
        .select("id, status, selfie_path")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("Identity profile:", error);
        return;
      }

      setIdentityApplication(data || null);

      if (
        String(data?.status || "").toUpperCase() === "APPROVED" &&
        data?.selfie_path
      ) {
        const { data: signedImage, error: imageError } =
          await supabase.storage
            .from("identity-verification-private")
            .createSignedUrl(data.selfie_path, 3600);

        if (!active) return;

        if (!imageError && signedImage?.signedUrl) {
          setIdentityPhotoUrl(signedImage.signedUrl);
        } else {
          setIdentityPhotoUrl("");
        }
      } else {
        setIdentityPhotoUrl("");
      }
    }

    loadIdentityProfile();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const hour = new Date().getHours();
  const greeting =
    hour < 5 || hour >= 21 ? tr("goodNight") :
    hour < 12 ? tr("goodMorning") :
    hour < 17 ? tr("goodAfternoon") :
    tr("goodEvening");

  const name = profile?.full_name || user?.email || tr("customer");
  const customerCountry = country || profile?.country || "";
  const status = profile?.account_status || "Active";
  const accountTier = String(profile?.account_tier || "STANDARD").toUpperCase();

const tierLabel =
  accountTier === "GOLD" ? "GOLD MEMBER" :
  accountTier === "PLATINUM" ? "PLATINUM MEMBER" :
  "STANDARD ACCOUNT";

  const flags: Record<string, string> = {
    Nigeria: "🇳🇬",
    Brazil: "🇧🇷",
    USA: "🇺🇸",
    "United States": "🇺🇸",
    "United Kingdom": "🇬🇧",
    Portugal: "🇵🇹",
    France: "🇫🇷",
    Spain: "🇪🇸",
    Canada: "🇨🇦",
    Australia: "🇦🇺",
    Germany: "🇩🇪",
    Mexico: "🇲🇽",
    Ghana: "🇬🇭",
    "South Africa": "🇿🇦",
    Angola: "🇦🇴"
  };

  const balance = formatCurrency(
    Number(profile?.balance || 0),
    customerCountry,
    exchangeRates
  );

  const money = (amount: number) =>
    formatCurrency(amount, customerCountry, exchangeRates);

  const isCredit = (item: any) => {
    const type = String(item.transaction_type || "").toLowerCase();
    return ["credit", "deposit", "received"].some(word => type.includes(word));
  };

  const received = useMemo(
    () => transactions.filter(isCredit).reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    ),
    [transactions]
  );

  const sent = useMemo(
    () => transactions.filter((item: any) => !isCredit(item)).reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    ),
    [transactions]
  );

  const services = [
    { icon: "transfer", label: tr("internalTransfer"), page: "Internal Transfer" },
    { icon: "bank", label: tr("bankTransfer"), page: "External Transfer" },
    { icon: "qr", label: tr("qrPayments"), page: "QR Payments" },
{ icon: "request", label: tr("requestMoney"), page: "Request Money" },
{ icon: "bitcoin", label: tr("buyBitcoin"), page: "Bitcoin" },
    { icon: "card", label: tr("accountUpgrade"), page: "Account Upgrade" },
{ icon: "history", label: tr("transactions"), page: "Transactions" },
{ icon: "bank", label: tr("bankStatements"), page: "Statements" },
    { icon: "gift", label: tr("giftCard"), page: "Redemption" },
    { icon: "card", label: tr("cardCentre"), page: "Cards" },
    { icon: "bell", label: tr("notifications"), page: "Notifications" },
    { icon: "support", label: tr("customerSupport"), page: "Support" },
    { icon: "shield", label: tr("securityPrivacy"), page: "Security" },
    { icon: "globe", label: tr("languageRegion"), page: "Language" },
    { icon: "settings", label: tr("appearance"), page: "Appearance" },
    { icon: "settings", label: tr("accountSettings"), page: "Settings" }
  ];

  const recentTransactions = transactions.slice(0, 5);
  return (
    <div className={`wb-dashboard wb-theme-${accountTier.toLowerCase()}`}>
      <style>{`
        .wb-dashboard {
          width: 100%;
          max-width: 1050px;
          margin: 0 auto;
          padding: 12px 0 28px;
          color: #263445;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .wb-dashboard * { box-sizing: border-box; }
        .wb-dashboard button { font: inherit; }
        .wb-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 5px 4px 20px;
        }
        .wb-brand { display: flex; align-items: center; gap: 11px; }
        .wb-brand-mark {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          color: #fff;
          background: #123B6D;
          font-size: 21px;
          font-weight: 800;
          box-shadow: 0 5px 12px rgba(18,59,109,.18);
        }
        .wb-brand-name {
          color: #0B2545;
          font-size: 14px;
          font-weight: 850;
          letter-spacing: 1.2px;
        }
        .wb-brand-sub {
          color: #52769e;
          font-size: 9px;
          font-weight: 750;
          letter-spacing: 1.7px;
          margin-top: 4px;
        }
        .wb-head-button {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border: 1px solid #dce6f0;
          border-radius: 50%;
          background: #fff;
          color: #123B6D;
          cursor: pointer;
        }
        .wb-welcome { padding: 3px 4px 17px; }
        .wb-eyebrow {
          color: #52769e;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-bottom: 6px;
        }
        .wb-welcome h2 {
          margin: 0;
          color: #0B2545;
          font-size: clamp(20px,5vw,25px);
          font-weight: 750;
          letter-spacing: -.5px;
          overflow-wrap: anywhere;
        }
        .wb-welcome p {
          margin: 6px 0 0;
          color: #7c8999;
          font-size: 12px;
        }
        .wb-account-card {
          position: relative;
          overflow: hidden;
          margin-bottom: 22px;
          padding: 22px 19px 18px;
          border-radius: 22px;
          color: white;
          background:
            radial-gradient(circle at 90% 0%,rgba(130,180,225,.22),transparent 34%),
            linear-gradient(125deg,#0B2545,#123B6D 58%,#285987);
          box-shadow: 0 13px 28px rgba(11,37,69,.17);
        }
         .wb-account-card.wb-tier-gold {
  background: radial-gradient(circle at 90% 0%,rgba(255,255,255,.28),transparent 34%),
    linear-gradient(125deg,#6f4d13,#b8892e 58%,#e0c16c) !important;
}

.wb-account-card.wb-tier-platinum {
  background: radial-gradient(circle at 90% 0%,rgba(255,255,255,.38),transparent 34%),
    linear-gradient(125deg,#4c5968,#8996a4 58%,#c5ccd3) !important;
}
        .wb-account-card:after {
          content: "";
          position: absolute;
          width: 180px;
          height: 180px;
          right: -85px;
          bottom: -120px;
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 50%;
          box-shadow: 0 0 0 22px rgba(255,255,255,.035),
            0 0 0 45px rgba(255,255,255,.025);
          pointer-events: none;
        }
        .wb-card-top,.wb-balance-line,.wb-account-meta,.wb-account-bottom {
          position: relative;
          z-index: 1;
        }
        .wb-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .wb-card-caption {
          color: #dceafa;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: 1.3px;
        }
        .wb-card-chip {
          width: 35px;
          height: 27px;
          border: 1px solid rgba(255,255,255,.55);
          border-radius: 7px;
          background: linear-gradient(135deg,rgba(255,255,255,.25),rgba(255,255,255,.06));
        }
        .wb-balance-line {
          display: flex;
          align-items: center;
          gap: 11px;
          margin-top: 16px;
        }
        .wb-balance-value {
          font-size: clamp(25px,7vw,35px);
          line-height: 1.2;
          font-weight: 800;
          letter-spacing: -.9px;
          overflow-wrap: anywhere;
        }
        .wb-hide-button {
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.3);
          border-radius: 50%;
          background: rgba(255,255,255,.1);
          color: #fff;
          cursor: pointer;
        }
        .wb-card-divider {
          height: 1px;
          background: rgba(255,255,255,.18);
          margin: 19px 0 14px;
          position: relative;
          z-index: 1;
        }
        .wb-account-meta {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .wb-meta-label {
          color: #c1d5e9;
          font-size: 9px;
          letter-spacing: .8px;
          margin-bottom: 5px;
        }
        .wb-meta-value {
          color: #fff;
          font-size: 12px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }
        .wb-account-bottom {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 16px;
          color: #d6e4f2;
          font-size: 10px;
        }
        .wb-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #63d49b;
        }
        .wb-country { margin-left: auto; color: #e4f0fb; }
        .wb-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin: 0 3px 11px;
        }
        .wb-section-heading h3 {
          margin: 0;
          color: #0B2545;
          font-size: 16px;
          font-weight: 750;
        }
        .wb-section-note { color: #8192a5; font-size: 11px; }
        .wb-summary-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 9px;
          margin-bottom: 25px;
        }
        .wb-summary-card {
          min-width: 0;
          padding: 13px 10px;
          border: 1px solid #e0e9f2;
          border-radius: 13px;
          background: #fff;
        }
        .wb-summary-icon,.wb-service-icon {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          color: #fff;
          background: #123B6D;
          border-radius: 12px;
          margin: 0 0 9px;
        }
        .wb-summary-label {
          color: #7d8999;
          font-size: 10px;
          margin-bottom: 6px;
          line-height: 1.4;
        }
        .wb-summary-value {
          color: #123B6D;
          font-size: 12px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }
        .wb-services-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 9px;
          margin-bottom: 25px;
        }
        .wb-service {
          min-width: 0;
          min-height: 86px;
          padding: 13px 7px;
          border: 1px solid #e0e9f2;
          border-radius: 13px;
          background: #fff;
          color: #193653;
          text-align: center;
          cursor: pointer;
          box-shadow: 0 3px 10px rgba(20,43,73,.035);
          transition: transform .15s ease;
        }
        .wb-service:active,.wb-action:active { transform: scale(.98); }
        .wb-service-icon { margin: 0 auto 9px; }
        .wb-service-label {
          font-size: 11px;
          line-height: 1.4;
          font-weight: 700;
          overflow-wrap: anywhere;
        }
        .wb-view-all {
          border: 0;
          background: transparent;
          color: #123B6D;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
          padding: 7px 0 7px 8px;
        }
        .wb-transaction-box {
          border: 1px solid #e0e9f2;
          border-radius: 14px;
          overflow: hidden;
          background: #fff;
          margin-bottom: 20px;
        }
        .wb-transaction {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 13px 12px;
          border-bottom: 1px solid #edf1f6;
        }
        .wb-transaction:last-child { border-bottom: 0; }
        .wb-transaction-icon {
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 50%;
        }
        .wb-transaction-icon.credit {
          color: #16865b;
          background: #eaf6ef;
        }
        .wb-transaction-icon.debit {
          color: #123B6D;
          background: #eaf2fa;
        }
        .wb-transaction-info { flex: 1; min-width: 0; }
        .wb-transaction-title {
          color: #1b3552;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .wb-transaction-date {
          color: #8792a2;
          font-size: 10px;
          margin-top: 5px;
        }
        .wb-transaction-right { text-align: right; flex-shrink: 0; }
        .wb-transaction-amount { font-size: 12px; font-weight: 800; }
        .wb-transaction-status {
          color: #8792a2;
          font-size: 10px;
          margin-top: 5px;
          text-transform: capitalize;
        }
        .wb-empty-transactions {
          text-align: center;
          padding: 25px 15px;
          color: #7d8999;
          font-size: 13px;
        }
        .wb-support-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 16px 15px;
          border-radius: 14px;
          color: #fff;
          background: linear-gradient(120deg,#0B2545,#123B6D);
        }
        .wb-support-title {
          font-size: 14px;
          font-weight: 750;
          margin-bottom: 5px;
        }
        .wb-support-text {
          color: #d6e4f2;
          font-size: 11px;
          line-height: 1.5;
        }
        .wb-support-button {
          flex-shrink: 0;
          border: 0;
          border-radius: 9px;
          padding: 10px 12px;
          color: #123B6D;
          background: #fff;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
        }
        @media (max-width: 380px) {
          .wb-account-card { padding: 19px 15px 16px; }
          .wb-summary-grid,.wb-services-grid { gap: 7px; }
          .wb-summary-card { padding: 11px 8px; }
          .wb-service { min-height: 82px; padding: 11px 5px; }
          .wb-support-card { align-items: flex-start; }
          .wb-support-button { padding: 9px; }
        }
      `}</style>
      <div className="wb-head">
        <div className="wb-brand">
          <div className="wb-brand-mark">W</div>
          <div>
            <div className="wb-brand-name">WESTERN BILL</div>
            <div className="wb-brand-sub">{tr("personalBanking")}</div>
          </div>
        </div>
        <button
          className="wb-head-button"
          onClick={() => onNavigate("Notifications")}
          aria-label={tr("notifications")}
        >
          <BankIcon name="bell" />
        </button>
      </div>

      <div className="wb-welcome">
        <div className="wb-eyebrow">{tr("personalBanking")}</div>
        <h2>{greeting}, {name}</h2>
        <p>{tr("tagline")}</p>
      </div>

<div style={{
  padding: 15,
  marginBottom: 14,
  background: "var(--wb-card, #ffffff)",
  border: "1px solid rgba(180,145,75,0.25)",
  borderRadius: 16
}}>
  <div style={{
    display: "flex",
    alignItems: "center",
    gap: 13
  }}>
    <div style={{
      width: 58,
      height: 58,
      borderRadius: "50%",
      background: selectedAvatar.color,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 32
    }}>
      {selectedAvatar.emoji}
    </div>

    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 13, fontWeight: 800 }}>
        {tr("chooseAvatar")}
      </div>
      <div style={{ fontSize: 11, marginTop: 4, opacity: 0.7 }}>
        {tr("profileAvatar")}
      </div>
    </div>

    <button
      onClick={() => setShowAvatarPicker(!showAvatarPicker)}
      style={{
        border: 0,
        borderRadius: 9,
        padding: "9px 11px",
        background: "#123B6D",
        color: "#fff",
        fontSize: 11,
        fontWeight: 750
      }}
    >
      {tr("updateAvatar")}
    </button>
  </div>

  {showAvatarPicker && (
    <div style={{ marginTop: 16 }}>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 12
      }}>
        {avatarOptions.map(item => (
          <button
            key={item.key}
            onClick={() => setAvatarKey(item.key)}
            style={{
              height: 65,
              borderRadius: 13,
              border: avatarKey === item.key
                ? "3px solid #C9A45C"
                : "1px solid #ddd",
              background: item.color,
              fontSize: 30,
              cursor: "pointer"
            }}
          >
            {item.emoji}
          </button>
        ))}
      </div>

      <button
        disabled={avatarSaving}
        onClick={async () => {
          if (!user?.id) return;

          setAvatarSaving(true);

          const { error } = await supabase
            .from("profiles")
            .update({ avatar_key: avatarKey })
            .eq("id", user.id);

          setAvatarSaving(false);

          if (error) {
            alert(error.message);
            return;
          }

          setShowAvatarPicker(false);
          alert(tr("avatarSaved"));
        }}
        style={{
          width: "100%",
          marginTop: 15,
          padding: 12,
          border: 0,
          borderRadius: 10,
          background: "#123B6D",
          color: "#fff",
          fontWeight: 800,
          cursor: "pointer"
        }}
      >
        {avatarSaving ? tr("savingAvatar") : tr("saveAvatar")}
      </button>
    </div>
  )}
</div>

     
<>
  <div style={{
    display: "flex",
    alignItems: "center",
    gap: 13,
    padding: "14px",
    marginBottom: 10,
    background: "var(--wb-card, #ffffff)",
    border: "1px solid rgba(180,145,75,0.25)",
    borderRadius: 16
  }}>
    <div style={{
      position: "relative",
      width: 58,
      height: 58,
      flexShrink: 0
    }}>
      {profilePictureMode === "selfie" && identityPhotoUrl ? (
        <img
          src={identityPhotoUrl}
          alt={tr("identityVerification")}
          style={{
            width: 58,
            height: 58,
            borderRadius: "50%",
            objectFit: "cover",
            border: "2px solid #C9A45C"
          }}
        />
      ) : (
        <div style={{
          width: 58,
          height: 58,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: selectedAvatar.color,
          fontSize: 30,
          border: "2px solid #C9A45C"
        }}>
          {selectedAvatar.emoji}
        </div>
      )}

      <span style={{
        position: "absolute",
        right: -3,
        bottom: -2,
        width: 17,
        height: 17,
        borderRadius: "50%",
        background: identityPhotoUrl ? "#16A34A" : "#D69B25",
        border: "2px solid #ffffff"
      }} />
    </div>

    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{
        fontSize: 13,
        fontWeight: 800,
        color: "var(--wb-text, #123B6D)"
      }}>
        {tr("identityVerification")}
      </div>

      <div style={{
        fontSize: 11,
        marginTop: 5,
        fontWeight: 700,
        color: identityPhotoUrl ? "#16A34A" : "#C18A20"
      }}>
        {identityPhotoUrl
          ? tr("identityVerified")
          : String(identityApplication?.status || "").toUpperCase() === "PENDING"
            ? tr("identityPending")
            : String(identityApplication?.status || "").toUpperCase() === "REJECTED"
              ? tr("identityRejected")
              : tr("verifyIdentity")}
      </div>
    </div>

    <button
      onClick={() => onNavigate("Identity Verification")}
      style={{
        border: "none",
        borderRadius: 10,
        padding: "9px 11px",
        background: "#123B6D",
        color: "#ffffff",
        fontSize: 11,
        fontWeight: 750,
        cursor: "pointer",
        flexShrink: 0
      }}
    >
      {identityPhotoUrl ? tr("updateSelfie") : tr("verifyIdentity")}
    </button>
  </div>

  <div style={{
    display: "flex",
    gap: 10,
    marginBottom: 18
  }}>
    <button
      disabled={profilePictureMode === "avatar"}
      onClick={async () => {
        if (!user?.id) return;

        const { error } = await supabase
          .from("profiles")
          .update({ profile_picture_mode: "avatar" })
          .eq("id", user.id);

        if (error) {
          alert(error.message);
          return;
        }

        setProfilePictureMode("avatar");
      }}
      style={{
        flex: 1,
        padding: 11,
        borderRadius: 10,
        border: profilePictureMode === "avatar"
          ? "2px solid #C9A45C"
          : "1px solid #ccc",
        background: profilePictureMode === "avatar"
          ? "#123B6D"
          : "var(--wb-card, #fff)",
        color: profilePictureMode === "avatar"
          ? "#fff"
          : "var(--wb-text, #123B6D)",
        fontSize: 11,
        fontWeight: 800
      }}
    >
      {tr("useAvatar")}
    </button>

    <button
      disabled={!identityPhotoUrl || profilePictureMode === "selfie"}
      onClick={async () => {
        if (!user?.id || !identityPhotoUrl) return;

        const { error } = await supabase
          .from("profiles")
          .update({ profile_picture_mode: "selfie" })
          .eq("id", user.id);

        if (error) {
          alert(error.message);
          return;
        }

        setProfilePictureMode("selfie");
      }}
      style={{
        flex: 1,
        padding: 11,
        borderRadius: 10,
        border: profilePictureMode === "selfie"
          ? "2px solid #C9A45C"
          : "1px solid #ccc",
        background: profilePictureMode === "selfie"
          ? "#123B6D"
          : "var(--wb-card, #fff)",
        color: profilePictureMode === "selfie"
          ? "#fff"
          : "var(--wb-text, #123B6D)",
        fontSize: 11,
        fontWeight: 800,
        opacity: identityPhotoUrl ? 1 : 0.5
      }}
    >
      {tr("useVerifiedSelfie")}
    </button>
  </div>
</>


      <div className={`wb-account-card wb-tier-${accountTier.toLowerCase()}`}>
        <div className="wb-card-top">
  <div>
    <div className="wb-card-caption">{tr("availableBalance")}</div>
    <div style={{
      fontSize: 11,
      fontWeight: 800,
      letterSpacing: 1.5,
      marginTop: 7,
      color: "#ffffff"
    }}>
      {tierLabel}
    </div>
  </div>
  <div className="wb-card-chip" />
</div>

        <div className="wb-balance-line">
          <div className="wb-balance-value">
            {showBalance ? balance : "••••••••"}
          </div>
          <button
            className="wb-hide-button"
            onClick={() => setShowBalance(!showBalance)}
            aria-label={showBalance ? tr("hideBalance") : tr("showBalance")}
            title={showBalance ? tr("hideBalance") : tr("showBalance")}
          >
            <BankIcon name={showBalance ? "eye" : "eyeOff"} size={19} />
          </button>
        </div>

        <div className="wb-card-divider" />

<div className="wb-account-meta">
  <div>
    <div className="wb-meta-label">{tr("accountHolder")}</div>
    <div className="wb-meta-value">
      {profile?.full_name || tr("customer")}
    </div>
  </div>

  <div>
    <div className="wb-meta-label">{tr("accountNumber")}</div>
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: "8px"
    }}>
      <div className="wb-meta-value">
        {profile?.account_number || tr("notAvailable")}
      </div>

      {profile?.account_number && (
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                String(profile.account_number)
              );
              alert("Account number copied!");
            } catch {
              alert("Unable to copy account number.");
            }
          }}
          aria-label="Copy account number"
          title="Copy account number"
          style={{
            border: "1px solid rgba(255,255,255,.35)",
            borderRadius: "7px",
            background: "rgba(255,255,255,.12)",
            color: "#fff",
            padding: "5px",
            display: "grid",
            placeItems: "center",
            cursor: "pointer"
          }}
        >
          <BankIcon name="copy" size={15} />
        </button>
      )}
    </div>
  </div>
</div>
          <div className="wb-account-bottom">
          <span className="wb-status-dot" />
          <span>{tr("account")} {status}</span>
          {customerCountry && (
            <span className="wb-country">
              {flags[customerCountry] || "🌍"} {customerCountry}
            </span>
          )}
        </div>
      </div>

      <div className="wb-section-heading">
        <h3>{tr("accountOverview")}</h3>
        <span className="wb-section-note">{tr("yourActivity")}</span>
      </div>

      <div className="wb-summary-grid">
        {[
          { label: tr("moneyReceived"), value: money(received), icon: "received" },
          { label: tr("moneySent"), value: money(sent), icon: "sent" },
          { label: tr("transactions"), value: String(transactions.length), icon: "history" }
        ].map(item => (
          <div className="wb-summary-card" key={item.label}>
            <div className="wb-summary-icon">
              <BankIcon name={item.icon} size={20} />
            </div>
            <div className="wb-summary-label">{item.label}</div>
            <div className="wb-summary-value">{item.value}</div>
          </div>
        ))}
      </div>
      <div style={{
        background: "#ffffff",
        border: "1px solid #e0e9f2",
        borderRadius: "15px",
        padding: "17px",
        marginBottom: "24px",
        boxShadow: "0 3px 12px rgba(20,43,73,.04)"
      }}>
        <h3 style={{
          color: "#123B6D",
          fontSize: "15px",
          margin: "0 0 15px"
        }}>
          My Transfer Limits
        </h3>

        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px"
        }}>
          <div>
            <div style={{
              color: "#8192a5",
              fontSize: "11px",
              marginBottom: "6px"
            }}>
              Per-Transaction Limit
            </div>
            <div style={{
              color: "#123B6D",
              fontSize: "16px",
              fontWeight: 800
            }}>
              {profile?.transfer_limit_per_transaction != null
                ? money(Number(profile.transfer_limit_per_transaction))
                : "Not assigned"}
            </div>
          </div>

          <div>
            <div style={{
              color: "#8192a5",
              fontSize: "11px",
              marginBottom: "6px"
            }}>
              Daily Transfer Limit
            </div>
            <div style={{
              color: "#123B6D",
              fontSize: "16px",
              fontWeight: 800
            }}>
              {profile?.daily_transfer_limit != null
                ? money(Number(profile.daily_transfer_limit))
                : "Not assigned"}
            </div>
          </div>
        </div>
      </div>

      <div className="wb-section-heading">
        <h3>{tr("bankingServices")}</h3>
        <span className="wb-section-note">{tr("explore")}</span>
      </div>

      <div className="wb-services-grid">
        {services.map(service => (
          <button
            className="wb-service"
            key={service.page}
            onClick={() => onNavigate(service.page)}
          >
            <div className="wb-service-icon">
              <BankIcon name={service.icon} size={23} />
            </div>
            <div className="wb-service-label">{service.label}</div>
          </button>
        ))}
      </div>

      <div className="wb-section-heading">
        <h3>{tr("recentTransactions")}</h3>
        <button
          className="wb-view-all"
          onClick={() => onNavigate("Transactions")}
        >
          {tr("viewAll")} →
        </button>
      </div>

      <div className="wb-transaction-box">
        {recentTransactions.length === 0 ? (
          <div className="wb-empty-transactions">
            {tr("noTransactions")}
            <div style={{ marginTop: 5, fontSize: 11 }}>
              {tr("recentActivityMessage")}
            </div>
          </div>
        ) : (
          recentTransactions.map((item: any, index: number) => {
            const credit = isCredit(item);
            const amount = Number(item.amount || 0);
            const date = item.created_at
              ? new Date(item.created_at).toLocaleDateString(
                  language === "Portuguese" ? "pt-PT" :
                  language === "French" ? "fr-FR" :
                  language === "Spanish" ? "es-ES" : "en-US",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  }
                )
              : tr("dateUnavailable");

            return (
              <div className="wb-transaction" key={item.id || index}>
                <div className={`wb-transaction-icon ${credit ? "credit" : "debit"}`}>
                  <BankIcon name={credit ? "received" : "sent"} size={18} />
                </div>

                <div className="wb-transaction-info">
                  <div className="wb-transaction-title">
                    {item.description || item.transaction_type || tr("transactions")}
                  </div>
                  <div className="wb-transaction-date">{date}</div>
                </div>

                <div className="wb-transaction-right">
                  <div
                    className="wb-transaction-amount"
                    style={{ color: credit ? "#16865b" : "#123B6D" }}
                  >
                    {credit ? "+" : "−"}{money(amount)}
                  </div>
                  <div className="wb-transaction-status">
                    {item.status || (credit ? tr("received") : tr("sent"))}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="wb-support-card">
        <div>
          <div className="wb-support-title">{tr("helpTitle")}</div>
          <div className="wb-support-text">{tr("helpMessage")}</div>
        </div>
        <button
          className="wb-support-button"
          onClick={() => onNavigate("Support")}
        >
          {tr("contactSupport")}
        </button>
      </div>
    </div>
  );
}