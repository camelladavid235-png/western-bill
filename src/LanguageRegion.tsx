import { useState } from "react";
import { supabase } from "./supabase";

export default function LanguageRegion({
  user,
  profile,
  onBack,
  onSaved
}: any) {
  const [country, setCountry] = useState(profile?.country || "Nigeria");
  const [language, setLanguage] = useState(profile?.language || "English");
  const [saving, setSaving] = useState(false);

  const countries = [
    "Nigeria 🇳🇬", "Ghana 🇬🇭", "South Africa 🇿🇦",
    "Brazil 🇧🇷", "Portugal 🇵🇹", "Angola 🇦🇴",
    "Mozambique 🇲🇿", "Cabo Verde 🇨🇻",
    "United Kingdom 🇬🇧", "USA 🇺🇸", "Canada 🇨🇦",
    "Australia 🇦🇺", "New Zealand 🇳🇿", "Ireland 🇮🇪",
    "India 🇮🇳", "Jamaica 🇯🇲", "Kenya 🇰🇪",
    "Uganda 🇺🇬", "Tanzania 🇹🇿", "Liberia 🇱🇷",
    "Sierra Leone 🇸🇱", "Cameroon 🇨🇲",
    "France 🇫🇷", "Belgium 🇧🇪", "Switzerland 🇨🇭",
    "Luxembourg 🇱🇺", "Monaco 🇲🇨", "Senegal 🇸🇳",
    "Ivory Coast 🇨🇮", "Benin 🇧🇯", "Togo 🇹🇬",
    "DR Congo 🇨🇩", "Republic of Congo 🇨🇬",
    "Madagascar 🇲🇬", "Mali 🇲🇱", "Niger 🇳🇪",
    "Argentina 🇦🇷", "Bolivia 🇧🇴", "Chile 🇨🇱",
    "Colombia 🇨🇴", "Costa Rica 🇨🇷", "Cuba 🇨🇺",
    "Dominican Republic 🇩🇴", "Ecuador 🇪🇨",
    "El Salvador 🇸🇻", "Guatemala 🇬🇹", "Honduras 🇭🇳",
    "Mexico 🇲🇽", "Nicaragua 🇳🇮", "Panama 🇵🇦",
    "Paraguay 🇵🇾", "Peru 🇵🇪", "Spain 🇪🇸",
    "Uruguay 🇺🇾", "Venezuela 🇻🇪"
  ];

  async function saveSettings() {
    setSaving(true);

    const { error } = await supabase
      .from("profiles")
      .update({ country, language })
      .eq("id", user.id);

    setSaving(false);

    if (error) {
      alert(error.message);
      return;
    }

    await onSaved();
    alert("Language and region updated successfully.");
  }

  return (
    <div className="settings-page">
      <button onClick={onBack}>← Back to Settings</button>

      <div className="settings-heading">
        <span>🌐</span>
        <div>
          <h2>Language & Region</h2>
          <p>Choose your country and preferred language.</p>
        </div>
      </div>

      <div className="settings-list">
        <div className="settings-item">
          <div>
            <strong>Country / Region</strong>
            <p>Select your country</p>
          </div>
          <select
            value={country}
            onChange={e => setCountry(e.target.value)}
          >
            {countries.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="settings-item">
          <div>
            <strong>Preferred Language</strong>
            <p>Select your language</p>
          </div>
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
          >
            <option value="English">English</option>
            <option value="Portuguese">Portuguese</option>
            <option value="French">French</option>
            <option value="Spanish">Spanish</option>
          </select>
        </div>
      </div>

      <button
        className="settings-signout"
        onClick={saveSettings}
        disabled={saving}
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}