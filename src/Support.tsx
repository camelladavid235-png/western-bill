
import { t } from "./translations";

type Props = {
  language: string;
};

export default function Support({ language }: Props) {
  const tr = (key: string) => t(language, key);

  return (
    <div className="form-section support-premium">
      <div className="support-hero">
        <div className="support-icon">✦</div>
        <h2>{tr("helpSupport")}</h2>
        <p>{tr("supportIntro")}</p>
        <span className="support-online">● Support available</span>
      </div>

      <div className="activity-card support-card">
        <div className="support-card-icon">☏</div>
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
      
      <div className="activity-card support-card">
        <div className="support-card-icon">➤</div>
        <h3>Telegram Support</h3>
        <p>Chat with the Western Bill support team on Telegram.</p>
        <a
          href="https://t.me/Westernbillsupport"
          target="_blank"
          rel="noreferrer"
          className="primary-button"
        >
          Contact on Telegram
        </a>
      </div>

      <div className="support-footer">
        <strong>Western Bill Customer Care</strong>
        <p>We're here to help you with your account and services.</p>
      </div>
    </div>
  );
}
