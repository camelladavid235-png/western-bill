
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

      setMessage(
        error
          ? error.message
          : tr("resetEmailSent")
      );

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
            country: country,
            language: language
          }
        }
      });

      setMessage(
        error
          ? error.message
          : tr("accountCreated")
      );
    } else {
      const { error } =
        await supabase.auth.signInWithPassword({
          email,
          password
        });

      if (error) {
        setMessage(error.message);
      }
    }

    setBusy(false);
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">

        <select
          value={language}
          onChange={e => {
  setLanguage(e.target.value);
  localStorage.setItem("westernBillLanguage", e.target.value);
}}
        >
          <option value="English">English</option>
          <option value="Portuguese">Portuguese</option>
          <option value="French">French</option>
          <option value="Spanish">Spanish</option>
        </select>

        <div className="brand-mark">WB</div>

        <h1>WESTERN BILL</h1>

        <p>{tr("premiumBanking")}</p>

        <h2>
          {forgot
            ? tr("resetPassword")
            : signup
            ? tr("createAccount")
            : tr("welcomeBack")}
        </h2>

        {signup && !forgot && (
          <>
            <input
              placeholder={tr("fullName")}
              value={name}
              onChange={e => setName(e.target.value)}
            />

            <select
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

        <input
          type="email"
          placeholder={tr("enterEmail")}
          value={email}
          onChange={e => setEmail(e.target.value)}
        />

        {!forgot && (
          <input
            type="password"
            placeholder={tr("enterPassword")}
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        )}

        {message && (
          <p className="message">{message}</p>
        )}

        <button
          className="primary-button"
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
        </button>

        {!signup && !forgot && (
          <button
            className="text-button"
            onClick={() => {
              setMessage("");
              setForgot(true);
            }}
          >
            {tr("forgotPassword")}
          </button>
        )}

        <button
          className="text-button"
          onClick={() => {
            setSignup(!signup);
            setForgot(false);
            setMessage("");
          }}
        >
          {signup
            ? tr("alreadyAccount")
            : tr("register")}
        </button>

        {forgot && (
          <button
            className="text-button"
            onClick={() => {
              setForgot(false);
              setMessage("");
            }}
          >
            {tr("backToSignIn")}
          </button>
        )}

      </div>
    </div>
  );
}
