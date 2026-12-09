
import { useState } from "react";
import { supabase } from "./supabase";

export default function Security({ user, onBack }: any) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function changePassword() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert("Please complete all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      alert("Your new password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("The new passwords do not match.");
      return;
    }

    setLoading(true);

    const { error: loginError } =
      await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword
      });

    if (loginError) {
      alert("Your current password is incorrect.");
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

    alert("Password changed successfully.");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  return (
    <div className="security-page">
      <button className="text-button" onClick={onBack}>
        ← Back to Settings
      </button>

      <h2>Security & Privacy</h2>
      <p>Protect your Western Bill account.</p>

      <div className="security-card">
        <h3>Change Password</h3>
        <p>Enter your current password and choose a new one.</p>

        <label>Current Password</label>
        <input
          type="password"
          value={currentPassword}
          onChange={e => setCurrentPassword(e.target.value)}
          placeholder="Enter current password"
        />

        <label>New Password</label>
        <input
          type="password"
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          placeholder="At least 8 characters"
        />

        <label>Confirm New Password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          placeholder="Enter new password again"
        />

        <button
          className="primary-button"
          onClick={changePassword}
          disabled={loading}
        >
          {loading ? "Updating..." : "Update Password"}
        </button>
      </div>
    </div>
  );
}
