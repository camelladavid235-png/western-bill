
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { formatCurrency } from "./currency";

type Props = {
  user: any;
  profile: any;
};

type Application = {
  id: string;
  customer_id: string;
  card_type: "virtual" | "physical";
  card_design: string;
  status: string;
  payment_method: string | null;
  payment_status: string;
  fee_amount_usd: number;
  payment_transaction_id?: string;
  order_status?: string;
  tracking_number?: string;
  shipped_at?: string;
  delivered_at?: string;
  created_at: string;
};

type Card = {
  id: string;
  application_id: string;
  customer_id: string;
  card_type: string;
  card_design: string;
  cardholder_name: string;
  card_number: string;
  expiry_month: string;
  expiry_year: string;
  security_code: string;
  status: string;
};

type BitcoinPayment = {
  id: string;
  application_id: string;
  bitcoin_txid: string | null;
  status: string;
};

const designs: Record<
  string,
  { name: string; background: string; accent: string }
> = {
  navy: {
    name: "Royal Navy",
    background: "linear-gradient(135deg,#071a38,#174b83)",
    accent: "#e5c477"
  },
  black: {
    name: "Midnight Black",
    background: "linear-gradient(135deg,#101114,#393b40)",
    accent: "#d9d9d9"
  },
  gold: {
    name: "Royal Gold",
    background: "linear-gradient(135deg,#57401c,#c49a45)",
    accent: "#fff0bd"
  }
};

