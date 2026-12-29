
import { useMemo, useState } from "react";
import { formatCurrency } from "./currency";

type Props = {
  transactions: any[];
  country?: string;
  exchangeRates: Record<string, number> | null;
  onNavigate: (page: string) => void;
};

export default function SmartAssistant({
  transactions,
  country,
  exchangeRates,
  onNavigate
}: Props) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<any[]>([
    {
      role: "assistant",
      text: "Welcome to Ask Western Bill. I can help you understand your recorded transactions and spending."
    }
  ]);

  const money = (amount: number) =>
    formatCurrency(amount, country, exchangeRates);

  const isCredit = (item: any) => {
    const type = String(item.transaction_type || "").toLowerCase();
    return ["credit", "deposit", "received"].some(word =>
      type.includes(word)
    );
  };

  const thisMonth = useMemo(() => {
    const now = new Date();
    return transactions.filter(item => {
      const date = new Date(item.created_at);
      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    });
  }, [transactions]);

  const income = thisMonth
    .filter(isCredit)
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const spending = thisMonth
    .filter((item: any) => !isCredit(item))
    .reduce((sum: number, item: any) =>
      sum + Number(item.amount || 0), 0);

  function answerQuestion(value: string) {
    const q = value.toLowerCase();
    let answer = "";

    if (q.includes("income") || q.includes("received")) {
      answer = `Your recorded incoming transactions this month total ${money(income)}.`;
    } else if (
      q.includes("spend") ||
      q.includes("spent") ||
      q.includes("expense")
    ) {
      answer = `Your recorded outgoing transactions this month total ${money(spending)}.`;
    } else if (
      q.includes("transaction") ||
      q.includes("history") ||
      q.includes("recent")
    ) {
      answer = `You have ${transactions.length} recorded transactions. Here are your latest five: ${transactions.slice(0, 5).map(item =>
        `${item.description || item.transaction_type || "Transaction"} (${money(Number(item.amount || 0))})`
      ).join("; ") || "No transactions recorded yet."}`;
    } else if (q.includes("balance")) {
      answer = "You can view your current available balance on your Western Bill dashboard.";
    } else if (q.includes("help")) {
      answer = "I can help with your recorded income, spending, transaction history and monthly activity. Choose one of the suggested questions below.";
    } else {
      answer = "I can currently answer questions about your recorded income, spending and transaction history. Try asking: How much did I spend this month?";
    }

    setMessages(previous => [
      ...previous,
      { role: "user", text: value },
      { role: "assistant", text: answer }
    ]);
    setQuestion("");
  }

  const suggestions = [
    "How much did I spend this month?",
    "How much did I receive this month?",
    "Show my recent transactions",
    "How many transactions do I have?"
  ];

  return (
    <div style={{
      maxWidth: 850,
      margin: "0 auto",
      padding: 15,
      color: "#17324D",
      minHeight: "80vh"
    }}>
      <div style={{
        background: "linear-gradient(135deg,#E5F3FF,#F5FAFF)",
        border: "1px solid #D7E9F8",
        borderRadius: 18,
        padding: 20,
        marginBottom: 18
      }}>
        <div style={{
          fontSize: 12,
          fontWeight: 800,
          color: "#287FBF",
          letterSpacing: 1
        }}>
          WESTERN BILL INTELLIGENCE
        </div>
        <h2 style={{ margin: "10px 0 6px", color: "#164A78" }}>
          Smart Assistant
        </h2>
        <p style={{ margin: 0, color: "#6F8499", fontSize: 13 }}>
          Your personal banking assistant.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(2,minmax(0,1fr))",
        gap: 10,
        marginBottom: 18
      }}>
        <div style={{
          background: "#fff",
          border: "1px solid #D7E9F8",
          borderRadius: 14,
          padding: 14
        }}>
          <div style={{ color: "#6F8499", fontSize: 12 }}>
            Money received this month
          </div>
          <strong style={{
            display: "block",
            marginTop: 9,
            color: "#16834B",
            fontSize: 17
          }}>
            {money(income)}
          </strong>
        </div>

        <div style={{
          background: "#fff",
          border: "1px solid #D7E9F8",
          borderRadius: 14,
          padding: 14
        }}>
          <div style={{ color: "#6F8499", fontSize: 12 }}>
            Money sent this month
          </div>
          <strong style={{
            display: "block",
            marginTop: 9,
            color: "#164A78",
            fontSize: 17
          }}>
            {money(spending)}
          </strong>
        </div>
      </div>

      <div style={{
        background: "#fff",
        border: "1px solid #D7E9F8",
        borderRadius: 16,
        padding: 15,
        marginBottom: 15
      }}>
        <h3 style={{ margin: "0 0 12px", color: "#164A78" }}>
          Ask Western Bill
        </h3>

        <div style={{
          minHeight: 170,
          maxHeight: 340,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: "5px 0"
        }}>
          {messages.map((message, index) => (
            <div key={index} style={{
              alignSelf: message.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "88%",
              padding: 12,
              borderRadius: 13,
              background: message.role === "user" ? "#287FBF" : "#EAF5FF",
              color: message.role === "user" ? "#fff" : "#17324D",
              fontSize: 13,
              lineHeight: 1.6,
              overflowWrap: "anywhere"
            }}>
              {message.text}
            </div>
          ))}
        </div>

        <form
          onSubmit={event => {
            event.preventDefault();
            if (question.trim()) answerQuestion(question.trim());
          }}
          style={{
            display: "flex",
            gap: 8,
            marginTop: 15
          }}
        >
          <input
            value={question}
            onChange={event => setQuestion(event.target.value)}
            placeholder="Ask about your banking activity..."
            style={{
              flex: 1,
              minWidth: 0,
              padding: 13,
              border: "1px solid #D7E9F8",
              borderRadius: 11,
              outline: "none",
              fontSize: 13
            }}
          />
          <button type="submit" style={{
            border: 0,
            borderRadius: 11,
            padding: "0 17px",
            background: "#287FBF",
            color: "#fff",
            fontWeight: 700
          }}>
            Send
          </button>
        </form>
      </div>

      <div style={{
        background: "#fff",
        border: "1px solid #D7E9F8",
        borderRadius: 15,
        padding: 15
      }}>
        <h3 style={{ margin: "0 0 12px", color: "#164A78" }}>
          Suggested questions
        </h3>

        {suggestions.map((item, index) => (
          <button
            key={index}
            onClick={() => answerQuestion(item)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: 12,
              marginTop: 8,
              border: "1px solid #D7E9F8",
              borderRadius: 10,
              background: "#F5FAFF",
              color: "#164A78",
              fontSize: 13,
              cursor: "pointer"
            }}
          >
            {item} →
          </button>
        ))}
      </div>

      <p style={{
        color: "#8193A5",
        fontSize: 11,
        lineHeight: 1.5,
        marginTop: 15
      }}>
        Information is calculated from transactions recorded in your Western Bill account. It is not a live bank statement or financial advice.
      </p>

      <button
        onClick={() => onNavigate("Home")}
        style={{
          width: "100%",
          padding: 13,
          marginTop: 8,
          border: "1px solid #B8DDF8",
          borderRadius: 11,
          background: "#E5F3FF",
          color: "#164A78",
          fontWeight: 700
        }}
      >
        Back to Dashboard
      </button>
    </div>
  );
}
