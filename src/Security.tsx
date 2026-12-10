
import { useState } from "react";
import { supabase } from "./supabase";
import { t } from "./translations";

export default function Security({ user, onBack, language = "English" }: any) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const tr = (key: string) => t(language, key);

  async function changePassword() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert(tr("completePasswordFields"));
      return;
    }

    if (newPassword.length < 8) {
      alert(tr("passwordMinimum"));
      return;
    }

    if (newPassword !== confirmPassword) {
      alert(tr("passwordMismatch"));
      return;
    }

    setLoading(true);

    const { error: loginError } =
      await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword
      });

    if (loginError) {
      alert(tr("incorrectPassword"));
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert(tr("passwordChanged"));
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  return (
    <div className="security-page">
      <button className="text-button" onClick={onBack}>
        ← {tr("backToSettings")}
      </button>

      <h2>{tr("securityPrivacy")}</h2>
      <p>{tr("protectAccount")}</p>

      <div className="security-card">
        <h3>{tr("changePassword")}</h3>
        <p>{tr("passwordInstructions")}</p>

        <label>{tr("currentPassword")}</label>
        <input
          type="password"
          value={currentPassword}
          onChange={e => setCurrentPassword(e.target.value)}
          placeholder={tr("enterCurrentPassword")}
        />

        <label>{tr("newPassword")}</label>
        <input
          type="password"
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          placeholder={tr("passwordMinimum")}
        />

        <label>{tr("confirmNewPassword")}</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          placeholder={tr("confirmPasswordPlaceholder")}
        />

        <button
          className="primary-button"
          onClick={changePassword}
          disabled={loading}
        >
          {loading ? tr("updating") : tr("updatePassword")}
        </button>
      </div>
    </div>
  );
}
