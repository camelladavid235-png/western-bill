
import { useState } from "react";
import { supabase } from "./supabase";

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

export default function AdminApp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [admin, setAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
const [activities, setActivities] = useState<any[]>([]);
const [settings, setSettings] = useState({
  app_name: "Western Bill",
  support_whatsapp: "+2348130810352",
  support_telegram: "@Westernbillsupport",
  app_info: "Western Bill Demo Wallet"
});
const [showNotifications, setShowNotifications] = useState(true);
  const [credits, setCredits] = useState<Record<string, string>>({});

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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
      details: details
    });

  if (error) setError(error.message);
}

  async function notifyCustomer(
  customerId: string,
  title: string,
  message: string,
  type = "account"
) {
  const { error } = await supabase
    .from("customer_notifications")
    .insert({
      customer_id: customerId,
      title,
      message,
      notification_type: type
    });

  if (error) setError(error.message);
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
    await loadCustomers();
    await loadActivities();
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
      `Admin credited $${amount.toFixed(2)}`
    );

    await notifyCustomer(
      user.id,
      "Balance credited",
      `An administrator credited $${amount.toFixed(2)} to your demo balance.`,
      "balance"
    );

    setCredits(old => ({ ...old, [user.id]: "" }));
    setMessage("Demo balance credited successfully.");
    await loadCustomers();
    await loadActivities();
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
    await loadRequests();
    await loadActivities();
  }
}
  async function logout() {
    await supabase.auth.signOut();
    setAdmin(false);
    setCustomers([]);
    setRequests([]);
    setTransactions([]);
  }

  const totalBalance = customers.reduce(
    (sum, user) => sum + Number(user.balance || 0),
    0
  );

  const pending = requests.filter(
    r => r.status.toLowerCase() === "pending"
  ).length;

  const customerById = new Map(
    customers.map(user => [user.id, user])
  );

  const transactionRows = [
    ...transactions.map(item => ({
      id: item.id,
      user_id: item.user_id,
      type: item.transaction_type,
      amount: item.amount,
      description: item.description,
      created_at: item.created_at,
      status: "successful",
      source: "Internal",
      currency: "USD"
    })),

    ...requests.map(item => ({
      id: item.id,
      user_id: item.sender_id,
      type: "External transfer",
      amount: item.amount,
      description: item.description,
      created_at: item.created_at,
      status: item.status.toLowerCase(),
      source: "External",
      currency: item.currency
    }))
  ].filter(item => {
    const customer = customerById.get(item.user_id);
    const term = search.trim().toLowerCase();

    const matchesSearch =
      !term ||
      [
        customer?.full_name,
        customer?.email,
        customer?.account_number,
        item.type,
        item.description,
        item.id
      ].some(value =>
        String(value || "").toLowerCase().includes(term)
      );

    const matchesStatus =
      statusFilter === "all" ||
      item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const card = {
  background: "#ffffff",
  padding: 20,
  borderRadius: 16,
  marginBottom: 16,
  border: "1px solid #e5eaf1",
  boxShadow: "0 5px 18px rgba(7,20,38,0.06)",
  color: "#14243d"
};

  if (!admin) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "#071426",
        display: "grid",
        placeItems: "center",
        padding: 20
      }}>
        <div style={{
          background: "white",
          padding: 28,
          borderRadius: 18,
          width: "100%",
          maxWidth: 380
        }}>
          <h1 style={{ color: "#14243d" }}>WESTERN BILL</h1>
          <h2>Admin Login</h2>
          <p>Authorized administrators only</p>

          <input
            style={{
              width: "100%",
              padding: 13,
              marginBottom: 12,
              boxSizing: "border-box"
            }}
            placeholder="Admin email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <input
            style={{
              width: "100%",
              padding: 13,
              marginBottom: 12,
              boxSizing: "border-box"
            }}
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          {error && <p style={{ color: "red" }}>{error}</p>}

          <button
            onClick={login}
            disabled={loading}
            style={{
              width: "100%",
              padding: 14,
              background: "#14243d",
              color: "#e6c477",
              border: 0,
              borderRadius: 8
            }}
          >
            {loading ? "Checking..." : "Sign In"}
          </button>
        </div>
      </div>
    );
  }

  return (
  <div style={{
    minHeight: "100vh",
    background: "linear-gradient(135deg, #eef2f8, #dce5f1)",
    padding: 18,
    color: "#14243d",
    fontFamily: "Arial, sans-serif"
  }}>
      <header style={{
        background: "#071426",
        color: "white",
        padding: 20,
        borderRadius: 14
      }}>
        <header style={{
  background: "linear-gradient(135deg, #0b1f3a, #173b68)",
  color: "white",
  padding: "24px",
  borderRadius: 18,
  marginBottom: 24,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 12,
  boxShadow: "0 8px 24px rgba(11,31,58,0.18)"
}}>
  <div>
    <h2 style={{ color: "white", margin: 0 }}>WESTERN BILL</h2>
    <p style={{ color: "#d7e2f0", margin: "6px 0 0" }}>
      Administration Dashboard
    </p>
  </div>
  <button onClick={logout}>Sign Out</button>
</header>

      <h2 style={{
  color: "#14243d",
  fontSize: 24,
  fontWeight: 800,
  marginBottom: 18,
  borderLeft: "5px solid #c5a45b",
  paddingLeft: 12
}}>
  Overview
</h2>
        <div style={{
  background: "white",
  padding: 16,
  borderRadius: 12,
  marginBottom: 16
}}>
  <h2 style={{
  color: "#14243d",
  fontSize: 21,
  fontWeight: 800,
  borderLeft: "5px solid #c5a45b",
  paddingLeft: 12
}}>
  Admin Notifications 🔔
</h2>

<button
  onClick={() => setShowNotifications(!showNotifications)}
  style={{
    background: "#142f52",
    color: "white",
    padding: "11px 18px",
    border: "none",
    borderRadius: 10,
    fontWeight: 700,
    cursor: "pointer"
  }}
>
  {showNotifications ? "Hide Notifications" : "Show Notifications"}
</button>

{showNotifications && (
  <div style={{
    background: "#ffffff",
    padding: 20,
    borderRadius: 16,
    marginTop: 14,
    border: "1px solid #e5eaf1",
    boxShadow: "0 5px 18px rgba(7,20,38,0.06)"
  }}>
    <p>👤 Total customer registrations: {customers.length}</p>
    <p>💳 Total transactions: {transactions.length}</p>
    <p>⏳ Pending external requests: {pending}</p>
    <p>✅ Approved requests: {requests.filter(r => r.status.toLowerCase() === "approved").length}</p>
    <p>❌ Rejected requests: {requests.filter(r => r.status.toLowerCase() === "rejected").length}</p>
  </div>
)}

  
      <div style={{
        background: "#14243d",
        color: "white",
        padding: 18,
        borderRadius: 14,
        marginBottom: 14
      }}>
        <p style={{
  color: "#64748b",
  fontSize: 14,
  fontWeight: 600,
  margin: 0
}}>
  Total Customers
</p>
<h1 style={{
  color: "#14243d",
  fontSize: 30,
  fontWeight: 800,
  margin: "10px 0 0"
}}>
  {customers.length}
</h1>
</div>

      <div style={{
        background: "#14243d",
        color: "white",
        padding: 18,
        borderRadius: 14,
        marginBottom: 14
      }}>
        <p style={{
  color: "#64748b",
  fontSize: 14,
  fontWeight: 600,
  margin: 0
}}>
  Total Demo Balances
</p>
<h1 style={{
  color: "#14243d",
  fontSize: 30,
  fontWeight: 800,
  margin: "10px 0 0"
}}>
  ${totalBalance.toFixed(2)}
</h1>
        <p style={{
  color: "#d7e2f0",
  fontSize: 14,
  fontWeight: 600,
  margin: 0
}}>
  Pending External Requests
</p>
<h1 style={{
  color: "#ffffff",
  fontSize: 30,
  fontWeight: 800,
  margin: "10px 0 0"
}}>
  {pending}
</h1>
      </div>

      <button
  onClick={refreshAll}
  style={{
    background: "#c5a45b",
    color: "#14243d",
    padding: "12px 20px",
    border: "none",
    borderRadius: 10,
    fontWeight: 800,
    cursor: "pointer",
    marginBottom: 20
  }}
>
  ↻ Refresh Dashboard
</button>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}
      <h2 style={{
  color: "#14243d",
  fontSize: 21,
  fontWeight: 800,
  borderLeft: "5px solid #c5a45b",
  paddingLeft: 12,
  marginTop: 28
}}>
  Customer Activity Log
