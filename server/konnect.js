const ENV = process.env.KONNECT_ENV === "production" ? "production" : "sandbox";
const API = ENV === "production" ? "https://api.konnect.network/api/v2" : "https://api.sandbox.konnect.network/api/v2";
const KEY = process.env.KONNECT_API_KEY || "";
const WALLET = process.env.KONNECT_WALLET_ID || "";

export const paymentMode = () =>
  KEY && WALLET ? "konnect" : process.env.NODE_ENV === "production" ? "off" : "mock";

async function call(path, init = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { "x-api-key": KEY, "Content-Type": "application/json", ...(init.headers || {}) },
    signal: AbortSignal.timeout(15000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(`Konnect ${res.status}: ${JSON.stringify(body).slice(0, 300)}`);
    err.status = res.status;
    throw err;
  }
  return body;
}

export async function initPayment({ order, baseUrl }) {
  const [firstName, ...rest] = order.name.trim().split(/\s+/);
  const body = {
    receiverWalletId: WALLET,
    token: "TND",
    amount: order.total,
    type: "immediate",
    description: `Commande ${order.number} — Bidi Studio`,
    acceptedPaymentMethods: ["wallet", "bank_card", "e-DINAR"],
    lifespan: 30,
    checkoutForm: false,
    addPaymentFeesToAmount: false,
    firstName,
    lastName: rest.join(" ") || firstName,
    phoneNumber: order.phone.replace(/\D/g, "").slice(-8),
    email: order.email || undefined,
    orderId: order.number,
    webhook: `${baseUrl}/api/payments/konnect/webhook`,
    theme: "light",
  };
  const r = await call("/payments/init-payment", { method: "POST", body: JSON.stringify(body) });
  return { payUrl: r.payUrl, paymentRef: r.paymentRef };
}

export async function getPayment(paymentRef) {
  const { payment } = await call(`/payments/${encodeURIComponent(paymentRef)}`, { method: "GET" });
  const okTx = (payment.transactions || []).some((t) => t.status === "success");
  return {
    paid: payment.status === "completed" && okTx,
    amount: payment.amount,
    reached: payment.reachedAmount,
    orderId: payment.orderId,
    status: payment.status,
  };
}
