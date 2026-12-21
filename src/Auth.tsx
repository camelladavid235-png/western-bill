import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { t } from "./translations";

export default function Auth() {
  const [signup, setSignup] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [language, setLanguage] = useState(
    () => localStorage.getItem("westernBillLanguage") || "English"
  );
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
   const [installPrompt, setInstallPrompt] = useState<any>(null);
const [isInstalled, setIsInstalled] = useState(false);
const [showInstallHelp, setShowInstallHelp] = useState(false);

useEffect(() => {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as any).standalone === true;

  setIsInstalled(standalone);

  function handleInstall(event: Event) {
    event.preventDefault();
    setInstallPrompt(event);
  }

  function handleInstalled() {
    setIsInstalled(true);
    setInstallPrompt(null);
  }

  window.addEventListener("beforeinstallprompt", handleInstall);
  window.addEventListener("appinstalled", handleInstalled);

  return () => {
    window.removeEventListener("beforeinstallprompt", handleInstall);
    window.removeEventListener("appinstalled", handleInstalled);
  };
}, []);

async function installApp() {
  if (!installPrompt) {
    setShowInstallHelp(true);
    return;
  }

  installPrompt.prompt();

  const result = await installPrompt.userChoice;

  if (result.outcome === "accepted") {
    setInstallPrompt(null);
  }
}

  const tr = (key: string) => t(language, key);

  async function submit() {
    setBusy(true);
    setMessage("");

    try {
      if (!email.trim()) {
        setMessage(tr("emailRequired"));
        return;
      }

      if (forgot) {
        const { error } =
          await supabase.auth.resetPasswordForEmail(email.trim());

        setMessage(error ? error.message : tr("resetEmailSent"));
        return;
      }

      if (signup && otpSent) {
        if (otp.trim().length !== 6) {
          setMessage("Enter the six-digit code sent to your email.");
          return;
        }

        const { error } = await supabase.auth.verifyOtp({
          email: email.trim(),
          token: otp.trim(),
          type: "email"
        });

        if (error) {
          setMessage(error.message);
        }

        return;
      }

      if (!password) {
        setMessage(tr("passwordRequired"));
        return;
      }

      if (signup) {
        if (!name.trim()) {
          setMessage("Please enter your full name.");
          return;
        }

        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: name,
              country,
              language
            }
          }
        });

        if (error) {
          setMessage(error.message);
        } else {
          setOtpSent(true);
          setOtp("");
          setMessage(
            "A six-digit verification code has been sent to your email."
          );
        }
      } else {
        const { error } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password
          });

        if (error) {
          setMessage(error.message);
        } else {
          const { error: alertError } =
            await supabase.functions.invoke("dynamic-task");

          if (alertError) {
            console.error("Login alert failed:", alertError.message);
          }
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function resendCode() {
    setBusy(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim()
      });

      setMessage(
        error
          ? error.message
          : "A new verification code has been sent to your email."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-layout">

        <section className="auth-showcase">
          <div className="auth-brand-row">
            <div className="brand-mark">WB</div>
            <div>
              <strong>WESTERN BILL</strong>
              <small>PREMIUM DIGITAL BANKING</small>
            </div>
          </div>

          <div className="auth-showcase-copy">
            <span className="auth-eyebrow">
              YOUR FINANCES, CONNECTED
            </span>
            <h1>
              Banking made
              <br />
              simple and secure.
            </h1>
            <p>
              Welcome to a smarter way to manage your
              Western Bill account.
            </p>
          </div>

          <div className="auth-feature-grid">
            <div className="auth-feature">
              <span>↗</span>
              <div>
                <strong>Easy transfers</strong>
                <small>Move funds within Western Bill</small>
              </div>
            </div>

            <div className="auth-feature">
              <span>◷</span>
              <div>
                <strong>Track activity</strong>
                <small>Keep up with your transactions</small>
              </div>
            </div>

            <div className="auth-feature">
              <span>♧</span>
              <div>
                <strong>Account control</strong>
                <small>Your account at a glance</small>
              </div>
            </div>

            <div className="auth-feature">
              <span>✓</span>
              <div>
                <strong>Secure access</strong>
                <small>Sign in to your personal account</small>
              </div>
            </div>
          </div>

          <div className="auth-showcase-footer">
            WESTERN BILL · BANKING EXPERIENCE
          </div>
        </section>

        <section className="auth-form-side">
          <div className="auth-card">

            <div className="auth-mobile-brand">
              <div className="brand-mark">WB</div>
              <strong>WESTERN BILL</strong>
            </div>
           <div style={{
  margin: "18px 0",
  padding: "14px",
  background: "#eef4fa",
  borderRadius: "12px",
  textAlign: "center"
}}>
  {isInstalled ? (
    <p style={{ margin: 0, color: "#123B6D", fontWeight: 600 }}>
      ✓ Western Bill is installed
    </p>
  ) : (
    <>
      <button
        type="button"
        className="primary-button"
        onClick={installApp}
        style={{ width: "100%" }}
      >
        Install Western Bill
      </button>

      {showInstallHelp && (
        <p style={{
          fontSize: "12px",
          color: "#52647a",
          marginBottom: 0
        }}>
          Android: Open the browser menu ⋮ and choose Install app or Add to Home screen.
          iPhone: Tap Share and choose Add to Home Screen.
        </p>
      )}
    </>
  )}
</div>

            <div className="auth-card-top">
              <div>
                <span className="auth-eyebrow">
                  WELCOME TO WESTERN BILL
                </span>
                <h2>
                  {otpSent
                    ? "Verify your email"
                    : forgot
                    ? tr("resetPassword")
                    : signup
                    ? tr("createAccount")
                    : tr("welcomeBack")}
                </h2>
                <p>
                  {otpSent
                    ? "Enter the six-digit code sent to your email address."
                    : forgot
                    ? "Enter your email to receive a password reset link."
                    : signup
                    ? "Open your account and get started."
                    : "Sign in to continue to your account."}
                </p>
              </div>
              <div className="auth-secure-icon">✦</div>
            </div>
                        {!otpSent && (
              <>
                <label className="auth-field-label">
                  App language
                </label>
                <select
                  className="auth-input"
                  value={language}
                  onChange={e => {
                    setLanguage(e.target.value);
                    localStorage.setItem(
                      "westernBillLanguage",
                      e.target.value
                    );
                  }}
                >
                  <option value="English">English</option>
                  <option value="Portuguese">Português</option>
                  <option value="French">Français</option>
                  <option value="Spanish">Español</option>
                </select>
              </>
            )}

            {signup && !forgot && !otpSent && (
              <>
                <label className="auth-field-label">
                  Full name
                </label>
                <input
                  className="auth-input"
                  placeholder={tr("fullName")}
                  value={name}
                  onChange={e => setName(e.target.value)}
                />

                <label className="auth-field-label">
                  Country or region
                </label>
                <select
                  className="auth-input"
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                >
                  <option value="Nigeria">Nigeria 🇳🇬</option>
                  <option value="Brazil">Brazil 🇧🇷</option>
                  <option value="USA">USA 🇺🇸</option>
                  <option value="United Kingdom">United Kingdom 🇬🇧</option>
                  <option value="Portugal">Portugal 🇵🇹</option>
                  <option value="France">France 🇫🇷</option>
                  <option value="Spain">Spain 🇪🇸</option>
                  <option value="Canada">Canada 🇨🇦</option>
                  <option value="Australia">Australia 🇦🇺</option>
                  <option value="Ghana">Ghana 🇬🇭</option>
                  <option value="South Africa">South Africa 🇿🇦</option>
                  <option value="Angola">Angola 🇦🇴</option>
                </select>
              </>
            )}

            <label className="auth-field-label">
              Email address
            </label>
            <input
              className="auth-input"
              type="email"
              placeholder={tr("enterEmail")}
              value={email}
              readOnly={otpSent}
              onChange={e => setEmail(e.target.value)}
            />

            {otpSent ? (
              <>
                <label className="auth-field-label">
                  Six-digit verification code
                </label>
                <input
                  className="auth-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  value={otp}
                  onChange={e =>
                    setOtp(
                      e.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                />

                <button
                  type="button"
                  className="text-button auth-link"
                  disabled={busy}
                  onClick={resendCode}
                >
                  Resend verification code
                </button>
              </>
            ) : !forgot ? (
              <>
                <label className="auth-field-label">
                  Password
                </label>
                <input
                  className="auth-input"
                  type="password"
                  placeholder={tr("enterPassword")}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </>
            ) : null}

            {message && (
              <p className="message auth-message">{message}</p>
            )}

            <button
              className="primary-button auth-submit"
              disabled={busy}
              onClick={submit}
            >
              {busy
                ? tr("pleaseWait")
                : otpSent
                ? "Verify email"
                : forgot
                ? tr("sendResetEmail")
                : signup
                ? tr("createAccount")
                : tr("signIn")}
              {!busy && <span>→</span>}
            </button>

            {otpSent && (
              <button
                className="text-button auth-link"
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                  setMessage("");
                }}
              >
                Back to registration
              </button>
            )}

            {!signup && !forgot && (
              <button
                className="text-button auth-link"
                onClick={() => {
                  setMessage("");
                  setForgot(true);
                }}
              >
                {tr("forgotPassword")}
              </button>
            )}

            {!otpSent && (
              <div className="auth-switch-row">
                <span>
                  {signup
                    ? "Already registered?"
                    : "New to Western Bill?"}
                </span>
                <button
                  className="text-button"
                  onClick={() => {
                    setSignup(!signup);
                    setForgot(false);
                    setMessage("");
                  }}
                >
                  {signup ? tr("alreadyAccount") : tr("register")}
                </button>
              </div>
            )}

            {forgot && (
              <button
                className="text-button auth-link"
                onClick={() => {
                  setForgot(false);
                  setMessage("");
                }}
              >
                {tr("backToSignIn")}
              </button>
            )}

            <div className="auth-security-note">
              <span>♧</span>
              <p>
                <strong>Protected account access</strong>
                <small>
                  Keep your password private and sign out
                  when using a shared device.
                </small>
              </p>
            </div>

          </div>

          <p className="auth-disclaimer">
  Your account, your transactions, your financial experience.
</p>
        </section>

      </div>
    </div>
  );
}
