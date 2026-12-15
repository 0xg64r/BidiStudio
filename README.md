# Bidi Studio — Boutique en ligne

Boutique en ligne de Bidi Studio, déco & accessoires en argile faits main à Ariana, Tunis.
Site en HTML/CSS/JS avec un petit serveur Node.js (comptes clients, commandes, paiement
à la livraison ou en ligne via Konnect, atelier sur mesure). Les commandes peuvent aussi
partir sur WhatsApp (+216 27 522 296).

## Pages

| Adresse               | Page                                        |
|-----------------------|---------------------------------------------|
| `/`                  | Accueil (slider, catégories, nouveautés…)   |
| `/boutique`          | Tous les produits (filtres, tri, pagination)|
| `/boutique/<cat>`    | Une catégorie                               |
| `/nouveautes`        | Produits `isNew: true`                      |
| `/promotions`        | Produits avec `oldPrice`                    |
| `/produit/<id>`      | Fiche produit                               |
| `/favoris`           | Favoris du visiteur                         |
| `/recherche/<texte>` | Résultats de recherche                      |
| `/a-propos`, `/faq` | Notre histoire, Aide & FAQ                  |

## Lancer en local

Il faut Node.js 22.13 ou plus récent (aucune base de données à installer : SQLite est intégré).

```sh
npm install        # une seule fois
npm start          # puis ouvrir http://localhost:8080
```

Réglages dans le fichier `.env` (copie de `.env.example`) :
- `DELIVERY_FEE` / `FREE_SHIPPING_FROM` : frais de livraison et seuil de livraison offerte (TND).
- `KONNECT_API_KEY`, `KONNECT_WALLET_ID`, `KONNECT_ENV` : paiement en ligne (voir plus bas).


## Comptes, commandes et paiement

- **Comptes clients** : inscription, connexion, profil + adresse, historique et suivi des commandes (`/compte`).
  Commander sans compte reste possible ; la commande rejoint le compte créé ensuite depuis le même navigateur (lien privé de la commande + même email).
- **Paiement à la livraison** (espèces) ou **paiement en ligne** via [Konnect](https://konnect.network) :
  carte bancaire, e-DINAR, wallet. Le serveur recalcule toujours les prix depuis `js/products.js`
  et revérifie chaque paiement auprès de Konnect avant de marquer une commande « payée ».
- Les articles « prix sur demande » (`price: null`) ne peuvent être payés qu'à la livraison.
- **Administration** (`/admin`) : liste des commandes, changement de statut (nouvelle → confirmée → expédiée → livrée)
  et de l'état de paiement, contact du client sur WhatsApp.
- **Atelier sur mesure** (`/sur-mesure`) : le client choisit une pièce et une couleur, dessine dessus
  (pinceau, gomme, tampons, texte), ajoute une photo d'inspiration et envoie sa demande. Vous la retrouvez dans
  `/admin` → « Sur mesure » avec le dessin : fixez un devis et un statut, le client les voit dans son compte.
- Les données sont dans `data/shop.db` et les dessins/photos dans `data/uploads/` : **sauvegardez le dossier `data/`**.

#### Administrateurs

Créez votre compte sur le site, puis sur le serveur :

```sh
cd /opt/bidi
npm run admin -- add votre@email     # donner l'accès à /admin
npm run admin -- list                # voir les administrateurs
npm run admin -- remove votre@email  # retirer l'accès
npm run admin -- reset-2fa votre@email  # si vous perdez votre téléphone
```

Activez ensuite la **double authentification** : Mon compte → Sécurité.

## Sécurité

- Double authentification (codes TOTP : Google Authenticator, 2FAS…) pour les administrateurs, sessions admin de 12 h.
- Mots de passe hachés (scrypt), mots de passe trop courants refusés, sessions stockées hachées en base, cookie `HttpOnly` / `Secure` / `SameSite=Lax`, déconnexion des autres appareils au changement de mot de passe.
- Limites de tentatives par adresse IP et par compte (connexion, inscription, commandes, demandes sur mesure).
- En-têtes de sécurité : CSP stricte, HSTS, `X-Frame-Options: DENY`, `Permissions-Policy`, `nosniff`.
- Journal de sécurité dans `/admin` → Sécurité : connexions, échecs, codes refusés, modifications de prix, de stock et de commandes (conservé 6 mois).
- Pare-feu `ufw` (ports 22, 80, 443) et `fail2ban` contre les attaques SSH.
- Le serveur Node n'écoute qu'en local (127.0.0.1) derrière Caddy, avec un service systemd isolé (lecture seule sauf `data/`).
- Ne mettez jamais `.env`, `data/` ni de clé `.pem` sur GitHub ou sur le serveur web (déjà exclus).

## Emails de confirmation

À l'inscription, un email « Confirmer mon email » est envoyé (lien valable 48 h, renvoyable depuis Mon compte).
Il faut un service d'envoi (Brevo, Resend, Mailjet…). Dans `/opt/bidi/.env` :

```
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=identifiant-smtp
SMTP_PASS=cle-smtp
MAIL_FROM=Bidi Studio <no-reply@bidistudio.shop>
```

Ajoutez aussi les enregistrements DNS (SPF, DKIM) donnés par le service pour `bidistudio.shop`, sinon les emails arrivent en spam.
Puis `sudo systemctl restart bidi`. Sans ces réglages, le lien est seulement écrit dans le journal du serveur.

## Activer le vrai paiement Konnect

1. Créez un compte marchand sur https://dashboard.konnect.network (test : https://dashboard.sandbox.konnect.network).
2. Récupérez la clé API et l'identifiant de wallet, puis mettez-les dans `.env`.
3. Testez avec `KONNECT_ENV=sandbox` et les cartes de test Konnect, puis passez à `KONNECT_ENV=production`.

Sans clé, en local, un **faux paiement de test** s'affiche (rien n'est débité). En production (`NODE_ENV=production`)
sans clé, le paiement en ligne est simplement désactivé.

## Mise en ligne

Le site a maintenant besoin d'un hébergement **Node.js** (Render, Railway, Fly.io, un VPS…), plus seulement un hébergement statique.
Mettez `BASE_URL=https://votre-domaine.tn` et `NODE_ENV=production` dans les variables d'environnement, et
gardez le dossier `data/` sur un disque persistant.

## Modifier les produits

Tout est dans `js/products.js` (catégories + produits, explications en haut du fichier).
Mettez les photos dans `images/` (format carré ou 4:5, ~1200 px) et indiquez-les dans `images: [...]`.
Une 2e photo s'affiche au survol de la carte produit.

Les 29 produits viennent des photos Instagram (`images/bidi.studio.tn/`, originaux non modifiés),
optimisées dans `images/products/`. Les prix sont à `null` → « Prix sur demande » : remplacez par le vrai prix (ex. `price: 45`).
Le dossier `images/bidi.studio.tn/` (28 Mo) n'est pas utilisé par le site : inutile de le mettre en ligne.

## Réglages

En haut de `js/app.js` : numéro WhatsApp, messages du bandeau, diapositives du slider,
et `FREE_SHIPPING_FROM` (ex. `150` pour afficher « livraison offerte dès 150 TND » + barre de progression dans le panier).

