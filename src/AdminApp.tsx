
import { useState } from "react";
import { supabase } from "./supabase";

export default function AdminApp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [admin, setAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [customers, setCustomers] = useState<any[]>([]);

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

    const { data: users } = await supabase
      .from("profiles")
      .select("id, full_name, email, account_number, balance, account_status")
      .order("created_at", { ascending: false });

    setCustomers(users || []);
    setLoading(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setAdmin(false);
    setCustomers([]);
  }

  const totalBalance = customers.reduce(
    (sum, user) => sum + Number(user.balance || 0), 0
  );

  const panel = {
    background: "#14243d",
    color: "white",
    padding: 18,
    borderRadius: 14,
    marginBottom: 14,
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
      <div style={panel}>
        <p>Total Customers</p>
        <h1>{customers.length}</h1>
      </div>
      <div style={panel}>
        <p>Total Demo Balances</p>
        <h1>${totalBalance.toFixed(2)}</h1>
      </div>

      <h2>Customer Accounts</h2>
      {customers.map(user => (
        <div key={user.id} style={{ background: "white", padding: 15, borderRadius: 12, marginBottom: 10 }}>
          <strong>{user.full_name || "Customer"}</strong>
          <p>{user.email}</p>
          <p>Account: {user.account_number}</p>
          <p>Balance: ${Number(user.balance || 0).toFixed(2)}</p>
          <p>Status: {user.account_status || "Active"}</p>
        </div>
      ))}
      {customers.length === 0 && <p>No customer records found.</p>}
    </div>
  );
}
