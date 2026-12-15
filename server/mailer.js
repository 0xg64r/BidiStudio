import nodemailer from "nodemailer";

const HOST = process.env.SMTP_HOST || "";
const PORT = Number(process.env.SMTP_PORT || 587);
const FROM = process.env.MAIL_FROM || "Bidi Studio <no-reply@bidistudio.shop>";
const BASE_URL = (process.env.BASE_URL || "").replace(/\/$/, "");

const transport = HOST
  ? nodemailer.createTransport({
      host: HOST,
      port: PORT,
      secure: process.env.SMTP_SECURE === "true" || PORT === 465,
      requireTLS: PORT !== 465 && process.env.SMTP_REQUIRE_TLS !== "false",
      ignoreTLS: process.env.SMTP_REQUIRE_TLS === "false",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || "" } : undefined,
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,
    })
  : null;

export const mailEnabled = () => !!transport;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function layout({ title, intro, button, link, outro }) {
  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#fbf5ee;font-family:Helvetica,Arial,sans-serif;color:#2a211c">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf5ee;padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #eadccd">
        <tr><td align="center" style="padding:28px 24px 8px"><img src="${BASE_URL}/images/logo.png" alt="Bidi Studio" width="120" style="display:block;width:120px;height:auto;border:0"></td></tr>
        <tr><td style="padding:8px 32px 0">
          <h1 style="margin:0 0 14px;font-family:Georgia,serif;font-weight:400;font-size:26px;line-height:1.25;color:#2a211c">${esc(title)}</h1>
          <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#5c4d43">${intro}</p>
        </td></tr>
        <tr><td align="center" style="padding:0 32px 22px">
          <a href="${esc(link)}" style="display:inline-block;background:#df271b;color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px;padding:14px 30px;border-radius:999px">${esc(button)}</a>
        </td></tr>
        <tr><td style="padding:0 32px 28px">
          <p style="margin:0 0 10px;font-size:13px;line-height:1.6;color:#85766b">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br><a href="${esc(link)}" style="color:#df271b;word-break:break-all">${esc(link)}</a></p>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#85766b">${outro}</p>
        </td></tr>
        <tr><td style="background:#2a211c;padding:18px 32px;color:#cbbdb1;font-size:12px;line-height:1.6">
          Bidi Studio · Déco &amp; accessoires en argile faits main · Ariana, Tunis<br>
          WhatsApp +216 27 522 296 · Instagram @bidi.studio.tn
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  return html;
}

export async function sendVerificationEmail(user, link) {
  const first = String(user.name || "").trim().split(/\s+/)[0] || "";
  const subject = "Confirmez votre adresse email — Bidi Studio";
  const text = `Bonjour ${first},

Bienvenue chez Bidi Studio ! Pour confirmer votre adresse email, ouvrez ce lien (valable 48 heures) :
${link}

Si vous n'avez pas créé de compte sur bidistudio.shop, ignorez simplement cet email.

Bidi Studio — Ariana, Tunis · WhatsApp +216 27 522 296`;
  const html = layout({
    title: `Bienvenue${first ? `, ${first}` : ""} !`,
    intro: "Merci d'avoir créé votre compte Bidi Studio. Confirmez votre adresse email pour suivre vos commandes et recevoir nos nouvelles en toute sécurité.",
    button: "Confirmer mon email",
    link,
    outro: "Ce lien est valable 48 heures. Si vous n'avez pas créé de compte sur bidistudio.shop, ignorez simplement cet email.",
  });
  if (!transport) {
    console.log(`[email non configuré] Lien de confirmation pour ${user.email} : ${link}`);
    return false;
  }
  await transport.sendMail({ from: FROM, to: user.email, subject, text, html });
  return true;
}