</h2>

<div style={{
  background: "white",
  padding: 16,
  borderRadius: 12,
  marginBottom: 16
}}>
  <button onClick={loadActivities}>
    Refresh Activity Log
  </button>

  {activities.length === 0 && (
    <p>No activity recorded yet.</p>
  )}

  {activities.map(activity => {
    const customer = customerById.get(activity.customer_id);

    return (
      <div key={activity.id} style={{
        padding: 12,
        borderBottom: "1px solid #ddd"
      }}>
        <strong>{activity.activity_type}</strong>
        <p>Customer: {customer?.full_name || customer?.email || activity.customer_id}</p>
        <p>{activity.details}</p>
        <small>
          {new Date(activity.created_at).toLocaleString()}
        </small>
      </div>
    );
  })}
</div>
      <h2 style={{
  color: "#14243d",
  fontSize: 21,
  fontWeight: 800,
  borderLeft: "5px solid #c5a45b",
  paddingLeft: 12,
  marginTop: 28
}}>
  Admin Settings ⚙️
</h2>

<div style={{
  background: "white",
  padding: 16,
  borderRadius: 12,
  marginBottom: 16
}}>
  <p>App Name</p>
  <input
    value={settings.app_name}
    onChange={e => setSettings({
      ...settings,
      app_name: e.target.value
    })}
    style={{ width: "100%", padding: 10, boxSizing: "border-box" }}
  />

  <p>WhatsApp Support Number</p>
  <input
    value={settings.support_whatsapp}
    onChange={e => setSettings({
      ...settings,
      support_whatsapp: e.target.value
    })}
    style={{ width: "100%", padding: 10, boxSizing: "border-box" }}
  />

  <p>Telegram Support Username</p>
  <input
    value={settings.support_telegram}
    onChange={e => setSettings({
      ...settings,
      support_telegram: e.target.value
    })}
    style={{ width: "100%", padding: 10, boxSizing: "border-box" }}
  />

  <p>App Information</p>
  <textarea
    value={settings.app_info}
    onChange={e => setSettings({
      ...settings,
      app_info: e.target.value
    })}
    style={{ width: "100%", padding: 10, boxSizing: "border-box" }}
  />

  <button onClick={saveSettings}>
    Save Admin Settings
  </button>
