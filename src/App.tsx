
/* WESTERN BILL CUSTOMER APP */

import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { setupPushNotifications } from "./pushNotifications";


import Auth from "./Auth";
import Dashboard from "./Dashboard";
import Transfers from "./Transfers";
import History from "./History";
import Support from "./Support";
import Notifications from "./Notifications";
import Security from "./Security";
import LanguageRegion from "./LanguageRegion";
import Redemption from "./Redemption";
import Cards from "./Cards";
import Bitcoin from "./Bitcoin";
import AccountUpgrade from "./AccountUpgrade";
import IdentityVerification from "./IdentityVerification";
import QRPayments from "./QRPayments";
import RequestMoney from "./RequestMoney";
import Statements from "./Statements";
import Loans from "./Loans";
import SmartAssistant from "./SmartAssistant";

import { t } from "./translations";
import { loadExchangeRates } from "./currency";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const [profile, setProfile] = useState<any>(null);
  const [exchangeRates, setExchangeRates] =
    useState<Record<string, number> | null>(null);

    // CUSTOMER TRANSACTION HISTORY
  const [transactions, setTransactions] = useState<any[]>([]);
  const [externalRequests, setExternalRequests] = useState<any[]>([]);
  const [giftCardRequests, setGiftCardRequests] = useState<any[]>([]);
  const [bitcoinRequests, setBitcoinRequests] = useState<any[]>([]);
  const [cardApplications, setCardApplications] = useState<any[]>([]);
  const [cardBitcoinPayments, setCardBitcoinPayments] = useState<any[]>([]);
  const [upgradePayments, setUpgradePayments] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  // PAGE NAVIGATION HISTORY
  const [page, setCurrentPage] = useState("Home");
  const [pageHistory, setPageHistory] = useState<string[]>([]);
  const [cardBitcoinContext, setCardBitcoinContext] = useState<{
  applicationId: string;
  feeUsd: number;
} | null>(null);
const [loanBitcoinContext, setLoanBitcoinContext] = useState(false);
const [loanPaymentId, setLoanPaymentId] = useState<string | null>(null);

  const setPage = (nextPage: string) => {
    if (nextPage === "Home") {
      setPageHistory([]);
    } else if (nextPage !== page) {
      setPageHistory(previous => [...previous, page]);
    }

    setCurrentPage(nextPage);
  };

  const goBack = () => {
    const previousPage =
      pageHistory[pageHistory.length - 1] || "Home";

    setCurrentPage(previousPage);
    setPageHistory(previous => previous.slice(0, -1));
  };

  const [appearance, setAppearance] = useState(
    () => localStorage.getItem("westernBillAppearance") || "system"
  );

  const [loading, setLoading] = useState(true);

  const language = profile?.language || "English";
  const tr = (key: string) => t(language, key);
const appearanceWords: Record<string, Record<string, string>> = {
  English: {
    title: "Appearance",
    description: "Choose how Western Bill looks on your device.",
    light: "Light Mode",
    lightDesc: "Bright background and white cards",
    dark: "Dark Mode",
    darkDesc: "Dark background for comfortable viewing",
    system: "System Default",
    systemDesc: "Follow your device appearance",
    back: "Back to Settings",
  },
  Portuguese: {
    title: "Aparência",
    description: "Escolha como o Western Bill aparece no seu dispositivo.",
    light: "Modo Claro",
    lightDesc: "Fundo claro e cartões brancos",
    dark: "Modo Escuro",
    darkDesc: "Fundo escuro para uma visualização confortável",
    system: "Padrão do Sistema",
    systemDesc: "Seguir a aparência do seu dispositivo",
    back: "Voltar às Configurações",
  },
  French: {
    title: "Apparence",
    description: "Choisissez l'apparence de Western Bill sur votre appareil.",
    light: "Mode Clair",
    lightDesc: "Fond clair et cartes blanches",
    dark: "Mode Sombre",
    darkDesc: "Fond sombre pour un affichage confortable",
    system: "Paramètres du Système",
    systemDesc: "Suivre l'apparence de votre appareil",
    back: "Retour aux Paramètres",
  },
  Spanish: {
    title: "Apariencia",
    description: "Elige cómo se ve Western Bill en tu dispositivo.",
    light: "Modo Claro",
    lightDesc: "Fondo claro y tarjetas blancas",
    dark: "Modo Oscuro",
    darkDesc: "Fondo oscuro para una visualización cómoda",
    system: "Predeterminado del Sistema",
    systemDesc: "Seguir la apariencia de tu dispositivo",
    back: "Volver a Configuración",
  },
};

