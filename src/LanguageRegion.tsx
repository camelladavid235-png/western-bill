
import { useState } from "react";
import { supabase } from "./supabase";
import { t } from "./translations";

export default function LanguageRegion({
  user,
  profile,
  language,
  onBack,
  onSaved
}: any) {
  const [country, setCountry] = useState(profile?.country || "Nigeria");
  const [selectedLanguage, setSelectedLanguage] = useState(
    profile?.language || "English"
  );
  const [saving, setSaving] = useState(false);

  const tr = (key: string) => t(language || "English", key);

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
    "Uruguay 🇺🇾", "Venezuela 🇻🇪", "Germany 🇩🇪"
  ];

  const countryLanguages: Record<string, string> = {
    Brazil: "Portuguese",
    Portugal: "Portuguese",
    Angola: "Portuguese",
    Mozambique: "Portuguese",
    "Cabo Verde": "Portuguese",

    France: "French",
    Belgium: "French",
    Switzerland: "French",
    Luxembourg: "French",
    Monaco: "French",
    Senegal: "French",
    "Ivory Coast": "French",
    Benin: "French",
    Togo: "French",
    "DR Congo": "French",
    "Republic of Congo": "French",
    Madagascar: "French",
    Mali: "French",
    Niger: "French",
    Cameroon: "French",

    Argentina: "Spanish",
    Bolivia: "Spanish",
    Chile: "Spanish",
    Colombia: "Spanish",
    "Costa Rica": "Spanish",
    Cuba: "Spanish",
    "Dominican Republic": "Spanish",
    Ecuador: "Spanish",
    "El Salvador": "Spanish",
    Guatemala: "Spanish",
    Honduras: "Spanish",
    Mexico: "Spanish",
    Nicaragua: "Spanish",
    Panama: "Spanish",
    Paraguay: "Spanish",
    Peru: "Spanish",
    Spain: "Spanish",
    Uruguay: "Spanish",
    Venezuela: "Spanish"
  };

  async function saveSettings() {
    setSaving(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        country,
        language: selectedLanguage
      })
      .eq("id", user.id);

    setSaving(false);

    if (error) {
      alert(error.message);
      return;
    }

    await onSaved();
    alert(t(selectedLanguage, "languageRegionUpdated"));
  }

  return (
    <div className="settings-page">
      <button onClick={onBack}>
        ← {tr("back")} {tr("settings")}
      </button>

      <div className="settings-heading">
        <span>🌐</span>
        <div>
          <h2>{tr("languageRegion")}</h2>
          <p>{tr("chooseCountryLanguage")}</p>
        </div>
      </div>

      <div className="settings-list">
        <div className="settings-item">
          <div>
            <strong>{tr("countryRegion")}</strong>
            <p>{tr("selectYourCountry")}</p>
          </div>

          <select
            value={country}
            onChange={e => {
              const selectedCountry = e.target.value;
              setCountry(selectedCountry);
              setSelectedLanguage(
                countryLanguages[selectedCountry] || "English"
              );
            }}
          >
            {countries.map(item => {
              const name = item.substring(0, item.lastIndexOf(" "));
              return (
                <option key={name} value={name}>
                  {item}
                </option>
              );
            })}
          </select>
        </div>

        <div className="settings-item">
          <div>
            <strong>{tr("preferredLanguage")}</strong>
            <p>{tr("selectYourLanguage")}</p>
          </div>

          <select
            value={selectedLanguage}
            onChange={e => setSelectedLanguage(e.target.value)}
          >
            <option value="English">English</option>
            <option value="Portuguese">Português</option>
            <option value="French">Français</option>
            <option value="Spanish">Español</option>
          </select>
        </div>
      </div>

      <button
        className="settings-signout"
        onClick={saveSettings}
        disabled={saving}
      >
        {saving ? tr("saving") : tr("saveChanges")}
      </button>
    </div>
  );
}
