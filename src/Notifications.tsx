
 // WESTERN BILL NOTIFICATIONS PAGE

 type Props = {
   transactions: any[];
     externalRequests: any[];
     };

     export default function Notifications({
       transactions,
         externalRequests
         }: Props) {
           const notifications = [
               ...transactions.map((item: any) => ({
                     id: item.id,
                           title: "Transaction update",
                                 message: item.description || item.transaction_type,
                                       date: item.created_at,
                                             status: "Successful",
                                                   type: "transaction"
                                                       })),

                                                           ...externalRequests.map((item: any) => ({
                                                                 id: item.id,
                                                                       title: "Bank transfer update",
                                                                             message: `${item.bank_name} - ${item.currency} ${Number(item.amount).toLocaleString()}`,
                                                                                   date: item.created_at,
                                                                                         status:
                                                                                                 item.status === "approved"
                                                                                                           ? "Successful"
                                                                                                                     : item.status === "rejected"
                                                                                                                                 ? "Rejected"
                                                                                                                                             : "Pending Admin Review",
                                                                                                                                                   type: "external"
                                                                                                                                                       }))
                                                                                                                                                         ].sort(
                                                                                                                                                             (a, b) =>
                                                                                                                                                                   new Date(b.date).getTime() -
                                                                                                                                                                         new Date(a.date).getTime()
                                                                                                                                                                           );

                                                                                                                                                                             return (
                                                                                                                                                                                 <div className="history-content">
                                                                                                                                                                                       <h2>Notifications</h2>
                                                                                                                                                                                             <p>Stay updated on your account activity.</p>

                                                                                                                                                                                                   <div className="activity-card">
                                                                                                                                                                                                           {notifications.length === 0 ? (
                                                                                                                                                                                                                     <p className="empty-state">
                                                                                                                                                                                                                                 You have no notifications yet.
                                                                                                                                                                                                                                           </p>
                                                                                                                                                                                                                                                   ) : (
                                                                                                                                                                                                                                                             notifications.map(item => (
                                                                                                                                                                                                                                                                         <div className="activity-row" key={item.id}>
                                                                                                                                                                                                                                                                                       <div>
                                                                                                                                                                                                                                                                                                       <strong>{item.title}</strong>
                                                                                                                                                                                                                                                                                                                       <small>{item.message}</small>
                                                                                                                                                                                                                                                                                                                                       <small>
                                                                                                                                                                                                                                                                                                                                                         {new Date(item.date).toLocaleString()}
                                                                                                                                                                                                                                                                                                                                                                         </small>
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
                                                                                                                                                                                                                                                                                                                                                                                                                                                                             