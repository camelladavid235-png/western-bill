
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

export default function AdminApp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [admin, setAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [credits, setCredits] = useState<Record<string, string>>({});

  async function loadCustomers() {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, account_number, balance, account_status")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      return;
    }

    setCustomers((data || []) as Customer[]);
  }

  async function login() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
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
      setError("Access denied. Admin account only.");
      setLoading(false);
      return;
    }

    setAdmin(true);
    await loadCustomers();
    setLoading(false);
  }

  async function changeStatus(user: Customer) {
    setError("");
    setMessage("");

    const nextStatus =
      user.account_status?.toLowerCase() === "suspended"
        ? "Active"
        : "Suspended";

    const { error } = await supabase
      .from("profiles")
      .update({ account_status: nextStatus })
      .eq("id", user.id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Customer account status updated.");
    await loadCustomers();
  }

  async function creditCustomer(user: Customer) {
    const amount = Number(credits[user.id]);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid credit amount.");
      return;
    }

    setError("");
    setMessage("");

    const newBalance = Number(user.balance || 0) + amount;

    const { error } = await supabase
      .from("profiles")
      .update({ balance: newBalance })
      .eq("id", user.id);

    if (error) {
      setError(error.message);
      return;
    }

    setCredits((old) => ({ ...old, [user.id]: "" }));
    setMessage("Demo balance credited successfully.");
    await loadCustomers();
  }

  async function logout() {
    await supabase.auth.signOut();
    setAdmin(false);
    setCustomers([]);
  }

  const totalBalance = customers.reduce(
    (sum, user) => sum + Number(user.balance || 0),
    0
  );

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

      <button onClick={loadCustomers}>Refresh Customers</button>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}

      <h2>Customer Management</h2>

      {customers.map(user => (
        <div key={user.id} style={{ background: "white", padding: 16, borderRadius: 12, marginBottom: 12, boxShadow: "0 2px 8px #0001" }}>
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

      {customers.length === 0 && <p>No customer records found.</p>}
    </div>
  );
}
