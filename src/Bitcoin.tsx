
import { useState } from "react";
import { supabase } from "./supabase";
import { countryCurrencies, formatCurrency } from "./currency";

type Props = {
  country?: string;
  language?: string;
  exchangeRates?: Record<string, number> | null;
    cardPayment?: {
    applicationId: string;
    feeUsd: number;
  } | null;
  loanPayment?: boolean;
onLoanPaymentSubmitted?: (paymentId: string) => void;
onCardPaymentComplete?: () => void;
};

const receivingAddress =
  "bc1qq2wl9t8w8w37tucvvnn4sukju52x4p56z2mxu";

const mercuryoCountries = [
  "Nigeria", "Brazil", "Ghana", "South Africa",
  "Portugal", "Mozambique", "Cabo Verde",
  "United Kingdom", "USA", "Canada", "Australia",
  "New Zealand", "Ireland", "India", "Jamaica",
  "Kenya", "Uganda", "Tanzania", "Cameroon",
  "France", "Belgium", "Switzerland", "Luxembourg",
  "Monaco", "Senegal", "Benin", "Togo",
  "Madagascar", "Niger", "Argentina", "Mexico",
  "Paraguay", "Peru", "Dominican Republic",
  "El Salvador", "Germany", "Spain"
];

const rampCountries = [
  "Brazil", "Canada", "Chile", "Costa Rica",
  "Mexico", "Paraguay", "Peru", "Portugal",
  "South Africa", "Spain", "United Kingdom",
  "France", "Germany", "Ireland", "Australia",
  "New Zealand", "Switzerland", "Belgium",
  "USA", "Argentina", "Uruguay"
];

