import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { supabase } from "./supabase";
import GiftCardAdmin from "./GiftCardAdmin";

type Customer = {
  id: string;
  full_name: string | null;
  email: string;
  account_number: string;
  balance: number;
  account_status: string;
};

type Request = {
  id: string;
  sender_id: string;
  bank_country: string;
  bank_name: string;
  beneficiary_name: string;
  beneficiary_account: string;
  amount: number;
  currency: string;
  description: string;
  status: string;
  created_at: string;
};

type Transaction = {
  id: string;
  user_id: string;
  transaction_type: string;
  amount: number;
  description: string;
  created_at: string;
};

type Notification = {
  id: string;
  customer_id: string;
  title: string;
  message: string;
  notification_type?: string;
  created_at: string;
};

type SupportTicket = {
  id: string;
  customer_id: string;
  subject: string;
  category: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
};

type SupportMessage = {
  id: string;
  ticket_id: string;
  sender_id: string;
  sender_role: string;
  message: string;
  created_at: string;
};

export default function AdminApp() {
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [activeSection, setActiveSection] = useState("Overview");

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [supportTickets, setSupportTickets] =
    useState<SupportTicket[]>([]);
  const [selectedSupportTicket, setSelectedSupportTicket] =
    useState<SupportTicket | null>(null);
  const [supportMessages, setSupportMessages] =
    useState<SupportMessage[]>([]);
  const [supportReply, setSupportReply] = useState("");
  const [sendingSupportReply, setSendingSupportReply] =
    useState(false);

  const [settings, setSettings] = useState({
    app_name: "Western Bill",
    support_whatsapp: "2348130810352",
    support_telegram: "@Westernbillsupport",
    app_info: ""
  });

  const [credits, setCredits] = useState<Record<string, string>>({});
  const [debits, setDebits] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);
  const [messageSubject, setMessageSubject] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [deletingCustomer, setDeletingCustomer] = useState("");

  async function loadCustomers() {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setCustomers(data as Customer[]);
  }

  async function loadRequests() {
    const { data } = await supabase
      .from("external_transfer_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setRequests(data as Request[]);
  }

  async function loadTransactions() {
    const { data } = await supabase
      .from("transactions")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setTransactions(data as Transaction[]);
  }

  async function loadActivities() {
    const { data } = await supabase
      .from("admin_activity_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setActivities(data);
  }

  async function loadNotifications() {
    const { data } = await supabase
      .from("customer_notifications")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setNotifications(data as Notification[]);
  }

  async function loadSettings() {
    const { data } = await supabase
      .from("admin_settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (data) {
      setSettings(old => ({
        ...old,
        ...data
      }));
    }
  }

  async function loadSupportTickets() {
    const { data, error } = await supabase
      .from("support_tickets")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) {
      setError("Unable to load support tickets: " + error.message);
      return;
    }

    if (data) setSupportTickets(data as SupportTicket[]);
  }

  async function loadSupportMessages(ticketId: string) {
    const { data, error } = await supabase
      .from("support_messages")
      .select("*")
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true });

    if (error) {
      setError(error.message);
      return;
    }

    if (data) setSupportMessages(data as SupportMessage[]);
  }

  useEffect(() => {
    if (!admin) return;

    loadSupportTickets();

    const channel = supabase
      .channel("admin-support-inbox")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "support_tickets"
        },
        () => {
          loadSupportTickets();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "support_messages"
        },
        payload => {
          const newMessage = payload.new as SupportMessage;

          if (
            selectedSupportTicket &&
            newMessage.ticket_id === selectedSupportTicket.id
          ) {
            setSupportMessages(old => {
              if (old.some(item => item.id === newMessage.id)) {
                return old;
              }
              return [...old, newMessage];
            });
          }

          loadSupportTickets();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [admin, selectedSupportTicket?.id]);

  async function recordActivity(action: string) {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;

    await supabase.from("admin_activity_logs").insert({
      admin_id: data.user.id,
      action
    });

    loadActivities();
  }

  async function notifyCustomer(
    customerId: string,
    title: string,
    body: string
  ) {
    await supabase.from("customer_notifications").insert({
      customer_id: customerId,
      title,
      message: body,
      notification_type: "account",
      is_read: false
    });
    loadNotifications();
  }

  async function sendCustomerMessage() {
    if (!selectedCustomer || !messageBody.trim()) return;

    setSendingMessage(true);

    const { error } = await supabase.from("customer_notifications").insert({
      customer_id: selectedCustomer.id,
      title: messageSubject.trim() || "Message from Western Bill",
      message: messageBody.trim(),
      notification_type: "admin_message",
      is_read: false
    });

    setSendingMessage(false);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Message sent successfully.");
    setMessageSubject("");
    setMessageBody("");
    loadNotifications();
  }

  async function sendSupportReply() {
    if (!selectedSupportTicket || !supportReply.trim()) return;

    setSendingSupportReply(true);

    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      setSendingSupportReply(false);
      setError("Admin session not found. Please log in again.");
      return;
    }

    const { error } = await supabase
      .from("support_messages")
      .insert({
        ticket_id: selectedSupportTicket.id,
        sender_id: data.user.id,
        sender_role: "admin",
        message: supportReply.trim()
      });

    setSendingSupportReply(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSupportReply("");
    await loadSupportMessages(selectedSupportTicket.id);
    await loadSupportTickets();
  }

  async function changeSupportStatus(status: string) {
    if (!selectedSupportTicket) return;

    const { error } = await supabase
      .from("support_tickets")
      .update({
        status,
        updated_at: new Date().toISOString()
      })
      .eq("id", selectedSupportTicket.id);

    if (error) {
      setError(error.message);
      return;
    }

    setSelectedSupportTicket(old =>
      old ? { ...old, status } : null
    );

    await loadSupportTickets();
    setMessage("Support ticket updated.");
  }

  async function saveSettings() {
    setLoading(true);

    const { error } = await supabase
      .from("admin_settings")
      .upsert({
        id: 1,
        ...settings
      });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Settings saved successfully.");
      recordActivity("Updated app settings");
  }

  async function refreshAll() {
    await Promise.all([
      loadCustomers(),
      loadRequests(),
      loadTransactions(),
      loadActivities(),
      loadNotifications(),
      loadSettings(),
      loadSupportTickets()
    ]);
  }

  async function login() {
    setError("");
    setMessage("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error || !data.user) {
      setLoading(false);
      setError(error?.message || "Login failed.");
      return;
    }

    const { data: adminRecord, error: adminError } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (adminError || !adminRecord) {
      await supabase.auth.signOut();
      setLoading(false);
      setError("Access denied. This account is not an administrator.");
      return;
    }

    setAdmin(true);
    await refreshAll();
    setLoading(false);
  }
  async function changeStatus(customer: Customer) {
    const nextStatus =
      customer.account_status === "active" ? "suspended" : "active";

    const { error } = await supabase
      .from("profiles")
      .update({ account_status: nextStatus })
      .eq("id", customer.id);

    if (error) {
      setError(error.message);
      return;
    }

    await recordActivity(
      `${nextStatus === "active" ? "Activated" : "Suspended"} customer ${customer.email}`
    );

    await notifyCustomer(
      customer.id,
      "Account status updated",
      `Your Western Bill account status is now ${nextStatus}.`
    );

    setMessage("Customer account status updated.");
    loadCustomers();
  }

  async function creditCustomer(customer: Customer) {
    const amount = Number(credits[customer.id]);

    if (!amount || amount <= 0) {
      setError("Enter a valid credit amount.");
      return;
    }

    const newBalance = Number(customer.balance) + amount;

    const { error } = await supabase
      .from("profiles")
      .update({ balance: newBalance })
      .eq("id", customer.id);

    if (error) {
      setError(error.message);
      return;
    }

    await supabase.from("transactions").insert({
      user_id: customer.id,
      transaction_type: "credit",
      amount,
      description: "Credited"
    });

    await notifyCustomer(
      customer.id,
      "Balance credited",
      `Your account has been credited with ${formatAmount(amount)}.`
    );

    await recordActivity(
      `Credited ${formatAmount(amount)} to ${customer.email}`
    );

    setCredits(old => ({ ...old, [customer.id]: "" }));
    setMessage("Customer credited successfully.");
    await loadCustomers();
    await loadTransactions();
  }

  async function debitCustomer(customer: Customer) {
    const amount = Number(debits[customer.id]);

    if (!amount || amount <= 0) {
      setError("Enter a valid debit amount.");
      return;
    }

    if (amount > Number(customer.balance)) {
      setError("Insufficient customer balance.");
      return;
    }

    const { error } = await supabase.rpc("admin_debit_customer", {
      p_customer_id: customer.id,
      p_amount: amount
    });

    if (error) {
      setError(error.message);
      return;
    }

    await recordActivity(
      `Debited ${formatAmount(amount)} from ${customer.email}`
    );

    setDebits(old => ({ ...old, [customer.id]: "" }));
    setMessage("Customer debited successfully.");
    await loadCustomers();
    await loadTransactions();
  }

  async function deleteCustomer(customer: Customer) {
    const confirmed = window.confirm(
      `Permanently delete ${customer.email}, including their account and history? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingCustomer(customer.id);
    setError("");

    const { error } = await supabase.functions.invoke(
      "admin-delete-customer",
      {
        body: { customer_id: customer.id }
      }
    );

    setDeletingCustomer("");

    if (error) {
      setError(error.message);
      return;
    }

    setSelectedCustomer(null);
    setMessage("Customer account permanently deleted.");
    await recordActivity(`Deleted customer ${customer.email}`);
    await loadCustomers();
    await loadTransactions();
  }

  async function reviewRequest(request: Request, status: string) {
    const { error } = await supabase
      .from("external_transfer_requests")
      .update({ status })
      .eq("id", request.id);

    if (error) {
      setError(error.message);
      return;
    }

    await recordActivity(
      `${status} external transfer request ${request.id}`
    );

    setMessage(`Transfer request ${status.toLowerCase()}.`);
    loadRequests();
  }

  async function logout() {
    await supabase.auth.signOut();
    setAdmin(false);
    setCustomers([]);
    setRequests([]);
    setTransactions([]);
    setActivities([]);
    setNotifications([]);
    setSupportTickets([]);
    setSelectedSupportTicket(null);
    setSupportMessages([]);
    setActiveSection("Overview");
    setPassword("");
  }

  const totalBalance = customers.reduce(
    (total, customer) => total + Number(customer.balance || 0),
    0
  );

  const pending = requests.filter(
    request => request.status?.toLowerCase() === "pending"
  ).length;

  const approved = requests.filter(
    request => request.status?.toLowerCase() === "approved"
  ).length;

  const rejected = requests.filter(
    request => request.status?.toLowerCase() === "rejected"
  ).length;

  const customerById = (id: string) =>
    customers.find(customer => customer.id === id);

  const transactionRows = transactions.map(transaction => ({
    ...transaction,
    customer: customerById(transaction.user_id)
  }));

  const filteredTransactions = transactionRows.filter(transaction => {
    const searchText =
      `${transaction.customer?.full_name || ""} ${transaction.customer?.email || ""} ${transaction.description || ""}`
        .toLowerCase();

    return (
      searchText.includes(search.toLowerCase()) &&
      (statusFilter === "All" ||
        transaction.transaction_type.toLowerCase() ===
          statusFilter.toLowerCase())
    );
  });

  const recentTransactions = transactions.slice(0, 6);

  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const count = transactions.filter(transaction => {
      const transactionDate = new Date(transaction.created_at);
      return transactionDate.toDateString() === date.toDateString();
    }).length;

    return {
      day: date.toLocaleDateString("en", { weekday: "short" }),
      count
    };
  });

  const maxWeeklyActivity = Math.max(
    1,
    ...weeklyActivity.map(item => item.count)
  );

  const cardStyle: CSSProperties = {
    background: "linear-gradient(145deg, #142642, #0d192d)",
    border: "1px solid #344967",
    borderRadius: "17px",
    padding: "20px",
    color: "#ffffff",
    boxShadow: "0 8px 24px rgba(0,0,0,0.18)"
  };

  const buttonStyle: CSSProperties = {
    border: "1px solid #344967",
    borderRadius: "10px",
    padding: "10px 14px",
    background: "#1b2d49",
    color: "#ffffff",
    cursor: "pointer",
    margin: "4px"
  };

  const inputStyle: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    borderRadius: "9px",
    border: "1px solid #354967",
    background: "#0c192d",
    color: "#ffffff",
    outline: "none"
  };

  const primaryButton: CSSProperties = {
    ...buttonStyle,
    background: "linear-gradient(120deg, #1768d5, #124b9b)",
    border: "1px solid #2878dc"
  };

  const goldButton: CSSProperties = {
    ...buttonStyle,
    background: "linear-gradient(120deg, #e1bd70, #b88b39)",
    border: "1px solid #e1bd70",
    color: "#101827",
    fontWeight: 700
  };

  const dangerButton: CSSProperties = {
    ...buttonStyle,
    background: "#8f2937",
    border: "1px solid #8f2937"
  };

  const mutedText: CSSProperties = {
    color: "#9eafc8",
    fontSize: "13px"
  };

  const sectionTitle: CSSProperties = {
    color: "#ffffff",
    fontSize: "22px",
    fontWeight: 700,
    marginBottom: "18px"
  };

  function formatDate(value: string) {
    return new Date(value).toLocaleString();
  }

  function formatAmount(value: number) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(Number(value || 0));
  }

  const navItems = [
    "Overview",
    "Customers",
    "Transfers",
    "Transactions",
    "Activity Log",
    "Notifications",
    "Messages",
    "Support Inbox",
    "Gift Card Redemptions",
    "Settings"
  ];

  if (!admin) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "22px",
        background: "radial-gradient(circle at top, #1b3558, #07111f 70%)",
        color: "#ffffff"
      }}>
        <div style={{
          ...cardStyle,
          width: "100%",
          maxWidth: "420px",
          padding: "30px"
        }}>
          <div style={{ textAlign: "center", marginBottom: "26px" }}>
            <div style={{
              width: "58px",
              height: "58px",
              borderRadius: "17px",
              margin: "0 auto 14px",
              display: "grid",
              placeItems: "center",
              background: "linear-gradient(135deg, #e1bd70, #a8782c)",
              color: "#101827",
              fontSize: "25px",
              fontWeight: 900
            }}>W</div>
            <h1 style={{ margin: 0, letterSpacing: "1px" }}>
              WESTERN BILL
            </h1>
            <p style={mutedText}>Administrator Access</p>
          </div>

          <label>Email Address</label>
          <input
            style={{ ...inputStyle, marginTop: "7px", marginBottom: "16px" }}
            type="email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            placeholder="Admin email"
          />

          <label>Password</label>
          <input
            style={{ ...inputStyle, marginTop: "7px", marginBottom: "18px" }}
            type="password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            placeholder="Password"
          />

          {error && <p style={{ color: "#ff8793" }}>{error}</p>}

          <button
            style={{ ...goldButton, width: "100%", padding: "13px" }}
            disabled={loading || !email || !password}
            onClick={login}
          >
            {loading ? "Signing in..." : "Secure Admin Login"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      background: "#091525",
      color: "#ffffff",
      fontFamily: "Arial, sans-serif"
    }}>
      <header style={{
        padding: "20px 22px",
        background: "linear-gradient(120deg, #132744, #0d192d)",
        borderBottom: "1px solid #344967",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px"
      }}>
        <div>
          <h2 style={{ margin: 0, color: "#e1bd70", letterSpacing: "1px" }}>
            Western Bill
          </h2>
          <span style={mutedText}>Premium Administration Dashboard</span>
        </div>

        <button style={dangerButton} onClick={logout}>
          Sign Out
        </button>
      </header>

      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "8px",
        padding: "14px",
        background: "#0d1b30",
        borderBottom: "1px solid #263957"
      }}>
        {navItems.map(item => (
          <button
            key={item}
            style={{
              ...buttonStyle,
              background: activeSection === item
                ? "linear-gradient(120deg, #1768d5, #124b9b)"
                : "#1b2d49",
              borderColor: activeSection === item ? "#4c91e7" : "#344967"
            }}
            onClick={() => {
              setActiveSection(item);
              if (item === "Support Inbox") loadSupportTickets();
            }}
          >
            {item}
            {item === "Support Inbox" &&
              supportTickets.filter(ticket => ticket.status !== "Resolved").length > 0
              ? ` (${supportTickets.filter(ticket => ticket.status !== "Resolved").length})`
              : ""}
          </button>
        ))}
      </div>

      <main style={{
        padding: "20px",
        maxWidth: "1500px",
        margin: "auto",
        width: "100%",
        boxSizing: "border-box"
      }}>
        {error && (
          <div style={{
            padding: "12px",
            marginBottom: "14px",
            borderRadius: "9px",
            background: "#54232c",
            color: "#ffd4d8"
          }}>
            {error}
            <button
              style={{ ...buttonStyle, float: "right", margin: 0 }}
              onClick={() => setError("")}
            >
              Close
            </button>
          </div>
        )}

        {message && (
          <div style={{
            padding: "12px",
            marginBottom: "14px",
            borderRadius: "9px",
            background: "#173d35",
            color: "#b9f3d5"
          }}>
            {message}
            <button
              style={{ ...buttonStyle, float: "right", margin: 0 }}
              onClick={() => setMessage("")}
            >
              Close
            </button>
          </div>
        )}

        {activeSection === "Overview" && (
          <section>
            <h2 style={sectionTitle}>Dashboard Overview</h2>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
              gap: "14px"
            }}>
              <div style={cardStyle}>
                <p style={mutedText}>Total Customers</p>
                <h2>{customers.length}</h2>
              </div>
              <div style={cardStyle}>
                <p style={mutedText}>Total Demo Balance</p>
                <h2>{formatAmount(totalBalance)}</h2>
              </div>
              <div style={cardStyle}>
                <p style={mutedText}>Pending Transfers</p>
                <h2>{pending}</h2>
              </div>
              <div style={cardStyle}>
                <p style={mutedText}>Support Tickets</p>
                <h2>
                  {supportTickets.filter(ticket => ticket.status !== "Resolved").length}
                </h2>
              </div>
            </div>

            <h3 style={{ marginTop: "28px" }}>Transfer Summary</h3>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
              gap: "14px"
            }}>
              <div style={cardStyle}>
                <p style={mutedText}>Approved</p>
                <h2 style={{ color: "#61d6a0" }}>{approved}</h2>
              </div>
              <div style={cardStyle}>
                <p style={mutedText}>Rejected</p>
                <h2 style={{ color: "#ff8790" }}>{rejected}</h2>
              </div>
              <div style={cardStyle}>
                <p style={mutedText}>Transactions</p>
                <h2>{transactions.length}</h2>
              </div>
            </div>

            <div style={{ ...cardStyle, marginTop: "20px" }}>
              <h3>Weekly Transaction Activity</h3>
              <div style={{
                display: "flex",
                alignItems: "end",
                gap: "12px",
                height: "150px",
                paddingTop: "12px"
              }}>
                {weeklyActivity.map(item => (
                  <div key={item.day} style={{
                    flex: 1,
                    textAlign: "center",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "end"
                  }}>
                    <span style={mutedText}>{item.count}</span>
                    <div style={{
                      height: `${Math.max(5, item.count / maxWeeklyActivity * 100)}px`,
                      background: "linear-gradient(180deg, #4b9bf0, #1768d5)",
                      borderRadius: "5px 5px 0 0",
                      marginTop: "5px"
                    }} />
                    <small style={mutedText}>{item.day}</small>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ ...cardStyle, marginTop: "20px" }}>
              <h3>Recent Transactions</h3>
              {recentTransactions.length === 0 ? (
                <p style={mutedText}>No transactions available.</p>
              ) : recentTransactions.map(transaction => (
                <div key={transaction.id} style={{
                  padding: "12px 0",
                  borderBottom: "1px solid #263957"
                }}>
                  <strong>{transaction.transaction_type}</strong>
                  <p style={{ margin: "5px 0" }}>
                    {transaction.description}
                  </p>
                  <span style={mutedText}>
                    {formatAmount(Number(transaction.amount))} · {formatDate(transaction.created_at)}
                  </span>
                </div>
              ))}
            </div>

            <button style={primaryButton} onClick={refreshAll}>
              Refresh Dashboard
            </button>
          </section>
        )}

        {activeSection === "Customers" && (
          <section>
            <h2 style={sectionTitle}>Customer Management</h2>

            <input
              style={{ ...inputStyle, marginBottom: "16px" }}
              placeholder="Search name, email or account number"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />

            {customers
              .filter(customer =>
                `${customer.full_name || ""} ${customer.email} ${customer.account_number}`
                  .toLowerCase()
                  .includes(search.toLowerCase())
              )
              .map(customer => (
                <div key={customer.id} style={{
                  ...cardStyle,
                  marginBottom: "14px"
                }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "10px"
                  }}>
                    <div>
                      <h3 style={{ margin: "0 0 6px" }}>
                        {customer.full_name || "Customer"}
                      </h3>
                      <p style={mutedText}>{customer.email}</p>
                      <p style={mutedText}>
                        Account: {customer.account_number}
                      </p>
                      <p>
                        Balance: <strong>{formatAmount(Number(customer.balance))}</strong>
                      </p>
                      <span style={{
                        color: customer.account_status === "active"
                          ? "#61d6a0" : "#ff8790"
                      }}>
                        {customer.account_status}
                      </span>
                    </div>

                    <div style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center"
                    }}>
                      <button
                        style={buttonStyle}
                        onClick={() => {
                          setSelectedCustomer(customer);
                          setActiveSection("Messages");
                        }}
                      >
                        Message
                      </button>
                      <button
                        style={customer.account_status === "active"
                          ? dangerButton : primaryButton}
                        onClick={() => changeStatus(customer)}
                      >
                        {customer.account_status === "active"
                          ? "Suspend" : "Activate"}
                      </button>
                      <button
                        style={dangerButton}
                        disabled={deletingCustomer === customer.id}
                        onClick={() => deleteCustomer(customer)}
                      >
                        {deletingCustomer === customer.id
                          ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>

                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))",
                    gap: "10px",
                    marginTop: "16px"
                  }}>
                    <div>
                      <label style={mutedText}>Credit Amount</label>
                      <input
                        style={{ ...inputStyle, marginTop: "6px" }}
                        type="number"
                        placeholder="Amount"
                        value={credits[customer.id] || ""}
                        onChange={event =>
                          setCredits(old => ({
                            ...old,
                            [customer.id]: event.target.value
                          }))
                        }
                      />
                      <button
                        style={primaryButton}
                        onClick={() => creditCustomer(customer)}
                      >
                        Credit
                      </button>
                    </div>

                    <div>
                      <label style={mutedText}>Debit Amount</label>
                      <input
                        style={{ ...inputStyle, marginTop: "6px" }}
                        type="number"
                        placeholder="Amount"
                        value={debits[customer.id] || ""}
                        onChange={event =>
                          setDebits(old => ({
                            ...old,
                            [customer.id]: event.target.value
                          }))
                        }
                      />
                      <button
                        style={goldButton}
                        onClick={() => debitCustomer(customer)}
                      >
                        Debit
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </section>
        )}

        {activeSection === "Transfers" && (
          <section>
            <h2 style={sectionTitle}>External Transfer Requests</h2>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
              gap: "12px",
              marginBottom: "18px"
            }}>
              <div style={cardStyle}>
                <p style={mutedText}>Pending</p>
                <h2>{pending}</h2>
              </div>
              <div style={cardStyle}>
                <p style={mutedText}>Approved</p>
                <h2>{approved}</h2>
              </div>
              <div style={cardStyle}>
                <p style={mutedText}>Rejected</p>
                <h2>{rejected}</h2>
              </div>
            </div>

            {requests.length === 0 ? (
              <div style={cardStyle}>No transfer requests found.</div>
            ) : requests.map(request => (
              <div key={request.id} style={{
                ...cardStyle,
                marginBottom: "14px"
              }}>
                <h3>{request.beneficiary_name}</h3>
                <p style={mutedText}>
                  Customer: {customerById(request.sender_id)?.email || request.sender_id}
                </p>
                <p>Amount: <strong>{request.currency} {request.amount}</strong></p>
                <p>Country: {request.bank_country}</p>
                <p>Bank: {request.bank_name}</p>
                <p>Account: {request.beneficiary_account}</p>
                <p>Description: {request.description}</p>
                <p>Status: <strong>{request.status}</strong></p>
                <p style={mutedText}>{formatDate(request.created_at)}</p>

                {request.status?.toLowerCase() === "pending" && (
                  <div>
                    <button
                      style={primaryButton}
                      onClick={() => reviewRequest(request, "Approved")}
                    >
                      Approve
                    </button>
                    <button
                      style={dangerButton}
                      onClick={() => reviewRequest(request, "Rejected")}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        {activeSection === "Transactions" && (
          <section>
            <h2 style={sectionTitle}>Transaction History</h2>

            <input
              style={{ ...inputStyle, marginBottom: "12px" }}
              placeholder="Search customer or description"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />

            <select
              style={{ ...inputStyle, marginBottom: "16px" }}
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
            >
              <option value="All">All Transactions</option>
              <option value="credit">Credit</option>
              <option value="debit">Debit</option>
              <option value="transfer">Transfer</option>
            </select>

            {filteredTransactions.length === 0 ? (
              <div style={cardStyle}>No transactions found.</div>
            ) : filteredTransactions.map(transaction => (
              <div key={transaction.id} style={{
                ...cardStyle,
                marginBottom: "12px"
              }}>
                <strong>{transaction.transaction_type}</strong>
                <p>{transaction.description}</p>
                <p>
                  Customer: {transaction.customer?.full_name || transaction.customer?.email || transaction.user_id}
                </p>
                <h3>{formatAmount(Number(transaction.amount))}</h3>
                <span style={mutedText}>
                  {formatDate(transaction.created_at)}
                </span>
              </div>
            ))}
          </section>
        )}
        {activeSection === "Activity Log" && (
          <section>
            <h2 style={sectionTitle}>Admin Activity Log</h2>

            {activities.length === 0 ? (
              <div style={cardStyle}>No activity recorded.</div>
            ) : activities.map((activity, index) => (
              <div key={activity.id || index} style={{
                ...cardStyle,
                marginBottom: "10px"
              }}>
                <strong>{activity.action || "Admin activity"}</strong>
                <p style={mutedText}>
                  {activity.created_at
                    ? formatDate(activity.created_at)
                    : ""}
                </p>
              </div>
            ))}
          </section>
        )}

        {activeSection === "Notifications" && (
          <section>
            <h2 style={sectionTitle}>Customer Notifications</h2>

            {notifications.length === 0 ? (
              <div style={cardStyle}>No notifications found.</div>
            ) : notifications.map(notification => (
              <div key={notification.id} style={{
                ...cardStyle,
                marginBottom: "12px"
              }}>
                <h3>{notification.title}</h3>
                <p>{notification.message}</p>
                <p style={mutedText}>
                  Customer: {customerById(notification.customer_id)?.email || notification.customer_id}
                </p>
                <span style={mutedText}>
                  {formatDate(notification.created_at)}
                </span>
              </div>
            ))}
          </section>
        )}

        {activeSection === "Messages" && (
          <section>
            <h2 style={sectionTitle}>Send Customer Message</h2>

            <div style={cardStyle}>
              <label style={mutedText}>Select Customer</label>
              <select
                style={{ ...inputStyle, marginTop: "7px", marginBottom: "16px" }}
                value={selectedCustomer?.id || ""}
                onChange={event => {
                  const customer = customers.find(
                    item => item.id === event.target.value
                  );
                  setSelectedCustomer(customer || null);
                }}
              >
                <option value="">Choose a customer</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.full_name || customer.email} — {customer.email}
                  </option>
                ))}
              </select>

              <label style={mutedText}>Message Subject</label>
              <input
                style={{ ...inputStyle, marginTop: "7px", marginBottom: "16px" }}
                value={messageSubject}
                onChange={event => setMessageSubject(event.target.value)}
                placeholder="Enter message subject"
              />

              <label style={mutedText}>Message</label>
              <textarea
                style={{
                  ...inputStyle,
                  marginTop: "7px",
                  minHeight: "120px",
                  resize: "vertical"
                }}
                value={messageBody}
                onChange={event => setMessageBody(event.target.value)}
                placeholder="Write your message..."
              />

              <button
                style={primaryButton}
                disabled={!selectedCustomer || !messageBody.trim() || sendingMessage}
                onClick={sendCustomerMessage}
              >
                {sendingMessage ? "Sending..." : "Send Message"}
              </button>
            </div>
          </section>
        )}

        {activeSection === "Support Inbox" && (
          <section>
            <h2 style={sectionTitle}>Customer Support Inbox</h2>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))",
              gap: "16px",
              alignItems: "start"
            }}>
              <div style={cardStyle}>
                <h3>Support Tickets ({supportTickets.length})</h3>

                {supportTickets.length === 0 ? (
                  <p style={mutedText}>No support tickets yet.</p>
                ) : supportTickets.map(ticket => {
                  const customer = customerById(ticket.customer_id);

                  return (
                    <button
                      key={ticket.id}
                      onClick={() => {
                        setSelectedSupportTicket(ticket);
                        loadSupportMessages(ticket.id);
                      }}
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        padding: "13px",
                        margin: "8px 0",
                        borderRadius: "10px",
                        border: selectedSupportTicket?.id === ticket.id
                          ? "1px solid #d5ad61"
                          : "1px solid #344967",
                        background: selectedSupportTicket?.id === ticket.id
                          ? "#203858" : "#0c192d",
                        color: "#ffffff",
                        cursor: "pointer"
                      }}
                    >
                      <strong>{ticket.subject}</strong>
                      <p style={mutedText}>
                        {customer?.full_name || customer?.email || "Customer"}
                      </p>
                      <p style={mutedText}>
                        {ticket.category} · {ticket.priority}
                      </p>
                      <span style={{
                        color: ticket.status === "Resolved"
                          ? "#61d6a0" : "#e6bd70"
                      }}>
                        {ticket.status}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={cardStyle}>
                {!selectedSupportTicket ? (
                  <div>
                    <h3>Conversation</h3>
                    <p style={mutedText}>
                      Select a support ticket to view the conversation.
                    </p>
                  </div>
                ) : (
                  <>
                    <h3>{selectedSupportTicket.subject}</h3>

                    <p style={mutedText}>
                      Customer: {
                        customerById(selectedSupportTicket.customer_id)?.email ||
                        selectedSupportTicket.customer_id
                      }
                    </p>

                    <p style={mutedText}>
                      Category: {selectedSupportTicket.category}
                    </p>

                    <p style={mutedText}>
                      Opened: {formatDate(selectedSupportTicket.created_at)}
                    </p>

                    <p>
                      Status: <strong>{selectedSupportTicket.status}</strong>
                    </p>

                    <div style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "6px",
                      marginBottom: "14px"
                    }}>
                      {["Open", "In Progress", "Resolved"].map(status => (
                        <button
                          key={status}
                          style={{
                            ...buttonStyle,
                            background: selectedSupportTicket.status === status
                              ? "#1768d5" : "#1b2d49"
                          }}
                          onClick={() => changeSupportStatus(status)}
                        >
                          {status}
                        </button>
                      ))}
                    </div>

                    <div style={{
                      padding: "12px",
                      background: "#0c192d",
                      borderRadius: "10px",
                      marginBottom: "14px"
                    }}>
                      <strong>Customer's original request</strong>
                      <p style={{ whiteSpace: "pre-wrap" }}>
                        {selectedSupportTicket.description}
                      </p>
                    </div>

                    <h4>Conversation Messages</h4>

                    <div style={{
                      maxHeight: "350px",
                      overflowY: "auto",
                      padding: "10px",
                      background: "#0c192d",
                      borderRadius: "10px"
                    }}>
                      {supportMessages.length === 0 ? (
                        <p style={mutedText}>No replies yet.</p>
                      ) : supportMessages.map(chat => (
                        <div
                          key={chat.id}
                          style={{
                            display: "flex",
                            justifyContent: chat.sender_role === "admin"
                              ? "flex-end" : "flex-start",
                            marginBottom: "12px"
                          }}
                        >
                          <div style={{
                            maxWidth: "85%",
                            padding: "11px",
                            borderRadius: "12px",
                            background: chat.sender_role === "admin"
                              ? "#1768d5" : "#263957",
                            color: "#ffffff"
                          }}>
                            <small style={{ color: "#d5ddec" }}>
                              {chat.sender_role === "admin" ? "Admin" : "Customer"}
                            </small>
                            <p style={{
                              margin: "6px 0",
                              whiteSpace: "pre-wrap",
                              overflowWrap: "anywhere"
                            }}>
                              {chat.message}
                            </p>
                            <small style={{ color: "#d5ddec" }}>
                              {formatDate(chat.created_at)}
                            </small>
                          </div>
                        </div>
                      ))}
                    </div>

                    {selectedSupportTicket.status !== "Resolved" ? (
                      <div style={{ marginTop: "14px" }}>
                        <textarea
                          style={{
                            ...inputStyle,
                            minHeight: "100px",
                            resize: "vertical"
                          }}
                          placeholder="Write your reply..."
                          value={supportReply}
                          onChange={event => setSupportReply(event.target.value)}
                        />

                        <button
                          style={primaryButton}
                          disabled={!supportReply.trim() || sendingSupportReply}
                          onClick={sendSupportReply}
                        >
                          {sendingSupportReply ? "Sending..." : "Send Reply"}
                        </button>
                      </div>
                    ) : (
                      <p style={mutedText}>
                        This ticket is resolved. Change its status to Open or In Progress to reply.
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        {activeSection === "Gift Card Redemptions" && (
          <section>
            <h2 style={sectionTitle}>Gift Card Management</h2>
            <GiftCardAdmin />
          </section>
        )}

        {activeSection === "Settings" && (
          <section>
            <h2 style={sectionTitle}>App Settings</h2>

            <div style={cardStyle}>
              <label style={mutedText}>Application Name</label>
              <input
                style={{ ...inputStyle, marginTop: "6px", marginBottom: "14px" }}
                value={settings.app_name}
                onChange={event =>
                  setSettings(old => ({
                    ...old,
                    app_name: event.target.value
                  }))
                }
              />

              <label style={mutedText}>WhatsApp Support</label>
              <input
                style={{ ...inputStyle, marginTop: "6px", marginBottom: "14px" }}
                value={settings.support_whatsapp}
                onChange={event =>
                  setSettings(old => ({
                    ...old,
                    support_whatsapp: event.target.value
                  }))
                }
              />

              <label style={mutedText}>Telegram Support</label>
              <input
                style={{ ...inputStyle, marginTop: "6px", marginBottom: "14px" }}
                value={settings.support_telegram}
                onChange={event =>
                  setSettings(old => ({
                    ...old,
                    support_telegram: event.target.value
                  }))
                }
              />

              <label style={mutedText}>App Information</label>
              <textarea
                style={{
                  ...inputStyle,
                  marginTop: "6px",
                  marginBottom: "14px",
                  minHeight: "110px"
                }}
                value={settings.app_info}
                onChange={event =>
                  setSettings(old => ({
                    ...old,
                    app_info: event.target.value
                  }))
                }
              />

              <button
                style={goldButton}
                disabled={loading}
                onClick={saveSettings}
              >
                {loading ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}