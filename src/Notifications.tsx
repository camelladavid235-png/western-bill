
import { t } from "./translations";
import { formatCurrency } from "./currency";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  created_at: string;
};

type Props = {
  notifications: NotificationItem[];
  transactions: any[];
  externalRequests: any[];
  language: string;
  country?: string;
  exchangeRates: Record<string, number> | null;
  onMarkRead: (id: string) => void;
};

export default function Notifications({
  notifications,
  transactions,
  externalRequests,
  language,
  country,
  exchangeRates,
  onMarkRead
}: Props) {
  const tr = (key: string) => t(language, key);

  const items = [
    ...notifications.map(item => ({
      id: item.id,
      title: item.title,
      message: item.message,
      date: item.created_at,
      status: item.is_read ? tr("read") : tr("new"),
      read: item.is_read,
      persistent: true
    })),

    ...transactions.map(item => ({
      id: "tx-" + item.id,
      title: tr("transactionUpdate"),
      message: `${item.description || item.transaction_type} - ${formatCurrency(
        Number(item.amount),
        country,
        exchangeRates
      )}`,
      date: item.created_at,
      status: tr("recorded"),
      read: true,
      persistent: false
    })),

    ...externalRequests.map(item => ({
      id: "ext-" + item.id,
      title: tr("externalTransferUpdate"),
      message: `${item.bank_name} - ${item.currency || "USD"} ${Number(item.amount).toLocaleString()}`,
      date: item.created_at,
      status: item.status === "approved"
        ? tr("approved")
        : item.status === "rejected"
          ? tr("rejected")
          : tr("pendingReview"),
      read: true,
      persistent: false
    }))
  ].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="notifications-content">
      <h2>{tr("notifications")}</h2>
      <p>{tr("importantUpdates")}</p>

      <div className="activity-card">
        {items.length === 0 ? (
          <p className="empty-state">
            {tr("noNotifications")}
          </p>
        ) : (
          items.map(item => (
            <div className="activity-row" key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <small>{item.message}</small>
                <small>{new Date(item.date).toLocaleString()}</small>

                {item.persistent && !item.read && (
                  <button
                    className="text-button"
                    onClick={() => onMarkRead(item.id)}
                  >
                    {tr("markAsRead")}
                  </button>
                )}
              </div>

              <span className="status-pill">
                {item.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
