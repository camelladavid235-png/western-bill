import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { supabase } from "./supabase";
import GiftCardAdmin from "./GiftCardAdmin";
import CardManagement from "./CardManagement";
import AccountUpgradeAdmin from "./AccountUpgradeAdmin";
import IdentityVerificationAdmin from "./IdentityVerificationAdmin";
import LoansAdmin from "./LoansAdmin";

type Customer = {
  id: string;
  full_name: string | null;
  email: string;
  account_number: string;
  balance: number;
  account_status: string;
  transfer_limit_per_transaction?: number | null;
  daily_transfer_limit?: number | null;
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
  tracking_stage?: string;
  tracking_note?: string;
  tracking_history?: any[];
  fee_amount?: number;
  exchange_rate?: number;
  estimated_delivery?: string;
  updated_at?: string;
};


type BitcoinPayment = {
  id: string;
  customer_id: string;
  fee_amount: number;
  currency: string;
  bitcoin_txid: string;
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
  const [activeSection, setActiveSection] = useState("Home");

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [trackingStages, setTrackingStages] = useState<Record<string, string>>({});
const [trackingNotes, setTrackingNotes] = useState<Record<string, string>>({});
const [trackingFees, setTrackingFees] = useState<Record<string, string>>({});
const [trackingRates, setTrackingRates] = useState<Record<string, string>>({});
const [trackingDates, setTrackingDates] = useState<Record<string, string>>({});
  const [bitcoinPayments, setBitcoinPayments] = useState<BitcoinPayment[]>([]);
  const [bitcoinConfirmations, setBitcoinConfirmations] = useState<
    Record<string, string>
  >({});
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [supportTickets, setSupportTickets] =
    useState<SupportTicket[]>([]);
  const [selectedSupportTicket, setSelectedSupportTicket] =
    useState<SupportTicket | null>(null);
      const [supportInboxView, setSupportInboxView] =
    useState<"list" | "chat">("list");
  const [supportMessages, setSupportMessages] =
    useState<SupportMessage[]>([]);
   const [unreadSupportCounts, setUnreadSupportCounts] =
  useState<Record<string, number>>({});
  const [onlineSupportCustomers, setOnlineSupportCustomers] =
  useState<string[]>([]);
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
   const [transferLimits, setTransferLimits] = useState<Record<string, string>>({});
const [dailyLimits, setDailyLimits] = useState<Record<string, string>>({});
const [savingLimits, setSavingLimits] = useState<string>("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);
  const [selectedReceipt, setSelectedReceipt] =
    useState<Transaction | null>(null);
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

  async function loadBitcoinPayments() {
    const { data, error } = await supabase
      .from("bitcoin_payment_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      return;
    }

    const payments = (data || []) as BitcoinPayment[];
    setBitcoinPayments(payments);

    const results: Record<string, string> = {};

    try {
      const tipResponse = await fetch(
        "https://mempool.space/api/blocks/tip/height"
      );

      if (!tipResponse.ok) {
        throw new Error("Bitcoin network unavailable");
      }

      const tipHeight = Number(await tipResponse.text());

      await Promise.all(
        payments.map(async payment => {
          try {
            const response = await fetch(
              `https://mempool.space/api/tx/${payment.bitcoin_txid}/status`
            );

            if (!response.ok) {
              results[payment.id] = "Not found or unavailable";
              return;
            }

            const status = await response.json();

            if (!status.confirmed) {
              results[payment.id] = "Unconfirmed";
            } else {
              const confirmations =
                tipHeight - status.block_height + 1;

              results[payment.id] =
                `${confirmations} confirmation(s)`;
            }
          } catch {
            results[payment.id] = "Unable to retrieve status";
          }
        })
      );
    } catch {
      payments.forEach(payment => {
        results[payment.id] = "Network lookup unavailable";
      });
    }

    setBitcoinConfirmations(results);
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
  newMessage.sender_role !== "admin" &&
  newMessage.ticket_id !== selectedSupportTicket?.id
) {
  setUnreadSupportCounts(old => ({
    ...old,
    [newMessage.ticket_id]:
      (old[newMessage.ticket_id] || 0) + 1
  }));
}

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
useEffect(() => {
  if (!admin) return;

  const channel = supabase.channel("western-bill-support-presence");

  channel
    .on("presence", { event: "sync" }, () => {
      const state = channel.presenceState();
      setOnlineSupportCustomers(Object.keys(state));
    })
    .on("presence", { event: "join" }, ({ key }) => {
      setOnlineSupportCustomers(old =>
        old.includes(key) ? old : [...old, key]
      );
    })
    .on("presence", { event: "leave" }, ({ key }) => {
      setOnlineSupportCustomers(old =>
        old.filter(id => id !== key)
      );
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, [admin]);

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
      loadBitcoinPayments(),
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

    const { data: receiptData, error: receiptError } = await supabase
      .from("transactions")
      .insert({
        user_id: customer.id,
        transaction_type: "credit",
        amount,
        description: "Credited"
      })
      .select("*")
      .single();

    if (receiptError) {
      setError(
        "Balance updated, but receipt creation failed: " +
        receiptError.message
      );
      await loadCustomers();
      return;
    }

    setSelectedReceipt(receiptData as Transaction);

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

async function saveCustomerLimits(customer: Customer) {
  const perTransaction = Number(transferLimits[customer.id]);
  const daily = Number(dailyLimits[customer.id]);

  if (!perTransaction || perTransaction <= 0) {
    setError("Enter a valid per-transaction limit.");
    return;
  }

  if (!daily || daily <= 0) {
    setError("Enter a valid daily transfer limit.");
    return;
  }

  if (perTransaction > daily) {
    setError("The per-transaction limit cannot exceed the daily limit.");
    return;
  }

  setSavingLimits(customer.id);
  setError("");
  setMessage("");

  const { error } = await supabase
    .from("profiles")
    .update({
      transfer_limit_per_transaction: perTransaction,
      daily_transfer_limit: daily
    })
    .eq("id", customer.id);

  setSavingLimits("");

  if (error) {
    setError(error.message);
    return;
  }

  setMessage(`Transfer limits saved for ${customer.email}.`);

  await recordActivity(
    `Updated transfer limits for ${customer.email}`
  );

  await loadCustomers();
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

async function saveTransferTracking(request: Request) {
  const stage =
    trackingStages[request.id] ||
    request.tracking_stage ||
    "Request Received";

  const note =
    trackingNotes[request.id] ??
    request.tracking_note ??
    "";

  const feeValue =
    trackingFees[request.id] ??
    String(request.fee_amount ?? 0);

  const rateValue =
    trackingRates[request.id] ??
    String(request.exchange_rate ?? "");

  const deliveryDate =
    trackingDates[request.id] ??
    request.estimated_delivery ??
    "";

  const fee = Number(feeValue);
  const rate = rateValue.trim() === ""
    ? null
    : Number(rateValue);

  if (!Number.isFinite(fee) || fee < 0) {
    setError("Enter a valid transfer fee.");
    return;
  }

  if (rate !== null && (!Number.isFinite(rate) || rate <= 0)) {
    setError("Enter a valid exchange rate.");
    return;
  }

  const history = Array.isArray(request.tracking_history)
    ? request.tracking_history
    : [];

  const updatedHistory = [
    ...history,
    {
      stage,
      note,
      date: new Date().toISOString()
    }
  ];

  const { error } = await supabase
    .from("external_transfer_requests")
    .update({
      tracking_stage: stage,
      tracking_note: note,
      tracking_history: updatedHistory,
      fee_amount: fee,
      exchange_rate: rate,
      estimated_delivery: deliveryDate || null,
      updated_at: new Date().toISOString()
    })
    .eq("id", request.id);

  if (error) {
    setError(error.message);
    return;
  }

  await recordActivity(
    `Updated international transfer tracking ${request.id} to ${stage}`
  );

  setMessage("Transfer tracking updated successfully.");
  await loadRequests();
}


  async function reviewBitcoinPayment(
    payment: BitcoinPayment,
    status: string
  ) {
    const { error } = await supabase
      .from("bitcoin_payment_requests")
      .update({ status })
      .eq("id", payment.id);

    if (error) {
      setError(error.message);
      return;
    }

    await recordActivity(
      `${status} Bitcoin payment request ${payment.id}`
    );

    setMessage(`Bitcoin payment request ${status.toLowerCase()}.`);
    await loadBitcoinPayments();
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
    setActiveSection("Home");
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
    background: "linear-gradient(145deg, #172d4b 0%, #0b172a 100%)",
    border: "1px solid rgba(212, 175, 105, 0.24)",
    borderRadius: "20px",
    padding: "22px",
    color: "#ffffff",
    boxShadow: "0 12px 32px rgba(0,0,0,0.25)",
    transition: "all 0.25s ease"
  };

  const buttonStyle: CSSProperties = {
    border: "1px solid rgba(212, 175, 105, 0.25)",
    borderRadius: "12px",
    padding: "11px 16px",
    background: "linear-gradient(145deg, #203958, #142641)",
    color: "#ffffff",
    cursor: "pointer",
    margin: "4px",
    fontWeight: 600,
    transition: "all 0.2s ease",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
  };

  const inputStyle: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px 14px",
    borderRadius: "11px",
    border: "1px solid #354c6c",
    background: "#0a1729",
    color: "#ffffff",
    outline: "none",
    fontSize: "14px"
  };

  const primaryButton: CSSProperties = {
    ...buttonStyle,
    background: "linear-gradient(120deg, #2478df, #124b9b)",
    border: "1px solid #3989e8",
    boxShadow: "0 6px 18px rgba(23,104,213,0.22)"
  };

  const goldButton: CSSProperties = {
    ...buttonStyle,
    background: "linear-gradient(120deg, #f0d28d, #c09242)",
    border: "1px solid #f0d28d",
    color: "#142238",
    fontWeight: 800,
    boxShadow: "0 6px 18px rgba(216,181,108,0.18)"
  };

  const dangerButton: CSSProperties = {
    ...buttonStyle,
    background: "linear-gradient(120deg, #a93646, #762331)",
    border: "1px solid #c24b5b",
    color: "#ffffff"
  };

  const mutedText: CSSProperties = {
    color: "#a9bad1",
    fontSize: "13px",
    lineHeight: 1.6
  };

  const sectionTitle: CSSProperties = {
    color: "#f0d28d",
    fontSize: "23px",
    fontWeight: 800,
    letterSpacing: "0.2px",
    marginBottom: "20px"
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

  const homeItems = [
    { name: "Overview", icon: "📊", color: "#d8b56c" },
    { name: "Customers", icon: "👥", color: "#5ca7ed" },
    { name: "Transfers", icon: "💸", color: "#62c5a0" },
    { name: "Bitcoin Payments", icon: "₿", color: "#f2a900" },
    { name: "Account Upgrades", icon: "⭐", color: "#e4c47e" },
    { name: "Transactions", icon: "🧾", color: "#b49af0" },
    { name: "Credit Receipts", icon: "🧾", color: "#e4c47e" },
    { name: "Activity Log", icon: "📋", color: "#e4a16d" },
    { name: "Notifications", icon: "🔔", color: "#e5c16e" },
    { name: "Messages", icon: "✉️", color: "#69b8d8" },
    { name: "Support Inbox", icon: "🎧", color: "#65c7b4" },
    { name: "Gift Card Redemptions", icon: "🎁", color: "#e79bba" },
     { name: "Loans", icon: "💰", color: "#65c7b4" },
    { name: "Card Management", icon: "💳", color: "#d8b56c" },
{ name: "Settings", icon: "⚙️", color: "#a9b9d3" },
{ name: "Identity Verification", icon: "🪪", color: "#65c7b4" },
  ];
  return (
    <div style={{
      minHeight: "100vh",
      padding: "18px",
      background: "linear-gradient(145deg, #07111f, #101f35)",
      color: "#ffffff",
      fontFamily: "Arial, sans-serif"
    }}>
      
      <header style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "14px",
        flexWrap: "wrap",
        padding: "17px 18px",
        border: "1px solid rgba(226,190,117,0.28)",
        borderRadius: "18px",
        background: "linear-gradient(120deg, #1b3453, #0d1b2e)",
        marginBottom: "24px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.22)"
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "13px"
        }}>
          {activeSection !== "Home" && (
            <button
              style={{
                ...goldButton,
                padding: "10px 14px",
                borderRadius: "11px"
              }}
              onClick={() => {
                setActiveSection("Home");
                setSelectedSupportTicket(null);
                setSupportMessages([]);
              }}
            >
              ← Back
            </button>
          )}

          <div style={{
            width: "43px",
            height: "43px",
            borderRadius: "13px",
            display: "grid",
            placeItems: "center",
            background: "linear-gradient(135deg, #f0d28d, #b88739)",
            color: "#142238",
            fontSize: "22px",
            fontWeight: 900,
            boxShadow: "0 4px 12px rgba(216,181,108,0.2)"
          }}>
            W
          </div>

          <div>
            <h2 style={{
              margin: 0,
              color: "#f0d28d",
              letterSpacing: "1.2px",
              fontSize: "18px",
              fontWeight: 900
            }}>
              WESTERN BILL
            </h2>

            <p style={{
              ...mutedText,
              margin: "5px 0 0",
              fontSize: "11px"
            }}>
              {activeSection === "Home"
                ? "Administrator Dashboard"
                : activeSection}
            </p>
          </div>
        </div>

        <button
          style={{
            ...dangerButton,
            padding: "11px 17px",
            borderRadius: "11px",
            fontWeight: 700
          }}
          onClick={logout}
        >
          Sign Out
        </button>
      </header>

      {error && (
        <div style={{
          padding: "12px",
          borderRadius: "10px",
          background: "#54232c",
          color: "#ffd5d9",
          marginBottom: "12px"
        }}>
          {error}
          <button
            style={{ ...buttonStyle, float: "right", margin: 0 }}
            onClick={() => setError("")}
          >
            ×
          </button>
        </div>
      )}

      {message && (
        <div style={{
          padding: "12px",
          borderRadius: "10px",
          background: "#173f37",
          color: "#a9f0d3",
          marginBottom: "12px"
        }}>
          {message}
          <button
            style={{ ...buttonStyle, float: "right", margin: 0 }}
            onClick={() => setMessage("")}
          >
            ×
          </button>
        </div>
      )}

      
      {activeSection === "Home" && (
        <section>
          {/* PREMIUM WELCOME BANNER */}
          <div style={{
            ...cardStyle,
            padding: "28px 24px",
            marginBottom: "24px",
            border: "1px solid rgba(226,190,117,0.5)",
            background: `
              radial-gradient(circle at 90% 10%, rgba(218,177,101,0.22), transparent 35%),
              linear-gradient(125deg, #203d61 0%, #142943 55%, #0b1729 100%)
            `,
            position: "relative",
            overflow: "hidden",
            minHeight: "175px"
          }}>
            <div style={{
              position: "absolute",
              right: "-35px",
              top: "-55px",
              width: "190px",
              height: "190px",
              borderRadius: "50%",
              border: "1px solid rgba(226,190,117,0.18)",
              boxShadow: "0 0 0 22px rgba(226,190,117,0.035), 0 0 0 45px rgba(226,190,117,0.025)"
            }} />

            <div style={{ position: "relative", zIndex: 1 }}>
              <p style={{
                color: "#e8c982",
                fontSize: "11px",
                letterSpacing: "2.5px",
                fontWeight: 800,
                margin: "0 0 14px"
              }}>
                WESTERN BILL · ADMINISTRATION
              </p>

              <h2 style={{
                fontSize: "27px",
                fontWeight: 800,
                margin: "0 0 10px",
                color: "#ffffff"
              }}>
                Welcome, Administrator
              </h2>

              <p style={{
                color: "#bdcce0",
                fontSize: "13px",
                margin: 0,
                lineHeight: 1.7,
                maxWidth: "420px"
              }}>
                Your central command centre for managing customers,
                payments and banking services.
              </p>

              <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
                marginTop: "22px"
              }}>
                <span style={{
                  background: "linear-gradient(120deg, #f0d28d, #c09242)",
                  color: "#142238",
                  borderRadius: "30px",
                  padding: "8px 14px",
                  fontSize: "10px",
                  fontWeight: 900,
                  letterSpacing: "1px"
                }}>
                  ADMIN PORTAL
                </span>

                <span style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  color: "#dce7f5",
                  borderRadius: "30px",
                  padding: "8px 14px",
                  fontSize: "10px",
                  fontWeight: 700
                }}>
                  <span style={{ color: "#62d6a2" }}>●</span>
                  {" "}Management Centre
                </span>
              </div>
            </div>
          </div>

          {/* DASHBOARD STATISTICS */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
            gap: "12px",
            marginBottom: "24px"
          }}>
            <div style={{
              ...cardStyle,
              padding: "19px",
              borderTop: "3px solid #d8b56c"
            }}>
              <p style={mutedText}>Total Customers</p>
              <h2 style={{
                color: "#e4c47e",
                margin: "8px 0 0",
                fontSize: "27px"
              }}>
                {customers.length}
              </h2>
            </div>

            <div style={{
              ...cardStyle,
              padding: "19px",
              borderTop: "3px solid #62c5a0"
            }}>
              <p style={mutedText}>Pending Transfers</p>
              <h2 style={{
                color: "#62c5a0",
                margin: "8px 0 0",
                fontSize: "27px"
              }}>
                {pending}
              </h2>
            </div>

            <div style={{
              ...cardStyle,
              padding: "19px",
              borderTop: "3px solid #69b8d8"
            }}>
              <p style={mutedText}>Support Tickets</p>
              <h2 style={{
                color: "#69b8d8",
                margin: "8px 0 0",
                fontSize: "27px"
              }}>
                {supportTickets.length}
              </h2>
            </div>
          </div>

          {/* MANAGEMENT CENTRE */}
          <div style={{ marginBottom: "15px" }}>
            <h3 style={{
              color: "#ffffff",
              fontSize: "19px",
              fontWeight: 800,
              margin: "0 0 6px"
            }}>
              Management Centre
            </h3>

            <p style={{ ...mutedText, margin: 0 }}>
              Select a service to open its management page.
            </p>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))",
            gap: "13px"
          }}>
            {homeItems.map(item => (
              <button
                key={item.name}
                onClick={() => {
                  setActiveSection(item.name);
                  if (item.name === "Support Inbox") {
                    loadSupportTickets();
                  }
                }}
                style={{
                  minHeight: "135px",
                  padding: "17px 12px",
                  borderRadius: "17px",
                  border: "1px solid rgba(212,175,105,0.25)",
                  background: "linear-gradient(145deg, #1c3453, #0c192c)",
                  color: "#ffffff",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: "13px",
                  textAlign: "left",
                  boxShadow: "0 9px 22px rgba(0,0,0,0.22)",
                  transition: "all 0.2s ease"
                }}
              >
                <span style={{
                  width: "49px",
                  height: "49px",
                  borderRadius: "15px",
                  display: "grid",
                  placeItems: "center",
                  background: `${item.color}20`,
                  border: `1px solid ${item.color}70`,
                  fontSize: "25px"
                }}>
                  {item.icon}
                </span>

                <div style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  gap: "5px"
                }}>
                  <strong style={{
                    fontSize: "13px",
                    lineHeight: 1.4
                  }}>
                    {item.name}
                  </strong>

                  <span style={{
                    color: "#d8b56c",
                    fontSize: "18px"
                  }}>
                    →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}


    
      {activeSection === "Overview" && (
        <section>
          <div style={{
            ...cardStyle,
            padding: "22px",
            marginBottom: "20px",
            background: "linear-gradient(125deg, #203d61, #101b2e)",
            border: "1px solid rgba(226,190,117,0.4)"
          }}>
            <p style={{
              color: "#e8c982",
              fontSize: "10px",
              fontWeight: 800,
              letterSpacing: "2px",
              margin: "0 0 9px"
            }}>
              WESTERN BILL · PERFORMANCE
            </p>
            <h2 style={{
              color: "#ffffff",
              fontSize: "25px",
              margin: "0 0 7px"
            }}>
              Dashboard Overview
            </h2>
            <p style={{ ...mutedText, margin: 0 }}>
              Monitor customer accounts, transactions and transfer activity.
            </p>
          </div>

          {/* KEY STATISTICS */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
            gap: "13px",
            marginBottom: "20px"
          }}>
            <div style={{
              ...cardStyle,
              padding: "19px",
              borderTop: "3px solid #d8b56c"
            }}>
              <p style={mutedText}>Total Customers</p>
              <h2 style={{
                color: "#e4c47e",
                fontSize: "27px",
                margin: "10px 0 0"
              }}>
                {customers.length}
              </h2>
              <p style={{ ...mutedText, marginBottom: 0 }}>
                Registered accounts
              </p>
            </div>

            <div style={{
              ...cardStyle,
              padding: "19px",
              borderTop: "3px solid #69b8d8"
            }}>
              <p style={mutedText}>Total Demo Balances</p>
              <h2 style={{
                color: "#69b8d8",
                fontSize: "23px",
                margin: "10px 0 0",
                overflowWrap: "anywhere"
              }}>
                {formatAmount(totalBalance)}
              </h2>
              <p style={{ ...mutedText, marginBottom: 0 }}>
                Combined customer balances
              </p>
            </div>

            <div style={{
              ...cardStyle,
              padding: "19px",
              borderTop: "3px solid #e4c47e"
            }}>
              <p style={mutedText}>Pending Transfers</p>
              <h2 style={{
                color: "#e4c47e",
                fontSize: "27px",
                margin: "10px 0 0"
              }}>
                {pending}
              </h2>
              <p style={{ ...mutedText, marginBottom: 0 }}>
                Awaiting processing
              </p>
            </div>

            <div style={{
              ...cardStyle,
              padding: "19px",
              borderTop: "3px solid #a994e8"
            }}>
              <p style={mutedText}>Total Transactions</p>
              <h2 style={{
                color: "#bba9f2",
                fontSize: "27px",
                margin: "10px 0 0"
              }}>
                {transactions.length}
              </h2>
              <p style={{ ...mutedText, marginBottom: 0 }}>
                Recorded transactions
              </p>
            </div>
          </div>

          {/* TRANSFER SUMMARY */}
          <div style={{
            ...cardStyle,
            padding: "21px",
            marginBottom: "17px"
          }}>
            <h3 style={{
              color: "#e8c982",
              margin: "0 0 20px",
              fontSize: "17px"
            }}>
              Transfer Summary
            </h3>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,minmax(0,1fr))",
              gap: "10px"
            }}>
              <div style={{
                background: "rgba(228,196,126,0.09)",
                border: "1px solid rgba(228,196,126,0.22)",
                borderRadius: "13px",
                padding: "13px 9px"
              }}>
                <p style={mutedText}>Pending</p>
                <h2 style={{
                  color: "#e4c47e",
                  margin: "8px 0 0",
                  fontSize: "25px"
                }}>
                  {pending}
                </h2>
              </div>

              <div style={{
                background: "rgba(97,214,160,0.08)",
                border: "1px solid rgba(97,214,160,0.2)",
                borderRadius: "13px",
                padding: "13px 9px"
              }}>
                <p style={mutedText}>Approved</p>
                <h2 style={{
                  color: "#61d6a0",
                  margin: "8px 0 0",
                  fontSize: "25px"
                }}>
                  {approved}
                </h2>
              </div>

              <div style={{
                background: "rgba(255,135,147,0.08)",
                border: "1px solid rgba(255,135,147,0.2)",
                borderRadius: "13px",
                padding: "13px 9px"
              }}>
                <p style={mutedText}>Rejected</p>
                <h2 style={{
                  color: "#ff8793",
                  margin: "8px 0 0",
                  fontSize: "25px"
                }}>
                  {rejected}
                </h2>
              </div>
            </div>
          </div>

          {/* WEEKLY ACTIVITY */}
          <div style={{
            ...cardStyle,
            padding: "21px",
            marginBottom: "17px"
          }}>
            <h3 style={{
              color: "#e8c982",
              margin: "0 0 7px",
              fontSize: "17px"
            }}>
              Weekly Transaction Activity
            </h3>

            <p style={mutedText}>
              Transaction activity recorded throughout the week.
            </p>

            {weeklyActivity.map(item => (
              <div key={item.day} style={{
                display: "grid",
                gridTemplateColumns: "42px 1fr 30px",
                gap: "10px",
                alignItems: "center",
                margin: "15px 0"
              }}>
                <span style={mutedText}>{item.day}</span>

                <div style={{
                  height: "10px",
                  borderRadius: "10px",
                  background: "#263957",
                  overflow: "hidden"
                }}>
                  <div style={{
                    height: "100%",
                    width: `${maxWeeklyActivity > 0
                      ? (item.count / maxWeeklyActivity) * 100
                      : 0}%`,
                    background: "linear-gradient(90deg,#b88b39,#f0d28d)",
                    borderRadius: "10px",
                    transition: "width 0.4s ease"
                  }} />
                </div>

                <strong style={{
                  color: "#e8c982",
                  textAlign: "right"
                }}>
                  {item.count}
                </strong>
              </div>
            ))}
          </div>

          {/* RECENT TRANSACTIONS */}
          <div style={{
            ...cardStyle,
            padding: "21px"
          }}>
            <h3 style={{
              color: "#e8c982",
              margin: "0 0 17px",
              fontSize: "17px"
            }}>
              Recent Transactions
            </h3>

            {recentTransactions.length === 0 ? (
              <p style={mutedText}>No transactions yet.</p>
            ) : recentTransactions.map(transaction => (
              <div key={transaction.id} style={{
                padding: "14px 0",
                borderBottom: "1px solid #344967"
              }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "10px",
                  flexWrap: "wrap"
                }}>
                  <strong style={{
                    color: "#ffffff",
                    fontSize: "14px"
                  }}>
                    {transaction.description || transaction.transaction_type}
                  </strong>

                  <strong style={{
                    color: "#e8c982",
                    fontSize: "14px"
                  }}>
                    {formatAmount(Number(transaction.amount))}
                  </strong>
                </div>

                <p style={{ ...mutedText, margin: "7px 0 3px" }}>
                  {customerById(transaction.user_id)?.email || transaction.user_id}
                </p>

                <p style={{ ...mutedText, margin: 0 }}>
                  {formatDate(transaction.created_at)}
                </p>
              </div>
            ))}
          </div>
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
                  gap: "12px",
                  flexWrap: "wrap"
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
                      Status: <strong>{customer.account_status}</strong>
                    </p>
                    <h3 style={{ color: "#e4c47e" }}>
                      {formatAmount(Number(customer.balance))}
                    </h3>
                  </div>

                  <div style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "7px"
                  }}>
                    <button
                      style={buttonStyle}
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
                        ? "Deleting..." : "Delete Account"}
                    </button>

                    <button
                      style={goldButton}
                      onClick={() => {
                        setSelectedCustomer(customer);
                        setActiveSection("Messages");
                      }}
                    >
                      Message Customer
                    </button>
                  </div>
                </div>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
                  gap: "12px",
                  marginTop: "18px"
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
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
                  gap: "12px",
                  marginTop: "18px"
                }}>
                  <div>
                    <label style={mutedText}>
                      Per-Transaction Limit (USD)
                    </label>
                    <input
                      style={{ ...inputStyle, marginTop: "6px" }}
                      type="number"
                      min="0"
                      placeholder="Enter limit"
                      value={
                        transferLimits[customer.id] ??
                        String(customer.transfer_limit_per_transaction ?? "")
                      }
                      onChange={event =>
                        setTransferLimits(old => ({
                          ...old,
                          [customer.id]: event.target.value
                        }))
                      }
                    />
                  </div>

                  <div>
                    <label style={mutedText}>
                      Daily Transfer Limit (USD)
                    </label>
                    <input
                      style={{ ...inputStyle, marginTop: "6px" }}
                      type="number"
                      min="0"
                      placeholder="Enter limit"
                      value={
                        dailyLimits[customer.id] ??
                        String(customer.daily_transfer_limit ?? "")
                      }
                      onChange={event =>
                        setDailyLimits(old => ({
                          ...old,
                          [customer.id]: event.target.value
                        }))
                      }
                    />
                  </div>
                </div>

                <button
                  style={{
                    ...primaryButton,
                    width: "100%",
                    marginTop: "12px"
                  }}
                  disabled={savingLimits === customer.id}
                  onClick={() => saveCustomerLimits(customer)}
                >
                  {savingLimits === customer.id
                    ? "Saving..."
                    : "Save Transfer Limits"}
                </button>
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
                
                
<div style={{
  marginTop: "18px",
  padding: "14px",
  borderRadius: "12px",
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.12)"
}}>
  <h3>International Payment Tracking</h3>

  <label style={mutedText}>Processing Stage</label>
  <select
    style={{ ...inputStyle, marginTop: "6px" }}
    value={trackingStages[request.id] ?? request.tracking_stage ?? "Request Received"}
    onChange={event =>
      setTrackingStages(old => ({
        ...old,
        [request.id]: event.target.value
      }))
    }
  >
    <option>Request Received</option>
    <option>Under Review</option>
    <option>Processing</option>
    <option>Payment Sent</option>
    <option>Completed</option>
    <option>On Hold</option>
    <option>Failed</option>
  </select>

  <label style={mutedText}>Customer Update</label>
  <textarea
    style={{ ...inputStyle, marginTop: "6px", minHeight: "75px" }}
    placeholder="Write an update for the customer"
    value={trackingNotes[request.id] ?? request.tracking_note ?? ""}
    onChange={event =>
      setTrackingNotes(old => ({
        ...old,
        [request.id]: event.target.value
      }))
    }
  />

  <label style={mutedText}>Transfer Fee</label>
  <input
    style={{ ...inputStyle, marginTop: "6px" }}
    type="number"
    min="0"
    placeholder="Fee amount"
    value={trackingFees[request.id] ?? String(request.fee_amount ?? 0)}
    onChange={event =>
      setTrackingFees(old => ({
        ...old,
        [request.id]: event.target.value
      }))
    }
  />

  <label style={mutedText}>Exchange Rate</label>
  <input
    style={{ ...inputStyle, marginTop: "6px" }}
    type="number"
    min="0"
    step="any"
    placeholder="Exchange rate"
    value={trackingRates[request.id] ?? String(request.exchange_rate ?? "")}
    onChange={event =>
      setTrackingRates(old => ({
        ...old,
        [request.id]: event.target.value
      }))
    }
  />

  <label style={mutedText}>Estimated Delivery</label>
  <input
    style={{ ...inputStyle, marginTop: "6px" }}
    type="date"
    value={trackingDates[request.id] ?? request.estimated_delivery ?? ""}
    onChange={event =>
      setTrackingDates(old => ({
        ...old,
        [request.id]: event.target.value
      }))
    }
  />

  <button
    style={{ ...primaryButton, marginTop: "14px" }}
    onClick={() => saveTransferTracking(request)}
  >
    Save Tracking Update
  </button>
