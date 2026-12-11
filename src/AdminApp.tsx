
import { useState } from "react";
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
        loadActivities()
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
      loadActivities()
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
        loadActivities()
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
    setActivities([]);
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

  const card: React.CSSProperties = {
    background: "#ffffff",
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    border: "1px solid #e5eaf1",
    boxShadow: "0 5px 18px rgba(7,20,38,0.06)",
    color: "#14243d"
  };

  const buttonStyle: React.CSSProperties = {
    background: "#142f52",
    color: "white",
    padding: "11px 16px",
    border: "none",
    borderRadius: 9,
    fontWeight: 700,
    cursor: "pointer",
    margin: 4
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: 12,
    border: "1px solid #d8e0eb",
    borderRadius: 9,
    boxSizing: "border-box",
    marginBottom: 10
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
          maxWidth: 380,
          boxSizing: "border-box"
        }}>
          <h1 style={{ color: "#14243d" }}>WESTERN BILL</h1>
          <h2>Admin Login</h2>
          <p>Authorized administrators only</p>

          <input
            style={inputStyle}
            placeholder="Admin email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <input
            style={inputStyle}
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
              ...buttonStyle,
              width: "100%",
              padding: 14,
              background: "#14243d",
              color: "#e6c477"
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
      background: "#f2f5fa",
      color: "#14243d",
      fontFamily: "Arial, sans-serif"
    }}>
      <header style={{
        background: "#071426",
        color: "white",
        padding: "20px 16px"
      }}>
        <h2 style={{ margin: 0, color: "#e6c477" }}>
          WESTERN BILL
        </h2>
        <p style={{ marginBottom: 0 }}>Administration Centre</p>
      </header>

      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 8,
        padding: 14,
        background: "#14243d",
        borderRadius: 12
      }}>
        {[
          "Overview",
          "Customers",
          "Transfers",
          "Gift Card Redemptions",
          "Transactions",
          "Activity Log",
          "Notifications",
          "Messages",
          "Settings"
        ].map(section => (
          <button
            key={section}
            onClick={() => {
              setActiveSection(section);
              setError("");
              setMessage("");
            }}
            style={{
              ...buttonStyle,
              background:
                activeSection === section ? "#e6c477" : "#203957",
              color:
                activeSection === section ? "#14243d" : "white"
            }}
          >
            {section}
          </button>
        ))}

        <button
          onClick={logout}
          style={{
            ...buttonStyle,
            background: "#8c3540",
            color: "white"
          }}
        >
          Sign Out
        </button>
      </div>

      <main style={{
        padding: 16,
        maxWidth: 1200,
        margin: "auto"
      }}>
        <h1>{activeSection}</h1>

        {error && (
          <p style={{
            background: "#ffe8e8",
            color: "#a32121",
            padding: 12,
            borderRadius: 8
          }}>
            {error}
          </p>
        )}

        {message && (
          <p style={{
            background: "#e5f6eb",
            color: "#176b39",
            padding: 12,
            borderRadius: 8
          }}>
            {message}
          </p>
        )}

        {activeSection === "Overview" && (
          <>
            <button onClick={refreshAll} style={buttonStyle}>
              Refresh Dashboard
            </button>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
              gap: 14,
              marginTop: 16
            }}>
              {[
                ["Total Customers", customers.length],
                ["Total Demo Balances", "$" + totalBalance.toFixed(2)],
                ["External Requests Pending", pending],
                ["Total Transactions", transactions.length]
              ].map(([label, value]) => (
                <div key={String(label)} style={card}>
                  <p style={{ color: "#68788d" }}>{label}</p>
                  <h2 style={{ margin: 0 }}>{value}</h2>
                </div>
              ))}
            </div>

            <div style={card}>
              <h3>Western Bill Overview</h3>
              <p>
                Manage customers, demo balances, transfers and account
                activity from the sections above.
              </p>
              <p>
                External transfers remain pending until reviewed by
                an administrator.
              </p>
            </div>
          </>
        )}

        {activeSection === "Customers" && (
          <>
            <input
              style={inputStyle}
              placeholder="Search customers by name, email or account number"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            {customers
              .filter(user =>
                [
                  user.full_name,
                  user.email,
                  user.account_number
                ].some(value =>
                  String(value || "")
                    .toLowerCase()
                    .includes(search.toLowerCase())
                )
              )
              .map(user => (
                <div key={user.id} style={card}>
                  <h3>{user.full_name || "Customer"}</h3>
                  <p>{user.email}</p>
                  <p>Account: {user.account_number}</p>
                  <p>
                    Balance: ${Number(user.balance || 0).toFixed(2)}
                  </p>
                  <p>Status: {user.account_status}</p>

                  <input
                    style={inputStyle}
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Credit demo balance"
                    value={credits[user.id] || ""}
                    onChange={e =>
                      setCredits(old => ({
                        ...old,
                        [user.id]: e.target.value
                      }))
                    }
                  />

                  <button
                    onClick={() => creditCustomer(user)}
                    style={{
                      ...buttonStyle,
                      background: "#c5a45b",
                      color: "#14243d",
                      width: "100%"
                    }}
                  >
                    Credit Demo Balance
                  </button>

                  <input
                    style={inputStyle}
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Enter amount to deduct"
                    value={debits[user.id] || ""}
                    onChange={e =>
                      setDebits(old => ({
                        ...old,
                        [user.id]: e.target.value
                      }))
                    }
                  />

                  <button
                    onClick={() => debitCustomer(user)}
                    style={{
                      ...buttonStyle,
                      background: "#9b3943",
                      color: "white",
                      width: "100%"
                    }}
                  >
                    Deduct Balance
                  </button>

                  <button
                    onClick={() => changeStatus(user)}
                    style={{
                      ...buttonStyle,
                      background:
                        user.account_status?.toLowerCase() === "suspended"
                          ? "#237547"
                          : "#9b3943"
                    }}
                  >
                    {user.account_status?.toLowerCase() === "suspended"
                      ? "Activate Account"
                      : "Suspend Account"}
                  </button>

                  <button
                    onClick={() => deleteCustomer(user)}
                    disabled={deletingCustomer === user.id}
                    style={{
                      ...buttonStyle,
                      background: "#701d28",
                      color: "white",
                      width: "100%",
                      opacity:
                        deletingCustomer === user.id ? 0.6 : 1
                    }}
                  >
                    {deletingCustomer === user.id
                      ? "Deleting Account..."
                      : "Permanently Delete Customer"}
                  </button>
                </div>
              ))}
          </>
        )}

        {activeSection === "Transfers" && (
          <>
            <p>
              External transfer requests. Approval changes the request
              status only; no real money is transferred.
            </p>

            {requests.length === 0 && (
              <p>No external transfer requests.</p>
            )}

            {requests.map(request => (
              <div key={request.id} style={card}>
                <h3>
                  {request.currency} {Number(request.amount).toFixed(2)}
                </h3>
                <p>
                  Customer: {customerById.get(request.sender_id)?.full_name
                    || request.sender_id}
                </p>
                <p>Country: {request.bank_country}</p>
                <p>Bank: {request.bank_name}</p>
                <p>Beneficiary: {request.beneficiary_name}</p>
                <p>Account: {request.beneficiary_account}</p>
                <p>
                  Status: {request.status === "pending"
                    ? "Pending"
                    : request.status}
                </p>
                <p>{request.description}</p>

                {request.status.toLowerCase() === "pending" && (
                  <>
                    <button
                      onClick={() => reviewRequest(request, "approved")}
                      style={{ ...buttonStyle, background: "#237547" }}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => reviewRequest(request, "rejected")}
                      style={{ ...buttonStyle, background: "#9b3943" }}
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            ))}
          </>
        )}

        {activeSection === "Transactions" && (
          <>
            <input
              style={inputStyle}
              placeholder="Search transactions"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select
              style={inputStyle}
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="successful">Successful</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            {transactionRows.length === 0 && (
              <p>No transactions match your search.</p>
            )}

            {transactionRows.map(item => (
              <div key={item.id} style={card}>
                <h3>{item.type}</h3>
                <p>
                  Customer: {customerById.get(item.user_id)?.full_name
                    || item.user_id}
                </p>
                <p>
                  Amount: {item.currency} {Number(item.amount).toFixed(2)}
                </p>
                <p>Source: {item.source}</p>
                <p>Status: {item.status}</p>
                <p>{item.description}</p>
                <small>
                  {new Date(item.created_at).toLocaleString()}
                </small>
              </div>
            ))}
          </>
        )}

        {activeSection === "Activity Log" && (
          <>
            {activities.length === 0 && (
              <p>No activity recorded yet.</p>
            )}

            {activities.map((activity, index) => (
              <div key={activity.id || index} style={card}>
                <h3>
                  {activity.activity_type || "Account activity"}
                </h3>
                <p>{activity.details}</p>
                <p>
                  Customer: {customerById.get(activity.customer_id)?.full_name
                    || activity.customer_id}
                </p>
                <small>
                  {activity.created_at
                    ? new Date(activity.created_at).toLocaleString()
                    : ""}
                </small>
              </div>
            ))}
          </>
        )}

        {activeSection === "Notifications" && (
          <div style={card}>
            <h3>Admin Activity Summary</h3>
            <p>Registered customers: {customers.length}</p>
            <p>Recorded transactions: {transactions.length}</p>
            <p>Pending external requests: {pending}</p>
            <p>
              Approved external requests: {
                requests.filter(r =>
                  r.status.toLowerCase() === "approved"
                ).length
              }
            </p>
            <p>
              Rejected external requests: {
                requests.filter(r =>
                  r.status.toLowerCase() === "rejected"
                ).length
              }
            </p>
            <button onClick={refreshAll} style={buttonStyle}>
              Refresh Summary
            </button>
          </div>
        )}

        {activeSection === "Messages" && (
          <div style={card}>
            <h2>Customer Messages</h2>
            <p style={{ color: "#64748b" }}>
              Send private messages to individual Western Bill customers.
            </p>

            <label>Select Customer</label>
            <select
              value={selectedCustomer}
              onChange={e => setSelectedCustomer(e.target.value)}
              style={{
                ...inputStyle,
                width: "100%",
                marginTop: 8,
                marginBottom: 16
              }}
            >
              <option value="">Choose a customer</option>
              {customers.map(customer => (
                <option key={customer.id} value={customer.id}>
                  {customer.full_name || customer.email} - {customer.account_number}
                </option>
              ))}
            </select>

            <label>Message Subject</label>
            <input
              value={messageSubject}
              onChange={e => setMessageSubject(e.target.value)}
              placeholder="Enter message subject"
              style={{
                ...inputStyle,
                width: "100%",
                marginTop: 8,
                marginBottom: 16
              }}
            />

            <label>Message</label>
            <textarea
              value={messageBody}
              onChange={e => setMessageBody(e.target.value)}
              placeholder="Write your message to the customer..."
              rows={5}
              style={{
                ...inputStyle,
                width: "100%",
                marginTop: 8,
                marginBottom: 16
              }}
            />

            <button
              onClick={sendCustomerMessage}
              disabled={sendingMessage}
              style={{
                ...buttonStyle,
                background: "#c5a45b",
                color: "#14243d",
                width: "100%"
              }}
            >
              {sendingMessage ? "Sending..." : "Send Message"}
            </button>

            <p style={{ color: "#64748b", marginTop: 14 }}>
              Messages are one-way. Customers can receive messages but
              cannot reply.
            </p>
          </div>
        )}

        {activeSection === "Gift Card Redemptions" && (
          <GiftCardAdmin />
        )}

        {activeSection === "Settings" && (
          <div style={card}>
            <h3>Application Settings</h3>

            <label>Application Name</label>
            <input
              style={inputStyle}
              value={settings.app_name}
              onChange={e =>
                setSettings(old => ({
                  ...old,
                  app_name: e.target.value
                }))
              }
            />

            <label>Support WhatsApp</label>
            <input
              style={inputStyle}
              value={settings.support_whatsapp}
              onChange={e =>
                setSettings(old => ({
                  ...old,
                  support_whatsapp: e.target.value
                }))
              }
            />

            <label>Support Telegram</label>
            <input
              style={inputStyle}
              value={settings.support_telegram}
              onChange={e =>
                setSettings(old => ({
                  ...old,
                  support_telegram: e.target.value
                }))
              }
            />

            <label>Application Information</label>
            <input
              style={inputStyle}
              value={settings.app_info}
              onChange={e =>
                setSettings(old => ({
                  ...old,
                  app_info: e.target.value
                }))
              }
            />

            <button onClick={saveSettings} style={buttonStyle}>
              Save Settings
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