const appearanceText =
  appearanceWords[language] || appearanceWords.English;

  // APPLY APPEARANCE

  useEffect(() => {
    const isDark =
      appearance === "dark" ||
      (appearance === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    document.documentElement.dataset.theme =
      isDark ? "dark" : "light";

    localStorage.setItem("westernBillAppearance", appearance);
  }, [appearance]);

  const unreadMessageCount = notifications.filter(
    item =>
      item.notification_type === "admin_message" &&
      !item.is_read
  ).length;

  // LOAD EXCHANGE RATES

  useEffect(() => {
    loadExchangeRates()
      .then(setExchangeRates)
      .catch(error =>
        console.error("Currency rates:", error)
      );
  }, []);

  // CHECK CUSTOMER LOGIN

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
      setLoading(false);
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((event, session) => {
        setUser(session?.user || null);

        if (event === "PASSWORD_RECOVERY") {
          setPasswordRecovery(true);
        }
      });

    return () =>
      listener.subscription.unsubscribe();
  }, []);
// AUTOMATIC PHONE PUSH NOTIFICATIONS

useEffect(() => {
  if (user?.id) {
    setupPushNotifications(user.id);
  }
}, [user?.id]);

  // AUTO LOGOUT AFTER 30 SECONDS OF INACTIVITY

  useEffect(() => {
    if (!user) return;

    const timeout = 5 * 60 * 1000;
    const key = "westernBillLastActivity:" + user.id;

    let timer: ReturnType<typeof setTimeout>;
    let loggingOut = false;

    async function logout() {
      if (loggingOut) return;
      loggingOut = true;
      localStorage.removeItem(key);
      await supabase.auth.signOut();
    }

    function resetTimer() {
      if (loggingOut) return;

      localStorage.setItem(key, String(Date.now()));
      clearTimeout(timer);
      timer = setTimeout(logout, timeout);
    }

    const lastActivity = Number(localStorage.getItem(key) || 0);

    if (lastActivity && Date.now() - lastActivity >= timeout) {
      void logout();
      return;
    }

    resetTimer();

    const events = [
      "click",
      "pointerdown",
      "keydown",
      "touchstart",
      "scroll",
      "wheel"
    ];

    events.forEach(event =>
      window.addEventListener(event, resetTimer)
    );

    function checkWhenVisible() {
      if (document.visibilityState === "visible") {
        const last = Number(localStorage.getItem(key) || 0);

        if (last && Date.now() - last >= timeout) {
          void logout();
        } else {
          resetTimer();
        }
      }
    }

    document.addEventListener(
      "visibilitychange",
      checkWhenVisible
    );

    return () => {
      clearTimeout(timer);

      events.forEach(event =>
        window.removeEventListener(event, resetTimer)
      );

      document.removeEventListener(
        "visibilitychange",
        checkWhenVisible
      );
    };
  }, [user]);

  // LOAD CUSTOMER DATA

  
