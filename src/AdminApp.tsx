import { useState } from "react";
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
  description: string | null;
  status: string;
  created_at: string;
};

type Transaction = {
  id: string;
  user_id: string;
  transaction_type: string;
  amount: number;
  description: string | null;
  created_at: string;
};

type Notification = {
  id: string;
  customer_id?: string;
  title: string;
  message: string;
  notification_type?: string;
  created_at: string;
};

export default function AdminApp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [admin, setAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [activeSection, setActiveSection] = useState("Overview");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [settings, setSettings] = useState({
    app_name: "Western Bill",
    support_whatsapp: "+2348130810352",
    support_telegram: "@Westernbillsupport",
    app_info: "Western Bill Demo Wallet"
  });

  const [credits, setCredits] = useState<Record<string, string>>({});
  const [debits, setDebits] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [messageSubject, setMessageSubject] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [deletingCustomer, setDeletingCustomer] = useState("");

  async function loadCustomers() {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, account_number, balance, account_status")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setCustomers((data || []) as Customer[]);
  }

  async function loadRequests() {
    const { data, error } = await supabase
      .from("external_transfer_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setRequests((data || []) as Request[]);
  }

  async function loadTransactions() {
    const { data, error } = await supabase
      .from("transactions")
      .select("id, user_id, transaction_type, amount, description, created_at")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setTransactions((data || []) as Transaction[]);
  }

  async function loadActivities() {
    const { data, error } = await supabase
      .from("customer_activity_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setActivities(data || []);
  }

  async function loadNotifications() {
    const { data, error } = await supabase
      .from("customer_notifications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setNotifications((data || []) as Notification[]);
  }

  async function loadSettings() {
    const { data, error } = await supabase
      .from("admin_settings")
      .select("*")
      .eq("id", 1)
      .single();

    if (error) {
      setError(error.message);
    } else if (data) {
      setSettings({
        app_name: data.app_name,
        support_whatsapp: data.support_whatsapp,
        support_telegram: data.support_telegram,
        app_info: data.app_info
      });
    }
  }

  async function recordActivity(
    customerId: string,
    activity: string,
    details: string
  ) {
    const { data } = await supabase.auth.getUser();

    if (!data.user) return;

    const { error } = await supabase
      .from("customer_activity_logs")
      .insert({
        admin_id: data.user.id,
        customer_id: customerId,
        activity_type: activity,
        details
      });

    if (error) setError(error.message);
  }

  async function notifyCustomer(
    customerId: string,
    title: string,
    notificationMessage: string,
    type = "account"
  ) {
    const { error } = await supabase
      .from("customer_notifications")
      .insert({
        customer_id: customerId,
        title,
        message: notificationMessage,
        notification_type: type
      });

    if (error) setError(error.message);
  }

  async function sendCustomerMessage() {
    if (!selectedCustomer || !messageSubject.trim() || !messageBody.trim()) {
      setError("Select a customer and enter a subject and message.");
      return;
    }

    setSendingMessage(true);
    setError("");
    setMessage("");

    const { error } = await supabase
      .from("customer_notifications")
      .insert({
        customer_id: selectedCustomer,
        title: messageSubject.trim(),
        message: messageBody.trim(),
        notification_type: "admin_message"
      });

    setSendingMessage(false);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Message sent successfully.");
    setMessageSubject("");
    setMessageBody("");
    setSelectedCustomer("");
    await loadNotifications();
  }

  async function saveSettings() {
    const { data } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("admin_settings")
      .update({
        ...settings,
        updated_at: new Date().toISOString(),
        updated_by: data.user?.id
      })
      .eq("id", 1);

    if (error) {
      setError(error.message);
    } else {
      setMessage("Admin settings saved successfully.");
    }
  }

  async function refreshAll() {
    setError("");

    await Promise.all([
      loadCustomers(),
      loadRequests(),
      loadTransactions(),
      loadActivities(),
      loadNotifications(),
      loadSettings()
    ]);
  }

  async function login() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error || !data.user) {
      setError(error?.message || "Login failed");
      setLoading(false);
      return;
    }

    const { data: record, error: checkError } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (checkError || !record) {
      await supabase.auth.signOut();
      setError("Admin access denied.");
      setLoading(false);
      return;
    }

    setAdmin(true);
    await refreshAll();
    setLoading(false);
  }

  async function changeStatus(user: Customer) {
    const status =
      user.account_status?.toLowerCase() === "suspended"
        ? "Active"
        : "Suspended";

    const { error } = await supabase
      .from("profiles")
      .update({ account_status: status })
      .eq("id", user.id);

    if (error) {
      setError(error.message);
    } else {
      await recordActivity(
        user.id,
        "Account status changed",
        `Account changed to ${status}`
      );

      await notifyCustomer(
        user.id,
        "Account status updated",
        `Your Western Bill account is now ${status.toLowerCase()}.`
      );

      setMessage("Account status updated.");
      await Promise.all([
        loadCustomers(),
        loadActivities(),
        loadNotifications()
      ]);
    }
  }

  async function creditCustomer(user: Customer) {
    const amount = Number(credits[user.id]);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid amount.");
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        balance: Number(user.balance || 0) + amount
      })
      .eq("id", user.id);

    if (error) {
      setError(error.message);
    } else {
      await recordActivity(
        user.id,
        "Balance credited",
        "Balance credited successfully."
      );

      await notifyCustomer(
        user.id,
        "Balance credited",
        "Your balance has been credited successfully.",
        "balance"
      );

      setCredits(old => ({ ...old, [user.id]: "" }));
      setMessage("Demo balance credited successfully.");

      await Promise.all([
        loadCustomers(),
        loadTransactions(),
        loadActivities(),
        loadNotifications()
      ]);
    }
  }

  async function debitCustomer(user: Customer) {
    const amount = Number(debits[user.id]);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid deduction amount.");
      return;
    }

    if (amount > Number(user.balance || 0)) {
      setError("Insufficient customer balance.");
      return;
    }

    setError("");
    setMessage("");

    const { error } = await supabase.rpc("admin_debit_customer", {
      p_customer_id: user.id,
      p_amount: amount
    });

    if (error) {
      setError(error.message);
      return;
    }

    setDebits(old => ({ ...old, [user.id]: "" }));
    setMessage("Customer balance debited successfully.");

    await Promise.all([
      loadCustomers(),
      loadTransactions(),
      loadActivities(),
      loadNotifications()
    ]);
  }

  async function deleteCustomer(user: Customer) {
    const confirmed = window.confirm(
      `PERMANENTLY DELETE CUSTOMER?\n\n` +
      `Name: ${user.full_name || "Customer"}\n` +
      `Email: ${user.email}\n` +
      `Account: ${user.account_number}\n\n` +
      `This action is irreversible.`
    );

    if (!confirmed) return;

    const secondConfirmation = window.confirm(
      "Confirm permanent deletion of this customer's entire Western Bill account?"
    );

    if (!secondConfirmation) return;

    setDeletingCustomer(user.id);
    setError("");
    setMessage("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "admin-delete-customer",
        {
          body: {
            customer_id: user.id
          }
        }
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setMessage("Customer account permanently deleted.");

      setCustomers(old =>
        old.filter(customer => customer.id !== user.id)
      );

      await Promise.all([
        loadCustomers(),
        loadRequests(),
        loadTransactions(),
        loadActivities(),
        loadNotifications()
      ]);
    } catch (err: any) {
      setError(
        err.message ||
        "Customer deletion failed. Please try again."
      );
    } finally {
      setDeletingCustomer("");
    }
  }

  async function reviewRequest(
    request: Request,
    status: "approved" | "rejected"
  ) {
    if (request.status.toLowerCase() !== "pending") {
      setError("This request has already been reviewed.");
      return;
    }

    const { error } = await supabase
      .from("external_transfer_requests")
      .update({ status })
      .eq("id", request.id)
      .eq("status", "pending");

    if (error) {
      setError(error.message);
    } else {
      await recordActivity(
        request.sender_id,
        "External transfer " + status,
        `Request for ${request.currency} ${request.amount} was ${status}`
      );

      await notifyCustomer(
        request.sender_id,
        "External transfer " + status,
        `Your external transfer request for ${request.currency} ${request.amount} was ${status}.`,
        "transfer"
      );

      setMessage("Request " + status + ".");
      await Promise.all([
        loadRequests(),
        loadActivities(),
        loadNotifications()
      ]);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setAdmin(false);
    setCustomers([]);
    setRequests([]);
    setTransactions([]);
    setActivities([]);
    setNotifications([]);
  }
  const totalBalance = customers.reduce(
    (sum, customer) => sum + Number(customer.balance || 0),
    0
  );

  const pending = requests.filter(
    request => request.status.toLowerCase() === "pending"
  ).length;

  const approved = requests.filter(
    request => request.status.toLowerCase() === "approved"
  ).length;

  const rejected = requests.filter(
    request => request.status.toLowerCase() === "rejected"
  ).length;

  const customerById = (id: string) =>
    customers.find(customer => customer.id === id);

  const transactionRows = [
    ...transactions.map(transaction => ({
      id: transaction.id,
      user_id: transaction.user_id,
      name:
        customerById(transaction.user_id)?.full_name ||
        customerById(transaction.user_id)?.email ||
        "Customer",
      type: transaction.transaction_type || "Transaction",
      amount: Number(transaction.amount || 0),
      description: transaction.description || "",
      status: "Successful",
      created_at: transaction.created_at
    })),
    ...requests.map(request => ({
      id: request.id,
      user_id: request.sender_id,
      name:
        customerById(request.sender_id)?.full_name ||
        customerById(request.sender_id)?.email ||
        "Customer",
      type: "External transfer",
      amount: Number(request.amount || 0),
      description:
        `${request.bank_name} · ${request.beneficiary_name}`,
      status: request.status,
      created_at: request.created_at
    }))
  ].sort(
    (a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
  );

  const filteredTransactions = transactionRows.filter(row => {
    const searchText =
      `${row.name} ${row.type} ${row.description} ${row.id}`.toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      row.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const recentTransactions = transactionRows.slice(0, 6);

  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const count = transactionRows.filter(row => {
      const created = new Date(row.created_at);
      return created >= date && created < nextDate;
    }).length;

    return {
      day: date.toLocaleDateString("en", { weekday: "short" }),
      count
    };
  });

  const maxWeeklyActivity = Math.max(
    1,
    ...weeklyActivity.map(day => day.count)
  );

  const cardStyle: CSSProperties = {
    background: "#ffffff",
    border: "1px solid #e5eaf1",
    borderRadius: "14px",
    padding: "18px",
    boxShadow: "0 4px 16px rgba(15, 35, 65, 0.04)"
  };

  const buttonStyle: CSSProperties = {
    border: "none",
    borderRadius: "8px",
    padding: "10px 14px",
    fontWeight: 600,
    cursor: "pointer"
  };

  const inputStyle: CSSProperties = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #dce3ed",
    borderRadius: "8px",
    outline: "none",
    boxSizing: "border-box",
    background: "#fff",
    color: "#172b4d"
  };

  const primaryButton: CSSProperties = {
    ...buttonStyle,
    background: "#102b50",
    color: "#fff"
  };

  const goldButton: CSSProperties = {
    ...buttonStyle,
    background: "#c99a36",
    color: "#102b50"
  };

  const dangerButton: CSSProperties = {
    ...buttonStyle,
    background: "#fff0f0",
    color: "#b42318"
  };

  const mutedText: CSSProperties = {
    color: "#718096",
    fontSize: "13px"
  };

  const sectionTitle: CSSProperties = {
    color: "#102b50",
    fontSize: "20px",
    fontWeight: 700,
    margin: "0 0 16px"
  };

  const formatDate = (value: string) =>
    value
      ? new Date(value).toLocaleString()
      : "—";

  const formatAmount = (amount: number, currency = "USD") =>
    `${currency} ${Number(amount || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;

  const navItems = [
    "Overview",
    "Customers",
    "Transfers",
    "Transactions",
    "Activity Log",
    "Notifications",
    "Messages",
    "Gift Card Redemptions",
    "Settings"
  ];

  if (!admin) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#f2f5f9",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
          boxSizing: "border-box"
        }}
      >
        <div
          style={{
            ...cardStyle,
            width: "100%",
            maxWidth: "390px",
            padding: "30px"
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "25px" }}>
            <div
              style={{
                width: "54px",
                height: "54px",
                margin: "0 auto 12px",
                borderRadius: "15px",
                background: "#102b50",
                color: "#e5bd64",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "25px",
                fontWeight: 800
              }}
            >
              W
            </div>

            <h2 style={{ color: "#102b50", margin: "0 0 6px" }}>
              Western Bill
            </h2>

            <p style={mutedText}>Administrator sign in</p>
          </div>

          <div style={{ marginBottom: "14px" }}>
            <label style={mutedText}>Email address</label>
            <input
              style={inputStyle}
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="Admin email"
            />
          </div>

          <div style={{ marginBottom: "18px" }}>
            <label style={mutedText}>Password</label>
            <input
              style={inputStyle}
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Password"
            />
          </div>

          {error && (
            <p style={{ color: "#b42318", fontSize: "13px" }}>
              {error}
            </p>
          )}

          <button
            style={{ ...primaryButton, width: "100%" }}
            onClick={login}
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f3f6fa",
        color: "#26364b",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <header
        style={{
          background: "#102b50",
          color: "#fff",
          padding: "18px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px"
        }}
      >
        <div>
          <div style={{ color: "#e5bd64", fontWeight: 800 }}>
            WESTERN BILL
          </div>
          <div style={{ fontSize: "12px", opacity: 0.8 }}>
            Administration dashboard
          </div>
        </div>

        <div style={{ display: "flex", gap: "9px" }}>
          <button
            style={{
              ...buttonStyle,
              background: "#ffffff",
              color: "#102b50"
            }}
            onClick={refreshAll}
          >
            Refresh
          </button>

          <button
            style={{
              ...buttonStyle,
              background: "#c99a36",
              color: "#102b50"
            }}
            onClick={logout}
          >
            Sign Out
          </button>
        </div>
      </header>

      <nav
        style={{
          display: "flex",
          gap: "7px",
          padding: "12px",
          overflowX: "auto",
          background: "#fff",
          borderBottom: "1px solid #e5eaf1"
        }}
      >
        {navItems.map(item => (
          <button
            key={item}
            onClick={() => {
              setActiveSection(item);
              setError("");
              setMessage("");
            }}
            style={{
              ...buttonStyle,
              whiteSpace: "nowrap",
              background:
                activeSection === item ? "#102b50" : "#f0f3f8",
              color: activeSection === item ? "#fff" : "#42536b"
            }}
          >
            {item}
          </button>
        ))}
      </nav>

      <main style={{ padding: "20px", maxWidth: "1250px", margin: "auto" }}>
        {error && (
          <div
            style={{
              background: "#fff0f0",
              color: "#b42318",
              padding: "12px",
              borderRadius: "9px",
              marginBottom: "14px"
            }}
          >
            {error}
          </div>
        )}

        {message && (
          <div
            style={{
              background: "#eaf8ef",
              color: "#18743b",
              padding: "12px",
              borderRadius: "9px",
              marginBottom: "14px"
            }}
          >
            {message}
          </div>
        )}

        {activeSection === "Overview" && (
          <>
            <h2 style={sectionTitle}>Dashboard Overview</h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))",
                gap: "14px",
                marginBottom: "20px"
              }}
            >
              {[
                {
                  label: "Total Customers",
                  value: customers.length.toLocaleString(),
                  accent: "#102b50"
                },
                {
                  label: "Total Demo Balances",
                  value: formatAmount(totalBalance),
                  accent: "#18743b"
                },
                {
                  label: "Pending Transfers",
                  value: pending.toLocaleString(),
                  accent: "#c58b22"
                },
                {
                  label: "Total Transactions",
                  value: transactionRows.length.toLocaleString(),
                  accent: "#496caa"
                }
              ].map(item => (
                <div key={item.label} style={cardStyle}>
                  <div style={mutedText}>{item.label}</div>
                  <div
                    style={{
                      color: item.accent,
                      fontSize: "23px",
                      fontWeight: 800,
                      marginTop: "9px",
                      overflowWrap: "anywhere"
                    }}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                gap: "14px",
                marginBottom: "20px"
              }}
            >
              <div style={cardStyle}>
                <div style={mutedText}>Approved Transfers</div>
                <div style={{ fontSize: "25px", fontWeight: 800, color: "#18743b" }}>
                  {approved}
                </div>
              </div>

              <div style={cardStyle}>
                <div style={mutedText}>Rejected Transfers</div>
                <div style={{ fontSize: "25px", fontWeight: 800, color: "#b42318" }}>
                  {rejected}
                </div>
              </div>

              <div style={cardStyle}>
                <div style={mutedText}>Pending Requests</div>
                <div style={{ fontSize: "25px", fontWeight: 800, color: "#c58b22" }}>
                  {pending}
                </div>
              </div>
            </div>

            <div style={{ ...cardStyle, marginBottom: "20px" }}>
              <h3 style={{ color: "#102b50", marginTop: 0 }}>
                Weekly Activity
              </h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                  gap: "10px",
                  alignItems: "end",
                  minHeight: "150px"
                }}
              >
                {weeklyActivity.map(day => (
                  <div
                    key={day.day}
                    style={{
                      textAlign: "center",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "end",
                      height: "140px"
                    }}
                  >
                    <div style={{ ...mutedText, marginBottom: "5px" }}>
                      {day.count}
                    </div>

                    <div
                      style={{
                        height: `${Math.max(
                          5,
                          (day.count / maxWeeklyActivity) * 95
                        )}px`,
                        background: "#c99a36",
                        borderRadius: "6px 6px 0 0",
                        width: "70%",
                        margin: "0 auto"
                      }}
                    />

                    <div style={{ ...mutedText, marginTop: "7px" }}>
                      {day.day}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={cardStyle}>
              <h3 style={{ color: "#102b50", marginTop: 0 }}>
                Recent Transactions
              </h3>

              {recentTransactions.length === 0 ? (
                <p style={mutedText}>No transactions available.</p>
              ) : (
                recentTransactions.map(row => (
                  <div
                    key={`${row.id}-${row.type}`}
                    style={{
                      padding: "12px 0",
                      borderBottom: "1px solid #edf0f5",
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                      flexWrap: "wrap"
                    }}
                  >
                    <div>
                      <strong>{row.name}</strong>
                      <div style={mutedText}>{row.type}</div>
                      <div style={mutedText}>
                        {formatDate(row.created_at)}
                      </div>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <strong>{formatAmount(row.amount)}</strong>
                      <div style={mutedText}>{row.status}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
        {activeSection === "Customers" && (
          <>
            <h2 style={sectionTitle}>Customer Management</h2>

            <input
              style={{ ...inputStyle, marginBottom: "15px" }}
              placeholder="Search by name, email or account number..."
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
                <div
                  key={customer.id}
                  style={{ ...cardStyle, marginBottom: "13px" }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                      flexWrap: "wrap"
                    }}
                  >
                    <div>
                      <strong style={{ color: "#102b50", fontSize: "16px" }}>
                        {customer.full_name || "Customer"}
                      </strong>
                      <div style={mutedText}>{customer.email}</div>
                      <div style={mutedText}>
                        Account: {customer.account_number}
                      </div>
                      <div style={mutedText}>
                        Status: {customer.account_status}
                      </div>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <div style={mutedText}>Demo Balance</div>
                      <strong style={{ color: "#18743b", fontSize: "18px" }}>
                        {formatAmount(customer.balance)}
                      </strong>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                      gap: "8px",
                      marginTop: "15px"
                    }}
                  >
                    <input
                      style={inputStyle}
                      type="number"
                      min="0"
                      placeholder="Credit amount"
                      value={credits[customer.id] || ""}
                      onChange={event =>
                        setCredits(old => ({
                          ...old,
                          [customer.id]: event.target.value
                        }))
                      }
                    />

                    <button
                      style={goldButton}
                      onClick={() => creditCustomer(customer)}
                    >
                      Credit Balance
                    </button>

                    <input
                      style={inputStyle}
                      type="number"
                      min="0"
                      placeholder="Debit amount"
                      value={debits[customer.id] || ""}
                      onChange={event =>
                        setDebits(old => ({
                          ...old,
                          [customer.id]: event.target.value
                        }))
                      }
                    />

                    <button
                      style={primaryButton}
                      onClick={() => debitCustomer(customer)}
                    >
                      Debit Balance
                    </button>

                    <button
                      style={buttonStyle}
                      onClick={() => changeStatus(customer)}
                    >
                      {customer.account_status?.toLowerCase() === "suspended"
                        ? "Activate Account"
                        : "Suspend Account"}
                    </button>

                    <button
                      style={dangerButton}
                      disabled={deletingCustomer === customer.id}
                      onClick={() => deleteCustomer(customer)}
                    >
                      {deletingCustomer === customer.id
                        ? "Deleting..."
                        : "Delete Customer"}
                    </button>
                  </div>
                </div>
              ))}

            {customers.length === 0 && (
              <div style={cardStyle}>No customers found.</div>
            )}
          </>
        )}

        {activeSection === "Transfers" && (
          <>
            <h2 style={sectionTitle}>External Transfer Requests</h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                gap: "12px",
                marginBottom: "18px"
              }}
            >
              <div style={cardStyle}>
                <div style={mutedText}>Pending</div>
                <strong style={{ color: "#c58b22", fontSize: "22px" }}>
                  {pending}
                </strong>
              </div>

              <div style={cardStyle}>
                <div style={mutedText}>Approved</div>
                <strong style={{ color: "#18743b", fontSize: "22px" }}>
                  {approved}
                </strong>
              </div>

              <div style={cardStyle}>
                <div style={mutedText}>Rejected</div>
                <strong style={{ color: "#b42318", fontSize: "22px" }}>
                  {rejected}
                </strong>
              </div>
            </div>

            {requests.length === 0 ? (
              <div style={cardStyle}>No transfer requests found.</div>
            ) : (
              requests.map(request => {
                const customer = customerById(request.sender_id);

                return (
                  <div
                    key={request.id}
                    style={{ ...cardStyle, marginBottom: "13px" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "10px",
                        flexWrap: "wrap"
                      }}
                    >
                      <div>
                        <strong style={{ color: "#102b50" }}>
                          {request.beneficiary_name}
                        </strong>
                        <div style={mutedText}>
                          Sender: {customer?.full_name || customer?.email || "Customer"}
                        </div>
                        <div style={mutedText}>
                          Bank: {request.bank_name} ({request.bank_country})
                        </div>
                        <div style={mutedText}>
                          Account: {request.beneficiary_account}
                        </div>
                        <div style={mutedText}>
                          Date: {formatDate(request.created_at)}
                        </div>
                      </div>

                      <div style={{ textAlign: "right" }}>
                        <strong style={{ color: "#102b50", fontSize: "18px" }}>
                          {formatAmount(request.amount, request.currency)}
                        </strong>
                        <div style={mutedText}>
                          Status: {request.status}
                        </div>
                      </div>
                    </div>

                    {request.description && (
                      <p style={mutedText}>{request.description}</p>
                    )}

                    {request.status.toLowerCase() === "pending" && (
                      <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                        <button
                          style={goldButton}
                          onClick={() => reviewRequest(request, "approved")}
                        >
                          Approve
                        </button>

                        <button
                          style={dangerButton}
                          onClick={() => reviewRequest(request, "rejected")}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </>
        )}

        {activeSection === "Transactions" && (
          <>
            <h2 style={sectionTitle}>All Transactions</h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "10px",
                marginBottom: "14px"
              }}
            >
              <input
                style={inputStyle}
                placeholder="Search transactions..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />

              <select
                style={inputStyle}
                value={statusFilter}
                onChange={event => setStatusFilter(event.target.value)}
              >
                <option value="all">All statuses</option>
                <option value="successful">Successful</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div style={cardStyle}>
              <div style={mutedText}>
                Showing {filteredTransactions.length} transaction(s)
              </div>

              {filteredTransactions.length === 0 ? (
                <p>No transactions found.</p>
              ) : (
                filteredTransactions.map(row => (
                  <div
                    key={`${row.id}-${row.type}`}
                    style={{
                      padding: "13px 0",
                      borderBottom: "1px solid #edf0f5",
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                      flexWrap: "wrap"
                    }}
                  >
                    <div>
                      <strong>{row.name}</strong>
                      <div style={mutedText}>{row.type}</div>
                      <div style={mutedText}>{row.description}</div>
                      <div style={mutedText}>
                        {formatDate(row.created_at)}
                      </div>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <strong>{formatAmount(row.amount)}</strong>
                      <div style={mutedText}>{row.status}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {activeSection === "Activity Log" && (
          <>
            <h2 style={sectionTitle}>Admin Activity Log</h2>

            <div style={cardStyle}>
              {activities.length === 0 ? (
                <p style={mutedText}>No activity records found.</p>
              ) : (
                activities.map((activity, index) => {
                  const customer = customerById(activity.customer_id);

                  return (
                    <div
                      key={activity.id || index}
                      style={{
                        padding: "13px 0",
                        borderBottom: "1px solid #edf0f5"
                      }}
                    >
                      <strong style={{ color: "#102b50" }}>
                        {activity.activity_type || "Activity"}
                      </strong>

                      <div style={mutedText}>
                        Customer: {customer?.full_name || customer?.email || activity.customer_id || "—"}
                      </div>

                      <div style={{ marginTop: "5px" }}>
                        {activity.details || "No additional details"}
                      </div>

                      <div style={mutedText}>
                        {formatDate(activity.created_at)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {activeSection === "Notifications" && (
          <>
            <h2 style={sectionTitle}>Customer Notifications</h2>

            <div style={cardStyle}>
              {notifications.length === 0 ? (
                <p style={mutedText}>No notifications found.</p>
              ) : (
                notifications.map((notification, index) => {
                  const customer = customerById(
                    notification.customer_id || ""
                  );

                  return (
                    <div
                      key={notification.id || index}
                      style={{
                        padding: "13px 0",
                        borderBottom: "1px solid #edf0f5"
                      }}
                    >
                      <strong style={{ color: "#102b50" }}>
                        {notification.title}
                      </strong>

                      <div style={mutedText}>
                        To: {customer?.full_name || customer?.email || "Customer"}
                      </div>

                      <p style={{ margin: "7px 0" }}>
                        {notification.message}
                      </p>

                      <div style={mutedText}>
                        {formatDate(notification.created_at)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {activeSection === "Messages" && (
          <>
            <h2 style={sectionTitle}>Send Customer Message</h2>

            <div style={{ ...cardStyle, maxWidth: "650px" }}>
              <label style={mutedText}>Select customer</label>

              <select
                style={{ ...inputStyle, marginTop: "6px", marginBottom: "14px" }}
                value={selectedCustomer}
                onChange={event => setSelectedCustomer(event.target.value)}
              >
                <option value="">Choose customer</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.full_name || customer.email} — {customer.account_number}
                  </option>
                ))}
              </select>

              <label style={mutedText}>Message subject</label>

              <input
                style={{ ...inputStyle, marginTop: "6px", marginBottom: "14px" }}
                value={messageSubject}
                onChange={event => setMessageSubject(event.target.value)}
                placeholder="Enter message subject"
              />

              <label style={mutedText}>Message</label>

              <textarea
                style={{
                  ...inputStyle,
                  minHeight: "120px",
                  resize: "vertical",
                  marginTop: "6px",
                  marginBottom: "14px"
                }}
                value={messageBody}
                onChange={event => setMessageBody(event.target.value)}
                placeholder="Write your message..."
              />

              <button
                style={primaryButton}
                onClick={sendCustomerMessage}
                disabled={sendingMessage}
              >
                {sendingMessage ? "Sending..." : "Send Message"}
              </button>
            </div>
          </>
        )}

        {activeSection === "Gift Card Redemptions" && (
          <>
            <h2 style={sectionTitle}>Gift Card Redemptions</h2>
            <div style={cardStyle}>
              <GiftCardAdmin />
            </div>
          </>
        )}

        {activeSection === "Settings" && (
          <>
            <h2 style={sectionTitle}>Admin Settings</h2>

            <div style={{ ...cardStyle, maxWidth: "650px" }}>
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

              <label style={mutedText}>Application Information</label>
              <textarea
                style={{
                  ...inputStyle,
                  minHeight: "90px",
                  marginTop: "6px",
                  marginBottom: "14px"
                }}
                value={settings.app_info}
                onChange={event =>
                  setSettings(old => ({
                    ...old,
                    app_info: event.target.value
                  }))
                }
              />

              <button style={goldButton} onClick={saveSettings}>
                Save Settings
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}