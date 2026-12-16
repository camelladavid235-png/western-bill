
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { t } from "./translations";

type Props = {
  profile: any;
  language?: string;
  onNavigate: (page: string) => void;
  onRefresh?: () => void;
};

export default function RequestMoney({
  profile,
  language = "English",
  onNavigate,
  onRefresh
}: Props) {
  const tr = (key: string) => t(language, key);

  const words: Record<string, Record<string, string>> = {
    English: {
      intro: "Request payments from other Western Bill customers.",
      create: "Create a Request",
      customerAccount: "Customer Account Number",
      accountPlaceholder: "Enter Western Bill account number",
      amountPlaceholder: "Enter amount in USD",
      descriptionPlaceholder: "What is this payment for?",
      sending: "Sending Request...",
      sendMoney: "Send Money Request",
      loading: "Loading requests...",
      noIncoming: "No incoming requests yet.",
      noOutgoing: "You haven't sent any requests yet.",
      refreshing: "Refreshing...",
      refresh: "Refresh Requests",
      incomingTitle: "Payment requested from you",
      outgoingTitle: "You requested",
      processing: "Processing...",
      payNow: "Pay Now",
      decline: "Decline Request",
      cancel: "Cancel Request",
      pending: "Pending",
      paid: "Paid",
      declined: "Declined",
      cancelled: "Cancelled",
      validDetails: "Enter a valid account number and amount.",
      profileMissing: "Your account profile could not be loaded.",
      accountNotFound: "Western Bill account was not found.",
      selfRequest: "You cannot request money from yourself.",
      inactive: "This customer account is not active.",
      requestSuccess: "Money request sent successfully.",
      paymentSuccess: "Payment completed successfully.",
      declineSuccess: "Payment request declined.",
      cancelSuccess: "Payment request cancelled.",
      loadError: "Unable to load money requests.",
      sendError: "Unable to send money request.",
      paymentError: "Unable to complete payment.",
      updateError: "Unable to update request."
    },
    Portuguese: {
      intro: "Solicite pagamentos a outros clientes Western Bill.",
      create: "Criar solicitação",
      customerAccount: "Número da conta do cliente",
      accountPlaceholder: "Digite o número da conta Western Bill",
      amountPlaceholder: "Digite o valor em USD",
      descriptionPlaceholder: "Para que serve este pagamento?",
      sending: "Enviando solicitação...",
      sendMoney: "Solicitar dinheiro",
      loading: "Carregando solicitações...",
      noIncoming: "Ainda não há solicitações recebidas.",
      noOutgoing: "Você ainda não enviou solicitações.",
      refreshing: "Atualizando...",
      refresh: "Atualizar solicitações",
      incomingTitle: "Pagamento solicitado a você",
      outgoingTitle: "Você solicitou",
      processing: "Processando...",
      payNow: "Pagar agora",
      decline: "Recusar solicitação",
      cancel: "Cancelar solicitação",
      pending: "Pendente",
      paid: "Pago",
      declined: "Recusado",
      cancelled: "Cancelado",
      validDetails: "Digite um número de conta e um valor válidos.",
      profileMissing: "Não foi possível carregar o perfil da sua conta.",
      accountNotFound: "A conta Western Bill não foi encontrada.",
      selfRequest: "Você não pode solicitar dinheiro a si mesmo.",
      inactive: "Esta conta de cliente não está ativa.",
      requestSuccess: "Solicitação de dinheiro enviada com sucesso.",
      paymentSuccess: "Pagamento concluído com sucesso.",
      declineSuccess: "Solicitação de pagamento recusada.",
      cancelSuccess: "Solicitação de pagamento cancelada.",
      loadError: "Não foi possível carregar as solicitações.",
      sendError: "Não foi possível enviar a solicitação.",
      paymentError: "Não foi possível concluir o pagamento.",
      updateError: "Não foi possível atualizar a solicitação."
    },
    French: {
      intro: "Demandez des paiements à d'autres clients Western Bill.",
      create: "Créer une demande",
      customerAccount: "Numéro de compte du client",
      accountPlaceholder: "Saisissez le numéro de compte Western Bill",
      amountPlaceholder: "Saisissez le montant en USD",
      descriptionPlaceholder: "À quoi correspond ce paiement ?",
      sending: "Envoi de la demande...",
      sendMoney: "Demander de l'argent",
      loading: "Chargement des demandes...",
      noIncoming: "Aucune demande reçue pour le moment.",
      noOutgoing: "Vous n'avez encore envoyé aucune demande.",
      refreshing: "Actualisation...",
      refresh: "Actualiser les demandes",
      incomingTitle: "Paiement demandé à votre attention",
      outgoingTitle: "Vous avez demandé",
      processing: "Traitement...",
      payNow: "Payer maintenant",
      decline: "Refuser la demande",
      cancel: "Annuler la demande",
      pending: "En attente",
      paid: "Payée",
      declined: "Refusée",
      cancelled: "Annulée",
      validDetails: "Saisissez un numéro de compte et un montant valides.",
      profileMissing: "Impossible de charger le profil de votre compte.",
      accountNotFound: "Compte Western Bill introuvable.",
      selfRequest: "Vous ne pouvez pas vous demander de l'argent à vous-même.",
      inactive: "Ce compte client n'est pas actif.",
      requestSuccess: "Demande d'argent envoyée avec succès.",
      paymentSuccess: "Paiement effectué avec succès.",
      declineSuccess: "Demande de paiement refusée.",
      cancelSuccess: "Demande de paiement annulée.",
      loadError: "Impossible de charger les demandes.",
      sendError: "Impossible d'envoyer la demande.",
      paymentError: "Impossible d'effectuer le paiement.",
      updateError: "Impossible de mettre à jour la demande."
    },
    Spanish: {
      intro: "Solicita pagos a otros clientes de Western Bill.",
      create: "Crear solicitud",
      customerAccount: "Número de cuenta del cliente",
      accountPlaceholder: "Introduce el número de cuenta de Western Bill",
      amountPlaceholder: "Introduce el importe en USD",
      descriptionPlaceholder: "¿Para qué es este pago?",
      sending: "Enviando solicitud...",
      sendMoney: "Solicitar dinero",
      loading: "Cargando solicitudes...",
      noIncoming: "Todavía no hay solicitudes recibidas.",
      noOutgoing: "Todavía no has enviado solicitudes.",
      refreshing: "Actualizando...",
      refresh: "Actualizar solicitudes",
      incomingTitle: "Te han solicitado un pago",
      outgoingTitle: "Has solicitado",
      processing: "Procesando...",
      payNow: "Pagar ahora",
      decline: "Rechazar solicitud",
      cancel: "Cancelar solicitud",
      pending: "Pendiente",
      paid: "Pagada",
      declined: "Rechazada",
      cancelled: "Cancelada",
      validDetails: "Introduce un número de cuenta y un importe válidos.",
      profileMissing: "No se pudo cargar el perfil de tu cuenta.",
      accountNotFound: "No se encontró la cuenta de Western Bill.",
      selfRequest: "No puedes solicitar dinero a ti mismo.",
      inactive: "Esta cuenta de cliente no está activa.",
      requestSuccess: "Solicitud de dinero enviada correctamente.",
      paymentSuccess: "Pago completado correctamente.",
      declineSuccess: "Solicitud de pago rechazada.",
      cancelSuccess: "Solicitud de pago cancelada.",
      loadError: "No se pudieron cargar las solicitudes.",
      sendError: "No se pudo enviar la solicitud.",
      paymentError: "No se pudo completar el pago.",
      updateError: "No se pudo actualizar la solicitud."
    }
  };

  const w = (key: string) =>
    words[language]?.[key] || words.English[key] || key;

  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [incoming, setIncoming] = useState<any[]>([]);
  const [outgoing, setOutgoing] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [payingId, setPayingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadRequests() {
    if (!profile?.id) return;

    setLoading(true);

    try {
      const [incomingResult, outgoingResult] = await Promise.all([
        supabase
          .from("money_requests")
          .select("*")
          .eq("payer_id", profile.id)
          .order("created_at", { ascending: false }),

        supabase
          .from("money_requests")
          .select("*")
          .eq("requester_id", profile.id)
          .order("created_at", { ascending: false })
      ]);

      if (incomingResult.error) throw incomingResult.error;
      if (outgoingResult.error) throw outgoingResult.error;

      setIncoming(incomingResult.data || []);
      setOutgoing(outgoingResult.data || []);
    } catch {
      setError(w("loadError"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, [profile?.id]);

  async function sendRequest() {
    setError("");
    setSuccess("");

    const requestAmount = Number(amount);
    const targetAccount = accountNumber.trim();

    if (!targetAccount || !requestAmount || requestAmount <= 0) {
      setError(w("validDetails"));
      return;
    }

    if (!profile?.id) {
      setError(w("profileMissing"));
      return;
    }

    setSending(true);

    try {
      const { data: recipient, error: lookupError } = await supabase
        .from("profiles")
        .select("id, full_name, account_number, account_status")
        .eq("account_number", targetAccount)
        .maybeSingle();

      if (lookupError) throw lookupError;

      if (!recipient) throw new Error(w("accountNotFound"));
      if (recipient.id === profile.id) throw new Error(w("selfRequest"));
      if (recipient.account_status !== "active") throw new Error(w("inactive"));

      const { error: insertError } = await supabase
        .from("money_requests")
        .insert({
          requester_id: profile.id,
          payer_id: recipient.id,
          amount_usd: requestAmount,
          display_currency: "USD",
          display_amount: requestAmount,
          description: description.trim() || "Money request",
          status: "pending"
        });

      if (insertError) throw insertError;

      setSuccess(w("requestSuccess"));
      setAccountNumber("");
      setAmount("");
      setDescription("");

      await loadRequests();
      onRefresh?.();
    } catch (err: any) {
      setError(err.message || w("sendError"));
    } finally {
      setSending(false);
    }
  }

  async function payRequest(requestId: string) {
    setError("");
    setSuccess("");
    setPayingId(requestId);

    try {
      const { error: paymentError } = await supabase.rpc(
        "pay_money_request",
        { p_request_id: requestId }
      );

      if (paymentError) throw paymentError;

      setSuccess(w("paymentSuccess"));

      await loadRequests();
      onRefresh?.();
    } catch {
      setError(w("paymentError"));
    } finally {
      setPayingId("");
    }
  }

  async function manageRequest(
    requestId: string,
    action: "decline" | "cancel"
  ) {
    setError("");
    setSuccess("");
    setPayingId(requestId);

    try {
      const { error: actionError } = await supabase.rpc(
        "manage_money_request",
        {
          p_request_id: requestId,
          p_action: action
        }
      );

      if (actionError) throw actionError;

      setSuccess(
        action === "decline"
          ? w("declineSuccess")
          : w("cancelSuccess")
      );

      await loadRequests();
      onRefresh?.();
    } catch {
      setError(w("updateError"));
    } finally {
      setPayingId("");
    }
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleString();
  }

  function statusText(status: string) {
    if (status === "pending") return w("pending");
    if (status === "paid") return w("paid");
    if (status === "declined") return w("declined");
    if (status === "cancelled") return w("cancelled");
    return status;
  }

  function requestCard(request: any, isIncoming: boolean) {
    return (
      <div
        key={request.id}
        style={{
          background: "#ffffff",
          border: "1px solid #dce4ee",
          borderRadius: "14px",
          padding: "15px",
          marginBottom: "12px",
          color: "#102137"
        }}
      >
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "10px",
          flexWrap: "wrap"
        }}>
          <strong>
            {isIncoming ? w("incomingTitle") : w("outgoingTitle")}
          </strong>

          <span style={{
            fontSize: "12px",
            fontWeight: 800,
            textTransform: "uppercase",
            color:
              request.status === "paid" ? "#16834a" :
              request.status === "pending" ? "#b17b18" :
              "#68788d"
          }}>
            {statusText(request.status)}
          </span>
        </div>

        <h2 style={{
          margin: "12px 0 5px",
          color: "#102b4c"
        }}>
          ${Number(request.amount_usd).toFixed(2)} USD
        </h2>

        <p style={{
          margin: "5px 0",
          color: "#53657b"
        }}>
          {request.description || tr("requestMoney")}
        </p>

        <small style={{ color: "#718096" }}>
          {formatDate(request.created_at)}
        </small>

        {request.status === "pending" && (
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "9px",
            marginTop: "14px"
          }}>
            {isIncoming ? (
              <>
                <button
                  onClick={() => payRequest(request.id)}
                  disabled={payingId === request.id}
                  style={{
                    width: "100%",
                    padding: "13px",
                    border: "none",
                    borderRadius: "10px",
                    background: "#d6b45c",
                    color: "#102137",
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  {payingId === request.id ? w("processing") : w("payNow")}
                </button>

                <button
                  onClick={() => manageRequest(request.id, "decline")}
                  disabled={payingId === request.id}
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #dc5555",
                    borderRadius: "10px",
                    background: "#fff0f0",
                    color: "#b42323",
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  {w("decline")}
                </button>
              </>
            ) : (
              <button
                onClick={() => manageRequest(request.id, "cancel")}
                disabled={payingId === request.id}
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "1px solid #dc5555",
                  borderRadius: "10px",
                  background: "#fff0f0",
                  color: "#b42323",
                  fontWeight: 800,
                  cursor: "pointer"
                }}
              >
                {w("cancel")}
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{
      padding: "16px",
      maxWidth: "700px",
      margin: "0 auto",
      color: "#ffffff"
    }}>
      <button
        onClick={() => onNavigate("Dashboard")}
        style={{
          background: "transparent",
          border: "none",
          color: "#d6b45c",
          fontWeight: 700,
          padding: "8px 0",
          cursor: "pointer"
        }}
      >
        ← {tr("back")}
      </button>

      <h2 style={{ marginBottom: "5px" }}>
        {tr("requestMoneyTitle")}
      </h2>

      <p style={{
        color: "#aebed1",
        marginTop: 0
      }}>
        {w("intro")}
      </p>

      <div style={{
        background: "#102b4c",
        border: "1px solid #344967",
        borderRadius: "16px",
        padding: "18px",
        marginTop: "18px"
      }}>
        <h3 style={{ marginTop: 0 }}>
          {w("create")}
        </h3>

        <label>{w("customerAccount")}</label>

        <input
          value={accountNumber}
          onChange={e => setAccountNumber(e.target.value)}
          placeholder={w("accountPlaceholder")}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "13px",
            margin: "8px 0 15px",
            borderRadius: "9px",
            border: "1px solid #60738b",
            background: "#ffffff",
            color: "#102137"
          }}
        />

        <label>{tr("amount")} (USD)</label>

        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          placeholder={w("amountPlaceholder")}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "13px",
            margin: "8px 0 15px",
            borderRadius: "9px",
            border: "1px solid #60738b",
            background: "#ffffff",
            color: "#102137"
          }}
        />

        <label>{tr("description")}</label>

        <input
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder={w("descriptionPlaceholder")}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "13px",
            margin: "8px 0 15px",
            borderRadius: "9px",
            border: "1px solid #60738b",
            background: "#ffffff",
            color: "#102137"
          }}
        />

        <button
          onClick={sendRequest}
          disabled={sending}
          style={{
            width: "100%",
            padding: "14px",
            border: "none",
            borderRadius: "10px",
            background: "#d6b45c",
            color: "#102137",
            fontWeight: 800,
            cursor: "pointer"
          }}
        >
          {sending ? w("sending") : w("sendMoney")}
        </button>
      </div>

      {error && (
        <p style={{
          color: "#ff8585",
          marginTop: "15px"
        }}>
          {error}
        </p>
      )}

      {success && (
        <p style={{
          color: "#75e0a4",
          marginTop: "15px"
        }}>
          {success}
        </p>
      )}

      <div style={{ marginTop: "25px" }}>
        <h3>{tr("incomingRequests")}</h3>

        {loading ? (
          <p>{w("loading")}</p>
        ) : incoming.length ? (
          incoming.map(request => requestCard(request, true))
        ) : (
          <p style={{ color: "#aebed1" }}>
            {w("noIncoming")}
          </p>
        )}
      </div>

      <div style={{ marginTop: "25px" }}>
        <h3>{tr("outgoingRequests")}</h3>

        {loading ? (
          <p>{w("loading")}</p>
        ) : outgoing.length ? (
          outgoing.map(request => requestCard(request, false))
        ) : (
          <p style={{ color: "#aebed1" }}>
            {w("noOutgoing")}
          </p>
        )}
      </div>

      <button
        onClick={loadRequests}
        disabled={loading}
        style={{
          width: "100%",
          padding: "13px",
          marginTop: "12px",
          border: "1px solid #60738b",
          borderRadius: "10px",
          background: "transparent",
          color: "#ffffff",
          fontWeight: 700,
          cursor: "pointer"
        }}
      >
        {loading ? w("refreshing") : w("refresh")}
      </button>
    </div>
  );
}