async function loadData() {
  if (!user) return;

  const [
    profileResult,
    transactionResult,
    requestResult,
    giftCardResult,
    bitcoinResult,
    cardApplicationResult,
    cardBitcoinResult,
    upgradePaymentResult,
    notificationResult
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single(),

    supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("external_transfer_requests")
      .select("*")
      .eq("sender_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("redemption_requests")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("bitcoin_payment_requests")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("card_applications")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("card_bitcoin_payments")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("account_upgrade_payments")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("customer_notifications")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false })
  ]);

  if (profileResult.data) {
    console.log(
      "WESTERN BILL ACCOUNT TIER:",
      profileResult.data.account_tier
    );
    setProfile(profileResult.data);
  } else {
    setProfile(null);
  }

  setTransactions(transactionResult.data || []);
  setExternalRequests(requestResult.data || []);
  setGiftCardRequests(giftCardResult.data || []);
  setBitcoinRequests(bitcoinResult.data || []);
  setCardApplications(cardApplicationResult.data || []);
  setCardBitcoinPayments(cardBitcoinResult.data || []);
  setUpgradePayments(upgradePaymentResult.data || []);
  setNotifications(notificationResult.data || []);

  if (giftCardResult.error) {
    console.error("Gift card history:", giftCardResult.error);
  }

  if (bitcoinResult.error) {
    console.error("Bitcoin history:", bitcoinResult.error);
  }

  if (cardApplicationResult.error) {
    console.error("Card history:", cardApplicationResult.error);
  }

  if (cardBitcoinResult.error) {
    console.error("Card Bitcoin history:", cardBitcoinResult.error);
  }

  if (upgradePaymentResult.error) {
    console.error("Upgrade payment history:", upgradePaymentResult.error);
  }
}


  // LIVE BALANCE AND TRANSACTION UPDATES

  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`customer-live-${user.id}`)

      // Listen for balance changes
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${user.id}`
        },
        payload => {
          if (payload.new) {
            setProfile(payload.new);
          }
        }
      )

      // Listen for new or updated transactions
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "transactions",
          filter: `user_id=eq.${user.id}`
        },
        () => {
          void loadData();
        }
      )

      // Listen for external transfer updates
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "external_transfer_requests",
          filter: `sender_id=eq.${user.id}`
        },
        () => {
          void loadData();
        }
      )

      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user?.id]);


  useEffect(() => {
    if (user) {
      loadData();
   } else {
  setProfile(null);
  setTransactions([]);
  setExternalRequests([]);
  setGiftCardRequests([]);
  setBitcoinRequests([]);
  setCardApplications([]);
  setCardBitcoinPayments([]);
  setUpgradePayments([]);
  setNotifications([]);
}
  }, [user]);

  // PASSWORD RECOVERY

  async function saveNewPassword() {
    if (newPassword.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Password updated successfully.");

    setPasswordRecovery(false);
    setNewPassword("");
  }

  // LOADING SCREEN

  if (loading) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <h2>Western Bill</h2>
          <p>Loading your account...</p>
        </div>
      </div>
    );
  }

  // PASSWORD RECOVERY SCREEN

  if (passwordRecovery) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <div className="brand-mark">WB</div>

          <h1>WESTERN BILL</h1>
          <h2>Create New Password</h2>

          <input
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
          />

          <button
            className="primary-button"
            onClick={saveNewPassword}
          >
            Save New Password
          </button>
        </div>
      </div>
    );
  }

  // CUSTOMER LOGIN

  if (!user) {
    return <Auth />;
  }

  // CUSTOMER APP

  return (
    <div className={`app-shell wb-app-theme-${String(profile?.account_tier || "STANDARD").toLowerCase()}`}>

      <header className="app-header">
        <div>
          <h2>WESTERN BILL</h2>
<p>{tr("premiumBanking")}</p>
        </div>

        <button
  onClick={() => supabase.auth.signOut()}
>
  {tr("signOut")}
</button>
      </header>

      <main className="main-content">

        {/* PREVIOUS PAGE BUTTON */}

        {page !== "Home" && (
          <button
            type="button"
            onClick={goBack}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              margin: "0 0 16px 14px",
              padding: "10px 15px",
              border: "1px solid #dce5f2",
              borderRadius: 12,
              background: "#ffffff",
              color: "#1769e0",
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            ← {tr("back")}
          </button>
        )}

        {/* HOME DASHBOARD */}

        {page === "Home" && (
          <Dashboard
            user={user}
            profile={profile}
            country={profile?.country}
            exchangeRates={exchangeRates}
            language={language}
            transactions={transactions}
            onNavigate={setPage}
          />
        )}

        {/* TRANSFERS */}

        {(page === "Internal Transfer" ||
          page === "External Transfer") && (
          <Transfers
            user={user}
            language={language}
            country={profile?.country}
            exchangeRates={exchangeRates}
            externalRequests={externalRequests}
            page={page}
            onNavigate={setPage}
            onRefresh={loadData}
          />
        )}
                 {/* QR CODE PAYMENTS */}
        {page === "QR Payments" && (
  <QRPayments
    user={user}
    profile={profile}
    country={profile?.country}
    language={language}
    exchangeRates={exchangeRates}
    onNavigate={setPage}
    onRefresh={loadData}
  />
)}
          {/* REQUEST MONEY */}
{page === "Request Money" && (
  <RequestMoney
    profile={profile}
    language={language}
    onNavigate={setPage}
    onRefresh={loadData}
  />
)}

        {/* TRANSACTION HISTORY */}

        {page === "Transactions" && (
  <History
    transactions={transactions}
    externalRequests={externalRequests}
    giftCardRequests={giftCardRequests}
    bitcoinRequests={bitcoinRequests}
    cardApplications={cardApplications}
    cardBitcoinPayments={cardBitcoinPayments}
    upgradePayments={upgradePayments}
    language={language}
    country={profile?.country}
    exchangeRates={exchangeRates}
    onNavigate={setPage}
  />
)}

{page === "Statements" && (
  <Statements
    profile={profile}
    transactions={transactions}
    externalRequests={externalRequests}
    language={language}
    country={profile?.country}
    exchangeRates={exchangeRates}
  />
)}


        {/* SUPPORT */}

        {page === "Support" && (
          <Support language={language} />
        )}

        {/* NOTIFICATIONS */}

        {page === "Notifications" && (
          <Notifications
            transactions={transactions}
            externalRequests={externalRequests}
            notifications={notifications}
            language={language}
            country={profile?.country}
            exchangeRates={exchangeRates}
            onMarkRead={async (id: string) => {
              const { data } = await supabase.auth.getUser();

              if (!data.user) return;

              await supabase
                .from("customer_notifications")
                .update({ is_read: true })
                .eq("id", id)
                .eq("customer_id", data.user.id);

              await loadData();
            }}
          />
        )}

        {/* GIFT CARD REDEMPTION */}

        {page === "Redemption" && (
          <Redemption
  user={user}
  language={language}
  onBack={goBack}
/>
        )}
{/* CARD CENTRE */}
{page === "Cards" && (
  <Cards
    user={user}
    profile={profile}
    exchangeRates={exchangeRates}
    onPayBitcoin={(applicationId: string, feeUsd: number) => {
      setCardBitcoinContext({ applicationId, feeUsd });
      setPage("Bitcoin");
    }}
  />
)}
{/* BITCOIN SERVICE FEE */}
 {page === "Bitcoin" && (
  <Bitcoin
  country={profile?.country || "Nigeria"}
  language={language}
  exchangeRates={exchangeRates}
  cardPayment={cardBitcoinContext}
  loanPayment={loanBitcoinContext}
onLoanPaymentSubmitted={(paymentId) => {
  setLoanPaymentId(paymentId);
  setLoanBitcoinContext(false);
  setPageHistory(previous => previous.slice(0, -1));
  setCurrentPage("Loans");
}}
    onCardPaymentComplete={() => {
      setCardBitcoinContext(null);
      setPage("Cards");
    }}
  />
)}
{/* ACCOUNT UPGRADE */}
{page === "Account Upgrade" && (
  <AccountUpgrade
  user={user}
  profile={profile}
  country={profile?.country || "Nigeria"}
  language={language}
/>
)}
{/* LOANS & CREDIT */}
{page === "Loans" && (
  <Loans
    user={user}
    profile={profile}
    language={language}
    country={profile?.country}
    exchangeRates={exchangeRates}
    loanPaymentId={loanPaymentId}
    onPayLoanFee={() => {
      setLoanBitcoinContext(true);
      setPage("Bitcoin");
    }}
  />
)}
{/* SMART BANKING ASSISTANT */}
{page === "Smart Assistant" && (
  <SmartAssistant
    transactions={transactions}
    country={profile?.country}
    exchangeRates={exchangeRates}
    onNavigate={setPage}
  />
)}
{page === "Identity Verification" && (
  <IdentityVerification
    user={user}
    profile={profile}
    country={profile?.country || "Nigeria"}
    language={language}
    onClose={() => setPage("Home")}
  />
)}

        {/* SETTINGS */}

        {page === "Settings" && (
          <div className="settings-page">

            <div className="settings-heading">
              <span>⚙️</span>

              <div>
                <h2>{tr("settings")}</h2>
                <p>
                  {tr("managePreferences")}
                </p>
              </div>
            </div>

            <div className="settings-list">

              <div className="settings-item">
                <span className="settings-icon">👤</span>

                <div>
                  <strong>
                    {tr("profileInformation")}
                  </strong>

                  <p>
                    {profile?.full_name || "Customer"}
                  </p>

                  <small>{user.email}</small>
                </div>
              </div>

              <button
                className="settings-item"
                onClick={() => setPage("Security")}
              >
                <span className="settings-icon">🛡️</span>

                <div>
                  <strong>
                    {tr("securityPrivacy")}
                  </strong>

                  <p>
                    Manage your password and account security
                  </p>
                </div>

                <span className="settings-arrow">›</span>
              </button>

              <button
                className="settings-item"
                onClick={() => setPage("Notifications")}
              >
                <span className="settings-icon">🔔</span>

                <div>
                  <strong>{tr("notifications")}</strong>

                  <p>View your account updates</p>
                </div>

                <span className="settings-arrow">›</span>
              </button>

              <button
                className="settings-item"
                onClick={() => setPage("Language")}
              >
                <span className="settings-icon">🌐</span>

                <div>
                  <strong>{tr("languageRegion")}</strong>

                  <p>
                    {profile?.country || "Select country"} ·{" "}
                    {profile?.language || "Select language"}
                  </p>
                </div>

                <span className="settings-arrow">›</span>
              </button>

              {/* APPEARANCE BUTTON */}

              <button
                className="settings-item"
                onClick={() => setPage("Appearance")}
              >
                <span className="settings-icon">🎨</span>

                <div>
                  <strong>{tr("appearance")}</strong>
<p>{tr("chooseTheme")}</p>
                </div>

                <span className="settings-arrow">›</span>
              </button>
              {/* DIGITAL IDENTITY CENTRE */}

              <button
  className="settings-item"
  onClick={() => setPage("Identity Verification")}
>
  <span className="settings-icon">🪪</span>

  <div>
                  <strong>
                    {language === "Portuguese"
                      ? "Centro de Identidade Digital"
                      : language === "French"
                      ? "Centre d’identité numérique"
                      : language === "Spanish"
                      ? "Centro de Identidad Digital"
                      : "Digital Identity Centre"}
                  </strong>

                  <p>
                    {language === "Portuguese"
                      ? "Verifique sua identidade e consulte seu status"
                      : language === "French"
                      ? "Vérifiez votre identité et consultez votre statut"
                      : language === "Spanish"
                      ? "Verifica tu identidad y consulta tu estado"
                      : "Verify your identity and check your verification status"}
                  </p>
                </div>

                <span className="settings-arrow">›</span>
              </button>

              {/* REDEEM GIFT CARD */}

              <button
                className="settings-item"
                onClick={() => setPage("Redemption")}
              >
                <span className="settings-icon">🎁</span>

                <div>
                  <strong>Redeem Gift Card</strong>
                  <p>Submit a gift card code or picture for review</p>
                </div>

                <span className="settings-arrow">›</span>
              </button>

              <div className="settings-item">
                <span className="settings-icon">ℹ️</span>

                <div>
                  <strong>About Western Bill</strong>
                  <p>Premium Personal Banking</p>
                </div>
              </div>

            </div>

            <button
              className="settings-signout"
              onClick={() => supabase.auth.signOut()}
            >
              ⇥ {tr("signOut")}
            </button>

          </div>
        )}

        {/* SECURITY */}

        {page === "Security" && (
          <Security
            user={user}
            language={language}
            onBack={goBack}
          />
        )}

        {/* LANGUAGE AND REGION */}

        {page === "Language" && (
          <LanguageRegion
            user={user}
            profile={profile}
            language={language}
            onBack={goBack}
            onSaved={loadData}
          />
        )}

        {/* APPEARANCE PAGE */}
{page === "Appearance" && (
  <div className="settings-page">
    <h2>{appearanceText.title}</h2>
    <p>{appearanceText.description}</p>

    <div className="settings-list">
      <button
        className="settings-item"
        onClick={() => setAppearance("light")}
      >
        <span className="settings-icon">☀️</span>
        <div>
          <strong>{appearanceText.light}</strong>
          <p>{appearanceText.lightDesc}</p>
        </div>
        {appearance === "light" && <strong>✓</strong>}
      </button>

      <button
        className="settings-item"
        onClick={() => setAppearance("dark")}
      >
        <span className="settings-icon">🌙</span>
        <div>
          <strong>{appearanceText.dark}</strong>
          <p>{appearanceText.darkDesc}</p>
        </div>
        {appearance === "dark" && <strong>✓</strong>}
      </button>

      <button
        className="settings-item"
        onClick={() => setAppearance("system")}
      >
        <span className="settings-icon">📱</span>
        <div>
          <strong>{appearanceText.system}</strong>
          <p>{appearanceText.systemDesc}</p>
        </div>
        {appearance === "system" && <strong>✓</strong>}
      </button>
    </div>

    <button
      className="settings-signout"
      onClick={() => setPage("Settings")}
    >
      {appearanceText.back}
    </button>
  </div>
)}


      </main>

      
      {/* PREMIUM BOTTOM NAVIGATION */}

      <nav className="bottom-nav">

        <button
          aria-label="Home"
          className={`bottom-nav-item ${page === "Home" ? "active" : ""}`}
          onClick={() => setPage("Home")}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z" />
          </svg>
          <small>{tr("home")}</small>
        </button>

        <button
          aria-label="History"
          className={`bottom-nav-item ${page === "Transactions" ? "active" : ""}`}
          onClick={() => setPage("Transactions")}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 5h16v15H4zM8 9h8M8 13h8M8 17h5" />
          </svg>
          <small>{tr("history")}</small>
        </button>

        <button
          aria-label="Notifications"
          className={`bottom-nav-item ${page === "Notifications" ? "active" : ""}`}
          onClick={() => setPage("Notifications")}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
          </svg>
          <small>{tr("notifications")}</small>

          {unreadMessageCount > 0 && (
            <b className="nav-unread">{unreadMessageCount}</b>
          )}
        </button>

        <button
          aria-label="Support"
          className={`bottom-nav-item ${page === "Support" ? "active" : ""}`}
          onClick={() => setPage("Support")}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 5h16v12H9l-5 4zM8 9h8M8 13h5" />
          </svg>
          <small>{tr("support")}</small>
        </button>

        <button
          aria-label="Settings"
          className={`bottom-nav-item ${page === "Settings" ? "active" : ""}`}
          onClick={() => setPage("Settings")}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="m19 13 2 1-2 4-2-1-2 1v2H9v-2l-2-1-2 1-2-4 2-1v-2l-2-1 2-4 2 1 2-1V4h6v2l2 1 2-1 2 4-2 1z" />
          </svg>
          <small>{tr("settings")}</small>
        </button>

      </nav>
      </div>
    );
}