const translations: Record<string, Record<string, string>> = {
  English: {
    title: "Bitcoin Service Fee",
    subtitle: "Pay your Western Bill service fee using Bitcoin.",
    cardFee: "ATM Card Service Fee",
    enterFee: "Enter your service fee",
    amountDue: "Amount due",
    cardApplicationFee: "Your ATM card application fee",
    enterAmount: "Enter the amount in your country's currency",
    step1: "1. ",
    step2: "2. Bitcoin receiving address",
    step3: "3. Buy Bitcoin",
    step4: "4. Submit your Bitcoin transaction",
    sendAddress: "Send your Bitcoin payment to this address.",
    copyAddress: "Copy Bitcoin Address",
    copied: "Bitcoin address copied.",
    copyManually: "Please copy the address manually.",
    providerIntro: "Choose a provider listed for",
    providerNote: "Payment methods and Bitcoin withdrawal options depend on your account and local rules.",
    nexodius: "Continue to Nexodius",
    mercuryo: "Continue to Mercuryo",
    ramp: "Continue to Ramp Network",
    noProvider: "We don't currently have a verified Bitcoin buying provider listed for",
    providerWarning: "Before paying, check that BTC withdrawals to an external wallet and your preferred payment method are supported in your country. Never send funds until the provider confirms these details.",
    instructions: "Payment Instructions",
    instruction1: "Open one of the listed Bitcoin providers.",
    instruction2: "Choose Bitcoin (BTC) and enter the amount you want to purchase.",
    instruction3: "Choose your available payment method.",
    instruction4: "Paste the Western Bill Bitcoin receiving address.",
    instruction5: "Confirm the address and Bitcoin network before sending.",
    instruction6: "After payment, return here and submit your transaction ID.",
    important: "Important: Only send Bitcoin on the Bitcoin network. Check the receiving address carefully before confirming.",
    submitTitle: "Submit your Bitcoin transaction",
    submitIntro: "After sending Bitcoin, enter its transaction ID below.",
    txPlaceholder: "Paste your 64-character transaction ID",
    submitting: "Submitting...",
    submit: "Submit Payment",
    pending: "Your request remains PENDING until an administrator verifies the transaction on the Bitcoin network. Submitting a transaction ID does not confirm payment.",
    validFee: "Enter a valid service fee amount.",
    validTx: "Enter a valid 64-character Bitcoin transaction ID.",
    signIn: "Please sign in again before submitting.",
    cardDuplicate: "A Bitcoin payment has already been submitted for this application.",
    paymentDuplicate: "This transaction ID has already been submitted.",
    cardSubmitted: "Bitcoin payment submitted. Awaiting verification.",
    paymentSubmitted: "Your Bitcoin payment request has been submitted. It is now PENDING verification.",
    submitError: "Unable to submit your request. Please try again."
  },
  Portuguese: {
    title: "Taxa de Serviço Bitcoin",
    subtitle: "Pague sua taxa de serviço Western Bill usando Bitcoin.",
    cardFee: "Taxa de Serviço do Cartão ATM",
    enterFee: "Insira sua taxa de serviço",
    amountDue: "Valor devido",
    cardApplicationFee: "Taxa de solicitação do seu cartão ATM",
    enterAmount: "Insira o valor na moeda do seu país",
    step1: "1. ",
    step2: "2. Endereço de recebimento Bitcoin",
    step3: "3. Comprar Bitcoin",
    step4: "4. Enviar sua transação Bitcoin",
    sendAddress: "Envie seu pagamento Bitcoin para este endereço.",
    copyAddress: "Copiar Endereço Bitcoin",
    copied: "Endereço Bitcoin copiado.",
    copyManually: "Copie o endereço manualmente.",
    providerIntro: "Escolha um provedor listado para",
    providerNote: "Os métodos de pagamento e opções de saque de Bitcoin dependem da sua conta e das regras locais.",
    nexodius: "Continuar para Nexodius",
    mercuryo: "Continuar para Mercuryo",
    ramp: "Continuar para Ramp Network",
    noProvider: "Atualmente não temos um provedor verificado de compra de Bitcoin listado para",
    providerWarning: "Antes de pagar, verifique se saques de BTC para uma carteira externa e seu método de pagamento são aceitos no seu país. Não envie fundos antes da confirmação do provedor.",
    instructions: "Instruções de Pagamento",
    instruction1: "Abra um dos provedores de Bitcoin listados.",
    instruction2: "Escolha Bitcoin (BTC) e insira o valor que deseja comprar.",
    instruction3: "Escolha seu método de pagamento disponível.",
    instruction4: "Cole o endereço de recebimento Bitcoin da Western Bill.",
    instruction5: "Confirme o endereço e a rede Bitcoin antes de enviar.",
    instruction6: "Após o pagamento, volte aqui e envie o ID da transação.",
    important: "Importante: Envie Bitcoin somente pela rede Bitcoin. Verifique cuidadosamente o endereço antes de confirmar.",
    submitTitle: "Enviar sua transação Bitcoin",
    submitIntro: "Depois de enviar Bitcoin, insira o ID da transação abaixo.",
    txPlaceholder: "Cole seu ID de transação de 64 caracteres",
    submitting: "Enviando...",
    submit: "Enviar Pagamento",
    pending: "Sua solicitação permanecerá PENDENTE até que um administrador verifique a transação na rede Bitcoin. Enviar um ID de transação não confirma o pagamento.",
    validFee: "Insira um valor válido para a taxa de serviço.",
    validTx: "Insira um ID de transação Bitcoin válido de 64 caracteres.",
    signIn: "Entre novamente antes de enviar.",
    cardDuplicate: "Um pagamento Bitcoin já foi enviado para esta solicitação de cartão.",
    paymentDuplicate: "Este ID de transação já foi enviado.",
    cardSubmitted: "Pagamento Bitcoin enviado. Aguardando verificação.",
    paymentSubmitted: "Sua solicitação de pagamento Bitcoin foi enviada. Está PENDENTE de verificação.",
    submitError: "Não foi possível enviar sua solicitação. Tente novamente."
  },
  French: {
    title: "Frais de Service Bitcoin",
    subtitle: "Payez vos frais de service Western Bill avec Bitcoin.",
    cardFee: "Frais de Service de la Carte ATM",
    enterFee: "Saisissez vos frais de service",
    amountDue: "Montant dû",
    cardApplicationFee: "Frais de demande de votre carte ATM",
    enterAmount: "Saisissez le montant dans la devise de votre pays",
    step1: "1. ",
    step2: "2. Adresse de réception Bitcoin",
    step3: "3. Acheter du Bitcoin",
    step4: "4. Soumettre votre transaction Bitcoin",
    sendAddress: "Envoyez votre paiement Bitcoin à cette adresse.",
    copyAddress: "Copier l'adresse Bitcoin",
    copied: "Adresse Bitcoin copiée.",
    copyManually: "Veuillez copier l'adresse manuellement.",
    providerIntro: "Choisissez un fournisseur répertorié pour",
    providerNote: "Les moyens de paiement et les options de retrait Bitcoin dépendent de votre compte et des règles locales.",
    nexodius: "Continuer vers Nexodius",
    mercuryo: "Continuer vers Mercuryo",
    ramp: "Continuer vers Ramp Network",
    noProvider: "Aucun fournisseur d'achat Bitcoin vérifié n'est actuellement répertorié pour",
    providerWarning: "Avant de payer, vérifiez que les retraits BTC vers un portefeuille externe et votre moyen de paiement sont pris en charge dans votre pays. N'envoyez aucun fonds avant confirmation du fournisseur.",
    instructions: "Instructions de Paiement",
    instruction1: "Ouvrez l'un des fournisseurs Bitcoin répertoriés.",
    instruction2: "Choisissez Bitcoin (BTC) et saisissez le montant à acheter.",
    instruction3: "Choisissez votre moyen de paiement disponible.",
    instruction4: "Collez l'adresse de réception Bitcoin de Western Bill.",
    instruction5: "Vérifiez l'adresse et le réseau Bitcoin avant l'envoi.",
    instruction6: "Après le paiement, revenez ici et soumettez l'identifiant de transaction.",
    important: "Important : Envoyez uniquement du Bitcoin sur le réseau Bitcoin. Vérifiez soigneusement l'adresse avant de confirmer.",
    submitTitle: "Soumettre votre transaction Bitcoin",
    submitIntro: "Après avoir envoyé le Bitcoin, saisissez son identifiant de transaction ci-dessous.",
    txPlaceholder: "Collez votre identifiant de transaction de 64 caractères",
    submitting: "Envoi en cours...",
    submit: "Soumettre le Paiement",
    pending: "Votre demande reste EN ATTENTE jusqu'à ce qu'un administrateur vérifie la transaction sur le réseau Bitcoin. Soumettre un identifiant ne confirme pas le paiement.",
    validFee: "Saisissez un montant valide pour les frais de service.",
    validTx: "Saisissez un identifiant de transaction Bitcoin valide de 64 caractères.",
    signIn: "Veuillez vous reconnecter avant de soumettre.",
    cardDuplicate: "Un paiement Bitcoin a déjà été soumis pour cette demande de carte.",
    paymentDuplicate: "Cet identifiant de transaction a déjà été soumis.",
    cardSubmitted: "Paiement Bitcoin soumis. En attente de vérification.",
    paymentSubmitted: "Votre demande de paiement Bitcoin a été soumise. Elle est EN ATTENTE de vérification.",
    submitError: "Impossible de soumettre votre demande. Veuillez réessayer."
  },
  Spanish: {
    title: "Tarifa de Servicio Bitcoin",
    subtitle: "Pague su tarifa de servicio Western Bill usando Bitcoin.",
    cardFee: "Tarifa de Servicio de Tarjeta ATM",
    enterFee: "Ingrese su tarifa de servicio",
    amountDue: "Importe adeudado",
    cardApplicationFee: "Tarifa de solicitud de su tarjeta ATM",
    enterAmount: "Ingrese el importe en la moneda de su país",
    step1: "1. ",
    step2: "2. Dirección de recepción de Bitcoin",
    step3: "3. Comprar Bitcoin",
    step4: "4. Enviar su transacción Bitcoin",
    sendAddress: "Envíe su pago Bitcoin a esta dirección.",
    copyAddress: "Copiar Dirección Bitcoin",
    copied: "Dirección Bitcoin copiada.",
    copyManually: "Copie la dirección manualmente.",
    providerIntro: "Elija un proveedor disponible para",
    providerNote: "Los métodos de pago y las opciones de retiro de Bitcoin dependen de su cuenta y de las normas locales.",
    nexodius: "Continuar a Nexodius",
    mercuryo: "Continuar a Mercuryo",
    ramp: "Continuar a Ramp Network",
    noProvider: "Actualmente no tenemos un proveedor verificado de compra de Bitcoin listado para",
    providerWarning: "Antes de pagar, compruebe que los retiros de BTC a una billetera externa y su método de pago estén disponibles en su país. No envíe fondos hasta que el proveedor lo confirme.",
    instructions: "Instrucciones de Pago",
    instruction1: "Abra uno de los proveedores Bitcoin disponibles.",
    instruction2: "Elija Bitcoin (BTC) e introduzca el importe que desea comprar.",
    instruction3: "Elija su método de pago disponible.",
    instruction4: "Pegue la dirección de recepción Bitcoin de Western Bill.",
    instruction5: "Confirme la dirección y la red Bitcoin antes de enviar.",
    instruction6: "Después del pago, vuelva aquí y envíe el ID de la transacción.",
    important: "Importante: Envíe Bitcoin únicamente por la red Bitcoin. Compruebe cuidadosamente la dirección antes de confirmar.",
    submitTitle: "Enviar su transacción Bitcoin",
    submitIntro: "Después de enviar Bitcoin, introduzca el ID de la transacción a continuación.",
    txPlaceholder: "Pegue su ID de transacción de 64 caracteres",
    submitting: "Enviando...",
    submit: "Enviar Pago",
    pending: "Su solicitud permanecerá PENDIENTE hasta que un administrador verifique la transacción en la red Bitcoin. Enviar un ID de transacción no confirma el pago.",
    validFee: "Ingrese un importe válido para la tarifa de servicio.",
    validTx: "Ingrese un ID de transacción Bitcoin válido de 64 caracteres.",
    signIn: "Vuelva a iniciar sesión antes de enviar.",
    cardDuplicate: "Ya se ha enviado un pago Bitcoin para esta solicitud de tarjeta.",
    paymentDuplicate: "Este ID de transacción ya se ha enviado.",
    cardSubmitted: "Pago Bitcoin enviado. Pendiente de verificación.",
    paymentSubmitted: "Su solicitud de pago Bitcoin ha sido enviada. Está PENDIENTE de verificación.",
    submitError: "No se pudo enviar su solicitud. Inténtelo de nuevo."
  }
};

