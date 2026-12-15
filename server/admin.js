import { db } from "./db.js";

const [cmd, email = ""] = process.argv.slice(2);
const find = db.prepare("SELECT id, email, name, is_admin FROM users WHERE lower(email) = lower(?)");

if (cmd === "list") {
  const rows = db.prepare("SELECT email, name FROM users WHERE is_admin = 1").all();
  console.log(rows.length ? rows.map((r) => `${r.email}  (${r.name})`).join("\n") : "Aucun administrateur.");
} else if (cmd === "add" || cmd === "remove") {
  const u = find.get(email.trim());
  if (!u) {
    console.error(`Aucun compte avec l'email ${email}. Créez d'abord le compte sur le site.`);
    process.exit(1);
  }
  db.prepare("UPDATE users SET is_admin = ? WHERE id = ?").run(cmd === "add" ? 1 : 0, u.id);
  if (cmd === "remove") db.prepare("DELETE FROM sessions WHERE user_id = ?").run(u.id);
  console.log(cmd === "add" ? `${u.email} est maintenant administrateur.` : `${u.email} n'est plus administrateur.`);
} else {
  console.log("Usage : npm run admin -- list | add <email> | remove <email>");
  process.exit(cmd ? 1 : 0);
}
