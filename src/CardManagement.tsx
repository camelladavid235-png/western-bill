
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type CardApplication = {
  id: string;
  customer_id: string;
  card_type: "virtual" | "physical";
  card_design: string;
  delivery_address?: string;
  delivery_city?: string;
  delivery_country?: string;
  status: string;
  created_at: string;
  order_status?: string;
  tracking_number?: string;
  shipped_at?: string;
  delivered_at?: string;
  payment_method?: string;
  payment_status?: string;
  fee_amount_usd?: number;
  payment_transaction_id?: string;
  fee_refunded_at?: string;
};

type Customer = {
  id: string;
  full_name: string;
  email?: string;
  account_number?: string;
  country?: string;
};

type BitcoinPayment = {
  id: string;
  application_id: string;
  customer_id: string;
  fee_amount_usd: number;
  currency: string;
  bitcoin_txid: string | null;
  status: string;
  created_at: string;
};

type PortalAccess = {
  customer_id: string;
  virtual_enabled: boolean;
  physical_enabled: boolean;
};

export default function CardManagement() {
  const [applications, setApplications] = useState<CardApplication[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [bitcoinPayments, setBitcoinPayments] = useState<BitcoinPayment[]>([]);
  const [portalAccess, setPortalAccess] = useState<PortalAccess[]>([]);

  const [virtualFee, setVirtualFee] = useState("0");
  const [physicalFee, setPhysicalFee] = useState("0");

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);

    const [
      applicationResult,
      customerResult,
      bitcoinResult,
      portalResult,
      feeResult
    ] = await Promise.all([
      supabase
        .from("card_applications")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("profiles")
        .select("id,full_name,email,account_number,country")
        .order("created_at", { ascending: false }),

      supabase
        .from("card_bitcoin_payments")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("card_portal_access")
        .select("*"),

      supabase
        .from("card_fee_settings")
        .select("*")
        .eq("id", true)
        .maybeSingle()
    ]);

    if (applicationResult.error) {
      setMessage(applicationResult.error.message);
    } else {
      setApplications((applicationResult.data || []) as CardApplication[]);
    }

    if (customerResult.error) {
      setMessage(customerResult.error.message);
    } else {
      setCustomers((customerResult.data || []) as Customer[]);
    }

    if (bitcoinResult.error) {
      setMessage(bitcoinResult.error.message);
    } else {
      setBitcoinPayments((bitcoinResult.data || []) as BitcoinPayment[]);
    }

    if (portalResult.error) {
      setMessage(portalResult.error.message);
    } else {
      setPortalAccess((portalResult.data || []) as PortalAccess[]);
    }

    if (feeResult.error) {
      setMessage(feeResult.error.message);
    } else if (feeResult.data) {
      setVirtualFee(String(feeResult.data.virtual_fee_usd));
      setPhysicalFee(String(feeResult.data.physical_fee_usd));
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function saveFees() {
    const virtual = Number(virtualFee);
    const physical = Number(physicalFee);

    if (
      !Number.isFinite(virtual) ||
      !Number.isFinite(physical) ||
      virtual < 0 ||
      physical < 0
    ) {
      setMessage("Enter valid card fees.");
      return;
    }

    setProcessing("fees");
    setMessage("");

    const { error } = await supabase
      .from("card_fee_settings")
      .upsert({
        id: true,
        virtual_fee_usd: virtual,
        physical_fee_usd: physical,
        updated_at: new Date().toISOString()
      });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Card fees saved successfully.");
      await loadData();
    }

    setProcessing(null);
  }

  function getPortal(customerId: string): PortalAccess {
    return portalAccess.find(
      item => item.customer_id === customerId
    ) || {
      customer_id: customerId,
      virtual_enabled: true,
      physical_enabled: true
    };
  }

  async function setPortal(
    customerId: string,
    cardType: "virtual" | "physical",
    enabled: boolean
  ) {
    setProcessing(customerId);
    setMessage("");

    const current = getPortal(customerId);

    const updates = {
      customer_id: customerId,
      virtual_enabled:
        cardType === "virtual"
          ? enabled
          : current.virtual_enabled,
      physical_enabled:
        cardType === "physical"
          ? enabled
          : current.physical_enabled,
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase
      .from("card_portal_access")
      .upsert(updates, { onConflict: "customer_id" });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(
        `${cardType === "virtual" ? "Virtual" : "Physical"} card portal ${
          enabled ? "unlocked" : "locked"
        } successfully.`
      );
      await loadData();
    }

    setProcessing(null);
  }

  async function reviewBitcoinPayment(
    payment: BitcoinPayment,
    decision: "verified" | "rejected"
  ) {
    setProcessing(payment.id);
    setMessage("");

    const { error } = await supabase
      .from("card_bitcoin_payments")
      .update({
        status: decision,
        reviewed_at: new Date().toISOString()
      })
      .eq("id", payment.id);

    if (error) {
      setMessage(error.message);
      setProcessing(null);
      return;
    }

    const { error: applicationError } = await supabase
      .from("card_applications")
      .update({
        payment_status:
          decision === "verified" ? "paid" : "payment_rejected",
        payment_method: "bitcoin",
        updated_at: new Date().toISOString()
      })
      .eq("id", payment.application_id);

    if (applicationError) {
      setMessage(applicationError.message);
    } else {
      setMessage(
        decision === "verified"
          ? "Bitcoin payment verified successfully."
          : "Bitcoin payment rejected."
      );
    }

    await loadData();
    setProcessing(null);
  }

  async function approveApplication(application: CardApplication) {
    if (application.payment_status !== "paid") {
      setMessage("Verify the card payment before approving this application.");
      return;
    }

    setProcessing(application.id);
    setMessage("");

    const { data: existingCard, error: existingError } = await supabase
      .from("customer_cards")
      .select("id")
      .eq("application_id", application.id)
      .maybeSingle();

    if (existingError) {
      setMessage(existingError.message);
      setProcessing(null);
      return;
    }

    if (existingCard) {
      setMessage("A card has already been issued for this application.");
      setProcessing(null);
      return;
    }

    const customer = customers.find(
      item => item.id === application.customer_id
    );

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", application.customer_id)
      .single();

    if (profileError) {
      setMessage(profileError.message);
      setProcessing(null);
      return;
    }

    const now = new Date();
    const expiryMonth = String(now.getMonth() + 1).padStart(2, "0");
    const expiryYear = String(now.getFullYear() + 5).slice(-2);

    const cardNumber =
      "4" +
      Array.from({ length: 15 }, () =>
        Math.floor(Math.random() * 10)
      ).join("");

    const securityCode = String(
      Math.floor(100 + Math.random() * 900)
    );

    const { error: cardError } = await supabase
      .from("customer_cards")
      .insert({
        application_id: application.id,
        customer_id: application.customer_id,
        card_type: application.card_type,
        card_design: application.card_design,
        cardholder_name:
          profile.full_name || customer?.full_name || "WESTERN BILL",
        card_number: cardNumber,
        expiry_month: expiryMonth,
        expiry_year: expiryYear,
        security_code: securityCode,
        status: "active"
      });

    if (cardError) {
      setMessage(cardError.message);
      setProcessing(null);
      return;
    }

    const { error: updateError } = await supabase
      .from("card_applications")
      .update({
        status: "approved",
        updated_at: new Date().toISOString()
      })
      .eq("id", application.id);

    if (updateError) {
      setMessage(
        "Card was created, but the application status could not be updated: " +
          updateError.message
      );
    } else {
      setMessage("Card application approved and card issued successfully.");
    }

    await loadData();
    setProcessing(null);
  }

  async function rejectApplication(application: CardApplication) {
    setProcessing(application.id);
    setMessage("");

    const { data, error } = await supabase.rpc(
      "reject_card_application_with_refund",
      {
        p_application_id: application.id
      }
    );

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(
        data?.refunded
          ? "Application rejected. The customer's balance has been refunded."
          : "Card application rejected."
      );
    }

    await loadData();
    setProcessing(null);
  }

  async function updateDelivery(
    application: CardApplication,
    orderStatus: string,
    trackingNumber: string
  ) {
    setProcessing(application.id);
    setMessage("");

    const updates: Record<string, any> = {
      order_status: orderStatus,
      tracking_number: trackingNumber,
      updated_at: new Date().toISOString()
    };

    if (orderStatus === "shipped") {
      updates.shipped_at = new Date().toISOString();
    }

    if (orderStatus === "delivered") {
      updates.delivered_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("card_applications")
      .update(updates)
      .eq("id", application.id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Card delivery information updated.");
      await loadData();
    }

    setProcessing(null);
  }

  function customerName(customerId: string) {
    return (
      customers.find(item => item.id === customerId)?.full_name ||
      "Customer"
    );
  }

  function paymentFor(applicationId: string) {
    return bitcoinPayments.find(
      item => item.application_id === applicationId
    );
  }

  return (
    <div style={{
  padding: 20,
  maxWidth: 1100,
  margin: "0 auto",
  color: "#0f172a"
}}>
      <h2>ATM Card Management</h2>
      <p style={{ color: "#64748b" }}>
        Manage card fees, customer access, applications and Bitcoin payments.
      </p>

      {message && (
        <div
          style={{
            padding: 12,
            marginBottom: 16,
            borderRadius: 10,
            background: "#eff6ff",
            color: "#1e40af"
          }}
        >
          {message}
        </div>
      )}

      <section
        style={{
          background: "#fff",
          padding: 20,
          borderRadius: 14,
          marginBottom: 20,
          border: "1px solid #e2e8f0"
        }}
      >
        <h3>Card Fees (USD)</h3>

        <label>Virtual Card Fee</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={virtualFee}
          onChange={e => setVirtualFee(e.target.value)}
          style={inputStyle}
        />

        <label>Physical Card Fee</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={physicalFee}
          onChange={e => setPhysicalFee(e.target.value)}
          style={inputStyle}
        />

        <button
          onClick={saveFees}
          disabled={processing === "fees"}
          style={buttonStyle}
        >
          {processing === "fees" ? "Saving..." : "Save Card Fees"}
        </button>
      </section>

      <section
        style={{
          background: "#fff",
          padding: 20,
          borderRadius: 14,
          marginBottom: 20,
          border: "1px solid #e2e8f0"
        }}
      >
        <h3>Customer Card Portal Access</h3>
        <p>Unlock a card type when a customer is allowed to apply again.</p>

        {customers.map(customer => {
          const access = getPortal(customer.id);

          return (
            <div
              key={customer.id}
              style={{
                padding: 14,
                borderBottom: "1px solid #e2e8f0"
              }}
            >
              <strong>{customer.full_name || "Customer"}</strong>
              <p style={{ margin: "5px 0", color: "#64748b" }}>
                {customer.email || customer.account_number || customer.id}
              </p>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  onClick={() =>
                    setPortal(customer.id, "virtual", !access.virtual_enabled)
                  }
                  disabled={processing === customer.id}
                  style={buttonStyle}
                >
                  Virtual: {access.virtual_enabled ? "Unlocked" : "Locked"}
                </button>

                <button
                  onClick={() =>
                    setPortal(customer.id, "physical", !access.physical_enabled)
                  }
                  disabled={processing === customer.id}
                  style={buttonStyle}
                >
                  Physical: {access.physical_enabled ? "Unlocked" : "Locked"}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      <section
        style={{
          background: "#fff",
          padding: 20,
          borderRadius: 14,
          marginBottom: 20,
          border: "1px solid #e2e8f0"
        }}
      >
        <h3>Bitcoin Card Fee Payments</h3>

        {bitcoinPayments.length === 0 && <p>No Bitcoin card payments yet.</p>}

        {bitcoinPayments.map(payment => (
          <div
            key={payment.id}
            style={{
              padding: 14,
              borderBottom: "1px solid #e2e8f0"
            }}
          >
            <strong>{customerName(payment.customer_id)}</strong>
            <p>Fee: ${Number(payment.fee_amount_usd).toFixed(2)} USD</p>
            <p>Status: {payment.status}</p>
            <p style={{ overflowWrap: "anywhere" }}>
              TXID: {payment.bitcoin_txid || "Not submitted"}
            </p>
            <p>Application: {payment.application_id}</p>

            {payment.status.toLowerCase() === "pending" && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  onClick={() => reviewBitcoinPayment(payment, "verified")}
                  disabled={processing === payment.id}
                  style={buttonStyle}
                >
                  Verify Payment
                </button>

                <button
                  onClick={() => reviewBitcoinPayment(payment, "rejected")}
                  disabled={processing === payment.id}
                  style={dangerButtonStyle}
                >
                  Reject Payment
                </button>
              </div>
            )}
          </div>
        ))}
      </section>

      <section
        style={{
          background: "#fff",
          padding: 20,
          borderRadius: 14,
          border: "1px solid #e2e8f0"
        }}
      >
        <h3>Card Applications</h3>

        {loading && <p>Loading card applications...</p>}

        {!loading && applications.length === 0 && (
          <p>No card applications found.</p>
        )}

        {applications.map(application => {
          const payment = paymentFor(application.id);

          return (
            <div
              key={application.id}
              style={{
                padding: 16,
                marginBottom: 14,
                border: "1px solid #e2e8f0",
                borderRadius: 12
              }}
            >
              <h4 style={{ margin: "0 0 8px" }}>
                {customerName(application.customer_id)}
              </h4>

              <p>Card type: {application.card_type}</p>
              <p>Design: {application.card_design}</p>
              <p>Application status: {application.status}</p>
              <p>Payment method: {application.payment_method || "Not selected"}</p>
              <p>Payment status: {application.payment_status || "unpaid"}</p>

              {application.fee_amount_usd !== undefined && (
                <p>
                  Fee: ${Number(application.fee_amount_usd).toFixed(2)} USD
                </p>
              )}

              {payment?.bitcoin_txid && (
                <p style={{ overflowWrap: "anywhere" }}>
                  Bitcoin TXID: {payment.bitcoin_txid}
                </p>
              )}

              {application.delivery_address && (
                <p>
                  Delivery: {application.delivery_address},{" "}
                  {application.delivery_city},{" "}
                  {application.delivery_country}
                </p>
              )}

              {application.status === "pending" && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    onClick={() => approveApplication(application)}
                    disabled={
                      processing === application.id ||
                      application.payment_status !== "paid"
                    }
                    style={buttonStyle}
                  >
                    Approve & Issue Card
                  </button>

                  <button
                    onClick={() => rejectApplication(application)}
                    disabled={processing === application.id}
                    style={dangerButtonStyle}
                  >
                    Reject Application
                  </button>
                </div>
              )}

              {application.status === "approved" && (
                <div style={{ marginTop: 14 }}>
                  <h4>Physical Card Delivery</h4>

                  <input
                    id={`tracking-${application.id}`}
                    placeholder="Tracking number"
                    defaultValue={application.tracking_number || ""}
                    style={inputStyle}
                  />

                  <select
                    id={`delivery-${application.id}`}
                    defaultValue={application.order_status || "processing"}
                    style={inputStyle}
                  >
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>

                  <button
                    onClick={() => {
                      const tracking = (
                        document.getElementById(
                          `tracking-${application.id}`
                        ) as HTMLInputElement
                      )?.value || "";

                      const status = (
                        document.getElementById(
                          `delivery-${application.id}`
                        ) as HTMLSelectElement
                      )?.value || "processing";

                      void updateDelivery(application, status, tracking);
                    }}
                    disabled={processing === application.id}
                    style={buttonStyle}
                  >
                    Save Delivery Update
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: 12,
  margin: "8px 0 14px",
  borderRadius: 8,
  border: "1px solid #cbd5e1",
  background: "#fff",
  color: "#0f172a"
};

const buttonStyle: React.CSSProperties = {
  padding: "10px 16px",
  border: "none",
  borderRadius: 8,
  background: "#102b50",
  color: "#fff",
  fontWeight: 600,
  cursor: "pointer"
};

const dangerButtonStyle: React.CSSProperties = {
  ...buttonStyle,
  background: "#b91c1c"
};