</div>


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
      {activeSection === "Bitcoin Payments" && (
        <section>
          <h2 style={sectionTitle}>Bitcoin Payment Requests</h2>

          <p style={mutedText}>
            Verify each transaction on the Bitcoin network before approving.
          </p>

          {bitcoinPayments.length === 0 ? (
            <div style={cardStyle}>No Bitcoin payment requests found.</div>
          ) : bitcoinPayments.map(payment => (
            <div
              key={payment.id}
              style={{ ...cardStyle, marginBottom: "14px" }}
            >
              <h3>Bitcoin Service Fee</h3>

              <p style={mutedText}>
                Customer: {customerById(payment.customer_id)?.email || payment.customer_id}
              </p>

              <p>
                Fee: <strong>{payment.currency} {payment.fee_amount}</strong>
              </p>

              <p style={{ overflowWrap: "anywhere" }}>
                Transaction ID: {payment.bitcoin_txid}
              </p>

              <p style={mutedText}>
                Bitcoin confirmations:{" "}
                <strong>
                  {bitcoinConfirmations[payment.id] || "Checking..."}
                </strong>
              </p>

              <a
                href={`https://mempool.space/tx/${encodeURIComponent(payment.bitcoin_txid)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  marginBottom: 14,
                  color: "#1769aa",
                  fontWeight: 700,
                  textDecoration: "underline"
                }}
              >
                View on Bitcoin Explorer
              </a>

              <p>Status: <strong>{payment.status}</strong></p>
              <p style={mutedText}>{formatDate(payment.created_at)}</p>

              {payment.status?.toUpperCase() === "PENDING" && (
                <div>
                  <button
                    style={primaryButton}
                    onClick={() => reviewBitcoinPayment(payment, "APPROVED")}
                  >
                    Approve
                  </button>

                  <button
                    style={dangerButton}
                    onClick={() => reviewBitcoinPayment(payment, "REJECTED")}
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

              {transaction.transaction_type === "credit" &&
                transaction.description === "Credited" && (
                  <button
                    style={{ ...goldButton, marginTop: "12px" }}
                    onClick={() => setSelectedReceipt(transaction)}
                  >
                    View Receipt
                  </button>
                )}
            </div>
          ))}
        </section>
      )}

      {activeSection === "Credit Receipts" && (
        <section>
          <h2 style={sectionTitle}>Credit Receipts</h2>
          <p style={mutedText}>
            All receipts generated when administrators credit customer balances.
          </p>

          {transactions.filter(
            transaction =>
              transaction.transaction_type === "credit" &&
              transaction.description === "Credited"
          ).length === 0 ? (
            <div style={cardStyle}>
              No credit receipts found.
            </div>
          ) : (
            transactions
              .filter(
                transaction =>
                  transaction.transaction_type === "credit" &&
                  transaction.description === "Credited"
              )
              .map(receipt => {
                const customer = customerById(receipt.user_id);

                return (
                  <div
                    key={receipt.id}
                    style={{
                      ...cardStyle,
                      marginBottom: "12px"
                    }}
                  >
                    <strong>Western Bill Credit Receipt</strong>

                    <p>
                      Customer:{" "}
                      {customer?.full_name ||
                        customer?.email ||
                        receipt.user_id}
                    </p>

                    <p>
                      Account Number:{" "}
                      {customer?.account_number || "Unavailable"}
                    </p>

                    <h3 style={{ color: "#d8b56c" }}>
                      {formatAmount(Number(receipt.amount))}
                    </h3>

                    <p style={mutedText}>
                      Date: {formatDate(receipt.created_at)}
                    </p>

                    <p style={mutedText}>
                      Reference: {receipt.id}
                    </p>

                    <button
                      style={{ ...goldButton, marginTop: "12px" }}
                      onClick={() => setSelectedReceipt(receipt)}
                    >
                      View Receipt
                    </button>
                  </div>
                );
              })
          )}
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
    {supportInboxView === "list" ? (
      <>
        <h2 style={sectionTitle}>Live Support</h2>
        <p style={mutedText}>
          Customer conversations. Select a customer to open the chat.
        </p>

        <div style={{ ...cardStyle, padding: "8px" }}>
          {supportTickets.length === 0 ? (
            <p style={{ ...mutedText, padding: "16px" }}>
              No customer conversations yet.
            </p>
          ) : supportTickets.map(ticket => {
            const customer = customerById(ticket.customer_id);
            const customerName =
              customer?.full_name || customer?.email || "Customer";

            return (
              <button
                key={ticket.id}
                onClick={() => {
                  setSelectedSupportTicket(ticket);
                  setSupportInboxView("chat");
                    setUnreadSupportCounts(old => ({
  ...old,
  [ticket.id]: 0
}));
                  setSupportMessages([]);
                  loadSupportMessages(ticket.id);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "13px",
                  width: "100%",
                  textAlign: "left",
                  padding: "14px 12px",
                  border: "none",
                  borderBottom: "1px solid #263957",
                  background: "transparent",
                  color: "#ffffff",
                  cursor: "pointer"
                }}
              >
                <div style={{
                  width: "46px",
                  height: "46px",
                  minWidth: "46px",
                  borderRadius: "50%",
                  background: "#1768d5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "19px",
                  fontWeight: 700
                }}>
                  {customerName.charAt(0).toUpperCase()}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "8px",
                    alignItems: "center"
                  }}>
                    <span style={{
  display: "flex",
  alignItems: "center",
  gap: "8px"
}}>
  <strong>{customerName}</strong>

<span style={{
  fontSize: "11px",
  color: onlineSupportCustomers.includes(ticket.customer_id)
    ? "#20b968"
    : "#9eacc2",
  marginLeft: "6px"
}}>
  {onlineSupportCustomers.includes(ticket.customer_id)
    ? "Online"
    : "Offline"}
</span>

  {(unreadSupportCounts[ticket.id] || 0) > 0 && (
    <span style={{
      background: "#20b968",
      color: "#ffffff",
      borderRadius: "20px",
      minWidth: "20px",
      height: "20px",
      padding: "0 6px",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "11px",
      fontWeight: 700
    }}>
      {unreadSupportCounts[ticket.id]}
    </span>
  )}
</span>
                    <small style={{ color: "#9eacc2" }}>
                      {formatDate(ticket.updated_at)}
                    </small>
                  </div>

                  <p style={{
                    margin: "5px 0",
                    color: "#c4cede",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  }}>
                    {ticket.subject}
                  </p>

                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "8px"
                  }}>
                    <small style={{ color: "#9eacc2" }}>
                      {ticket.category} · {ticket.priority}
                    </small>
                    <small style={{
                      color: ticket.status === "Resolved"
                        ? "#61d6a0" : "#e6bd70"
                    }}>
                      {ticket.status}
                    </small>
                  </div>
                </div>

                <span style={{ color: "#9eacc2", fontSize: "20px" }}>
                  ›
                </span>
              </button>
            );
          })}
        </div>
      </>
    ) : (
      <div style={{
        ...cardStyle,
        padding: "0",
        overflow: "hidden"
      }}>
        {selectedSupportTicket && (
          <>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "14px",
              background: "#132642",
              borderBottom: "1px solid #344967"
            }}>
              <button
                onClick={() => setSupportInboxView("list")}
                style={{
                  ...buttonStyle,
                  padding: "8px 12px"
                }}
              >
                ← Back
              </button>

              <div>
                <strong>
                  {customerById(selectedSupportTicket.customer_id)?.full_name ||
                    customerById(selectedSupportTicket.customer_id)?.email ||
                    "Customer"}
                </strong>
                <small style={{
                  display: "block",
                  color: "#b7c5d9"
                }}>
                  {selectedSupportTicket.subject}
                </small>
              </div>
            </div>

            <div style={{ padding: "14px" }}>
              <p style={mutedText}>
                Category: {selectedSupportTicket.category}
              </p>

              <p style={mutedText}>
                Opened: {formatDate(selectedSupportTicket.created_at)}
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
                background: "#172b47",
                borderRadius: "12px",
                marginBottom: "14px"
              }}>
                <strong>Customer's first message</strong>
                <p style={{
                  marginBottom: 0,
                  whiteSpace: "pre-wrap"
                }}>
                  {selectedSupportTicket.description}
                </p>
              </div>

              <h4>Messages</h4>

              <div style={{
                minHeight: "220px",
                maxHeight: "55vh",
                overflowY: "auto",
                padding: "12px",
                background: "#0c192d",
                borderRadius: "12px"
              }}>
                {supportMessages.length === 0 ? (
                  <p style={mutedText}>
                    No replies yet. You can send the first reply below.
                  </p>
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
                      padding: "11px 13px",
                      borderRadius: chat.sender_role === "admin"
                        ? "14px 14px 3px 14px"
                        : "14px 14px 14px 3px",
                      background: chat.sender_role === "admin"
                        ? "#1768d5" : "#263957",
                      color: "#ffffff"
                    }}>
                      <small style={{ color: "#d5ddec" }}>
                        {chat.sender_role === "admin" ? "You" : "Customer"}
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
                      minHeight: "90px",
                      resize: "vertical"
                    }}
                    placeholder="Type a message..."
                    value={supportReply}
                    onChange={event => setSupportReply(event.target.value)}
                  />

                  <button
                    style={primaryButton}
                    disabled={!supportReply.trim() || sendingSupportReply}
                    onClick={sendSupportReply}
                  >
                    {sendingSupportReply ? "Sending..." : "Send Message"}
                  </button>
                </div>
              ) : (
                <p style={mutedText}>
                  This conversation is resolved. Reopen it to reply.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    )}
  </section>
)}


      {activeSection === "Gift Card Redemptions" && (
        <section>
          <h2 style={sectionTitle}>Gift Card Management</h2>
          <GiftCardAdmin />
        </section>
      )}

      {activeSection === "Account Upgrades" && (
        <section>
          <AccountUpgradeAdmin />
        </section>
      )}
{activeSection === "Loans" && (
  <section>
    <LoansAdmin />
  </section>
)}

      {activeSection === "Card Management" && (
        <section>
          <h2 style={sectionTitle}>Card Management</h2>
          <CardManagement />
        </section>
      )}
{activeSection === "Identity Verification" && (
  <section>
    <IdentityVerificationAdmin />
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

      {selectedReceipt && (
        <div style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          background: "rgba(0,0,0,0.85)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          overflowY: "auto"
        }}>
          <style>{`
            @media print {
              body * { visibility: hidden !important; }
              .receipt-print-area,
              .receipt-print-area * { visibility: visible !important; }
              .receipt-print-area {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                background: white !important;
                color: black !important;
              }
              .receipt-actions { display: none !important; }
            }
          `}</style>

          <div className="receipt-print-area" style={{
            background: "#ffffff",
            color: "#17243a",
            width: "100%",
            maxWidth: "480px",
            borderRadius: "16px",
            padding: "26px",
            boxSizing: "border-box"
          }}>
            <div style={{ textAlign: "center", borderBottom: "1px solid #ddd", paddingBottom: "18px" }}>
              <h2 style={{ margin: 0, color: "#142b4a" }}>WESTERN BILL</h2>
              <p style={{ margin: "6px 0", color: "#9b793c" }}>OFFICIAL CREDIT RECEIPT</p>
              <strong style={{ color: "#16834b" }}>✓ COMPLETED</strong>
            </div>

            <h3 style={{ marginTop: "22px" }}>Customer Details</h3>
            <p><strong>Name:</strong> {customerById(selectedReceipt.user_id)?.full_name || "Not available"}</p>
            <p><strong>Email:</strong> {customerById(selectedReceipt.user_id)?.email || "Not available"}</p>
            <p><strong>Account Number:</strong> {customerById(selectedReceipt.user_id)?.account_number || "Not available"}</p>

            <hr style={{ border: 0, borderTop: "1px solid #ddd", margin: "18px 0" }} />

            <h3>Transaction Details</h3>
            <p><strong>Transaction:</strong> Balance credited</p>
            <p><strong>Amount:</strong> {formatAmount(Number(selectedReceipt.amount))}</p>
            <p><strong>Reference:</strong> {selectedReceipt.id}</p>
            <p><strong>Date:</strong> {formatDate(selectedReceipt.created_at)}</p>
            <p><strong>Status:</strong> Completed</p>

            <p style={{ textAlign: "center", color: "#777", marginTop: "26px", fontSize: "12px" }}>
              Thank you for banking with Western Bill.
            </p>

            <div className="receipt-actions" style={{
              display: "flex",
              gap: "10px",
              marginTop: "20px"
            }}>
              <button
                style={{ ...goldButton, flex: 1 }}
                onClick={() => window.print()}
              >
                Print / Save PDF
              </button>
              <button
                style={{ ...primaryButton, flex: 1 }}
                onClick={() => setSelectedReceipt(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
    