export default function Bitcoin({
  country = "Nigeria",
  language = "English",
  exchangeRates = null,
    cardPayment = null,
  loanPayment = false,
onLoanPaymentSubmitted,
onCardPaymentComplete
}: Props) {
  const words = translations[language] || translations.English;
  const w = (key: string) => words[key] || translations.English[key] || key;

  const [feeAmount, setFeeAmount] = useState("");
  const [txid, setTxid] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

    const currency = countryCurrencies[country] || "USD";

  const loanExchangeRate =
    currency === "USD" ? 1 : exchangeRates?.[currency];

  const loanFeeRateAvailable =
    typeof loanExchangeRate === "number" &&
    Number.isFinite(loanExchangeRate) &&
    loanExchangeRate > 0;

  const loanLocalAmount = loanFeeRateAvailable
    ? 120 * loanExchangeRate
    : null;

  const isNigeria = country === "Nigeria";
  const showMercuryo = mercuryoCountries.includes(country);
  const showRamp = rampCountries.includes(country);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(receivingAddress);
      setMessage(w("copied"));
    } catch {
      setMessage(w("copyManually"));
    }
  }

  async function submitPayment() {
    setMessage("");

        const transactionId = txid.trim().toLowerCase();

    const exchangeRate =
      currency === "USD" ? 1 : exchangeRates?.[currency];

    const loanLocalAmount =
      typeof exchangeRate === "number" &&
      Number.isFinite(exchangeRate) &&
      exchangeRate > 0
        ? 120 * exchangeRate
        : null;

    const amount = loanPayment
      ? loanLocalAmount
      : Number(feeAmount);

    if (
      !cardPayment &&
      (!Number.isFinite(amount) || Number(amount) <= 0)
    ) {
      setMessage(
        loanPayment
          ? "Exchange rate unavailable. Please try again later."
          : w("validFee")
      );
      return;
    }

    if (!/^[a-f0-9]{64}$/.test(transactionId)) {
      setMessage(w("validTx"));
      return;
    }

    setSubmitting(true);

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        setMessage(w("signIn"));
        return;
      }

      if (cardPayment) {
        const { error: paymentError } = await supabase
          .from("card_bitcoin_payments")
          .insert({
            application_id: cardPayment.applicationId,
            customer_id: userData.user.id,
            fee_amount_usd: cardPayment.feeUsd,
            currency,
            bitcoin_txid: transactionId,
            status: "pending"
          });

        if (paymentError) {
          setMessage(
            paymentError.code === "23505"
              ? w("cardDuplicate")
              : paymentError.message
          );
          return;
        }

        const { error: applicationError } = await supabase
          .from("card_applications")
          .update({
            payment_method: "bitcoin",
            payment_status: "awaiting_verification"
          })
          .eq("id", cardPayment.applicationId)
          .eq("customer_id", userData.user.id);

        if (applicationError) {
          setMessage(applicationError.message);
          return;
        }

        setSubmitted(true);
        setTxid("");
        setMessage(w("cardSubmitted"));

        onCardPaymentComplete?.();
        return;
      }

         const { data: paymentRecord, error } = await supabase
        .from("bitcoin_payment_requests")
        .insert({
          customer_id: userData.user.id,
          fee_amount: amount,
          fee_amount_usd: loanPayment ? 120 : null,
          exchange_rate: loanPayment ? exchangeRate : null,
          payment_purpose: loanPayment
            ? "loan_application"
            : "general",
          currency,
          bitcoin_txid: transactionId,
          status: "PENDING"
        })
        .select("id")
        .single();

      if (error) {
        setMessage(
          error.code === "23505"
            ? w("paymentDuplicate")
            : error.message
        );
        return;
      }

      setSubmitted(true);
      setFeeAmount("");
      setTxid("");
      setMessage(w("paymentSubmitted"));