export default function Cards({ user, profile }: Props) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [bitcoinPayments, setBitcoinPayments] = useState<BitcoinPayment[]>([]);
  const [portal, setPortal] = useState({
    virtual_enabled: true,
    physical_enabled: true
  });

  const [virtualFee, setVirtualFee] = useState(0);
  const [physicalFee, setPhysicalFee] = useState(0);

  const [design, setDesign] = useState("navy");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState(profile?.country || "Nigeria");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showCodes, setShowCodes] = useState<Record<string, boolean>>({});
  const [receipt, setReceipt] = useState<any>(null);

  async function loadCards() {
    if (!user?.id) return;

    const [
      applicationResult,
      cardResult,
      portalResult,
      feeResult,
      bitcoinResult
    ] = await Promise.all([
      supabase
        .from("card_applications")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false }),

      supabase
        .from("customer_cards")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false }),

      supabase
        .from("card_portal_access")
        .select("*")
        .eq("customer_id", user.id)
        .maybeSingle(),

      supabase
        .from("card_fee_settings")
        .select("*")
        .eq("id", true)
        .maybeSingle(),

      supabase
        .from("card_bitcoin_payments")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false })
    ]);

    if (applicationResult.error) {
      setMessage(applicationResult.error.message);
    } else {
      setApplications((applicationResult.data || []) as Application[]);
    }

    if (cardResult.error) {
      setMessage(cardResult.error.message);
    } else {
      setCards((cardResult.data || []) as Card[]);
    }

    if (portalResult.error) {
      setMessage(portalResult.error.message);
    } else if (portalResult.data) {
      setPortal({
        virtual_enabled: portalResult.data.virtual_enabled,
        physical_enabled: portalResult.data.physical_enabled
      });
    } else {
      setPortal({
        virtual_enabled: true,
        physical_enabled: true
      });
    }

    if (feeResult.error) {
      setMessage(feeResult.error.message);
    } else if (feeResult.data) {
      setVirtualFee(Number(feeResult.data.virtual_fee_usd || 0));
      setPhysicalFee(Number(feeResult.data.physical_fee_usd || 0));
    }

    if (bitcoinResult.error) {
      setMessage(bitcoinResult.error.message);
    } else {
      setBitcoinPayments((bitcoinResult.data || []) as BitcoinPayment[]);
    }
  }

  useEffect(() => {
    void loadCards();
  }, [user?.id]);

  async function createApplication(type: "virtual" | "physical") {
    if (
      type === "physical" &&
      (!address.trim() || !city.trim() || !country.trim())
    ) {
      setMessage("Please complete your physical card delivery address.");
      return;
    }

    if ((type === "virtual" ? virtualFee : physicalFee) <= 0) {
      setMessage("This card fee is not currently available.");
      return;
    }

    setLoading(true);
    setMessage("");
    setReceipt(null);

    const { data, error } = await supabase.rpc(
      "create_card_application",
      {
        p_card_type: type,
        p_card_design: design,
        p_delivery_address: type === "physical" ? address.trim() : null,
        p_delivery_city: type === "physical" ? city.trim() : null,
        p_delivery_country: type === "physical" ? country.trim() : null
      }
    );

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    const applicationId = data?.application_id;

    if (!applicationId) {
      setMessage("Unable to create your card application.");
      setLoading(false);
      return;
    }

    setReceipt({
      applicationId,
      fee: Number(data.fee_amount_usd),
      type,
      status: "Application created"
    });

    setMessage("Application created. Choose your payment method below.");
    await loadCards();
    setLoading(false);
  }

  async function payWithBalance(application: Application) {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.rpc(
      "pay_card_application_with_balance",
      {
        p_application_id: application.id
      }
    );

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    setReceipt({
      applicationId: application.id,
      fee: application.fee_amount_usd,
      type: application.card_type,
      status: "Balance payment successful",
      transactionId: data?.transaction_id
    });

    setMessage("Your card fee has been deducted successfully.");
    await loadCards();
    setLoading(false);
  }

  async function payWithBitcoin(application: Application) {
    setLoading(true);
    setMessage("");

    const { data: existing } = await supabase
      .from("card_bitcoin_payments")
      .select("id")
      .eq("application_id", application.id)
      .maybeSingle();

    if (existing) {
      setMessage("Your Bitcoin payment request already exists. Continue to the Bitcoin page to submit your TXID.");
    } else {
      const { error } = await supabase
        .from("card_bitcoin_payments")
        .insert({
          application_id: application.id,
          customer_id: user.id,
          fee_amount_usd: application.fee_amount_usd,
          currency: profile?.country || "USD",
          status: "pending"
        });

      if (error) {
        setMessage(error.message);
        setLoading(false);
        return;
      }
    }

    setLoading(false);
    window.dispatchEvent(
      new CustomEvent("western-bill-card-bitcoin", {
        detail: {
          applicationId: application.id,
          feeAmountUSD: application.fee_amount_usd
        }
      })
    );
    setMessage("Open the Bitcoin page from the next step to complete payment.");
  }

  const translations: Record<string, Record<string, string>> = {
    English: {
      title: "Western Bill Card Centre",
      subtitle: "Manage your virtual and physical cards.",
      virtual: "Virtual Card",
      physical: "Physical Card",
      design: "Choose Your Card Design",
      address: "Street address",
      city: "City",
      country: "Country",
      apply: "Apply for Virtual Card",
      order: "Order Physical Card",
      fee: "Service fee",
      balance: "Pay with Balance",
      bitcoin: "Pay with Service Fee (Bitcoin)",
      pending: "Pending",
      paid: "Paid",
      locked: "This application portal is currently locked.",
      noCard: "No card has been issued yet.",
      applications: "My Card Applications",
      transaction: "Transaction ID",
      show: "Show security code",
      hide: "Hide security code",
      delivery: "Physical Card Delivery",
      tracking: "Tracking Number",
      status: "Status",
      choose: "Choose payment method",
      success: "Payment successful"
    },
    Portuguese: {
      title: "Centro de Cartões Western Bill",
      subtitle: "Gerencie seus cartões virtuais e físicos.",
      virtual: "Cartão Virtual",
      physical: "Cartão Físico",
      design: "Escolha o design do cartão",
      address: "Endereço",
      city: "Cidade",
      country: "País",
      apply: "Solicitar Cartão Virtual",
      order: "Solicitar Cartão Físico",
      fee: "Taxa de serviço",
      balance: "Pagar com saldo",
      bitcoin: "Pagar com Bitcoin",
      pending: "Pendente",
      paid: "Pago",
      locked: "Este portal de solicitação está bloqueado.",
      noCard: "Nenhum cartão foi emitido ainda.",
      applications: "Minhas solicitações",
      transaction: "ID da transação",
      show: "Mostrar código de segurança",
      hide: "Ocultar código de segurança",
      delivery: "Entrega do cartão",
      tracking: "Código de rastreamento",
      status: "Status",
      choose: "Escolha o método de pagamento",
      success: "Pagamento realizado"
    },
    French: {
      title: "Centre de cartes Western Bill",
      subtitle: "Gérez vos cartes virtuelles et physiques.",
      virtual: "Carte virtuelle",
      physical: "Carte physique",
      design: "Choisissez le design de la carte",
      address: "Adresse",
      city: "Ville",
      country: "Pays",
      apply: "Demander une carte virtuelle",
      order: "Commander une carte physique",
      fee: "Frais de service",
      balance: "Payer avec le solde",
      bitcoin: "Payer avec Bitcoin",
      pending: "En attente",
      paid: "Payé",
      locked: "Ce portail de demande est verrouillé.",
      noCard: "Aucune carte n'a encore été émise.",
      applications: "Mes demandes de carte",
      transaction: "ID de transaction",
      show: "Afficher le code de sécurité",
      hide: "Masquer le code de sécurité",
      delivery: "Livraison de la carte",
      tracking: "Numéro de suivi",
      status: "Statut",
      choose: "Choisissez le mode de paiement",
      success: "Paiement réussi"
    },
    Spanish: {
      title: "Centro de tarjetas Western Bill",
      subtitle: "Administre sus tarjetas virtuales y físicas.",
      virtual: "Tarjeta virtual",
      physical: "Tarjeta física",
      design: "Elija el diseño de la tarjeta",
      address: "Dirección",
      city: "Ciudad",
      country: "País",
      apply: "Solicitar tarjeta virtual",
      order: "Solicitar tarjeta física",
      fee: "Tarifa de servicio",
      balance: "Pagar con saldo",
      bitcoin: "Pagar con Bitcoin",
      pending: "Pendiente",
      paid: "Pagado",
      locked: "Este portal de solicitudes está bloqueado.",
      noCard: "Todavía no se ha emitido ninguna tarjeta.",
      applications: "Mis solicitudes de tarjeta",
      transaction: "ID de transacción",
      show: "Mostrar código de seguridad",
      hide: "Ocultar código de seguridad",
      delivery: "Entrega de tarjeta",
      tracking: "Número de seguimiento",
      status: "Estado",
      choose: "Elija el método de pago",
      success: "Pago exitoso"
    }
  };

  const language = profile?.language || "English";
  const words = translations[language] || translations.English;

  function CardFace({ card }: { card: Card }) {
    const style = designs[card.card_design] || designs.navy;
    const visible = !!showCodes[card.id];

    return (
      <div style={{
        background: style.background,
        color: "#fff",
        borderRadius: 20,
        padding: 21,
        minHeight: 190,
        boxShadow: "0 12px 25px rgba(0,0,0,.2)",
        border: "1px solid rgba(229,196,119,.55)"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between"
        }}>
          <strong style={{ color: style.accent, letterSpacing: 1.5 }}>
            WESTERN BILL
          </strong>
          <span>▰</span>
        </div>

        <div style={{
          fontSize: 26,
          marginTop: 24,
          color: style.accent
        }}>▦</div>

        <div style={{
          fontSize: 17,
          letterSpacing: 2,
          marginTop: 12
        }}>{card.card_number}</div>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 8,
          marginTop: 22,
          fontSize: 10
        }}>
          <div>
            <span>CARDHOLDER</span>
            <strong style={{ display: "block", marginTop: 5 }}>
              {card.cardholder_name}
            </strong>
          </div>
          <div>
            <span>EXPIRES</span>
            <strong style={{ display: "block", marginTop: 5 }}>
              {card.expiry_month}/{card.expiry_year}
            </strong>
          </div>
          <div>
            <span>SECURITY CODE</span>
            <strong style={{ display: "block", marginTop: 5 }}>
              {visible ? card.security_code : "•••"}
            </strong>
          </div>
        </div>

        <button
          onClick={() => setShowCodes(previous => ({
            ...previous,
            [card.id]: !previous[card.id]
          }))}
          style={{
            marginTop: 15,
            border: "1px solid rgba(255,255,255,.4)",
            background: "rgba(255,255,255,.12)",
            color: "#fff",
            padding: "7px 12px",
            borderRadius: 9
          }}
        >
          {visible ? words.hide : words.show}
        </button>
      </div>
    );
  }

  function ApplicationPayment({ item }: { item: Application }) {
    const bitcoinPayment = bitcoinPayments.find(
      payment => payment.application_id === item.id
    );

    if (item.status !== "pending") return null;

    if (item.payment_status === "paid") {
      return (
        <div style={noticeStyle}>
          <strong>{words.paid}</strong>
          <p>
            {words.transaction}: {item.payment_transaction_id || "—"}
          </p>
          <p>Your application is awaiting approval.</p>
        </div>
      );
    }

    if (item.payment_status === "payment_rejected") {
      return (
        <div style={noticeStyle}>
          Bitcoin payment was rejected. Please contact support.
        </div>
      );
    }

    return (
      <div style={{
        ...noticeStyle,
        marginTop: 12
      }}>
        <strong>{words.choose}</strong>
        <p>
          {words.fee}: {formatCurrency(
            Number(item.fee_amount_usd || 0),
            profile?.country,
            null
          )}
        </p>

        <button
          disabled={loading || item.payment_status !== "unpaid"}
          onClick={() => void payWithBalance(item)}
          style={primaryButton}
        >
          {words.balance}
        </button>

        <button
          disabled={loading}
          onClick={() => void payWithBitcoin(item)}
          style={secondaryButton}
        >
          {words.bitcoin}
        </button>

        {bitcoinPayment && (
          <p style={{ fontSize: 12 }}>
            Bitcoin payment status: {bitcoinPayment.status.toUpperCase()}
          </p>
        )}
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: 650,
      margin: "auto",
      padding: "10px 14px 35px",
      color: "#102448"
    }}>
      <h2 style={{ color: "#071b3a" }}>{words.title}</h2>
      <p style={{ color: "#71809a", fontSize: 13 }}>
        {words.subtitle}
      </p>

      {message && <div style={noticeStyle}>{message}</div>}

      {receipt && (
        <div style={{
          ...noticeStyle,
          border: "1px solid #d8b56c",
          background: "#fffaf0"
        }}>
          <strong>WESTERN BILL • CARD RECEIPT</strong>
          <p>{receipt.status}</p>
          <p>Application ID: {receipt.applicationId}</p>
          {receipt.transactionId && (
            <p>{words.transaction}: {receipt.transactionId}</p>
          )}
        </div>
      )}

      <h3>{words.virtual}</h3>

      {cards.filter(card => card.card_type === "virtual").length ? (
        cards.filter(card => card.card_type === "virtual").map(card => (
          <div key={card.id} style={{ marginBottom: 15 }}>
            <CardFace card={card} />
            <p>{words.status}: {card.status.toUpperCase()}</p>
          </div>
        ))
      ) : (
        <div style={noticeStyle}>{words.noCard}</div>
      )}

      {!portal.virtual_enabled && (
        <p style={{ color: "#9b6a20" }}>{words.locked}</p>
      )}

      <p>{words.fee}: {formatCurrency(virtualFee, profile?.country, null)}</p>

      <button
        disabled={
          loading ||
          !portal.virtual_enabled ||
          applications.some(item => item.card_type === "virtual" && item.status === "pending") ||
          cards.some(item => item.card_type === "virtual" && item.status !== "revoked")
        }
        onClick={() => void createApplication("virtual")}
        style={primaryButton}
      >
        {loading ? "Please wait..." : words.apply}
      </button>

      <h3 style={{ marginTop: 28 }}>{words.physical}</h3>

      {cards.filter(card => card.card_type === "physical").length ? (
        cards.filter(card => card.card_type === "physical").map(card => (
          <div key={card.id} style={{ marginBottom: 15 }}>
            <CardFace card={card} />
            <p>{words.status}: {card.status.toUpperCase()}</p>
          </div>
        ))
      ) : (
        <div style={noticeStyle}>{words.noCard}</div>
      )}

      {!portal.physical_enabled && (
        <p style={{ color: "#9b6a20" }}>{words.locked}</p>
      )}

      <p>{words.fee}: {formatCurrency(physicalFee, profile?.country, null)}</p>

      <h3>{words.design}</h3>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,minmax(0,1fr))",
        gap: 8,
        marginBottom: 18
      }}>
        {Object.entries(designs).map(([key, item]) => (
          <button
            key={key}
            onClick={() => setDesign(key)}
            style={{
              padding: 12,
              borderRadius: 12,
              border: design === key ? "2px solid #c49a45" : "1px solid #dce4ef",
              background: item.background,
              color: "#fff",
              fontSize: 11,
              fontWeight: 700
            }}
          >
            {item.name}
          </button>
        ))}
      </div>

      <h3>{words.delivery}</h3>

      <input
        value={address}
        onChange={event => setAddress(event.target.value)}
        placeholder={words.address}
        style={fieldStyle}
      />

      <input
        value={city}
        onChange={event => setCity(event.target.value)}
        placeholder={words.city}
        style={fieldStyle}
      />

      <input
        value={country}
        onChange={event => setCountry(event.target.value)}
        placeholder={words.country}
        style={fieldStyle}
      />

      <button
        disabled={
          loading ||
          !portal.physical_enabled ||
          applications.some(item => item.card_type === "physical" && item.status === "pending") ||
          cards.some(item => item.card_type === "physical" && item.status !== "revoked")
        }
        onClick={() => void createApplication("physical")}
        style={{
          ...primaryButton,
          background: "#c49a45",
          color: "#071b3a"
        }}
      >
        {loading ? "Please wait..." : words.order}
      </button>

      <h3 style={{ marginTop: 28 }}>{words.applications}</h3>

      {applications.map(item => (
        <div key={item.id} style={{
          padding: 14,
          border: "1px solid #e4eaf4",
          borderRadius: 12,
          marginBottom: 10
        }}>
          <strong>
            {item.card_type === "virtual" ? words.virtual : words.physical}
          </strong>

          <p style={{ fontSize: 12, color: "#71809a" }}>
            Design: {designs[item.card_design]?.name || item.card_design}
          </p>

          <strong style={{ fontSize: 12 }}>
            {words.status}: {item.status.toUpperCase()}
          </strong>

          <ApplicationPayment item={item} />

          {item.card_type === "physical" && item.status === "approved" && (
            <div style={noticeStyle}>
              <strong>{words.delivery}</strong>
              <p>
                Delivery: {(item.order_status || "pending").toUpperCase()}
              </p>
              {item.tracking_number && (
                <p>{words.tracking}: {item.tracking_number}</p>
              )}
              {item.shipped_at && (
                <p>Shipped: {new Date(item.shipped_at).toLocaleDateString()}</p>
              )}
              {item.delivered_at && (
                <p>Delivered: {new Date(item.delivered_at).toLocaleDateString()}</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

const noticeStyle: React.CSSProperties = {
  padding: 13,
  borderRadius: 12,
  background: "#f2f5fa",
  border: "1px solid #e1e7f0",
  marginBottom: 14,
  fontSize: 13
};

const primaryButton: React.CSSProperties = {
  width: "100%",
  padding: 14,
  border: 0,
  borderRadius: 12,
  background: "#0b3978",
  color: "#fff",
  fontWeight: 700,
  marginBottom: 10,
  cursor: "pointer"
};

const secondaryButton: React.CSSProperties = {
  ...primaryButton,
  background: "#c49a45",
  color: "#071b3a"
};

const fieldStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: 13,
  border: "1px solid #dce4ef",
  borderRadius: 11,
  marginBottom: 11,
  fontSize: 14
};
