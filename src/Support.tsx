
import { t } from "./translations";

type Props = {
  language: string;
};

export default function Support({ language }: Props) {
  const tr = (key: string) => t(language, key);

  return (
    <div className="form-section">
      <h2>{tr("helpSupport")}</h2>

      <p>{tr("supportIntro")}</p>

      <div className="activity-card">
        <h3>{tr("whatsappSupport")}</h3>
        <p>{tr("whatsappMessage")}</p>
        <a
          href="https://wa.me/2348130810352"
          target="_blank"
          rel="noreferrer"
          className="primary-button"
        >
          {tr("contactWhatsApp")}
        </a>
      </div>

      <div className="activity-card">
        <h3>{tr("telegramSupport")}</h3>
        <p>{tr("telegramMessage")}</p>
        <a
          href="https://t.me/Westernbillsupport"
          target="_blank"
          rel="noreferrer"
          className="primary-button"
        >
          {tr("contactTelegram")}
        </a>
      </div>
    </div>
  );
}
