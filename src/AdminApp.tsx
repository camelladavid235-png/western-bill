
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

export default function AdminApp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [admin, setAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [credits, setCredits] = useState<Record<string, string>>({});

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
      .select("id, sender_id, bank_country, bank_name, beneficiary_name, beneficiary_account, amount, currency, description, status, created_at")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setRequests((data || []) as Request[]);
  }

  async function refreshAll() {
    setError("");
    await Promise.all([loadCustomers(), loadRequests()]);
  }

  async function login() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email, password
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
        ? "Active" : "Suspended";

    const { error } = await supabase
      .from("profiles")
      .update({ account_status: status })
      .eq("id", user.id);

    if (error) setError(error.message);
    else {
      setMessage("Account status updated.");
      await loadCustomers();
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
      .update({ balance: Number(user.balance || 0) + amount })
      .eq("id", user.id);

    if (error) setError(error.message);
    else {
      setCredits(old => ({ ...old, [user.id]: "" }));
      setMessage("Demo balance credited successfully.");
      await loadCustomers();
    }
  }

  async function reviewRequest(request: Request, status: "approved" | "rejected") {
    if (request.status.toLowerCase() !== "pending") {
      setError("This request has already been reviewed.");
      return;
    }

    const { error } = await supabase
      .from("external_transfer_requests")
      .update({ status })
      .eq("id", request.id)
      .eq("status", "pending");

    if (error) setError(error.message);
    else {
      setMessage("Request " + status + ".");
      await loadRequests();
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setAdmin(false);
    setCustomers([]);
    setRequests([]);
  }

  const totalBalance = customers.reduce(
    (sum, user) => sum + Number(user.balance || 0), 0
  );

  const pending = requests.filter(
    r => r.status.toLowerCase() === "pending"
  ).length;

  const card = {
    background: "white",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    boxShadow: "0 2px 8px #0001"
  };

  if (!admin) {
    return (
      <div style={{ minHeight: "100vh", background: "#071426", display: "grid", placeItems: "center", padding: 20 }}>
        <div style={{ background: "white", padding: 28, borderRadius: 18, width: "100%", maxWidth: 380 }}>
          <h1 style={{ color: "#14243d" }}>WESTERN BILL</h1>
          <h2>Admin Login</h2>
          <p>Authorized administrators only</p>
          <input style={{ width: "100%", padding: 13, marginBottom: 12, boxSizing: "border-box" }} placeholder="Admin email" value={email} onChange={e => setEmail(e.target.value)} />
          <input style={{ width: "100%", padding: 13, marginBottom: 12, boxSizing: "border-box" }} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
          {error && <p style={{ color: "red" }}>{error}</p>}
          <button onClick={login} disabled={loading} style={{ width: "100%", padding: 14, background: "#14243d", color: "#e6c477", border: 0, borderRadius: 8 }}>
            {loading ? "Checking..." : "Sign In"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f2f4f8", padding: 18, color: "#14243d" }}>
      <header style={{ background: "#071426", color: "white", padding: 20, borderRadius: 14 }}>
        <h2>WESTERN BILL</h2>
        <p>Administration Dashboard</p>
        <button onClick={logout}>Sign Out</button>
      </header>

      <h2>Overview</h2>
      <div style={{ background: "#14243d", color: "white", padding: 18, borderRadius: 14, marginBottom: 14 }}>
        <p>Total Customers</p>
        <h1>{customers.length}</h1>
      </div>
      <div style={{ background: "#14243d", color: "white", padding: 18, borderRadius: 14, marginBottom: 14 }}>
        <p>Total Demo Balances</p>
        <h1>${totalBalance.toFixed(2)}</h1>
      </div>
      <div style={{ background: "#14243d", color: "white", padding: 18, borderRadius: 14, marginBottom: 14 }}>
        <p>Pending External Requests</p>
        <h1>{pending}</h1>
      </div>

      <button onClick={refreshAll}>Refresh Dashboard</button>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}

      <h2>Customer Management</h2>

      {customers.map(user => (
        <div key={user.id} style={card}>
          <strong>{user.full_name || "Customer"}</strong>
          <p>{user.email}</p>
          <p>Account: {user.account_number}</p>
          <p>Balance: ${Number(user.balance || 0).toFixed(2)}</p>
          <p>Status: {user.account_status || "Active"}</p>

          <button onClick={() => changeStatus(user)} style={{ padding: 10, marginBottom: 12 }}>
            {user.account_status?.toLowerCase() === "suspended" ? "Activate Account" : "Suspend Account"}
          </button>

          <div>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Credit amount"
              value={credits[user.id] || ""}
              onChange={e => setCredits(old => ({ ...old, [user.id]: e.target.value }))}
              style={{ padding: 10, width: "55%", boxSizing: "border-box" }}
            />
            <button onClick={() => creditCustomer(user)} style={{ padding: 10, marginLeft: 6 }}>
              Credit Demo Balance
            </button>
          </div>
        </div>
      ))}

      <h2>External Transfer Requests</h2>
      <p>Approvals change request status only. No real money is transferred.</p>

      {requests.map(request => (
        <div key={request.id} style={card}>
          <strong>{request.beneficiary_name}</strong>
          <p>Customer ID: {request.sender_id}</p>
          <p>Bank: {request.bank_name} ({request.bank_country})</p>
          <p>Beneficiary Account: {request.beneficiary_account}</p>
          <p>Amount: {request.currency} {Number(request.amount).toFixed(2)}</p>
          <p>Note: {request.description || "None"}</p>
          <p>Date: {new Date(request.created_at).toLocaleString()}</p>
          <p>Status: <strong>{request.status}</strong></p>

          {request.status.toLowerCase() === "pending" && (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button onClick={() => reviewRequest(request, "approved")} style={{ padding: 10 }}>
                Approve Request
              </button>
              <button onClick={() => reviewRequest(request, "rejected")} style={{ padding: 10 }}>
                Reject Request
              </button>
            </div>
          )}
        </div>
      ))}

      {requests.length === 0 && <p>No external transfer requests found.</p>}
    </div>
  );
}

