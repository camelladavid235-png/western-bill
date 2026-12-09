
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
  onMarkRead: (id: string) => void;
};

export default function Notifications({
  notifications,
  transactions,
  externalRequests,
  onMarkRead
}: Props) {
  const items = [
    ...notifications.map(item => ({
      id: item.id,
      title: item.title,
      message: item.message,
      date: item.created_at,
      status: item.is_read ? "Read" : "New",
      read: item.is_read,
      persistent: true
    })),
    ...transactions.map(item => ({
      id: "tx-" + item.id,
      title: "Transaction update",
      message: item.description || item.transaction_type,
      date: item.created_at,
      status: "Recorded",
      read: true,
      persistent: false
    })),
    ...externalRequests.map(item => ({
      id: "ext-" + item.id,
      title: "External transfer update",
      message: `${item.bank_name} - ${item.currency} ${Number(item.amount).toLocaleString()}`,
      date: item.created_at,
      status: item.status === "approved"
        ? "Approved"
        : item.status === "rejected"
          ? "Rejected"
          : "Pending review",
      read: true,
      persistent: false
    }))
  ].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="notifications-content">
      <h2>Notifications</h2>
      <p>Important updates about your Western Bill account.</p>

      <div className="activity-card">
        {items.length === 0 ? (
          <p className="empty-state">
            You have no notifications yet.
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
                    Mark as read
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
