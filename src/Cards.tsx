
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type Props = {
  user: any;
  profile: any;
};

export default function Cards({ user, profile }: Props) {
  const [applications, setApplications] = useState<any[]>([]);
  const [cards, setCards] = useState<any[]>([]);
  const [design, setDesign] = useState("navy");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState(profile?.country || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showCodes, setShowCodes] = useState<Record<string, boolean>>({});

  async function loadCards() {
    const [applicationResult, cardResult] = await Promise.all([
      supabase
        .from("card_applications")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("customer_cards")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false })
    ]);

    if (applicationResult.error) {
      setMessage(applicationResult.error.message);
    } else {
      setApplications(applicationResult.data || []);
    }

    if (cardResult.error) {
      setMessage(cardResult.error.message);
    } else {
      setCards(cardResult.data || []);
    }
  }

  useEffect(() => {
    void loadCards();
  }, [user.id]);

  async function applyForCard(type: "virtual" | "physical") {
    if (type === "physical" && (!address.trim() || !city.trim() || !country.trim())) {
      setMessage("Enter your complete delivery address.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase
      .from("card_applications")
      .insert({
        customer_id: user.id,
        card_type: type,
        card_design: design,
        delivery_address: type === "physical" ? address.trim() : null,
        delivery_city: type === "physical" ? city.trim() : null,
        delivery_country: type === "physical" ? country.trim() : null,
        status: "pending"
      });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(
      type === "virtual"
        ? "Virtual card application submitted. Awaiting administrator approval."
        : "Physical card order submitted. Awaiting administrator approval."
    );

    await loadCards();
  }

  const designs: Record<string, { name: string; background: string; accent: string }> = {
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

  function CardFace({ card }: { card: any }) {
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
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <strong style={{
            color: style.accent,
            letterSpacing: 1.5
          }}>
            WESTERN BILL
          </strong>
          <span style={{ fontSize: 23 }}>▰</span>
        </div>

        <div style={{
          fontSize: 26,
          marginTop: 24,
          color: style.accent
        }}>
          ▦
        </div>

        <div style={{
          fontSize: 17,
          letterSpacing: 2,
          marginTop: 12
        }}>
          {card.card_number}
        </div>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 10,
          marginTop: 22,
          fontSize: 11
        }}>
          <div>
            <span style={{ color: "#d3d9e4" }}>CARDHOLDER</span>
            <strong style={{ display: "block", marginTop: 5 }}>
              {card.cardholder_name}
            </strong>
          </div>
          <div>
            <span style={{ color: "#d3d9e4" }}>EXPIRES</span>
            <strong style={{ display: "block", marginTop: 5 }}>
              {card.expiry_month}/{card.expiry_year}
            </strong>
          </div>
          <div>
            <span style={{ color: "#d3d9e4" }}>SECURITY CODE</span>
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
          {visible ? "Hide security code" : "Show security code"}
        </button>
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
      <h2 style={{ color: "#071b3a" }}>Western Bill Card Centre</h2>
      <p style={{ color: "#71809a", fontSize: 13 }}>
        Manage your virtual card and physical card orders.
      </p>

      {message && (
        <div style={{
          padding: 12,
          borderRadius: 12,
          background: "#edf3fc",
          marginBottom: 15,
          fontSize: 13
        }}>
          {message}
        </div>
      )}

      <h3>My Virtual Card</h3>

      {cards.filter(card => card.card_type === "virtual").length > 0 ? (
        cards
          .filter(card => card.card_type === "virtual")
          .map(card => (
            <div key={card.id} style={{ marginBottom: 15 }}>
              <CardFace card={card} />
              <p style={{ fontSize: 12, color: "#078c62" }}>
                Status: {card.status}
              </p>
            </div>
          ))
      ) : (
        <div style={{
          padding: 18,
          borderRadius: 16,
          background: "#f2f5fa",
          marginBottom: 12
        }}>
          <strong>Virtual card not yet issued</strong>
          <p style={{ fontSize: 12, color: "#71809a" }}>
            Apply below. Your card will appear here after administrator approval.
          </p>
        </div>
      )}

      <button
        disabled={loading || applications.some(
          item => item.card_type === "virtual" && item.status === "pending"
        ) || cards.some(item => item.card_type === "virtual" && item.status !== "revoked")}
        onClick={() => void applyForCard("virtual")}
        style={{
          width: "100%",
          padding: 14,
          border: 0,
          borderRadius: 12,
          background: "#0b3978",
          color: "#fff",
          fontWeight: 700,
          marginBottom: 25
        }}
      >
        Apply for Virtual Card
      </button>

      <h3>My Physical Card</h3>

      {cards.filter(card => card.card_type === "physical").length > 0 ? (
        cards
          .filter(card => card.card_type === "physical")
          .map(card => (
            <div key={card.id} style={{ marginBottom: 15 }}>
              <CardFace card={card} />
              <p style={{ fontSize: 12, color: "#078c62" }}>
                Status: {card.status}
              </p>
            </div>
          ))
      ) : (
        <div style={{
          padding: 18,
          borderRadius: 16,
          background: "#f2f5fa",
          marginBottom: 12
        }}>
          <strong>Physical card not yet issued</strong>
          <p style={{ fontSize: 12, color: "#71809a" }}>
            Choose a design and submit your physical card order.
          </p>
        </div>
      )}

      <h3>Choose Your Card Design</h3>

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

      <h3>Physical Card Delivery</h3>

      <input
        value={address}
        onChange={event => setAddress(event.target.value)}
        placeholder="Street address"
        style={fieldStyle}
      />

      <input
        value={city}
        onChange={event => setCity(event.target.value)}
        placeholder="City"
        style={fieldStyle}
      />

      <input
        value={country}
        onChange={event => setCountry(event.target.value)}
        placeholder="Country"
        style={fieldStyle}
      />

      <button
        disabled={loading || applications.some(
          item => item.card_type === "physical" && item.status === "pending"
        ) || cards.some(item => item.card_type === "physical" && item.status !== "revoked")}
        onClick={() => void applyForCard("physical")}
        style={{
          width: "100%",
          padding: 14,
          border: 0,
          borderRadius: 12,
          background: "#c49a45",
          color: "#071b3a",
          fontWeight: 800,
          marginTop: 8
        }}
      >
        {loading ? "Submitting..." : "Order Physical Card"}
      </button>

      <h3 style={{ marginTop: 28 }}>My Card Applications</h3>

      {applications.length === 0 ? (
        <p style={{ color: "#71809a", fontSize: 13 }}>
          You have not submitted any card applications.
        </p>
      ) : applications.map(item => (
  <div key={item.id} style={{
    padding: 14,
    border: "1px solid #e4eaf4",
    borderRadius: 12,
    marginBottom: 10
  }}>
    <strong>
      {item.card_type === "virtual" ? "Virtual Card" : "Physical Card"}
    </strong>

    <p style={{ fontSize: 12, color: "#71809a" }}>
      Design: {designs[item.card_design]?.name || item.card_design}
    </p>

    <strong style={{ fontSize: 12 }}>
      Status: {item.status.toUpperCase()}
    </strong>

    {item.card_type === "physical" && item.status === "approved" && (
      <div style={{
        marginTop: 12,
        padding: 12,
        background: "#f1f6fc",
        borderRadius: 10
      }}>
        <strong>Physical Card Delivery</strong>

        <p style={{ fontSize: 13, color: "#52647d" }}>
          Delivery Status: {(item.order_status || "pending").toUpperCase()}
        </p>

        {item.tracking_number && (
          <p style={{ fontSize: 13, color: "#52647d" }}>
            Tracking Number: {item.tracking_number}
          </p>
        )}

        {item.shipped_at && (
          <p style={{ fontSize: 12, color: "#71809a" }}>
            Shipped: {new Date(item.shipped_at).toLocaleDateString()}
          </p>
        )}

        {item.delivered_at && (
          <p style={{ fontSize: 12, color: "#62a88a" }}>
            Delivered: {new Date(item.delivered_at).toLocaleDateString()}
          </p>
        )}
      </div>
    )}
  </div>
))}
    </div>
  );
}

const fieldStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: 13,
  border: "1px solid #dce4ef",
  borderRadius: 11,
  marginBottom: 11,
  fontSize: 14
};