</div>
      <h2 style={{
  color: "#14243d",
  fontSize: 21,
  fontWeight: 800,
  borderLeft: "5px solid #c5a45b",
  paddingLeft: 12,
  marginTop: 28
}}>
  Customer Management
</h2>

      {customers.map(user => (
        <div key={user.id} style={card}>
          <strong>{user.full_name || "Customer"}</strong>
          <p>{user.email}</p>
          <p>Account: {user.account_number}</p>
          <p>Balance: ${Number(user.balance || 0).toFixed(2)}</p>
          <p>Status: {user.account_status || "Active"}</p>

          <button
            onClick={() => changeStatus(user)}
            style={{ padding: 10, marginBottom: 12 }}
          >
            {user.account_status?.toLowerCase() === "suspended"
              ? "Activate Account"
              : "Suspend Account"}
          </button>

          <div>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Credit amount"
              value={credits[user.id] || ""}
              onChange={e =>
                setCredits(old => ({
                  ...old,
                  [user.id]: e.target.value
                }))
              }
              style={{
                padding: 10,
                width: "55%",
                boxSizing: "border-box"
              }}
            />

            <button
              onClick={() => creditCustomer(user)}
              style={{ padding: 10, marginLeft: 6 }}
            >
              Credit Demo Balance
            </button>
          </div>
        </div>
      ))}

      <h2 style={{
  color: "#14243d",
  fontSize: 21,
  fontWeight: 800,
  borderLeft: "5px solid #c5a45b",
  paddingLeft: 12,
  marginTop: 28
}}>
  Transaction Management
</h2>
      <p>Search and review customer transaction records.</p>

      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search name, email, account or reference"
        style={{
          width: "100%",
          padding: 12,
          boxSizing: "border-box",
          marginBottom: 10
        }}
      />

      <select
        value={statusFilter}
        onChange={e => setStatusFilter(e.target.value)}
        style={{
          width: "100%",
          padding: 12,
          marginBottom: 14
        }}
      >
        <option value="all">All statuses</option>
        <option value="successful">Successful</option>
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
      </select>

      {transactionRows.map(item => {
        const customer = customerById.get(item.user_id);

        return (
          <div key={item.source + item.id} style={card}>
            <strong>{item.type}</strong>
            <p>Customer: {customer?.full_name || customer?.email || item.user_id}</p>
            <p>Account: {customer?.account_number || "Not available"}</p>
            <p>
              Amount: {item.currency} {Number(item.amount || 0).toFixed(2)}
            </p>
            <p>
              Reference: WB-{String(item.id).slice(0, 8).toUpperCase()}
            </p>
            <p>Description: {item.description || "None"}</p>
            <p>Date: {new Date(item.created_at).toLocaleString()}</p>
            <p>Status: <strong>{item.status}</strong></p>
            <p>Type: {item.source}</p>
          </div>
        );
      })}

      {transactionRows.length === 0 && (
        <p>No transactions match your search.</p>
      )}

      <h2 style={{
  color: "#14243d",
  fontSize: 21,
  fontWeight: 800,
  borderLeft: "5px solid #c5a45b",
  paddingLeft: 12,
  marginTop: 28
}}>
  External Transfer Requests
</h2>
      <p>Approvals change request status only. No real money is transferred.</p>

      {requests.map(request => (
        <div key={request.id} style={card}>
          <strong>{request.beneficiary_name}</strong>
          <p>Customer ID: {request.sender_id}</p>
          <p>Bank: {request.bank_name} ({request.bank_country})</p>
          <p>Beneficiary Account: {request.beneficiary_account}</p>
          <p>
            Amount: {request.currency} {Number(request.amount).toFixed(2)}
          </p>
          <p>Note: {request.description || "None"}</p>
          <p>Date: {new Date(request.created_at).toLocaleString()}</p>
          <p>Status: <strong>{request.status}</strong></p>

          {request.status.toLowerCase() === "pending" && (
            <div style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap"
            }}>
              <button
                onClick={() => reviewRequest(request, "approved")}
                style={{ padding: 10 }}
              >
                Approve Request
              </button>

              <button
                onClick={() => reviewRequest(request, "rejected")}
                style={{ padding: 10 }}
              >
                Reject Request
              </button>
            </div>
          )}
        </div>
      ))}

      {requests.length === 0 && (
        <p>No external transfer requests found.</p>
      )}
    </div>
  );
}