if (loanPayment && paymentRecord?.id) {
  onLoanPaymentSubmitted?.(paymentRecord.id);
}
    } catch {
      setMessage(w("submitError"));
    } finally {
      setSubmitting(false);
    }
  }

  const linkStyle = {
    display: "block",
    textAlign: "center" as const,
    padding: 14,
    borderRadius: 10,
    background: "#1769aa",
    color: "white",
    textDecoration: "none",
    fontWeight: 700,
    marginBottom: 10
  };

  return (
    <div
      className="wb-bitcoin-page"
      style={{
        maxWidth: 680,
        margin: "0 auto",
        padding: 18,
        color: "#173451",
        minHeight: "100%"
      }}
    >
      <style>{`
        .wb-bitcoin-page {
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .wb-bitcoin-page > div {
          box-shadow: 0 8px 26px rgba(17, 54, 91, .07);
        }
        .wb-bitcoin-page > div:not(:first-of-type) {
          border-radius: 20px !important;
          padding: 22px !important;
        }
        .wb-bitcoin-page h2 {
          font-size: 25px;
          letter-spacing: -.5px;
        }
        .wb-bitcoin-page h3 {
          color: #102f50;
          font-size: 17px;
          margin-top: 0;
          margin-bottom: 10px;
        }
        .wb-bitcoin-page input {
          min-height: 48px;
          background: #fbfdff;
        }
        .wb-bitcoin-page input:focus {
          outline: none;
          border-color: #1769aa !important;
          box-shadow: 0 0 0 3px rgba(23,105,170,.13);
        }
        .wb-bitcoin-page button {
          min-height: 48px;
          font-size: 14px;
        }
        @media (max-width: 480px) {
          .wb-bitcoin-page {
            padding: 12px !important;
          }
          .wb-bitcoin-page > div:not(:first-of-type) {
            padding: 17px !important;
          }
          .wb-bitcoin-page h2 {
            font-size: 22px;
          }
        }
      `}</style>

      <div style={{
        background: "linear-gradient(135deg,#0B2545,#1769aa)",
        color: "white",
        borderRadius: 18,
        padding: 22,
        marginBottom: 20
      }}>
        <h2 style={{ margin: 0, color: "white" }}>
          {w("title")}
        </h2>
        <p style={{ marginBottom: 0, opacity: 0.9 }}>
          {w("subtitle")}
        </p>
      </div>

      <div style={{
        background: "white",
        border: "1px solid #dce6f0",
        borderRadius: 16,
        padding: 18,
        marginBottom: 18
      }}>
        <h3>
          {w("step1")}
          {cardPayment ? w("cardFee") : w("enterFee")}
        </h3>

        {cardPayment ? (
          <div style={{
            background: "#eef4fa",
            padding: 16,
            borderRadius: 12
          }}>
            <p style={{
              margin: 0,
              color: "#718096",
              fontSize: 13
            }}>
              {w("amountDue")}
            </p>

            <h2 style={{
              margin: "8px 0",
              color: "#173451"
            }}>
              {formatCurrency(
                cardPayment.feeUsd,
                country,
                exchangeRates
              )}
            </h2>

            <p style={{
              margin: 0,
              fontSize: 12,
              color: "#718096"
            }}>
              {w("cardApplicationFee")}
            </p>
          </div>
        ) : (
          <>
            <p style={{ color: "#718096", fontSize: 13 }}>
              {w("enterAmount")} ({currency}).
            </p>

            <input
              type="number"
              min="0"
              step="any"
              value={feeAmount}
              onChange={event => setFeeAmount(event.target.value)}
              placeholder={`${w("enterFee")} (${currency})`}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: 14,
                border: "1px solid #cbd8e6",
                borderRadius: 10,
                fontSize: 16,
                color: "#173451"
              }}
            />
          </>
        )}
      </div>

      <div style={{
        background: "white",
        border: "1px solid #dce6f0",
        borderRadius: 16,
        padding: 18,
        marginBottom: 18
      }}>
        <h3>{w("step2")}</h3>

        <p style={{ color: "#718096", fontSize: 13 }}>
          {w("sendAddress")}
        </p>

        <div style={{
          padding: 12,
          background: "#eef4fa",
          borderRadius: 10,
          overflowWrap: "anywhere",
          fontSize: 13,
          fontWeight: 700
        }}>
          {receivingAddress}
        </div>

        <div style={{
          display: "flex",
          justifyContent: "center",
          padding: 18,
          marginTop: 14,
          marginBottom: 10,
          background: "#f4f8fc",
          borderRadius: 14
        }}>
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`bitcoin:${receivingAddress}`)}`}
            alt="Western Bill Bitcoin receiving QR code"
            width="220"
            height="220"
            style={{
              maxWidth: "100%",
              borderRadius: 8
            }}
          />
        </div>

        <button
          type="button"
          onClick={copyAddress}
          style={{
            width: "100%",
            marginTop: 12,
            padding: 13,
            border: 0,
            borderRadius: 10,
            background: "#1769aa",
            color: "white",
            fontWeight: 700
          }}
        >
          {w("copyAddress")}
        </button>
      </div>

      <div style={{
        background: "white",
        border: "1px solid #dce6f0",
        borderRadius: 16,
        padding: 18,
        marginBottom: 18
      }}>
        <h3>{w("step3")}</h3>

        <p style={{ color: "#718096", fontSize: 13 }}>
          {w("providerIntro")} {country}. {w("providerNote")}
        </p>

        {isNigeria && (
          <a
            href="https://nexodius.ng/buy-crypto/"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
          >
            {w("nexodius")}
          </a>
        )}

        {showMercuryo && (
          <a
            href="https://mercuryo.io/"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
          >
            {w("mercuryo")}
          </a>
        )}

        {showRamp && (
          <a
            href="https://ramp.network/buy"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
          >
            {w("ramp")}
          </a>
        )}

        {!isNigeria && !showMercuryo && !showRamp && (
          <p style={{ color: "#718096", fontSize: 13 }}>
            {w("noProvider")} {country}.
          </p>
        )}

        <p style={{
          color: "#718096",
          fontSize: 12,
          marginTop: 12
        }}>
          {w("providerWarning")}
        </p>

        <div style={{
          background: "#eef4fa",
          borderRadius: 12,
          padding: 15,
          marginTop: 16
        }}>
          <h4 style={{ marginTop: 0, color: "#173451" }}>
            {w("instructions")}
          </h4>

          <ol style={{
            color: "#52677d",
            fontSize: 13,
            lineHeight: 1.9,
            paddingLeft: 20
          }}>
            <li>{w("instruction1")}</li>
            <li>{w("instruction2")}</li>
            <li>{w("instruction3")}</li>
            <li>{w("instruction4")}</li>
            <li>{w("instruction5")}</li>
            <li>{w("instruction6")}</li>
          </ol>

          <p style={{
            color: "#b45309",
            fontSize: 12,
            marginBottom: 0
          }}>
            {w("important")}
          </p>
        </div>
      </div>

      <div style={{
        background: "white",
        border: "1px solid #dce6f0",
        borderRadius: 16,
        padding: 18
      }}>
        <h3>{w("step4")}</h3>

        <p style={{ color: "#718096", fontSize: 13 }}>
          {w("submitIntro")}
        </p>

        <input
          type="text"
          value={txid}
          onChange={event => setTxid(event.target.value)}
          placeholder={w("txPlaceholder")}
          autoComplete="off"
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: 14,
            border: "1px solid #cbd8e6",
            borderRadius: 10,
            fontSize: 13,
            color: "#173451"
          }}
        />

        <button
          type="button"
          disabled={submitting}
          onClick={submitPayment}
          style={{
            width: "100%",
            marginTop: 14,
            padding: 14,
            border: 0,
            borderRadius: 10,
            background: submitting ? "#829bb3" : "#1769aa",
            color: "white",
            fontWeight: 700,
            cursor: submitting ? "wait" : "pointer"
          }}
        >
          {submitting ? w("submitting") : w("submit")}
        </button>

        {message && (
          <p style={{
            marginTop: 14,
            color: submitted ? "#16834a" : "#b45309",
            fontSize: 13,
            overflowWrap: "anywhere"
          }}>
            {message}
          </p>
        )}

        <p style={{
          color: "#718096",
          fontSize: 12,
          marginTop: 16
        }}>
          {w("pending")}
        </p>
      </div>
    </div>
  );
}
