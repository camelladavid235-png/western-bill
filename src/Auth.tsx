import { useState } from "react";
import { supabase } from "./supabase";
import { t } from "./translations";

export default function Auth() {
  const [signup, setSignup] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [language, setLanguage] = useState(
    () => localStorage.getItem("westernBillLanguage") || "English"
  );
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const tr = (key: string) => t(language, key);

  async function submit() {
    setBusy(true);
    setMessage("");

    if (!email.trim()) {
      setMessage(tr("emailRequired"));
      setBusy(false);
      return;
    }

    if (forgot) {
      const { error } =
        await supabase.auth.resetPasswordForEmail(email);
      setMessage(error ? error.message : tr("resetEmailSent"));
      setBusy(false);
      return;
    }

    if (!password) {
      setMessage(tr("passwordRequired"));
      setBusy(false);
      return;
    }

    if (signup) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            country,
            language
          }
        }
      });

      setMessage(error ? error.message : tr("accountCreated"));
    } else {
      const { error } =
        await supabase.auth.signInWithPassword({
          email,
          password
        });

      if (error) {
        setMessage(error.message);
      } else {
        const { error: alertError } =
          await supabase.functions.invoke("send-admin-alert");

        if (alertError) {
          console.error("Login alert failed:", alertError.message);
        }
      }
    }

    setBusy(false);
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

            <div className="auth-card-top">
              <div>
                <span className="auth-eyebrow">
                  WELCOME TO WESTERN BILL
                </span>
                <h2>
                  {forgot
                    ? tr("resetPassword")
                    : signup
                    ? tr("createAccount")
                    : tr("welcomeBack")}
                </h2>
                <p>
                  {forgot
                    ? "Enter your email to receive a password reset link."
                    : signup
                    ? "Open your account and get started."
                    : "Sign in to continue to your account."}
                </p>
              </div>
              <div className="auth-secure-icon">✦</div>
            </div>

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

            {signup && !forgot && (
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
              onChange={e => setEmail(e.target.value)}
            />

            {!forgot && (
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
            )}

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
                : forgot
                ? tr("sendResetEmail")
                : signup
                ? tr("createAccount")
                : tr("signIn")}
              {!busy && <span>→</span>}
            </button>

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
            Western Bill is a demonstration app. No real-money
            banking or transfers are provided.
          </p>
        </section>

      </div>
    </div>
  );
}