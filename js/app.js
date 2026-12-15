(() => {
  document.documentElement.classList.add("anim");
  const WHATSAPP_NUMBER = "21627522296";
  let FREE_SHIPPING_FROM = null;
  const ANNOUNCEMENTS = [
    "Fait main avec amour à Ariana, Tunis",
    "Paiement à la livraison ou en ligne (carte, e-DINAR)",
    "Service client : +216 27 522 296",
    "Chaque pièce est unique",
  ];
  const HERO_SLIDES = [
    { eyebrow: "Sets assortis", title: "Le cendrier et son briquet, <em>faits pour aller ensemble</em>", text: "Des sets façonnés et peints à la main à Tunis : cœurs, serpent, vinyle, piments…", cta: "Voir les sets", href: "/boutique/cendriers-briquets", image: "images/products/set-coeur-lucky-1.jpg", bg: "#f3e4d7", note: "fait main avec amour ♡" },
    { eyebrow: "Porte-clés & bijoux de sac", title: "Des petites choses avec beaucoup de <em>personnalité</em>", text: "Océan, citrons, oursons, foot, F1 : de quoi habiller vos clés et votre sac.", cta: "Découvrir", href: "/boutique/porte-cles", image: "images/products/bijou-sac-ocean-1.jpg", bg: "#f6e8cf", note: "léger comme tout ✦" },
    { eyebrow: "Sur mesure", title: "Votre portrait en <em>porte-clés</em>", text: "Envoyez-nous vos photos : nous modelons votre mini-vous à la main. Le cadeau qu'on n'oublie pas.", cta: "Dessiner ma pièce", href: "/sur-mesure", image: "images/products/porte-cles-couple-1.jpg", bg: "#efdfd8", note: "rien que pour vous ♡" },
  ];
  const PER_PAGE_OPTIONS = [12, 24, 48];
  const STORE = { cart: "bidi-cart-v2", wish: "bidi-wish-v1", view: "bidi-view-v1" };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  const fmt = (n) => `${Number(n).toFixed(2).replace(".", ",")} TND`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const hasPrice = (p) => typeof p.price === "number";
  const discount = (p) => (hasPrice(p) && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
  const priceText = (p, qty = 1) => (hasPrice(p) ? fmt(p.price * qty) : "Prix sur demande");
  const sortPrice = (p, dir) => (hasPrice(p) ? p.price * dir : Infinity);
  const plural = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;
  const countIn = (catId) => PRODUCTS.filter((p) => p.category === catId).length;
  const wa = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  const ICONS = {
    search: '<path d="M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm10 2-4.35-4.35"/>',
    heart: '<path d="M12 20.5s-7.5-4.6-7.5-10.4A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 7.5 2.7c0 5.8-7.5 10.4-7.5 10.4Z"/>',
    bag: '<path d="M5 8h14l-1.2 12.5H6.2L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    chevDown: '<path d="m6 9 6 6 6-6"/>',
    chevUp: '<path d="m6 15 6-6 6 6"/>',
    chevL: '<path d="m15 6-6 6 6 6"/>',
    chevR: '<path d="m9 6 6 6-6 6"/>',
    grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    list: '<path d="M4 5h4v4H4zM11 7h9M4 15h4v4H4zM11 17h9"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.5"/><circle cx="17" cy="17.5" r="1.5"/>',
    hand: '<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10Z"/>',
    star: '<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8 9.5 8 12 3Z"/>',
    whatsapp: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19l-4 1Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2L9 9.5Z"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6"/>',
    facebook: '<path d="M14 21v-8h3l.5-3.5H14V7.6c0-1 .3-1.6 1.7-1.6H18V3a24 24 0 0 0-2.7-.1c-2.6 0-4.3 1.6-4.3 4.4v2.2H8V13h3v8"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.6 2.3 4.3 5 4.5"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
    brush: '<path d="M14.5 4.5l5 5L10 19H5v-5l9.5-9.5Z"/><path d="M12.5 6.5l5 5"/>',
    eraser: '<path d="M8 20h12M5.5 14.5l8-8a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L12 18H8.5l-3-3a2 2 0 0 1 0-.5Z"/><path d="M9 11l5 5"/>',
    type: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    sparkle: '<path d="M12 3c.4 4.6 3.9 8.1 8.5 8.5-4.6.4-8.1 3.9-8.5 8.5-.4-4.6-3.9-8.1-8.5-8.5C8.1 11.1 11.6 7.6 12 3Z"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>',
  };
  const icon = (name, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  const hydrateIcons = (root = document) => $$("[data-icon]", root).forEach((el) => {
    if (!el.querySelector("svg.ic")) el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon));
  });

  let cart = load(STORE.cart, []).filter((l) => byId[l.id] && l.qty > 0);
  let wish = new Set(load(STORE.wish, []).filter((id) => byId[id]));

  function addToCart(id, qty = 1, color = "", note = "") {
    const p = byId[id];
    if (!p || p.soldOut) return;
    if (!color && p.colors?.length) color = p.colors[0].name;
    note = note.trim();
    const key = [id, color, note.toLowerCase()].join("::");
    const line = cart.find((l) => l.key === key);
    if (line) line.qty = Math.min(20, line.qty + qty);
    else cart.push({ key, id, qty, color, note });
    save(STORE.cart, cart);
    renderCart();
    flyToCart();
    bump("#cartCount");
    toast(`${icon("check")} Ajouté au panier : ${esc(p.name)}`, true);
  }

  function toggleWish(id) {
    if (wish.has(id)) { wish.delete(id); toast("Retiré des favoris"); }
    else { wish.add(id); toast(`${icon("heart")} Ajouté aux favoris`, true); bump("#wishCount"); }
    save(STORE.wish, [...wish]);
    $("#wishCount").textContent = wish.size; $("#wishCount").hidden = !wish.size;
    $$(`[data-wish="${CSS.escape(id)}"]`).forEach((b) => { b.setAttribute("aria-pressed", wish.has(id)); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); });
    if (currentRoute === "favoris") route();
  }

  const img = (src, alt, lazy = true) => src
    ? `<img src="${esc(src)}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ""}>`
    : `<div class="ph">${esc(alt)}</div>`;

  function badges(p) {
    const b = [];
    if (p.soldOut) b.push(`<span class="badge badge-dark">Épuisé</span>`);
    if (discount(p)) b.push(`<span class="badge badge-sale">-${discount(p)}%</span>`);
    if (p.isNew) b.push(`<span class="badge">Nouveau</span>`);
    if (p.custom) b.push(`<span class="badge badge-custom">Personnalisable</span>`);
    return b.length ? `<div class="badges">${b.join("")}</div>` : "";
  }

  function priceHTML(p, big = false) {
    if (!hasPrice(p)) return `<div class="price${big ? " price-big" : ""}"><span class="price-now price-ask">Prix sur demande</span></div>`;
    return `<div class="price${big ? " price-big" : ""}">
      ${discount(p) ? `<s class="price-old">${fmt(p.oldPrice)}</s>` : ""}
      <span class="price-now${discount(p) ? " is-sale" : ""}">${fmt(p.price)}</span>
    </div>`;
  }

  const swatchDot = (c) => `<span class="dot" style="background:${esc(c.hex)}" title="${esc(c.name)}"></span>`;

  function card(p) {
    const [a, b] = p.images || [];
    return `
      <article class="card${p.soldOut ? " is-sold" : ""}">
        <div class="card-media">
          <a href="/produit/${esc(p.id)}" class="card-img${b ? " has-alt" : ""}" aria-label="${esc(p.name)}">
            ${img(a, p.name)}${b ? img(b, p.name) : ""}
          </a>
          ${badges(p)}
          <button class="wish-btn" data-wish="${esc(p.id)}" aria-pressed="${wish.has(p.id)}" aria-label="Ajouter aux favoris">${icon("heart")}</button>
          <div class="card-actions">
            <button data-quick="${esc(p.id)}" aria-label="Aperçu rapide">${icon("eye")}<span>Aperçu rapide</span></button>
            ${p.soldOut ? "" : `<button data-add="${esc(p.id)}" aria-label="Ajouter au panier">${icon("bag")}<span>Ajouter</span></button>`}
          </div>
        </div>
        <div class="card-body">
          <span class="card-cat">${esc(catById[p.category]?.name || "")}</span>
          <h3 class="card-title"><a href="/produit/${esc(p.id)}">${esc(p.name)}</a></h3>
          <p class="card-desc">${esc(p.description || "")}</p>
          ${priceHTML(p)}
          ${p.colors?.length ? `<div class="dots">${p.colors.slice(0, 4).map(swatchDot).join("")}${p.colors.length > 4 ? `<small>+${p.colors.length - 4}</small>` : ""}</div>` : ""}
          ${p.soldOut ? "" : `<button class="btn btn-outline btn-sm card-add-list" data-add="${esc(p.id)}">Ajouter au panier</button>`}
        </div>
      </article>`;
  }

  const rail = (list, id) => `
    <div class="rail-wrap">
      <button class="rail-btn prev" data-rail="${id}" data-dir="-1" aria-label="Précédent">${icon("chevL")}</button>
      <div class="rail" id="${id}">${list.map(card).join("")}</div>
      <button class="rail-btn next" data-rail="${id}" data-dir="1" aria-label="Suivant">${icon("chevR")}</button>
    </div>`;

  const crumbs = (items) => `
    <nav class="crumbs" aria-label="Fil d'Ariane">
      <a href="/">Accueil</a>
      ${items.map(([label, href]) => href ? `<span>/</span><a href="${href}">${esc(label)}</a>` : `<span>/</span><span aria-current="page">${esc(label)}</span>`).join("")}
    </nav>`;

  function productForm(p, compact = false) {
    const stockMsg = p.soldOut
      ? `<p class="stock out">Épuisé, revient bientôt</p>`
      : p.stock && p.stock <= 3
        ? `<p class="stock low">Derniers articles en stock</p>`
        : `<p class="stock in">${icon("check")} En stock</p>`;
    return `
      <div class="pform" data-pform="${esc(p.id)}" data-color="${esc(p.colors?.[0]?.name || "")}" data-qty="1">
        <p class="eyebrow"><a href="/boutique/${esc(p.category)}">${esc(catById[p.category]?.name || "")}</a></p>
        <h1 class="pf-title">${esc(p.name)}</h1>
        ${p.ref ? `<p class="pf-ref">Référence : ${esc(p.ref)}</p>` : ""}
        <div class="pf-price">
          ${priceHTML(p, true)}
          ${discount(p) ? `<span class="save">Économisez ${fmt(p.oldPrice - p.price)}</span>` : ""}
        </div>
        ${compact ? `<p class="pf-desc">${esc(p.description || "")}</p>` : ""}
        ${p.colors?.length ? `
          <div class="pf-field">
            <span class="pf-label">Couleur : <strong data-color-label>${esc(p.colors[0].name)}</strong></span>
            <div class="swatches">
              ${p.colors.map((c, i) => `<button type="button" class="swatch${i === 0 ? " active" : ""}" data-pf-color="${esc(c.name)}" style="--sw:${esc(c.hex)}" aria-label="${esc(c.name)}" title="${esc(c.name)}"></button>`).join("")}
            </div>
          </div>` : ""}
        <div class="pf-field">
          <label class="pf-label" for="note-${esc(p.id)}${compact ? "-q" : ""}">Personnalisation <span class="muted">(facultatif)</span></label>
          <input class="input" id="note-${esc(p.id)}${compact ? "-q" : ""}" data-pf-note maxlength="120" placeholder="Initiale, taille, message…">
        </div>
        ${stockMsg}
        <div class="pf-buy">
          <div class="qty">
            <button type="button" data-pf-qty="-1" aria-label="Diminuer">−</button>
            <span data-qty-val>1</span>
            <button type="button" data-pf-qty="1" aria-label="Augmenter">+</button>
          </div>
          <button class="btn btn-primary" data-pf-add ${p.soldOut ? "disabled" : ""}>${icon("bag")} ${p.soldOut ? "Épuisé" : "Ajouter au panier"}</button>
          <button class="icon-btn wish-lg" data-wish="${esc(p.id)}" aria-pressed="${wish.has(p.id)}" aria-label="Ajouter aux favoris">${icon("heart")}</button>
        </div>
        ${p.soldOut ? "" : `<button class="btn btn-wa btn-block" data-pf-wa>${icon("whatsapp")} Commander directement sur WhatsApp</button>`}
        ${p.compose ? `<a class="btn btn-outline btn-block" href="/sur-mesure?type=${esc(p.compose)}">${icon("brush")} Composer le mien, charm par charm</a>` : ""}
        ${compact
          ? `<a class="link-more" href="/produit/${esc(p.id)}">Voir la fiche produit complète →</a>`
          : `<ul class="perks">
              <li>${icon("hand")} Fait main à Tunis, chaque pièce est unique</li>
              <li>${icon("truck")} Livraison partout en Tunisie</li>
              <li>${icon("card")} Paiement à la livraison ou en ligne</li>
            </ul>`}
      </div>`;
  }

  const app = $("#app");
  let currentRoute = "";
  let heroTimer = null;

  const SPARK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.6 6.5 5.5 11.4 12 12-6.5.6-11.4 5.5-12 12-.6-6.5-5.5-11.4-12-12C6.5 11.4 11.4 6.5 12 0Z"/></svg>';
  const SPARKLES = `<span class="sparkle sp1">${SPARK_SVG}</span><span class="sparkle sp2">${SPARK_SVG}</span><span class="sparkle sp3">${SPARK_SVG}</span>`;
  function pageHome() {
    const news = PRODUCTS.filter((p) => p.isNew && !p.soldOut);
    const firstCat = CATEGORIES[0]?.id;
    app.innerHTML = `
      <section class="hero" aria-roledescription="carrousel">
        <div class="hero-slides">
          ${HERO_SLIDES.map((s, i) => `
            <div class="slide${i === 0 ? " active" : ""}" style="--slide-bg:${esc(s.bg)}" aria-hidden="${i !== 0}">
              <div class="container slide-inner">
                <div class="slide-text">
                  <p class="eyebrow">${esc(s.eyebrow)}</p>
                  <h2 class="slide-title">${s.title}</h2>
                  <p class="slide-lead">${esc(s.text)}</p>
                  <a class="btn btn-primary" href="${esc(s.href)}"${s.href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${esc(s.cta)}</a>
                </div>
                <div class="slide-media"><span class="blob" aria-hidden="true"></span>${img(s.image, "", i !== 0)}${SPARKLES}${s.note ? `<span class="hand hero-note" aria-hidden="true">${esc(s.note)}</span>` : ""}</div>
              </div>
            </div>`).join("")}
        </div>
        <button class="hero-arrow prev" data-hero="-1" aria-label="Diapositive précédente">${icon("chevL")}</button>
        <button class="hero-arrow next" data-hero="1" aria-label="Diapositive suivante">${icon("chevR")}</button>
        <div class="hero-dots">${HERO_SLIDES.map((_, i) => `<button class="${i === 0 ? "active" : ""}" data-hero-go="${i}" aria-label="Diapositive ${i + 1}"></button>`).join("")}</div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head center">
            <p class="eyebrow">Nos catégories</p>
            <h2>Trouvez votre petite pièce</h2>
          </div>
          <div class="cat-circles">
            ${CATEGORIES.map((c) => `
              <a class="cat-circle" href="/boutique/${esc(c.id)}">
                <span class="cat-img">${img(byId[c.cover]?.images?.[0], c.name)}</span>
                <strong>${esc(c.name)}</strong>
                <small>${plural(countIn(c.id), "article")}</small>
              </a>`).join("")}
          </div>
        </div>
      </section>

      ${news.length ? `
      <section class="section section-alt">
        <div class="container">
          <div class="section-head split">
            <div>
              <p class="eyebrow">Nouveautés</p>
              <h2>Tout juste sorties de l'atelier</h2>
              <p class="muted">Les dernières pièces façonnées à la main, en quantités limitées.</p>
            </div>
            <a class="btn btn-outline" href="/nouveautes">Découvrez nos nouveautés</a>
          </div>
          <div class="grid grid-4">${news.slice(0, 4).map(card).join("")}</div>
        </div>
      </section>` : ""}

      <section class="section">
        <div class="container promo">
          <div class="promo-media">${img("images/products/custom-orders-1.jpg", "Sets cendrier et étui à briquet sur commande")}</div>
          <div class="promo-text">
            <p class="eyebrow">Fait sur commande</p>
            <h2>Une pièce rien que pour vous</h2>
            <p>Un set cendrier + briquet à vos couleurs, un porte-clés à votre image, un prénom, une date ? Dites-nous ce que vous imaginez : nous le façonnons à la main, en pièce unique.</p>
            <a class="btn btn-primary" href="/sur-mesure">${icon("brush")} Dessiner ma pièce</a>
          </div>
        </div>
      </section>

      <section class="section section-alt">
        <div class="container">
          <div class="section-head center">
            <p class="eyebrow">La collection</p>
            <h2>Nos collections</h2>
          </div>
          <div class="tabs" role="tablist">
            ${CATEGORIES.map((c, i) => `<button role="tab" class="tab${i === 0 ? " active" : ""}" data-tab="${esc(c.id)}" aria-selected="${i === 0}">${esc(c.name)}</button>`).join("")}
          </div>
          <div id="tabRail">${firstCat ? rail(PRODUCTS.filter((p) => p.category === firstCat), "rail-tabs") : ""}</div>
          <div class="center mt"><a class="btn btn-outline" id="tabMore" href="/boutique/${esc(firstCat)}">Voir toute la collection</a></div>
        </div>
      </section>

      <section class="section atelier">
        <div class="container atelier-grid">
          <div class="atelier-media">
            <div class="atelier-video"><video data-src="images/media/atelier.mp4" poster="images/media/atelier-poster.jpg" muted loop playsinline preload="none" aria-label="Une pièce modelée à la main dans l'atelier"></video></div>
            <div class="atelier-photo">${img("images/products/plateau-cactus-1.jpg", "Porte-bijoux cactus fait main")}</div>
            <span class="hand atelier-note" aria-hidden="true">dans l'atelier ✦</span>
          </div>
          <div class="atelier-text">
            <p class="eyebrow">Notre histoire</p>
            <h2>Fait lentement, à la main, à <em>Tunis</em>.</h2>
            <p>Bidi Studio est un petit atelier d'argile basé à Ariana. Chaque cendrier, étui à briquet, vide-poche ou porte-clés commence par une boule d'argile, et finit entre vos mains.</p>
            <ol class="atelier-steps">
              <li><b>01</b><span><strong>On façonne</strong>Chaque forme est modelée à la main.</span></li>
              <li><b>02</b><span><strong>On peint</strong>Motifs et couleurs, au pinceau.</span></li>
              <li><b>03</b><span><strong>On vernit</strong>Pour une pièce qui dure.</span></li>
            </ol>
            <a class="link-more" href="/a-propos">Lire notre histoire →</a>
          </div>
        </div>
      </section>

      <section class="section-sm insta">
        <div class="container">
          <div class="section-head center">
            <p class="eyebrow"><a href="https://www.instagram.com/bidi.studio.tn/" target="_blank" rel="noopener">@bidi.studio.tn</a></p>
            <h2>Suivez l'atelier sur Instagram</h2>
          </div>
          <div class="insta-grid">
            <a href="https://www.instagram.com/p/Dbq4FGoiI79/" target="_blank" rel="noopener" aria-label="Voir cette publication sur Instagram">${img("images/products/set-vache-1.jpg", "")}<span>${icon("instagram")}</span></a>
            <a href="https://www.instagram.com/p/DaqTdSLI9MB/" target="_blank" rel="noopener" aria-label="Voir cette publication sur Instagram">${img("images/products/bijou-sac-ocean-1.jpg", "")}<span>${icon("instagram")}</span></a>
            <a href="https://www.instagram.com/p/DZf1U63oCiV/" target="_blank" rel="noopener" aria-label="Voir cette publication sur Instagram">${img("images/products/plateau-cactus-1.jpg", "")}<span>${icon("instagram")}</span></a>
            <a href="https://www.instagram.com/p/DcB69ZvoXQM/" target="_blank" rel="noopener" aria-label="Voir cette publication sur Instagram">${img("images/products/porte-cles-oursons-1.jpg", "")}<span>${icon("instagram")}</span></a>
            <a href="https://www.instagram.com/p/Dbq4FGoiI79/" target="_blank" rel="noopener" aria-label="Voir cette publication sur Instagram">${img("images/products/set-lys-bleu-1.jpg", "")}<span>${icon("instagram")}</span></a>
            <a href="https://www.instagram.com/p/DeSE68NiEhT/" target="_blank" rel="noopener" aria-label="Voir cette publication sur Instagram">${img("images/products/boite-bijoux-lit-1.jpg", "")}<span>${icon("instagram")}</span></a>
          </div>
        </div>
      </section>`;
    startHero();
  }

  let col = null;

  function pageCollection({ key, title, intro, crumb, list, showCats }) {
    const prices = list.filter(hasPrice).map((p) => p.price);
    const lo = prices.length ? Math.floor(Math.min(...prices)) : 0, hi = prices.length ? Math.ceil(Math.max(...prices)) : 0;
    if (!col || col.key !== key) {
      col = { key, cats: new Set(), colors: new Set(), min: lo, max: hi, sort: "featured", perPage: PER_PAGE_OPTIONS[0], page: 1, onlyStock: false };
    }
    col.list = list; col.lo = lo; col.hi = hi;
    const view = load(STORE.view, "grid");

    const catCounts = CATEGORIES.map((c) => [c, list.filter((p) => p.category === c.id).length]).filter(([, n]) => n);
    const colorMap = new Map();
    list.forEach((p) => (p.colors || []).forEach((c) => {
      const e = colorMap.get(c.name) || { ...c, n: 0 }; e.n++; colorMap.set(c.name, e);
    }));

    app.innerHTML = `
      <div class="page-head">
        <div class="container">
          ${crumbs(crumb)}
          <h1>${esc(title)}</h1>
          ${intro ? `<p class="muted">${esc(intro)}</p>` : ""}
          ${showCats ? `<div class="subcats">${CATEGORIES.map((c) => `
            <a href="/boutique/${esc(c.id)}" class="subcat">${img(byId[c.cover]?.images?.[0], c.name)}<span>${esc(c.name)}</span></a>`).join("")}</div>` : ""}
        </div>
      </div>
      <div class="container shop-layout">
        <aside class="filters" id="filters" aria-label="Filtres">
          <div class="filters-head">
            <h3>Filtrer par</h3>
            <button class="icon-btn filters-close" data-filters-close aria-label="Fermer">${icon("close")}</button>
          </div>
          ${prices.length > 1 && lo < hi ? `
          <div class="fgroup">
            <h4>Prix</h4>
            <div class="range" style="--lo:${lo};--hi:${hi}">
              <input type="range" id="fMin" min="${lo}" max="${hi}" step="1" value="${col.min}" aria-label="Prix minimum">
              <input type="range" id="fMax" min="${lo}" max="${hi}" step="1" value="${col.max}" aria-label="Prix maximum">
              <div class="range-track"><div class="range-fill" id="rangeFill"></div></div>
            </div>
            <p class="range-label" id="rangeLabel"></p>
          </div>` : ""}
          ${catCounts.length > 1 ? `
          <div class="fgroup">
            <h4>Catégories</h4>
            ${catCounts.map(([c, n]) => `
              <label class="check"><input type="checkbox" data-fcat="${esc(c.id)}" ${col.cats.has(c.id) ? "checked" : ""}><span>${esc(c.name)}</span><small>(${n})</small></label>`).join("")}
          </div>` : ""}
          ${colorMap.size ? `
          <div class="fgroup">
            <h4>Couleur</h4>
            <div class="fcolors">
            ${[...colorMap.values()].map((c) => `
              <label class="fcolor" title="${esc(c.name)}">
                <input type="checkbox" data-fcolor="${esc(c.name)}" ${col.colors.has(c.name) ? "checked" : ""}>
                <span class="dot" style="background:${esc(c.hex)}"></span><span>${esc(c.name)}</span><small>(${c.n})</small>
              </label>`).join("")}
            </div>
          </div>` : ""}
          <div class="fgroup">
            <h4>Disponibilité</h4>
            <label class="check"><input type="checkbox" id="fStock" ${col.onlyStock ? "checked" : ""}><span>En stock uniquement</span></label>
          </div>
          <div class="filters-foot">
            <button class="btn btn-outline btn-sm" data-filters-reset>Réinitialiser</button>
            <button class="btn btn-primary btn-sm" data-filters-close>OK</button>
          </div>
        </aside>

        <section class="results">
          <div class="toolbar">
            <button class="btn btn-outline btn-sm filters-open" data-filters-open>${icon("filter")} Filtrer</button>
            <span class="result-count" id="resultCount"></span>
            <div class="toolbar-right">
              <label class="select"><span>Trier par :</span>
                <select id="sortSel">
                  <option value="featured">Pertinence</option>
                  <option value="new">Nouveautés</option>
                  <option value="price-asc">Prix, croissant</option>
                  <option value="price-desc">Prix, décroissant</option>
                  <option value="name">Nom, A à Z</option>
                </select>
              </label>
              <label class="select per-page"><span class="visually-hidden">Par page</span>
                <select id="perPageSel">${PER_PAGE_OPTIONS.map((n) => `<option value="${n}">${n} par page</option>`).join("")}</select>
              </label>
              <div class="view-toggle" role="group" aria-label="Affichage">
                <button data-view="grid" aria-pressed="${view === "grid"}" aria-label="Grille">${icon("grid")}</button>
                <button data-view="list" aria-pressed="${view === "list"}" aria-label="Liste">${icon("list")}</button>
              </div>
            </div>
          </div>
          <div class="active-filters" id="activeFilters"></div>
          <div class="grid grid-3 ${view === "list" ? "is-list" : ""}" id="grid"></div>
          <nav class="pager" id="pager" aria-label="Pagination"></nav>
        </section>
      </div>`;
    $("#sortSel").value = col.sort;
    $("#perPageSel").value = col.perPage;
    renderResults();
  }

  function filtered() {
    let l = col.list.filter((p) =>
      (!hasPrice(p) || (p.price >= col.min && p.price <= col.max)) &&
      (!col.cats.size || col.cats.has(p.category)) &&
      (!col.colors.size || (p.colors || []).some((c) => col.colors.has(c.name))) &&
      (!col.onlyStock || !p.soldOut));
    const s = col.sort;
    if (s === "price-asc") l.sort((a, b) => sortPrice(a, 1) - sortPrice(b, 1));
    else if (s === "price-desc") l.sort((a, b) => sortPrice(a, -1) - sortPrice(b, -1));
    else if (s === "name") l.sort((a, b) => a.name.localeCompare(b.name, "fr"));
    else if (s === "new") l.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    return l.sort((a, b) => Number(!!a.soldOut) - Number(!!b.soldOut));
  }

  function renderResults() {
    if (!col) return;
    const all = filtered();
    const pages = Math.max(1, Math.ceil(all.length / col.perPage));
    col.page = Math.min(col.page, pages);
    const start = (col.page - 1) * col.perPage;
    const pageItems = all.slice(start, start + col.perPage);

    const fill = $("#rangeFill");
    if (fill) {
      const span = Math.max(1, col.hi - col.lo);
      fill.style.left = `${((col.min - col.lo) / span) * 100}%`;
      fill.style.right = `${100 - ((col.max - col.lo) / span) * 100}%`;
      $("#rangeLabel").textContent = `${fmt(col.min)} – ${fmt(col.max)}`;
    }

    $("#resultCount").textContent = all.length
      ? `Affichage ${start + 1}-${start + pageItems.length} de ${plural(all.length, "article")}`
      : "0 article";

    const chips = [];
    col.cats.forEach((id) => chips.push(`<button data-rm-cat="${esc(id)}">${esc(catById[id]?.name)} ${icon("close")}</button>`));
    col.colors.forEach((n) => chips.push(`<button data-rm-color="${esc(n)}">${esc(n)} ${icon("close")}</button>`));
    if (col.min > col.lo || col.max < col.hi) chips.push(`<button data-rm-price>${fmt(col.min)} – ${fmt(col.max)} ${icon("close")}</button>`);
    if (col.onlyStock) chips.push(`<button data-rm-stock>En stock ${icon("close")}</button>`);
    $("#activeFilters").innerHTML = chips.length ? `<span>Filtres actifs :</span>${chips.join("")}<button class="clear" data-filters-reset>Tout effacer</button>` : "";

    $("#grid").innerHTML = pageItems.length
      ? pageItems.map(card).join("")
      : `<div class="empty-state"><p>Aucun article ne correspond à votre recherche.</p><button class="btn btn-outline" data-filters-reset>Réinitialiser les filtres</button></div>`;

    $("#pager").innerHTML = pages > 1 ? `
      <button data-page="${col.page - 1}" ${col.page === 1 ? "disabled" : ""}>${icon("chevL")} Précédent</button>
      ${Array.from({ length: pages }, (_, i) => `<button data-page="${i + 1}" class="${i + 1 === col.page ? "active" : ""}">${i + 1}</button>`).join("")}
      <button data-page="${col.page + 1}" ${col.page === pages ? "disabled" : ""}>Suivant ${icon("chevR")}</button>` : "";
  }

  function pageProduct(id) {
    const p = byId[id];
    if (!p) return pageNotFound();
    const cat = catById[p.category];
    const images = p.images?.length ? p.images : [""];
    const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id);
    const others = PRODUCTS.filter((x) => x.category !== p.category && !x.soldOut).slice(0, 8);
    document.title = `${p.name} — Bidi Studio`;
    app.innerHTML = `
      <div class="container">
        ${crumbs([["Boutique", "/boutique"], [cat?.name || "", `/boutique/${p.category}`], [p.name]])}
        <div class="product">
          <div class="gallery">
            <div class="gallery-main" id="galleryMain">
              ${img(images[0], p.name, false)}
              ${badges(p)}
            </div>
            ${images.length > 1 ? `<div class="thumbs">${images.map((src, i) => `
              <button class="thumb${i === 0 ? " active" : ""}" data-thumb="${esc(src)}" aria-label="Image ${i + 1}">${img(src, "")}</button>`).join("")}</div>` : ""}
          </div>
          <div class="product-info">
            ${productForm(p)}
          </div>
        </div>

        <div class="ptabs">
          <div class="tabs" role="tablist">
            <button class="tab active" data-ptab="desc" role="tab">Description</button>
            ${p.features ? `<button class="tab" data-ptab="feat" role="tab">Caractéristiques</button>` : ""}
            <button class="tab" data-ptab="ship" role="tab">Livraison & commande</button>
          </div>
          <div class="ptab-panel" data-panel="desc"><p>${esc(p.description || "")}</p><p class="muted">Chaque pièce étant faite à la main, de légères variations de forme et de couleur sont possibles : c'est ce qui la rend unique.</p></div>
          ${p.features ? `<div class="ptab-panel" data-panel="feat" hidden>
            <table class="features">${Object.entries(p.features).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>
          </div>` : ""}
          <div class="ptab-panel" data-panel="ship" hidden>
            <p>Ajoutez vos pièces au panier puis cliquez sur « Passer la commande ». Payez à la livraison en espèces ou en ligne (carte bancaire, e-DINAR). Vous pouvez suivre votre commande depuis votre compte.</p>
            <p class="muted">Livraison partout en Tunisie, frais selon votre ville.</p>
          </div>
        </div>

        ${related.length ? `<section class="section-sm"><div class="section-head split"><h2>Dans la même catégorie</h2><a class="link-more" href="/boutique/${esc(p.category)}">Tout voir →</a></div>${rail(related, "rail-rel")}</section>` : ""}
        ${others.length ? `<section class="section-sm"><div class="section-head"><h2>Vous aimerez aussi</h2></div>${rail(others, "rail-oth")}</section>` : ""}
      </div>`;
  }

  function pageWishlist() {
    const list = [...wish].map((id) => byId[id]).filter(Boolean);
    app.innerHTML = `
      <div class="page-head"><div class="container">
        ${crumbs([["Mes favoris"]])}
        <h1>Mes favoris</h1>
        <p class="muted">${list.length ? plural(list.length, "article") + " enregistré" + (list.length > 1 ? "s" : "") : "Vous n'avez pas encore de favoris."}</p>
      </div></div>
      <div class="container section-sm">
        ${list.length
          ? `<div class="grid grid-4">${list.map(card).join("")}</div>`
          : `<div class="empty-state">${icon("heart", "ic-xl")}<p>Cliquez sur le cœur d'un article pour le retrouver ici.</p><a class="btn btn-primary" href="/boutique">Découvrir la boutique</a></div>`}
      </div>`;
  }

  function pageAbout() {
    app.innerHTML = `
      <div class="page-head"><div class="container">${crumbs([["Notre histoire"]])}<h1>Notre histoire</h1></div></div>
      <div class="container section-sm">
        <div class="promo">
          <div class="promo-media"><video src="images/media/atelier.mp4" poster="images/media/atelier-poster.jpg" autoplay muted loop playsinline aria-label="Une pièce en cours de modelage à l'atelier"></video></div>
          <div class="promo-text">
            <p class="eyebrow">Bidi Studio</p>
            <h2>Fait lentement, à la main, à Tunis.</h2>
            <p>Bidi Studio est un petit atelier d'argile basé à Ariana. Chaque cendrier, étui à briquet, vide-poche ou porte-clés commence par une boule d'argile, puis est façonné, séché, peint et fini à la main.</p>
            <p>Nous travaillons en petites séries : chaque pièce porte de légères variations de forme et de couleur. Ce n'est pas un défaut, c'est ce qui rend votre pièce unique.</p>
            <div class="stats"><div><strong>100%</strong><span>Fait main</span></div><div><strong>Petites</strong><span>séries</span></div><div><strong>Tunis</strong><span>Fabrication locale</span></div></div>
            <a class="btn btn-primary" href="/boutique">Découvrir la boutique</a>
          </div>
        </div>
      </div>`;
  }

  function pageFaq() {
    const qa = [
      ["Comment passer commande ?", "Ajoutez vos articles au panier puis cliquez sur « Passer la commande ». Indiquez votre adresse, choisissez votre mode de paiement et validez. Vous pouvez commander avec ou sans compte, ou encore nous envoyer votre panier sur WhatsApp."],
      ["Pourquoi créer un compte ?", "Pour suivre l'état de vos commandes, retrouver votre historique et ne plus ressaisir votre adresse. Les commandes passées sans compte avec le même email sont ajoutées automatiquement."],
      ["Livrez-vous partout en Tunisie ?", "Oui. Les frais de livraison dépendent de votre ville et vous sont confirmés sur WhatsApp avant l'expédition."],
      ["Comment payer ?", "Au choix : en espèces à la livraison, ou en ligne par carte bancaire, e-DINAR ou wallet Konnect (paiement sécurisé). Les articles « prix sur demande » se règlent à la livraison, après confirmation du prix."],
      ["Puis-je commander une pièce personnalisée ?", "Oui ! Couleurs, initiales, créations sur mesure : envoyez-nous votre idée et nous vous indiquerons ce qui est possible, le prix et le délai."],
      ["Ma pièce sera-t-elle identique à la photo ?", "Très proche, mais pas identique : chaque pièce est faite à la main, de petites différences de forme et de couleur sont normales."],
      ["Comment entretenir mes pièces en argile ?", "Gardez-les au sec et essuyez-les délicatement avec un chiffon doux et sec. Nos pièces sont décoratives et ne conviennent pas aux aliments ni à l'eau."],
    ];
    app.innerHTML = `
      <div class="page-head"><div class="container">${crumbs([["Aide & FAQ"]])}<h1>Aide & FAQ</h1><p class="muted">Une autre question ? <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">Écrivez-nous sur WhatsApp</a>.</p></div></div>
      <div class="container section-sm">
        <ol class="steps">
          <li><span class="step-n">01</span><strong>Choisissez vos pièces</strong><p>Ajoutez-les au panier, avec vos préférences de couleur ou de personnalisation.</p></li>
          <li><span class="step-n">02</span><strong>Validez et payez</strong><p>Indiquez votre adresse et payez à la livraison ou en ligne. Avec ou sans compte.</p></li>
          <li><span class="step-n">03</span><strong>Suivi & livraison</strong><p>Nous confirmons votre commande puis l'expédions. Suivez chaque étape depuis votre compte.</p></li>
        </ol>
        <div class="faq-list">${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
      </div>`;
  }

  function pageNotFound() {
    app.innerHTML = `<div class="container section"><div class="empty-state"><h1>Page introuvable</h1><p>Cette page n'existe pas ou plus.</p><a class="btn btn-primary" href="/">Retour à l'accueil</a></div></div>`;
  }

  let server = { ok: false, config: null };
  let me = null;
  let routeSeq = 0;
  let query = new URLSearchParams();

  async function apiFetch(path, { method = "GET", body } = {}) {
    const res = await fetch(`/api${path}`, {
      method, credentials: "same-origin",
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20000),
    });
    let data = {};
    try { data = await res.json(); } catch {}
    if (!res.ok) throw Object.assign(new Error(data.error || "Une erreur est survenue. Réessayez."), { status: res.status, data });
    return data;
  }

  const GOVS = ["Ariana", "Béja", "Ben Arous", "Bizerte", "Gabès", "Gafsa", "Jendouba", "Kairouan", "Kasserine", "Kébili", "Le Kef", "Mahdia", "La Manouba", "Médenine", "Monastir", "Nabeul", "Sfax", "Sidi Bouzid", "Siliana", "Sousse", "Tataouine", "Tozeur", "Tunis", "Zaghouan"];
  const STATUS = { new: "Nouvelle", confirmed: "Confirmée", shipped: "Expédiée", delivered: "Livrée", cancelled: "Annulée" };
  const PAY_STATUS = { unpaid: "Non payée", pending: "Paiement en attente", paid: "Payée", failed: "Paiement échoué", refunded: "Remboursée" };
  const PAY_METHOD = { cash: "Paiement à la livraison", online: "Paiement en ligne" };
  const toDate = (s) => new Date(String(s).replace(" ", "T") + "Z");
  const fmtDate = (s) => toDate(s).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const fmtDateTime = (s) => toDate(s).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const money = (n) => (n === null || n === undefined ? "Sur devis" : fmt(n));
  const pill = (kind, value, labels) => `<span class="pill pill-${kind}-${esc(value)}">${esc(labels[value] || value)}</span>`;

  function updateAccountUI() {
    const btn = $("#accountBtn");
    btn.href = me ? "/compte" : "/connexion";
    btn.setAttribute("aria-label", me ? `Mon compte (${me.name})` : "Se connecter");
    btn.classList.toggle("is-logged", !!me);
    $("#checkoutBtn").hidden = !server.ok;
    $("#cartHint").textContent = server.ok ? "Frais de livraison calculés à l'étape suivante." : "Les frais de livraison sont confirmés avec vous sur WhatsApp.";
    $("#waOrder").classList.toggle("solo", !server.ok);
    if (!server.ok) $("#waOrder").open = true;
    const acc = $("#mnavAccount");
    if (acc) { acc.setAttribute("href", btn.getAttribute("href")); acc.innerHTML = `<span class="mnav-acc">${icon("user")} Mon compte</span>${me ? `<small>${esc(me.name.split(" ")[0])}</small>` : ""}`; }
  }

  const loading = () => { app.innerHTML = `<div class="container section"><div class="loader" role="status" aria-label="Chargement"></div></div>`; };
  function needServer() {
    app.innerHTML = `<div class="container section"><div class="empty-state">${icon("user", "ic-xl")}<h2>Service momentanément indisponible</h2>
      <p>Les comptes et le paiement en ligne ne sont pas disponibles pour le moment. Vous pouvez toujours commander via WhatsApp depuis votre panier.</p>
      <a class="btn btn-primary" href="/boutique">Retour à la boutique</a></div></div>`;
  }
  function setBusy(form, busy) {
    const b = $("button[type=submit]", form);
    if (!b) return;
    if (busy) { b.dataset.label = b.innerHTML; b.disabled = true; b.innerHTML = `<span class="spinner"></span> Patientez…`; }
    else { b.disabled = false; if (b.dataset.label) b.innerHTML = b.dataset.label; }
  }
  function formError(form, msg) { const el = $(".form-error", form); if (el) { el.textContent = msg || ""; el.hidden = !msg; } }

  function loginStep(f, code) {
    $(".login-creds", f).hidden = code;
    $("#codeField", f).hidden = !code;
    $(".tfa-back", f).hidden = !code;
    $(".login-forgot", f).hidden = code;
    const b = $("button[type=submit]", f);
    b.textContent = code ? "Vérifier" : "Se connecter"; b.dataset.label = b.textContent;
    if (!code) { $("#codeField input", f).value = ""; formError(f, ""); $("input[name=password]", f).focus(); }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tfa-back]"); if (b) loginStep(b.closest("form"), false);
  });
  document.addEventListener("input", (e) => {
    if (e.target.name !== "code" || e.target.form?.id !== "loginForm") return;
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6);
    if (e.target.value.length === 6 && !$("button[type=submit]", e.target.form).disabled) e.target.form.requestSubmit();
  });

  function pageLogin() {
    if (!server.ok) return needServer();
    const next = safeNext(query.get("next"));
    if (me) return go(`/${next}`, true);
    const reg = query.get("mode") === "inscription";
    document.title = "Mon compte — Bidi Studio";
    app.innerHTML = `
      <div class="page-head"><div class="container">${crumbs([["Mon compte"]])}<h1>Mon compte</h1><p class="muted">Suivez vos commandes et commandez plus vite.</p></div></div>
      <div class="container section-sm auth-wrap">
        <div class="auth">
          <div class="seg" role="tablist">
            <button type="button" role="tab" class="${reg ? "" : "active"}" data-auth-tab="login">Se connecter</button>
            <button type="button" role="tab" class="${reg ? "active" : ""}" data-auth-tab="register">Créer un compte</button>
          </div>
          <form class="form" id="loginForm" ${reg ? "hidden" : ""} novalidate>
            <div class="login-creds">
              <label class="field"><span>Email</span><input class="input" type="email" name="email" autocomplete="email" required></label>
              <label class="field"><span>Mot de passe</span><input class="input" type="password" name="password" autocomplete="current-password" required></label>
            </div>
            <div class="tfa-step" id="codeField" hidden>
              <div class="tfa-step-icon">${icon("lock")}</div>
              <h2 class="h-sm">Vérification en deux étapes</h2>
              <p class="muted small">Ouvrez votre application d'authentification et entrez le code à 6 chiffres affiché pour <strong>Bidi Studio</strong>.</p>
              <input class="input code-input" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" aria-label="Code de vérification">
            </div>
            <p class="form-error" role="alert" hidden></p>
            <button class="btn btn-primary btn-block" type="submit">Se connecter</button>
            <p class="small center tfa-back" hidden><button type="button" class="link-btn" data-tfa-back>← Retour</button></p>
            <p class="small center login-forgot">Mot de passe oublié ? <a href="${wa("Bonjour, j'ai oublié le mot de passe de mon compte Bidi Studio.")}" target="_blank" rel="noopener">Écrivez-nous sur WhatsApp</a></p>
          </form>
          <form class="form" id="registerForm" ${reg ? "" : "hidden"} novalidate>
            <label class="field"><span>Nom et prénom</span><input class="input" name="name" autocomplete="name" required maxlength="80"></label>
            <label class="field"><span>Email</span><input class="input" type="email" name="email" autocomplete="email" required></label>
            <label class="field"><span>Téléphone <small>(facultatif)</small></span><input class="input" name="phone" autocomplete="tel" inputmode="tel"></label>
            <label class="field"><span>Mot de passe <small>(8 caractères minimum, évitez les mots de passe courants)</small></span><input class="input" type="password" name="password" autocomplete="new-password" required minlength="8"></label>
            <p class="form-error" role="alert" hidden></p>
            <button class="btn btn-primary btn-block" type="submit">Créer mon compte</button>
          </form>
        </div>
        <ul class="auth-perks">
          <li>${icon("bag")}<div><strong>Suivi de vos commandes</strong><span>Statut, paiement et livraison en un coup d'œil.</span></div></li>
          <li>${icon("truck")}<div><strong>Adresse enregistrée</strong><span>Plus besoin de la saisir à chaque commande.</span></div></li>
          <li>${icon("heart")}<div><strong>Commandes retrouvées</strong><span>Les commandes passées depuis ce navigateur sont ajoutées à votre compte.</span></div></li>
        </ul>
      </div>`;
  }

  async function pageVerifyEmail() {
    const token = query.get("token") || "";
    history.replaceState(null, "", "/confirmer-email");
    document.title = "Confirmation de l'email — Bidi Studio";
    const seq = routeSeq;
    loading();
    let ok = false, msg = "";
    if (!server.ok) msg = "Le service est momentanément indisponible. Réessayez plus tard.";
    else if (!token) msg = "Ce lien est incomplet. Ouvrez le lien reçu par email.";
    else {
      try { const r = await apiFetch("/auth/verify-email", { method: "POST", body: { token } }); ok = true; if (r.user) { me = r.user; updateAccountUI(); } }
      catch (e) { msg = e.message; }
    }
    if (seq !== routeSeq) return;
    app.innerHTML = `
      <div class="container section cm-done">
        <div class="cm-done-card">
          <div class="cm-check${ok ? "" : " is-bad"}">${icon(ok ? "check" : "close")}</div>
          <h1>${ok ? "Email confirmé !" : "Lien non valable"}</h1>
          <p class="muted">${ok ? "Merci ! Votre adresse email est confirmée. Vous pouvez suivre vos commandes depuis votre compte." : esc(msg)}</p>
          <div class="cm-done-actions">
            ${me ? `<a class="btn btn-primary" href="/compte">Mon compte</a>` : `<a class="btn btn-primary" href="/connexion">Se connecter</a>`}
            <a class="btn btn-outline" href="/boutique">Découvrir la boutique</a>
          </div>
        </div>
      </div>`;
  }

  const verifyBanner = () => me && !me.emailVerified && server.config?.mailEnabled ? `
    <p class="notice notice-warn" id="verifyBanner">${icon("mail")} <span>Confirmez votre adresse email : nous avons envoyé un lien à <strong>${esc(me.email)}</strong>. Pensez à vérifier vos spams. <button type="button" class="link-btn" data-resend-verify>Renvoyer l'email</button></span></p>` : "";
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-resend-verify]"); if (!b) return;
    b.disabled = true;
    try { await apiFetch("/me/verify-email/resend", { method: "POST", body: {} }); toast(`${icon("check")} Email envoyé à ${esc(me.email)}`, true); }
    catch (err) { toast(err.message); b.disabled = false; }
  });

  async function pageAccount(sub) {
    if (!server.ok) return needServer();
    if (!me) return go("/connexion?next=compte", true);
    const seq = routeSeq;
    document.title = "Mon compte — Bidi Studio";
    const tabs = [["", "Mes commandes", "bag"], ["profil", "Mes informations", "user"], ["securite", "Sécurité", "lock"]];
    app.innerHTML = `
      <div class="page-head"><div class="container">${crumbs([["Mon compte"]])}<h1>Bonjour, ${esc(me.name.split(" ")[0])}</h1><p class="muted">${esc(me.email)}</p></div></div>
      <div class="container account">
        <nav class="account-nav" aria-label="Mon compte">
          ${tabs.map(([k, l, ic]) => `<a href="/compte${k ? "/" + k : ""}" class="${(sub || "") === k ? "active" : ""}">${icon(ic)} ${l}</a>`).join("")}
          ${me.isAdmin ? `<a href="/admin">${icon("grid")} Administration</a>` : ""}
          <button type="button" data-logout>${icon("logout")} Se déconnecter</button>
        </nav>
        <section class="account-body" id="accountBody"></section>
      </div>`;
    if (verifyBanner()) $(".account").insertAdjacentHTML("beforebegin", `<div class="container">${verifyBanner()}</div>`);
    const body = $("#accountBody");
    if (sub === "profil") {
      body.innerHTML = `
        <h2>Mes informations</h2>
        <form class="form form-2" id="profileForm" novalidate>
          <label class="field"><span>Nom et prénom</span><input class="input" name="name" value="${esc(me.name)}" required></label>
          <label class="field"><span>Téléphone</span><input class="input" name="phone" value="${esc(me.phone)}" inputmode="tel" autocomplete="tel"></label>
          <label class="field"><span>Gouvernorat</span><select class="input" name="city"><option value="">Choisir…</option>${GOVS.map((g) => `<option ${g === me.city ? "selected" : ""}>${g}</option>`).join("")}</select></label>
          <label class="field full"><span>Adresse de livraison</span><input class="input" name="address" value="${esc(me.address)}" autocomplete="street-address" placeholder="Rue, ville, code postal"></label>
          <p class="form-error full" role="alert" hidden></p>
          <div class="full"><button class="btn btn-primary" type="submit">Enregistrer</button></div>
        </form>`;
    } else if (sub === "securite") {
      body.innerHTML = `
        <h2>Mot de passe</h2>
        <form class="form narrow" id="passwordForm" novalidate>
          <label class="field"><span>Mot de passe actuel</span><input class="input" type="password" name="current" autocomplete="current-password" required></label>
          <label class="field"><span>Nouveau mot de passe <small>(8 caractères minimum)</small></span><input class="input" type="password" name="next" autocomplete="new-password" required minlength="8"></label>
          <p class="form-error" role="alert" hidden></p>
          <div><button class="btn btn-primary" type="submit">Modifier le mot de passe</button></div>
        </form>
        <p class="small muted">Changer le mot de passe déconnecte vos autres appareils.</p>
        ${me.isAdmin ? `<div id="tfaBox" class="tfa-box">${tfaHTML()}</div>` : ""}`;
    } else {
      body.innerHTML = `<h2>Mes commandes</h2><div class="loader"></div>`;
      try {
        const { orders } = await apiFetch("/me/orders");
        if (seq !== routeSeq) return;
        const customHTML = await accountCustomList();
        if (seq !== routeSeq) return;
        body.innerHTML = `<h2>Mes commandes</h2>` + (orders.length ? `<div class="order-list">${orders.map(orderRow).join("")}</div>`
          : `<div class="empty-state">${icon("bag", "ic-xl")}<p>Vous n'avez pas encore passé de commande.</p><a class="btn btn-primary" href="/boutique">Découvrir la boutique</a></div>`) + customHTML;
      } catch (e) { if (seq === routeSeq) body.innerHTML = `<p class="notice notice-error">${esc(e.message)}</p>`; }
    }
  }

  const orderRow = (o) => `
    <a class="order-row" href="/commande/${esc(o.number)}">
      <div class="or-thumbs">${o.items.slice(0, 3).map((i) => `<span>${img(i.image, i.name)}</span>`).join("")}</div>
      <div class="or-main"><strong>Commande ${esc(o.number)}</strong><small>${fmtDate(o.createdAt)} · ${plural(o.items.reduce((s, i) => s + i.qty, 0), "article")}</small></div>
      <div class="or-pills">${pill("st", o.status, STATUS)}${o.paymentMethod === "online" || o.paymentStatus === "paid" ? pill("pay", o.paymentStatus, PAY_STATUS) : ""}</div>
      <strong class="or-total">${o.hasUnpriced && !o.subtotal ? "Sur devis" : fmt(o.total)}</strong>
      ${icon("chevR")}
    </a>`;

  function pageCheckout() {
    if (!server.ok) { go("/boutique", true); setTimeout(openDrawer, 50); return; }
    document.title = "Commande — Bidi Studio";
    if (!cart.length) {
      app.innerHTML = `<div class="container section"><div class="empty-state">${icon("bag", "ic-xl")}<h2>Votre panier est vide</h2><a class="btn btn-primary" href="/boutique">Découvrir la boutique</a></div></div>`;
      return;
    }
    const cfg = server.config;
    const unpriced = hasUnpriced();
    const sub = total();
    const free = cfg.freeShippingFrom && !unpriced && sub >= cfg.freeShippingFrom;
    const delivery = free ? 0 : cfg.deliveryFee;
    const grand = sub + delivery;
    const onlineReason = cfg.paymentMode === "off" ? "Bientôt disponible."
      : unpriced ? "Indisponible : votre panier contient des articles « sur devis »." : "";
    const u = me || {};
    app.innerHTML = `
      <div class="container">
        ${crumbs([["Panier"], ["Commande"]])}
        <h1 class="checkout-title">Finaliser la commande</h1>
        <form class="checkout-grid" id="checkoutPage" novalidate>
          <div class="checkout-main">
            ${me ? `<p class="notice">${icon("user")} <span>Connecté en tant que <strong>${esc(me.email)}</strong> · <a href="/compte">Mon compte</a></span></p>`
                 : `<p class="notice">${icon("user")} <span>Déjà client ? <a href="/connexion?next=checkout">Se connecter</a> · ou <a href="/connexion?next=checkout&mode=inscription">créer un compte</a> pour suivre vos commandes. Vous pouvez aussi commander sans compte.</span></p>`}
            <fieldset class="co-block">
              <legend><span>1</span> Vos coordonnées</legend>
              <div class="form-2">
                <label class="field"><span>Nom et prénom *</span><input class="input" name="name" required autocomplete="name" value="${esc(u.name || "")}"></label>
                <label class="field"><span>Téléphone *</span><input class="input" name="phone" required inputmode="tel" autocomplete="tel" placeholder="ex. 27 522 296" value="${esc(u.phone || "")}"></label>
                <label class="field full"><span>Email ${me ? "" : "<small>(recommandé pour suivre votre commande)</small>"}</span><input class="input" type="email" name="email" autocomplete="email" value="${esc(u.email || "")}" ${me ? "readonly" : ""}></label>
              </div>
            </fieldset>
            <fieldset class="co-block">
              <legend><span>2</span> Livraison</legend>
              <div class="form-2">
                <label class="field"><span>Gouvernorat *</span><select class="input" name="city" required><option value="">Choisir…</option>${GOVS.map((g) => `<option ${g === u.city ? "selected" : ""}>${g}</option>`).join("")}</select></label>
                <label class="field"><span>Adresse complète *</span><input class="input" name="address" required autocomplete="street-address" placeholder="Rue, ville, code postal" value="${esc(u.address || "")}"></label>
                <label class="field full"><span>Note pour la commande <small>(facultatif)</small></span><textarea class="input" name="note" rows="2" maxlength="500" placeholder="Précisions de livraison, cadeau, demande particulière…"></textarea></label>
              </div>
            </fieldset>
            <fieldset class="co-block">
              <legend><span>3</span> Paiement</legend>
              <div class="pay-options">
                <label class="pay-opt">
                  <input type="radio" name="payment" value="cash" checked>
                  <span class="pay-ic">${icon("cash")}</span>
                  <span><strong>Paiement à la livraison</strong><small>Vous payez en espèces au livreur à la réception.</small></span>
                </label>
                <label class="pay-opt ${onlineReason ? "is-disabled" : ""}">
                  <input type="radio" name="payment" value="online" ${onlineReason ? "disabled" : ""}>
                  <span class="pay-ic">${icon("card")}</span>
                  <span><strong>Paiement en ligne ${cfg.paymentMode === "mock" ? '<em class="tag">mode test</em>' : ""}</strong>
                  <small>${onlineReason || "Carte bancaire, e-DINAR ou wallet Konnect. Paiement 100 % sécurisé."}</small></span>
                </label>
              </div>
            </fieldset>
          </div>
          <aside class="checkout-side">
            <h3>Récapitulatif</h3>
            <div class="co-items">${cart.map((l) => { const p = byId[l.id]; return `
              <div class="co-item"><span class="co-thumb">${img(p.images?.[0], p.name)}<b>${l.qty}</b></span>
              <span class="co-name">${esc(p.name)}${l.color ? `<small>${esc(l.color)}</small>` : ""}${l.note ? `<small>« ${esc(l.note)} »</small>` : ""}</span>
              <span>${hasPrice(p) ? fmt(p.price * l.qty) : "Sur devis"}</span></div>`; }).join("")}</div>
            <div class="co-totals">
              <div><span>Sous-total</span><span>${totalText()}</span></div>
              <div><span>Livraison</span><span>${delivery ? fmt(delivery) : "Offerte"}</span></div>
              <div class="co-grand"><span>Total</span><strong>${unpriced ? (sub ? `${fmt(grand)} + sur devis` : `${fmt(delivery)} + sur devis`) : fmt(grand)}</strong></div>
            </div>
            ${unpriced ? `<p class="small">Les articles « sur devis » vous seront confirmés par téléphone ou WhatsApp avant l'envoi.</p>` : ""}
            <p class="form-error" role="alert" hidden></p>
            <button class="btn btn-primary btn-block btn-lg" type="submit" id="placeOrder">Confirmer la commande</button>
            <p class="small center secure">${icon("lock")} Vos données sont uniquement utilisées pour votre commande.</p>
          </aside>
        </form>
      </div>`;
    $("#placeOrder").dataset.cash = "Confirmer la commande";
    $("#placeOrder").dataset.online = `Payer ${fmt(grand)}`;
  }

  const CLAIMS_KEY = "bidi-claims";
  const safeNext = (n) => (/^[a-z0-9-]+(\/[A-Za-z0-9-]+)?$/.test(n || "") ? n : "compte");
  function rememberClaim(kind, number, token) {
    if (me || !number || !token) return;
    const list = load(CLAIMS_KEY, []).filter((c) => c.number !== number).slice(-19);
    list.push({ kind, number, token }); save(CLAIMS_KEY, list);
  }
  async function claimPending() {
    const list = load(CLAIMS_KEY, []);
    if (!list.length) return;
    await Promise.all(list.map((c) => apiFetch(`/${c.kind}/${encodeURIComponent(c.number)}?t=${encodeURIComponent(c.token)}`).catch(() => {})));
    save(CLAIMS_KEY, null);
  }

  async function pageOrder(number) {
    if (!server.ok) return needServer();
    const seq = routeSeq, t = query.get("t");
    loading();
    try {
      const { order } = await apiFetch(`/orders/${encodeURIComponent(number)}${t ? `?t=${encodeURIComponent(t)}` : ""}`);
      if (seq === routeSeq) renderOrder(order, t);
    } catch (e) {
      if (seq !== routeSeq) return;
      app.innerHTML = `<div class="container section"><div class="empty-state"><h2>Commande introuvable</h2><p>${esc(e.message)}</p>
        ${me ? `<a class="btn btn-primary" href="/compte">Mes commandes</a>` : `<a class="btn btn-primary" href="/connexion?next=commande/${esc(number)}">Se connecter</a>`}</div></div>`;
    }
  }

  function renderOrder(o, t) {
    document.title = `Commande ${o.number} — Bidi Studio`;
    const fresh = query.has("nouvelle") || query.has("retour");
    let banner = "";
    if (o.paymentMethod === "online" && o.paymentStatus === "failed") banner = `<div class="notice notice-error">${icon("card")} <div><strong>Le paiement n'a pas abouti.</strong> Votre commande est enregistrée : vous pouvez réessayer le paiement.</div></div>`;
    else if (o.paymentMethod === "online" && o.paymentStatus === "pending" && fresh) banner = `<div class="notice">${icon("card")} <div><strong>Paiement en attente.</strong> Si vous avez payé, la confirmation peut prendre quelques instants. Sinon, vous pouvez finaliser le paiement ci-dessous.</div></div>`;
    else if (fresh) banner = `<div class="notice notice-ok">${icon("check")} <div><strong>Merci, votre commande est enregistrée !</strong> ${o.paymentStatus === "paid" ? "Votre paiement a bien été reçu." : "Nous vous contactons rapidement pour confirmer la livraison."}</div></div>`;
    const steps = ["new", "confirmed", "shipped", "delivered"];
    const cur = steps.indexOf(o.status);
    const canPay = o.paymentMethod === "online" && !["paid", "refunded"].includes(o.paymentStatus) && o.status !== "cancelled";
    app.innerHTML = `
      <div class="container order-page">
        ${crumbs(me ? [["Mon compte", "/compte"], [`Commande ${o.number}`]] : [[`Commande ${o.number}`]])}
        ${banner}
        <div class="order-head">
          <div><h1>Commande ${esc(o.number)}</h1><p class="muted">Passée le ${fmtDateTime(o.createdAt)}</p></div>
          <div class="or-pills">${pill("st", o.status, STATUS)}${pill("pay", o.paymentStatus, PAY_STATUS)}</div>
        </div>
        ${o.status === "cancelled" ? `<p class="notice notice-error">Cette commande a été annulée.</p>` : `
        <ol class="timeline">${steps.map((s, i) => `<li class="${i <= cur ? "done" : ""} ${i === cur ? "current" : ""}"><span>${i < cur ? icon("check") : i + 1}</span>${STATUS[s]}</li>`).join("")}</ol>`}
        <div class="order-grid">
          <section class="box">
            <h3>Articles</h3>
            ${o.items.map((i) => `
              <div class="co-item"><a class="co-thumb" href="/produit/${esc(i.productId)}">${img(i.image, i.name)}<b>${i.qty}</b></a>
              <span class="co-name">${esc(i.name)}${i.color ? `<small>${esc(i.color)}</small>` : ""}${i.note ? `<small>« ${esc(i.note)} »</small>` : ""}</span>
              <span>${i.unitPrice === null ? "Sur devis" : fmt(i.unitPrice * i.qty)}</span></div>`).join("")}
            <div class="co-totals">
              <div><span>Sous-total</span><span>${fmt(o.subtotal)}${o.hasUnpriced ? " + sur devis" : ""}</span></div>
              <div><span>Livraison</span><span>${o.deliveryFee ? fmt(o.deliveryFee) : "Offerte"}</span></div>
              <div class="co-grand"><span>Total</span><strong>${fmt(o.total)}${o.hasUnpriced ? " + sur devis" : ""}</strong></div>
            </div>
          </section>
          <aside class="order-side">
            <section class="box">
              <h3>Paiement</h3>
              <p>${PAY_METHOD[o.paymentMethod]}<br>${pill("pay", o.paymentStatus, PAY_STATUS)}</p>
              ${o.paidAt ? `<p class="small">Payée le ${fmtDateTime(o.paidAt)}</p>` : ""}
              ${canPay ? `<button class="btn btn-primary btn-block" data-pay-order="${esc(o.number)}" data-t="${esc(t || "")}">${icon("card")} ${o.paymentStatus === "failed" ? "Réessayer le paiement" : "Payer maintenant"} · ${fmt(o.total)}</button>` : ""}
            </section>
            <section class="box">
              <h3>Livraison</h3>
              <p><strong>${esc(o.name)}</strong><br>${esc(o.address)}<br>${esc(o.city)}<br>${esc(o.phone)}</p>
              ${o.note ? `<p class="small">Note : ${esc(o.note)}</p>` : ""}
            </section>
            <a class="btn btn-wa btn-block" target="_blank" rel="noopener" href="${wa(`Bonjour Bidi Studio, une question sur ma commande ${o.number}.`)}">${icon("whatsapp")} Une question ? WhatsApp</a>
            ${!me && t ? `<p class="small">Gardez cette page dans vos favoris pour suivre votre commande. ${o.email ? `Créez un compte avec <strong>${esc(o.email)}</strong> pour retrouver toutes vos commandes.` : ""}</p>` : ""}
          </aside>
        </div>
      </div>`;
  }

  async function pageAdmin() {
    if (!server.ok || !me?.isAdmin) return pageNotFound();
    document.title = "Administration — Bidi Studio";
    const seq = routeSeq, st = query.get("statut") || "";
    loading();
    if (query.get("vue") === "sur-mesure") return adminCustom(seq);
    if (query.get("vue") === "produits") return adminProducts(seq);
    if (query.get("vue") === "securite") return adminSecurity(seq);
    if (query.get("vue") === "clients") return adminUsers(seq);
    let data;
    try { data = await apiFetch(`/admin/orders${st ? `?status=${encodeURIComponent(st)}` : ""}`); }
    catch (e) { if (seq === routeSeq) app.innerHTML = `<div class="container section"><p class="notice notice-error">${esc(e.message)}</p></div>`; return; }
    if (seq !== routeSeq) return;
    const { orders, stats } = data;
    const sel = (name, val, labels, num) => `<select class="input input-sm" data-admin="${name}" data-num="${esc(num)}">${Object.entries(labels).map(([k, l]) => `<option value="${k}" ${k === val ? "selected" : ""}>${l}</option>`).join("")}</select>`;
    app.innerHTML = `
      <div class="page-head"><div class="container">${crumbs([["Administration"]])}<h1>Commandes</h1></div></div>
      <div class="container section-sm">
        ${adminSwitch("orders")}
        <div class="stats-row">
          <div class="stat"><span>Commandes</span><strong>${stats.orders || 0}</strong></div>
          <div class="stat"><span>À traiter</span><strong>${stats.pending || 0}</strong></div>
          <div class="stat"><span>Encaissé</span><strong>${fmt(stats.paid || 0)}</strong></div>
          <div class="stat"><span>Comptes clients</span><strong>${stats.customers || 0}</strong></div>
        </div>
        <div class="tabs left">
          <a class="tab ${!st ? "active" : ""}" href="/admin">Toutes</a>
          ${Object.entries(STATUS).map(([k, l]) => `<a class="tab ${st === k ? "active" : ""}" href="/admin?statut=${k}">${l}</a>`).join("")}
        </div>
        ${orders.length ? `<div class="admin-list">${orders.map((o) => `
          <details class="admin-order">
            <summary>
              <span class="ao-num"><strong>${esc(o.number)}</strong><small>${fmtDateTime(o.createdAt)}</small></span>
              <span class="ao-client"><strong>${esc(o.name)}</strong><small>${esc(o.city)} · ${esc(o.phone)}</small></span>
              <span class="ao-total"><strong>${fmt(o.total)}${o.hasUnpriced ? "+" : ""}</strong><small>${PAY_METHOD[o.paymentMethod]}</small></span>
              <span class="ao-sel" data-stop>${sel("paymentStatus", o.paymentStatus, PAY_STATUS, o.number)}</span>
              <span class="ao-sel" data-stop>${sel("status", o.status, STATUS, o.number)}</span>
            </summary>
            <div class="ao-body">
              <div>${o.items.map((i) => `<div class="co-item"><span class="co-thumb">${img(i.image, i.name)}<b>${i.qty}</b></span><span class="co-name">${esc(i.name)} <small>${esc(i.ref)}</small>${i.color ? `<small>Couleur : ${esc(i.color)}</small>` : ""}${i.note ? `<small>Perso : « ${esc(i.note)} »</small>` : ""}</span><span>${i.unitPrice === null ? "Sur devis" : fmt(i.unitPrice * i.qty)}</span></div>`).join("")}</div>
              <div class="ao-info">
                <p><strong>${esc(o.name)}</strong><br>${esc(o.address)}, ${esc(o.city)}<br><a href="tel:${esc(o.phone.replace(/\s/g, ""))}">${esc(o.phone)}</a>${o.email ? `<br>${esc(o.email)}` : ""}</p>
                ${o.note ? `<p><em>Note : ${esc(o.note)}</em></p>` : ""}
                <p>Sous-total ${fmt(o.subtotal)} · Livraison ${fmt(o.deliveryFee)}</p>
                <a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="https://wa.me/216${esc(o.phone.replace(/\D/g, "").slice(-8))}?text=${encodeURIComponent(`Bonjour ${o.name}, c'est Bidi Studio à propos de votre commande ${o.number}.`)}">${icon("whatsapp")} Contacter le client</a>
              </div>
            </div>
          </details>`).join("")}</div>`
        : `<div class="empty-state"><p>Aucune commande${st ? " avec ce statut" : ""} pour le moment.</p></div>`}
      </div>`;
  }

  function tfaHTML(setup) {
    if (me.twoFactor) return `
      <h2>Double authentification <span class="pill pill-ok">Active</span></h2>
      <p class="muted">À chaque connexion, un code de votre application d'authentification est demandé en plus du mot de passe.</p>
      <details class="tfa-off"><summary>Désactiver la double authentification</summary>
        <form class="form narrow" id="tfaDisableForm" novalidate>
          <label class="field"><span>Mot de passe</span><input class="input" type="password" name="password" autocomplete="current-password" required></label>
          <label class="field"><span>Code actuel</span><input class="input code-input" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label>
          <p class="form-error" role="alert" hidden></p>
          <div><button class="btn btn-outline" type="submit">Désactiver</button></div>
        </form>
      </details>`;
    if (setup) return `
      <h2>Double authentification</h2>
      <ol class="tfa-steps">
        <li>Installez <strong>Google Authenticator</strong>, <strong>Microsoft Authenticator</strong> ou <strong>2FAS</strong> sur votre téléphone.</li>
        <li>Dans l'application, touchez <strong>+</strong> puis <strong>Scanner un code QR</strong> :
          <div class="tfa-qr"><img src="${esc(setup.qr)}" alt="Code QR à scanner avec votre application d'authentification" width="220" height="220"></div>
          <details class="tfa-alt"><summary>Impossible de scanner ?</summary>
            <p>Sur le téléphone qui a l'application : <a class="btn btn-outline btn-sm" href="${esc(setup.url)}">Ajouter à l'application</a></p>
            <p>Ou ajoutez un compte manuellement avec cette clé :<code class="tfa-key">${esc(setup.secret.match(/.{1,4}/g).join(" "))}</code></p>
          </details>
        </li>
        <li>Entrez le code à 6 chiffres affiché par l'application :</li>
      </ol>
      <form class="form narrow" id="tfaEnableForm" novalidate>
        <label class="field"><span>Code</span><input class="input code-input" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label>
        <p class="form-error" role="alert" hidden></p>
        <div><button class="btn btn-primary" type="submit">Activer</button></div>
      </form>`;
    return `
      <h2>Double authentification <span class="pill pill-warn">Désactivée</span></h2>
      <p class="muted">Recommandé pour les administrateurs : même si quelqu'un trouve votre mot de passe, il ne pourra pas se connecter sans votre téléphone.</p>
      <button class="btn btn-primary" type="button" data-tfa-setup>${icon("lock")} Activer la double authentification</button>`;
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-tfa-setup]"); if (!b) return;
    b.disabled = true;
    try { const r = await apiFetch("/me/2fa/setup", { method: "POST", body: {} }); $("#tfaBox").innerHTML = tfaHTML(r); $("#tfaEnableForm input").focus(); }
    catch (err) { toast(err.message); b.disabled = false; }
  });
  document.addEventListener("submit", async (e) => {
    const f = e.target;
    if (f.id !== "tfaEnableForm" && f.id !== "tfaDisableForm") return;
    e.preventDefault(); formError(f, ""); setBusy(f, true);
    try {
      const r = await apiFetch(f.id === "tfaEnableForm" ? "/me/2fa/enable" : "/me/2fa/disable", { method: "POST", body: Object.fromEntries(new FormData(f)) });
      me = r.user; updateAccountUI();
      $("#tfaBox").innerHTML = tfaHTML();
      toast(`${icon("check")} ${me.twoFactor ? "Double authentification activée" : "Double authentification désactivée"}`, true);
    } catch (err) { formError(f, err.message); setBusy(f, false); }
  });

  document.addEventListener("submit", async (e) => {
    const f = e.target;
    const ids = ["loginForm", "registerForm", "profileForm", "passwordForm", "checkoutPage"];
    if (!ids.includes(f.id)) return;
    e.preventDefault();
    formError(f, "");
    const d = Object.fromEntries(new FormData(f));
    setBusy(f, true);
    try {
      if (f.id === "loginForm" || f.id === "registerForm") {
        const r = await apiFetch(f.id === "loginForm" ? "/auth/login" : "/auth/register", { method: "POST", body: d });
        me = r.user; updateAccountUI();
        toast(f.id === "registerForm" && server.config?.mailEnabled
          ? `${icon("check")} Bienvenue ! Un email de confirmation vous a été envoyé.`
          : `${icon("check")} ${f.id === "loginForm" ? "Bon retour" : "Bienvenue"}, ${esc(me.name.split(" ")[0])} !`, true);
        await claimPending();
        go(`/${safeNext(query.get("next"))}`);
      } else if (f.id === "profileForm") {
        me = (await apiFetch("/me", { method: "PUT", body: d })).user; updateAccountUI();
        toast(`${icon("check")} Informations enregistrées`, true);
      } else if (f.id === "passwordForm") {
        await apiFetch("/me/password", { method: "PUT", body: d });
        f.reset(); toast(`${icon("check")} Mot de passe modifié`, true);
      } else if (f.id === "checkoutPage") {
        const r = await apiFetch("/orders", {
          method: "POST",
          body: {
            items: cart.map((l) => ({ id: l.id, qty: l.qty, color: l.color, note: l.note })),
            customer: { name: d.name, phone: d.phone, email: d.email, city: d.city, address: d.address, note: d.note },
            paymentMethod: d.payment,
          },
        });
        cart = []; save(STORE.cart, cart); renderCart();
        if (r.payUrl) { location.href = r.payUrl; return; }
        if (r.paymentError) toast(r.paymentError);
        rememberClaim("orders", r.order.number, r.order.accessToken);
        go(`/commande/${r.order.number}?t=${r.order.accessToken}&nouvelle=1`);
        return;
      }
    } catch (err) {
      const toCode = f.id === "loginForm" && err.data?.need2fa;
      if (toCode && $("#codeField", f).hidden) { setBusy(f, false); loginStep(f, true); formError(f, ""); }
      else formError(f, err.message);
      if (toCode) { const ci = $("#codeField input", f); ci.value = ""; ci.focus(); }
    }
    setBusy(f, false);
  });

  document.addEventListener("change", async (e) => {
    const t = e.target;
    if (t.name === "payment" && $("#placeOrder")) {
      $("#placeOrder").textContent = $("#placeOrder").dataset[t.value];
    }
    if (t.matches("[data-admin]")) {
      try {
        await apiFetch(`/admin/orders/${encodeURIComponent(t.dataset.num)}`, { method: "PATCH", body: { [t.dataset.admin]: t.value } });
        toast(`${icon("check")} Commande ${esc(t.dataset.num)} mise à jour`, true);
      } catch (err) { toast(err.message); }
    }
  });

  document.addEventListener("click", async (e) => {
    const t = e.target;
    if (t.closest("[data-stop]")) { e.preventDefault(); e.stopPropagation(); return; }
    let el;
    if ((el = t.closest("[data-auth-tab]"))) {
      const reg = el.dataset.authTab === "register";
      $$("[data-auth-tab]").forEach((b) => b.classList.toggle("active", b === el));
      $("#loginForm").hidden = reg; $("#registerForm").hidden = !reg;
      return;
    }
    if (t.closest("[data-logout]")) {
      try { await apiFetch("/auth/logout", { method: "POST", body: {} }); } catch {}
      me = null; updateAccountUI(); toast("Vous êtes déconnecté(e)"); go("/");
      return;
    }
    if ((el = t.closest("[data-pay-order]"))) {
      el.disabled = true;
      try {
        const q = el.dataset.t ? `?t=${encodeURIComponent(el.dataset.t)}` : "";
        const { payUrl } = await apiFetch(`/orders/${encodeURIComponent(el.dataset.payOrder)}/pay${q}`, { method: "POST", body: {} });
        location.href = payUrl;
      } catch (err) { toast(err.message); el.disabled = false; }
    }
  }, true);

  const CUSTOM_TYPES = [
    { id: "set", name: "Set cendrier + briquet", desc: "Le duo assorti" },
    { id: "etui", name: "Étui à briquet", desc: "Format briquet standard" },
    { id: "vide-poche", name: "Vide-poche", desc: "Pour bijoux et clés" },
    { id: "porte-cles", name: "Porte-clés", desc: "Initiale, figurine…" },
    { id: "charms", name: "Porte-clés à charms", desc: "Composez charm par charm" },
    { id: "autre", name: "Autre idée", desc: "Feuille libre" },
  ];
  const CUSTOM_STATUS = { new: "Reçue", quoted: "Devis envoyé", accepted: "Acceptée", in_progress: "En fabrication", done: "Terminée", cancelled: "Annulée" };
  const CLAY = [
    ["Rouge Bidi", "#df271b"], ["Bordeaux", "#7a1f2b"], ["Rose", "#f4a7b9"], ["Pêche", "#f6c1a0"], ["Crème", "#f3e6cf"], ["Jaune", "#f2d24b"],
    ["Vert sauge", "#9cbf9a"], ["Vert sapin", "#1f5a3d"], ["Bleu ciel", "#8ec5e8"], ["Turquoise", "#2bb3c0"], ["Lilas", "#b9a2dc"], ["Noir", "#1d1b1b"], ["Blanc", "#fbfaf7"],
  ];
  const INK = ["#1d1b1b", "#fbfaf7", "#df271b", "#7a1f2b", "#f4a7b9", "#f2d24b", "#9cbf9a", "#1f5a3d", "#2bb3c0", "#b9a2dc", "#8a5a3b", "#d4a64a"];
  const MOTIFS = ["Cœurs", "Fleurs", "Étoiles", "Serpent", "Damier", "Vache", "Piments", "Fruits", "Smiley", "Yeux", "Flammes", "Prénom / initiale", "Personnage", "Inscription"];
  const CHARM_SHAPES = [
    ["coeur", "Cœur"], ["etoile", "Étoile"], ["rond", "Médaille ronde"], ["lettre", "Lettre / initiale"], ["fleur", "Fleur"], ["lune", "Lune"],
    ["nuage", "Nuage"], ["cerise", "Cerises"], ["boussole", "Boussole"], ["montagne", "Montagne"], ["ordi", "Ordinateur"], ["haltere", "Haltère"], ["autre", "Autre (à décrire)"],
  ];
  const CHARM_FINISH = ["Brillant", "Mat", "Pailleté"];
  const CHARM_METALS = [["Argentée", "#c3c7cc"], ["Dorée", "#d4a64a"]];
  const CHARM_CLASPS = ["Mousqueton", "Anneau porte-clés"];
  const CHARM_MAX = 6;
  const freshCharms = () => ({ metal: "Argentée", clasp: "Mousqueton", items: [
    { shape: "etoile", color: "Jaune", finish: "Brillant", text: "" },
    { shape: "coeur", color: "Rouge Bidi", finish: "Brillant", text: "" },
    { shape: "lettre", color: "Rose", finish: "Brillant", text: "A" },
  ] });
  const BUDGETS = ["Moins de 30 TND", "30 – 60 TND", "60 – 100 TND", "Plus de 100 TND", "Je ne sais pas encore"];
  const STUDIO_KEY = "bidi-studio-v1";
  const W = 800;

  function rr(p, x, y, w, h, r) { p.roundRect ? p.roundRect(x, y, w, h, r) : p.rect(x, y, w, h); }
  function pieceShape(type) {
    const p = new Path2D();
    if (type === "set") { p.arc(310, 450, 225, 0, Math.PI * 2); rr(p, 570, 190, 160, 430, 56); }
    else if (type === "etui") rr(p, 265, 150, 270, 560, 90);
    else if (type === "vide-poche") rr(p, 100, 220, 600, 400, 90);
    else if (type === "porte-cles") { p.moveTo(400, 220); p.bezierCurveTo(620, 200, 680, 420, 600, 560); p.bezierCurveTo(540, 680, 260, 690, 200, 560); p.bezierCurveTo(130, 410, 190, 230, 400, 220); }
    else p.rect(0, 0, W, W);
    return p;
  }
  const STAMP_PATHS = {
    heart: () => { const p = new Path2D(); for (let i = 0; i <= 60; i++) { const t = (i / 60) * Math.PI * 2; const x = 16 * Math.sin(t) ** 3, y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); i ? p.lineTo(x / 17, y / 17) : p.moveTo(x / 17, y / 17); } p.closePath(); return p; },
    star: () => { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.45 : 1; i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); return p; },
    sparkle: () => new Path2D("M0 -1C.05 -.45 .45 -.05 1 0C.45 .05 .05 .45 0 1C-.05 .45 -.45 .05 -1 0C-.45 -.05 -.05 -.45 0 -1Z"),
    flower: () => { const p = new Path2D(); for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5; p.moveTo(Math.cos(a) * .5 + .42, Math.sin(a) * .5); p.arc(Math.cos(a) * .5, Math.sin(a) * .5, .42, 0, Math.PI * 2); } return p; },
    smiley: () => { const p = new Path2D(); p.arc(0, 0, 1, 0, Math.PI * 2); return p; },
  };
  const STAMP_LABEL = { heart: "♥", star: "★", sparkle: "✦", flower: "✿", smiley: "☺" };

  let studio = null;
  const freshStudio = () => ({ type: "set", color: "Rose", motifs: [], strokes: [], redo: [], tool: "brush", ink: "#1d1b1b", size: 10, stamp: "heart", reference: null, charms: freshCharms() });
  function loadStudio() {
    const saved = load(STUDIO_KEY, null);
    studio = { ...freshStudio(), ...(saved || {}), redo: [], tool: "brush" };
    if (!CUSTOM_TYPES.some((t) => t.id === studio.type)) studio.type = "set";
    if (!Array.isArray(studio.charms?.items)) studio.charms = freshCharms();
  }
  let saveTimer;
  const flushStudio = () => { clearTimeout(saveTimer); if (studio) { const { redo, ...keep } = studio; save(STUDIO_KEY, keep); } };
  const saveStudio = () => { clearTimeout(saveTimer); saveTimer = setTimeout(flushStudio, 400); };
  addEventListener("pagehide", () => { if (saveTimer) flushStudio(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && saveTimer) flushStudio(); });
  const clayHex = () => (CLAY.find(([n]) => n === studio.color) || CLAY[2])[1];

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.max(0, Math.min(255, Math.round(c + amt * 255)));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }

  function drawBase() {
    const c = $("#cvBase"); if (!c) return;
    const ctx = c.getContext("2d"), t = studio.type, col = clayHex();
    ctx.clearRect(0, 0, W, W);
    ctx.fillStyle = "#fbf6ef"; ctx.fillRect(0, 0, W, W);
    ctx.fillStyle = "rgba(120,90,60,.10)";
    for (let x = 20; x < W; x += 40) for (let y = 20; y < W; y += 40) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill(); }
    if (t === "charms") return drawCharms(ctx);
    if (t === "autre") return;
    const shape = pieceShape(t);
    ctx.save(); ctx.filter = "blur(18px)"; ctx.fillStyle = "rgba(60,35,20,.28)";
    ctx.translate(0, 26); ctx.scale(1, 1); ctx.fill(shape); ctx.restore();
    if (t === "etui") { ctx.fillStyle = "#c9c9c9"; rr2(ctx, 300, 80, 200, 90, 18); ctx.fillStyle = "#e0453a"; rr2(ctx, 430, 70, 50, 30, 8); }
    if (t === "set") { ctx.fillStyle = "#c9c9c9"; rr2(ctx, 595, 130, 110, 75, 14); }
    if (t === "porte-cles") {
      ctx.strokeStyle = "#b8b8b8"; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(400, 110, 60, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(400, 170); ctx.lineTo(400, 230); ctx.stroke();
    }
    ctx.fillStyle = col; ctx.fill(shape);
    ctx.save(); ctx.clip(shape);
    if (t === "set") { ctx.fillStyle = shade(col, -.1); ctx.beginPath(); ctx.arc(310, 450, 165, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = shade(col, -.18); [0, 2.1, 4.2].forEach((a) => { ctx.beginPath(); ctx.ellipse(310 + Math.cos(a) * 195, 450 + Math.sin(a) * 195, 34, 18, a, 0, Math.PI * 2); ctx.fill(); }); }
    if (t === "vide-poche") { ctx.fillStyle = shade(col, -.08); rr2(ctx, 145, 262, 510, 316, 64); }
    ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = shade(col, -.25); ctx.stroke(shape);
  }
  const clayOf = (name) => (CLAY.find(([n]) => n === name) || CLAY[0])[1];
  const inkOn = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150 ? "#1d1b1b" : "#fbfaf7"; };

  function charmPath(shape) {
    const p = new Path2D();
    if (shape === "coeur") p.addPath(STAMP_PATHS.heart());
    else if (shape === "etoile") p.addPath(STAMP_PATHS.star(), new DOMMatrix().scale(1.15));
    else if (shape === "fleur") p.addPath(STAMP_PATHS.flower(), new DOMMatrix().scale(1.1));
    else if (shape === "lettre") rr(p, -.85, -.85, 1.7, 1.7, .32);
    else if (shape === "nuage") { [[-.5, .1, .5], [.05, -.25, .62], [.55, .12, .45]].forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, 7); }); rr(p, -.95, .05, 1.9, .55, .27); }
    else if (shape === "cerise") { p.moveTo(-.1, .45); p.arc(-.45, .45, .42, 0, 7); p.moveTo(.82, .45); p.arc(.4, .45, .42, 0, 7); }
    else if (shape === "montagne") { p.moveTo(-1, .7); p.lineTo(-.25, -.75); p.lineTo(.1, -.2); p.lineTo(.4, -.55); p.lineTo(1, .7); p.closePath(); }
    else if (shape === "ordi") { rr(p, -.85, -.8, 1.7, 1.2, .14); rr(p, -1, .45, 2, .4, .12); }
    else if (shape === "haltere") { rr(p, -.95, -.55, .45, 1.1, .12); rr(p, .5, -.55, .45, 1.1, .12); rr(p, -.55, -.12, 1.1, .24, .08); }
    else if (shape === "autre") { p.moveTo(0, -1); p.bezierCurveTo(.9, -1, 1.05, -.1, .8, .45); p.bezierCurveTo(.55, 1, -.5, 1.05, -.85, .5); p.bezierCurveTo(-1.15, -.05, -.8, -1, 0, -1); }
    else p.arc(0, 0, 1, 0, 7);
    return p;
  }

  function drawCharm(ctx, it, cx, cy, r) {
    const off = document.createElement("canvas"); off.width = off.height = Math.ceil(r * 2.6);
    const o = off.getContext("2d"), col = clayOf(it.color), ink = inkOn(col), mid = off.width / 2;
    o.translate(mid, mid); o.scale(r, r);
    const label = (t, x, y, size, font, color) => {
      o.save(); o.setTransform(1, 0, 0, 1, mid + x * r, mid + y * r);
      o.font = `${font.replace("@", Math.round(size * r) + "px")}`; o.fillStyle = color; o.textAlign = "center"; o.textBaseline = "middle";
      o.fillText(t, 0, 0); o.restore();
    };
    const p = charmPath(it.shape);
    o.fillStyle = col; o.fill(p);
    if (it.shape === "lune") { o.globalCompositeOperation = "destination-out"; o.beginPath(); o.arc(.45, -.25, .8, 0, 7); o.fill(); o.globalCompositeOperation = "source-over"; }
    if (it.shape === "fleur") { o.fillStyle = it.color === "Jaune" ? "#df271b" : "#f2d24b"; o.beginPath(); o.arc(0, 0, .32, 0, 7); o.fill(); }
    if (it.shape === "cerise") { o.strokeStyle = "#1f5a3d"; o.lineWidth = .09; o.lineCap = "round"; o.beginPath(); o.moveTo(-.45, .05); o.quadraticCurveTo(-.3, -.6, .1, -.9); o.moveTo(.4, .05); o.quadraticCurveTo(.3, -.5, .1, -.9); o.stroke(); }
    if (it.shape === "montagne") { o.fillStyle = "#fbfaf7"; o.beginPath(); o.moveTo(-.55, -.2); o.lineTo(-.25, -.75); o.lineTo(.02, -.33); o.lineTo(-.15, -.4); o.lineTo(-.3, -.22); o.closePath(); o.fill(); }
    if (it.shape === "ordi") { o.fillStyle = "#1d1b1b"; rr2(o, -.68, -.64, 1.36, .88, .08); label(">_", -.3, -.2, .42, "600 @ Inter, sans-serif", "#e7e7e7"); }
    if (it.shape === "boussole") {
      o.strokeStyle = ink; o.fillStyle = ink; o.lineWidth = .06;
      [["N", 0, -.7], ["S", 0, .7], ["E", .7, 0], ["W", -.7, 0]].forEach(([l, x, y]) => label(l, x, y, .3, "700 @ Inter, sans-serif", ink));
      o.beginPath(); o.moveTo(0, -.45); o.lineTo(.1, 0); o.lineTo(0, .45); o.lineTo(-.1, 0); o.closePath(); o.fill();
      o.fillStyle = "#df271b"; o.beginPath(); o.arc(0, 0, .07, 0, 7); o.fill();
    }
    o.lineWidth = .05; o.strokeStyle = shade(col, -.28); o.stroke(p);
    if (it.finish === "Brillant") { const g = o.createLinearGradient(-1, -1, 1, 1); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(.4, "rgba(255,255,255,0)"); o.save(); o.clip(p); o.fillStyle = g; o.fillRect(-1.3, -1.3, 2.6, 2.6); o.restore(); }
    if (it.finish === "Pailleté") { o.save(); o.clip(p); for (let k = 0; k < 40; k++) { o.fillStyle = k % 3 ? "rgba(255,255,255,.85)" : "rgba(212,166,74,.9)"; o.beginPath(); o.arc(Math.sin(k * 12.9898) * .9, Math.cos(k * 78.233) * .9, .035, 0, 7); o.fill(); } o.restore(); }
    const txt = (it.text || "").trim() || (it.shape === "autre" ? "?" : "");
    if (txt) {
      const big = it.shape === "lettre" || txt.length <= 2;
      let px = Math.round((big ? 1.05 : .62) * r);
      o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.font = `600 ${px}px Caveat, cursive`;
      while (o.measureText(txt).width > 1.45 * r && px > 10) { px -= 2; o.font = `600 ${px}px Caveat, cursive`; }
      o.restore();
      label(txt, 0, it.shape === "ordi" ? .65 : it.shape === "coeur" ? -.05 : .08, px / r, "600 @ Caveat, cursive", it.shape === "ordi" ? "#1d1b1b" : ink);
    }
    ctx.save(); ctx.filter = "blur(8px)"; ctx.globalAlpha = .3; ctx.drawImage(off, cx - mid + 6, cy - mid + 12); ctx.restore();
    ctx.drawImage(off, cx - mid, cy - mid);
  }

  function chainLinks(ctx, x1, y1, x2, y2, metal) {
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / 22)), a = Math.atan2(y2 - y1, x2 - x1);
    ctx.lineWidth = 4.5; ctx.strokeStyle = shade(metal, -.22);
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n;
      ctx.save(); ctx.translate(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(0, 0, 13, i % 2 ? 3 : 7, 0, 0, 7); ctx.stroke();
      ctx.restore();
    }
  }

  function drawCharms(ctx) {
    const c = studio.charms, metal = (CHARM_METALS.find(([n]) => n === c.metal) || CHARM_METALS[0])[1];
    const items = c.items.slice(0, CHARM_MAX), n = items.length;
    ctx.lineCap = "round";
    if (c.clasp === "Mousqueton") {
      ctx.lineWidth = 12; ctx.strokeStyle = metal; ctx.beginPath(); ctx.roundRect(378, 30, 44, 92, 22); ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = shade(metal, -.25); ctx.beginPath(); ctx.roundRect(378, 30, 44, 92, 22); ctx.stroke();
      ctx.lineWidth = 9; ctx.strokeStyle = metal; ctx.beginPath(); ctx.arc(400, 142, 18, 0, 7); ctx.stroke();
    } else {
      ctx.lineWidth = 10; ctx.strokeStyle = metal; ctx.beginPath(); ctx.arc(400, 92, 62, 0, 7); ctx.stroke();
      ctx.lineWidth = 2.5; ctx.strokeStyle = shade(metal, -.25); ctx.beginPath(); ctx.arc(400, 92, 57, 0, 7); ctx.stroke();
    }
    if (!n) return;
    const top = 160, gap = Math.min(96, 470 / Math.max(1, n - 1 || 1)), r = n > 4 ? 54 : 64;
    const last = top + 30 + (n - 1) * gap;
    chainLinks(ctx, 400, top, 400, last + 8, metal);
    items.forEach((it, i) => {
      const ay = top + 30 + i * gap, side = n === 1 ? 0 : i % 2 ? 1 : -1;
      const cx = 400 + side * (r + 40), cy = ay + (side ? 46 : 30) + r;
      chainLinks(ctx, 400, ay, cx, cy - r - 4, metal);
      ctx.lineWidth = 5; ctx.strokeStyle = metal; ctx.beginPath(); ctx.arc(cx, cy - r - 4, 8, 0, 7); ctx.stroke();
      drawCharm(ctx, it, cx, cy, r);
    });
  }

  function rr2(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fill(); }

  function drawGloss() {
    const c = $("#cvGloss"); if (!c) return;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, W, W);
    if (studio.type === "autre" || studio.type === "charms") return;
    const shape = pieceShape(studio.type);
    ctx.save(); ctx.clip(shape);
    const g = ctx.createLinearGradient(0, 0, W, W);
    g.addColorStop(0, "rgba(255,255,255,.32)"); g.addColorStop(.35, "rgba(255,255,255,0)"); g.addColorStop(.8, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.12)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, W);
    ctx.restore();
  }

  function renderStroke(ctx, s) {
    ctx.save();
    if (s.kind === "stamp") {
      ctx.translate(s.x, s.y); ctx.rotate(s.rot || 0); ctx.scale(s.r, s.r);
      ctx.fillStyle = s.color; ctx.fill(STAMP_PATHS[s.stamp]());
      if (s.stamp === "smiley") {
        ctx.fillStyle = s.color === "#1d1b1b" ? "#fbfaf7" : "#1d1b1b";
        ctx.beginPath(); ctx.arc(-.35, -.25, .12, 0, 7); ctx.arc(.35, -.25, .12, 0, 7); ctx.fill();
        ctx.lineWidth = .12; ctx.strokeStyle = ctx.fillStyle; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(0, .05, .5, .2 * Math.PI, .8 * Math.PI); ctx.stroke();
      }
      if (s.stamp === "flower") { ctx.fillStyle = "#f2d24b"; ctx.beginPath(); ctx.arc(0, 0, .3, 0, 7); ctx.fill(); }
    } else if (s.kind === "text") {
      ctx.fillStyle = s.color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `600 ${s.px}px Caveat, "Segoe Script", cursive`; ctx.fillText(s.text, s.x, s.y);
    } else {
      ctx.globalCompositeOperation = s.erase ? "destination-out" : "source-over";
      ctx.strokeStyle = s.color; ctx.lineWidth = s.size; ctx.lineCap = "round"; ctx.lineJoin = "round";
      const pts = s.points;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      if (pts.length === 1) ctx.lineTo(pts[0][0] + .1, pts[0][1] + .1);
      for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
      if (pts.length > 1) ctx.lineTo(pts.at(-1)[0], pts.at(-1)[1]);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawPaint() {
    const c = $("#cvPaint"); if (!c) return;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, W, W);
    ctx.save();
    if (studio.type !== "autre" && studio.type !== "charms") ctx.clip(pieceShape(studio.type));
    studio.strokes.forEach((s) => renderStroke(ctx, s));
    ctx.restore();
    $("#stUndo") && ($("#stUndo").disabled = !studio.strokes.length);
    $("#stRedo") && ($("#stRedo").disabled = !studio.redo.length);
    $("#stEmpty") && ($("#stEmpty").hidden = studio.strokes.length > 0);
  }
  const renderStudio = () => { drawBase(); drawPaint(); drawGloss(); };

  function exportSketch() {
    if (!studio.strokes.length && studio.type !== "charms") return null;
    const out = document.createElement("canvas"); out.width = out.height = W;
    const ctx = out.getContext("2d");
    ["#cvBase", "#cvPaint", "#cvGloss"].forEach((id) => ctx.drawImage($(id), 0, 0));
    ctx.font = '600 30px Caveat, cursive'; ctx.fillStyle = "rgba(223,39,27,.8)"; ctx.textAlign = "right";
    ctx.fillText("Bidi Studio ✦ sur mesure", W - 24, W - 24);
    return out.toDataURL("image/png");
  }

  let drawing = null;
  function canvasPoint(e) {
    const r = $("#cvPaint").getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * W];
  }
  function bindCanvas() {
    const c = $("#cvPaint"); if (!c) return;
    c.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const [x, y] = canvasPoint(e);
      if (studio.tool === "stamp") { pushStroke({ kind: "stamp", stamp: studio.stamp, x, y, r: studio.size * 2.6 + 10, rot: (Math.random() - .5) * .5, color: studio.ink }); return; }
      if (studio.tool === "text") {
        const txt = ($("#stText")?.value || "").trim();
        if (!txt) { toast("Écrivez d'abord votre texte dans le champ « Texte »"); $("#stText")?.focus(); return; }
        pushStroke({ kind: "text", text: txt.slice(0, 40), x, y, px: studio.size * 4 + 26, color: studio.ink }); return;
      }
      c.setPointerCapture(e.pointerId);
      drawing = { kind: "line", color: studio.ink, size: studio.size, erase: studio.tool === "eraser", points: [[x, y]] };
      studio.strokes.push(drawing); studio.redo = [];
      drawPaint();
    });
    c.addEventListener("pointermove", (e) => {
      if (!drawing) return;
      const [x, y] = canvasPoint(e), last = drawing.points.at(-1);
      if (Math.hypot(x - last[0], y - last[1]) < 1.5) return;
      drawing.points.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
      drawPaint();
    });
    const end = () => { if (drawing) { drawing = null; saveStudio(); } };
    c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end); c.addEventListener("pointerleave", end);
  }
  function pushStroke(s) { studio.strokes.push(s); studio.redo = []; drawPaint(); saveStudio(); }

  function pageCustom() {
    if (!studio) loadStudio();
    document.title = "Atelier sur mesure — Bidi Studio";
    const u = me || {};
    const want = query.get("type");
    if (want && CUSTOM_TYPES.some((t) => t.id === want)) studio.type = want;
    app.innerHTML = `
      <div class="page-head cm-head"><div class="container">
        ${crumbs([["Sur mesure"]])}
        <h1>Atelier <em>sur mesure</em></h1>
        <p class="muted">Dessinez votre idée directement sur la pièce : nous la façonnons et la peignons à la main, rien que pour vous.</p>
        <span class="hand cm-note" aria-hidden="true">à vous de jouer ✦</span>
      </div></div>
      <div class="container cm-grid">
        <section class="cm-studio" aria-label="Atelier de dessin">
          <div class="cm-canvas">
            <canvas id="cvBase" width="${W}" height="${W}"></canvas>
            <canvas id="cvPaint" width="${W}" height="${W}" aria-label="Zone de dessin"></canvas>
            <canvas id="cvGloss" width="${W}" height="${W}" aria-hidden="true"></canvas>
            <p class="cm-empty" id="stEmpty">${icon("hand")} Dessinez ici avec votre doigt ou la souris</p>
          </div>
          <div class="cm-tools" role="toolbar" aria-label="Outils">
            <div class="tool-row">
              <button type="button" class="tool" data-tool="brush" aria-pressed="${studio.tool === "brush"}" title="Pinceau">${icon("brush")}<span>Pinceau</span></button>
              <button type="button" class="tool" data-tool="eraser" aria-pressed="${studio.tool === "eraser"}" title="Gomme">${icon("eraser")}<span>Gomme</span></button>
              <button type="button" class="tool" data-tool="stamp" aria-pressed="${studio.tool === "stamp"}" title="Tampons">${icon("star")}<span>Tampons</span></button>
              <button type="button" class="tool" data-tool="text" aria-pressed="${studio.tool === "text"}" title="Texte">${icon("type")}<span>Texte</span></button>
              <span class="tool-sep"></span>
              <button type="button" class="tool icon-only" id="stUndo" data-st="undo" title="Annuler" aria-label="Annuler">${icon("undo")}</button>
              <button type="button" class="tool icon-only" id="stRedo" data-st="redo" title="Rétablir" aria-label="Rétablir">${icon("redo")}</button>
              <button type="button" class="tool icon-only" data-st="clear" title="Tout effacer" aria-label="Tout effacer">${icon("trash")}</button>
            </div>
            <div class="tool-row stamps" id="stampRow" ${studio.tool === "stamp" ? "" : "hidden"}>
              ${Object.keys(STAMP_PATHS).map((k) => `<button type="button" class="stamp ${studio.stamp === k ? "active" : ""}" data-stamp="${k}" aria-label="Tampon ${k}">${STAMP_LABEL[k]}</button>`).join("")}
            </div>
            <div class="tool-row text-row" id="textRow" ${studio.tool === "text" ? "" : "hidden"}>
              <input class="input" id="stText" maxlength="40" placeholder="Votre texte, puis touchez la pièce" value="${esc(studio.textDraft || "")}">
            </div>
            <div class="tool-row">
              <div class="inks">${INK.map((h) => `<button type="button" class="ink ${studio.ink === h ? "active" : ""}" data-ink="${h}" style="--c:${h}" aria-label="Couleur ${h}"></button>`).join("")}</div>
              <div class="sizes">${[4, 10, 22].map((s, i) => `<button type="button" class="size ${studio.size === s ? "active" : ""}" data-size="${s}" aria-label="Taille ${["fine", "moyenne", "large"][i]}"><i style="--s:${4 + i * 5}px"></i></button>`).join("")}</div>
            </div>
          </div>
          <p class="small center">Un simple croquis suffit : nous vous recontactons pour affiner l'idée ensemble.</p>
        </section>

        <form class="cm-form" id="customForm" novalidate>
          <fieldset class="co-block">
            <legend><span>1</span> La pièce</legend>
            <div class="cm-types">
              ${CUSTOM_TYPES.map((t) => `<label class="cm-type"><input type="radio" name="productType" value="${t.id}" ${studio.type === t.id ? "checked" : ""}><span class="cm-type-ic">${typeIcon(t.id)}</span><strong>${t.name}</strong><small>${t.desc}</small></label>`).join("")}
            </div>
          </fieldset>
          <fieldset class="co-block" id="cmStep2">${step2HTML()}</fieldset>
          <fieldset class="co-block">
            <legend><span>3</span> Votre idée</legend>
            <div class="form-2">
              <label class="field full"><span>Décrivez votre pièce</span><textarea class="input" name="details" rows="4" maxlength="2000" placeholder="Ex. : un set rose avec des petits cœurs rouges et le prénom « Sarra » sur le briquet. C'est pour un anniversaire !">${esc(studio.details || "")}</textarea></label>
              <label class="field"><span>Texte à écrire <small>(facultatif)</small></span><input class="input" name="text" maxlength="120" value="${esc(studio.text || "")}" placeholder="Prénom, initiale, date…"></label>
              <label class="field"><span>Quantité</span><input class="input" name="qty" type="number" min="1" max="50" value="${Number(studio.qty) || 1}"></label>
              <label class="field"><span>Budget</span><select class="input" name="budget"><option value="">Choisir…</option>${BUDGETS.map((b) => `<option ${studio.budget === b ? "selected" : ""}>${b}</option>`).join("")}</select></label>
              <label class="field"><span>Pour quand ? <small>(facultatif)</small></span><input class="input" name="deadline" type="date" value="${esc(studio.deadline || "")}"></label>
              <div class="field full">
                <span>Photo d'inspiration <small>(facultatif)</small></span>
                <label class="upload ${studio.reference ? "has-file" : ""}" id="uploadBox">
                  <input type="file" accept="image/*" id="refInput" hidden>
                  <span class="upload-empty">${icon("image")} Ajouter une photo (Pinterest, capture, croquis papier…)</span>
                  <span class="upload-full">${studio.reference ? `<img src="${studio.reference}" alt="Photo d'inspiration">` : ""}<button type="button" class="remove" data-ref-remove>Retirer</button></span>
                </label>
              </div>
            </div>
          </fieldset>
          <fieldset class="co-block">
            <legend><span>4</span> Vos coordonnées</legend>
            <div class="form-2">
              <label class="field"><span>Nom et prénom *</span><input class="input" name="name" required autocomplete="name" value="${esc(u.name || "")}"></label>
              <label class="field"><span>Téléphone (WhatsApp) *</span><input class="input" name="phone" required inputmode="tel" autocomplete="tel" value="${esc(u.phone || "")}"></label>
              <label class="field"><span>Email <small>(pour suivre votre demande)</small></span><input class="input" type="email" name="email" autocomplete="email" value="${esc(u.email || "")}" ${me ? "readonly" : ""}></label>
              <label class="field"><span>Gouvernorat</span><select class="input" name="city"><option value="">Choisir…</option>${GOVS.map((g) => `<option ${g === u.city ? "selected" : ""}>${g}</option>`).join("")}</select></label>
            </div>
          </fieldset>
          <p class="form-error" role="alert" hidden></p>
          <button class="btn btn-primary btn-block btn-lg" type="submit">${icon("sparkle")} Envoyer ma demande</button>
          <p class="small center">Gratuit et sans engagement : nous vous envoyons un devis sur WhatsApp avant toute fabrication.</p>
        </form>
      </div>`;
    bindCanvas();
    renderStudio();
    if (document.fonts?.load) document.fonts.load('600 40px Caveat').then(drawPaint).catch(() => {});
  }

  function step2HTML() {
    if (studio.type === "charms") {
      const c = studio.charms;
      return `
        <legend><span>2</span> Vos charms</legend>
        <p class="pf-label">Chaîne : <strong>${esc(c.metal)}</strong></p>
        <div class="cm-opts">${CHARM_METALS.map(([n, h]) => `<button type="button" class="cm-opt ${c.metal === n ? "active" : ""}" data-charm-metal="${esc(n)}"><i style="--sw:${h}"></i>${esc(n)}</button>`).join("")}</div>
        <p class="pf-label">Attache : <strong>${esc(c.clasp)}</strong></p>
        <div class="cm-opts">${CHARM_CLASPS.map((n) => `<button type="button" class="cm-opt ${c.clasp === n ? "active" : ""}" data-charm-clasp="${esc(n)}">${esc(n)}</button>`).join("")}</div>
        <p class="pf-label">Charms <small class="muted">(${c.items.length}/${CHARM_MAX}, choisissez le style de chacun)</small></p>
        <ol class="charm-list">${c.items.map((it, i) => `
          <li class="charm-row" data-ci="${i}">
            <div class="charm-top">
              <span class="charm-num">${i + 1}</span>
              <select class="input input-sm" data-charm="shape" aria-label="Forme du charm ${i + 1}">${CHARM_SHAPES.map(([k, l]) => `<option value="${k}" ${it.shape === k ? "selected" : ""}>${l}</option>`).join("")}</select>
              <select class="input input-sm" data-charm="finish" aria-label="Finition du charm ${i + 1}">${CHARM_FINISH.map((f) => `<option ${it.finish === f ? "selected" : ""}>${f}</option>`).join("")}</select>
              <button type="button" class="charm-del" data-charm-del aria-label="Retirer le charm ${i + 1}" ${c.items.length < 2 ? "disabled" : ""}>×</button>
            </div>
            <div class="swatches mini">${CLAY.map(([n, h]) => `<button type="button" class="swatch ${it.color === n ? "active" : ""}" data-charm-color="${esc(n)}" style="--sw:${h}" aria-label="${esc(n)}" title="${esc(n)}"></button>`).join("")}</div>
            <input class="input input-sm" data-charm="text" maxlength="12" value="${esc(it.text)}" placeholder="Texte ou initiale (facultatif)">
          </li>`).join("")}</ol>
        ${c.items.length < CHARM_MAX ? `<button type="button" class="btn btn-outline btn-sm" data-charm-add>+ Ajouter un charm</button>` : ""}
        <p class="small muted" style="margin-top:.8rem">L'aperçu de la pièce se met à jour en direct. Vous pouvez aussi dessiner dessus pour préciser une idée.</p>`;
    }
    const chips = (name, list, sel) => list.map((v) => `<label class="chip-check"><input type="checkbox" name="${name}" value="${esc(v)}" ${sel.includes(v) ? "checked" : ""}><span>${esc(v)}</span></label>`).join("");
    return `
      <legend><span>2</span> Couleur & motifs</legend>
      <p class="pf-label">Couleur de base : <strong id="clayLabel">${esc(studio.color)}</strong></p>
      <div class="swatches clay">${CLAY.map(([n, h]) => `<button type="button" class="swatch ${studio.color === n ? "active" : ""}" data-clay="${esc(n)}" style="--sw:${h}" aria-label="${esc(n)}" title="${esc(n)}"></button>`).join("")}</div>
      <p class="pf-label" style="margin-top:1.2rem">Motifs qui vous inspirent <small class="muted">(plusieurs choix possibles)</small></p>
      <div class="chips">${chips("motifs", MOTIFS, studio.motifs)}</div>`;
  }
  const refreshStep2 = () => { const el = $("#cmStep2"); if (el) el.innerHTML = step2HTML(); };
  const charmSummary = (c) => c ? [`Chaîne ${c.metal}, ${c.clasp}`, ...c.items.map((it, i) => `${i + 1}. ${CHARM_SHAPES.find(([k]) => k === it.shape)?.[1] || it.shape} · ${it.color} · ${it.finish}${it.text ? ` · « ${it.text} »` : ""}`)] : [];

  function typeIcon(id) {
    const svgs = {
      set: '<svg viewBox="0 0 48 48"><ellipse cx="18" cy="30" rx="14" ry="8"/><path d="M4 30v3c0 4.4 6.3 8 14 8s14-3.6 14-8v-3"/><rect x="34" y="12" width="9" height="28" rx="3"/></svg>',
      etui: '<svg viewBox="0 0 48 48"><rect x="16" y="10" width="16" height="32" rx="5"/><rect x="18" y="5" width="12" height="6" rx="1.5"/></svg>',
      "vide-poche": '<svg viewBox="0 0 48 48"><rect x="6" y="16" width="36" height="20" rx="7"/><rect x="11" y="20" width="26" height="12" rx="4"/></svg>',
      "porte-cles": '<svg viewBox="0 0 48 48"><circle cx="24" cy="9" r="5"/><path d="M24 14v5"/><path d="M24 19c9 0 13 6 11 13s-8 10-11 10-9-3-11-10 2-13 11-13Z"/></svg>',
      charms: '<svg viewBox="0 0 48 48"><rect x="20" y="3" width="8" height="12" rx="4"/><path d="M24 15v26"/><path d="M24 22l-8 4M24 32l8 3"/><path d="M13 27l1.5 3 3.3.4-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.4Z"/><circle cx="35" cy="39" r="4.5"/></svg>',
      autre: '<svg viewBox="0 0 48 48"><path d="M10 38l4-12 18-18 8 8-18 18-12 4Z"/><path d="M28 12l8 8"/></svg>',
    };
    return svgs[id];
  }

  function customSuccess(r, sketch) {
    rememberClaim("custom-requests", r.number, r.accessToken);
    app.innerHTML = `
      <div class="container section cm-done">
        <div class="cm-done-card">
          <div class="cm-check">${icon("check")}</div>
          <p class="eyebrow">Demande ${esc(r.number)}</p>
          <h1>Merci, c'est bien reçu !</h1>
          <p class="muted">Nous étudions votre idée et vous recontactons sur WhatsApp au <strong>${esc(r.phone)}</strong> avec un devis. Aucune fabrication ne commence sans votre accord.</p>
          ${sketch ? `<img class="cm-done-img" src="${sketch}" alt="Votre dessin">` : ""}
          <div class="cm-done-actions">
            <a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(`Bonjour Bidi Studio ! Je viens d'envoyer la demande sur mesure ${r.number} sur le site.`)}">${icon("whatsapp")} Nous écrire sur WhatsApp</a>
            ${me ? `<a class="btn btn-outline" href="/compte">Suivre dans mon compte</a>` : `<a class="btn btn-outline" href="/connexion?mode=inscription&next=compte">Créer un compte pour suivre</a>`}
          </div>
          <a class="link-more" href="/sur-mesure" data-new-custom>Créer une autre pièce →</a>
        </div>
      </div>`;
  }

  function readImage(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith("image/")) return reject(new Error("Choisissez une image."));
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const k = Math.min(1, 1400 / Math.max(im.width, im.height));
        const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); resolve(c.toDataURL("image/jpeg", .85));
      };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Image illisible.")); };
      im.src = url;
    });
  }

  document.addEventListener("click", (e) => {
    if (!studio || !$("#customForm")) return;
    let el;
    if ((el = e.target.closest("[data-tool]"))) {
      studio.tool = el.dataset.tool;
      $$("[data-tool]").forEach((b) => b.setAttribute("aria-pressed", b === el));
      $("#stampRow").hidden = studio.tool !== "stamp"; $("#textRow").hidden = studio.tool !== "text";
      if (studio.tool === "text") $("#stText").focus();
      $(".cm-canvas").dataset.tool = studio.tool;
      return;
    }
    if ((el = e.target.closest("[data-stamp]"))) { studio.stamp = el.dataset.stamp; $$("[data-stamp]").forEach((b) => b.classList.toggle("active", b === el)); return; }
    if ((el = e.target.closest("[data-ink]"))) {
      studio.ink = el.dataset.ink; $$("[data-ink]").forEach((b) => b.classList.toggle("active", b === el));
      if (studio.tool === "eraser") $('[data-tool="brush"]').click();
      saveStudio(); return;
    }
    if ((el = e.target.closest("[data-size]"))) { studio.size = Number(el.dataset.size); $$("[data-size]").forEach((b) => b.classList.toggle("active", b === el)); saveStudio(); return; }
    if ((el = e.target.closest("[data-clay]"))) {
      studio.color = el.dataset.clay; $$("[data-clay]").forEach((b) => b.classList.toggle("active", b === el));
      $("#clayLabel").textContent = studio.color; drawBase(); drawGloss(); saveStudio(); return;
    }
    if ((el = e.target.closest("[data-st]"))) {
      const a = el.dataset.st;
      if (a === "undo" && studio.strokes.length) studio.redo.push(studio.strokes.pop());
      else if (a === "redo" && studio.redo.length) studio.strokes.push(studio.redo.pop());
      else if (a === "clear" && studio.strokes.length && confirm("Effacer tout le dessin ?")) { studio.redo = []; studio.strokes = []; }
      drawPaint(); saveStudio(); return;
    }
    if ((el = e.target.closest("[data-charm-metal]"))) { studio.charms.metal = el.dataset.charmMetal; refreshStep2(); drawBase(); saveStudio(); return; }
    if ((el = e.target.closest("[data-charm-clasp]"))) { studio.charms.clasp = el.dataset.charmClasp; refreshStep2(); drawBase(); saveStudio(); return; }
    if ((el = e.target.closest("[data-charm-color]"))) {
      studio.charms.items[Number(el.closest("[data-ci]").dataset.ci)].color = el.dataset.charmColor;
      el.parentElement.querySelectorAll(".swatch").forEach((b) => b.classList.toggle("active", b === el));
      drawBase(); saveStudio(); return;
    }
    if (e.target.closest("[data-charm-add]")) {
      if (studio.charms.items.length < CHARM_MAX) studio.charms.items.push({ shape: CHARM_SHAPES[studio.charms.items.length % 8][0], color: CLAY[(studio.charms.items.length * 3) % CLAY.length][0], finish: "Brillant", text: "" });
      refreshStep2(); drawBase(); saveStudio(); return;
    }
    if ((el = e.target.closest("[data-charm-del]"))) {
      if (studio.charms.items.length > 1) studio.charms.items.splice(Number(el.closest("[data-ci]").dataset.ci), 1);
      refreshStep2(); drawBase(); saveStudio(); return;
    }
    if (e.target.closest("[data-ref-remove]")) {
      e.preventDefault(); studio.reference = null; $("#uploadBox").classList.remove("has-file"); $(".upload-full img")?.remove(); saveStudio(); return;
    }
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-new-custom]")) { studio = freshStudio(); save(STUDIO_KEY, null); if (location.pathname === "/sur-mesure") { e.preventDefault(); route(); } }
  });
  document.addEventListener("change", async (e) => {
    if (!studio || !$("#customForm")) return;
    const t = e.target;
    if (t.name === "productType") { studio.type = t.value; refreshStep2(); renderStudio(); flushStudio(); }
    else if (t.matches("select[data-charm]")) { studio.charms.items[Number(t.closest("[data-ci]").dataset.ci)][t.dataset.charm] = t.value; drawBase(); saveStudio(); }
    else if (t.name === "motifs") { studio.motifs = $$('input[name="motifs"]:checked').map((i) => i.value); saveStudio(); }
    else if (t.id === "refInput" && t.files[0]) {
      try {
        studio.reference = await readImage(t.files[0]);
        const box = $("#uploadBox"); box.classList.add("has-file");
        $(".upload-full img")?.remove(); $(".upload-full").insertAdjacentHTML("afterbegin", `<img src="${studio.reference}" alt="Photo d'inspiration">`);
        saveStudio();
      } catch (err) { toast(err.message); }
      t.value = "";
    }
  });
  document.addEventListener("input", (e) => {
    if (!studio || !$("#customForm")) return;
    const t = e.target;
    if (t.id === "stText") studio.textDraft = t.value;
    else if (t.matches("input[data-charm]")) { studio.charms.items[Number(t.closest("[data-ci]").dataset.ci)].text = t.value; drawBase(); }
    else if (["details", "text", "qty", "budget", "deadline"].includes(t.name)) studio[t.name] = t.value;
    else return;
    saveStudio();
  });
  document.addEventListener("submit", async (e) => {
    if (e.target.id !== "customForm") return;
    e.preventDefault();
    const f = e.target, d = Object.fromEntries(new FormData(f));
    formError(f, "");
    const sketch = exportSketch();
    const typeName = CUSTOM_TYPES.find((t) => t.id === studio.type)?.name;
    if (!server.ok) {
      if (sketch) { const a = document.createElement("a"); a.href = sketch; a.download = "mon-idee-bidi-studio.png"; a.click(); }
      const look = studio.type === "charms" ? charmSummary(studio.charms).map((l) => `\n   ${l}`).join("") : `\n• Couleur : ${studio.color}\n• Motifs : ${studio.motifs.join(", ") || "—"}`;
      window.open(wa(`Bonjour Bidi Studio ! Demande sur mesure :\n• Pièce : ${typeName}${look}\n• Texte : ${d.text || "—"}\n• Idée : ${d.details || "—"}\n• Budget : ${d.budget || "—"}\n\nNom : ${d.name}\n(Je joins mon dessin en image.)`), "_blank", "noopener");
      return;
    }
    setBusy(f, true);
    try {
      const { request } = await apiFetch("/custom-requests", {
        method: "POST",
        body: {
          productType: studio.type, baseColor: studio.color, motifs: studio.motifs, text: d.text, details: d.details,
          qty: d.qty, budget: d.budget, deadline: d.deadline, sketch, reference: studio.reference,
          charms: studio.type === "charms" ? studio.charms : undefined,
          customer: { name: d.name, phone: d.phone, email: d.email, city: d.city },
        },
      });
      studio = freshStudio(); save(STUDIO_KEY, null);
      customSuccess(request, sketch);
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (err) { formError(f, err.message); setBusy(f, false); }
  });

  async function accountCustomList() {
    try {
      const { requests } = await apiFetch("/me/custom-requests");
      if (!requests.length) return "";
      return `<h2 class="mt">Mes demandes sur mesure</h2><div class="order-list">${requests.map((r) => `
        <div class="order-row custom-row">
          <div class="or-thumbs">${r.hasSketch ? `<span><img src="/api/custom-requests/${esc(r.number)}/sketch" alt="Dessin" loading="lazy"></span>` : `<span class="ph">✦</span>`}</div>
          <div class="or-main"><strong>Demande ${esc(r.number)}</strong><small>${fmtDate(r.createdAt)} · ${esc(CUSTOM_TYPES.find((t) => t.id === r.productType)?.name || "")}</small></div>
          <div class="or-pills"><span class="pill pill-cs-${esc(r.status)}">${esc(CUSTOM_STATUS[r.status])}</span></div>
          <strong class="or-total">${r.quote !== null ? `Devis : ${fmt(r.quote)}` : "Devis à venir"}</strong>
        </div>`).join("")}</div>`;
    } catch { return ""; }
  }

  async function adminCustom(seq) {
    const st = query.get("statut") || "";
    let data;
    try { data = await apiFetch(`/admin/custom-requests${st ? `?status=${encodeURIComponent(st)}` : ""}`); }
    catch (e) { if (seq === routeSeq) app.innerHTML = `<div class="container section"><p class="notice notice-error">${esc(e.message)}</p></div>`; return; }
    if (seq !== routeSeq) return;
    const sel = (r) => `<select class="input input-sm" data-cadmin="status" data-num="${esc(r.number)}">${Object.entries(CUSTOM_STATUS).map(([k, l]) => `<option value="${k}" ${k === r.status ? "selected" : ""}>${l}</option>`).join("")}</select>`;
    app.innerHTML = `
      <div class="page-head"><div class="container">${crumbs([["Administration"]])}<h1>Demandes sur mesure</h1></div></div>
      <div class="container section-sm">
        ${adminSwitch("sur-mesure")}
        <div class="tabs left">
          <a class="tab ${!st ? "active" : ""}" href="/admin?vue=sur-mesure">Toutes</a>
          ${Object.entries(CUSTOM_STATUS).map(([k, l]) => `<a class="tab ${st === k ? "active" : ""}" href="/admin?vue=sur-mesure&statut=${k}">${l}</a>`).join("")}
        </div>
        ${data.requests.length ? `<div class="admin-list">${data.requests.map((r) => `
          <details class="admin-order">
            <summary>
              <span class="ao-num"><strong>${esc(r.number)}</strong><small>${fmtDateTime(r.createdAt)}</small></span>
              <span class="ao-client"><strong>${esc(r.name)}</strong><small>${esc(r.city || "—")} · ${esc(r.phone)}</small></span>
              <span class="ao-total"><strong>${esc(CUSTOM_TYPES.find((t) => t.id === r.productType)?.name || "")}</strong><small>${r.quote !== null ? `Devis ${fmt(r.quote)}` : "Pas de devis"}</small></span>
              <span class="ao-sel" data-stop>${sel(r)}</span>
            </summary>
            <div class="ao-body cm-admin-body">
              <div class="cm-admin-imgs">
                ${r.hasSketch ? `<a href="/api/custom-requests/${esc(r.number)}/sketch" target="_blank" rel="noopener"><img src="/api/custom-requests/${esc(r.number)}/sketch" alt="Dessin du client" loading="lazy"><small>Dessin</small></a>` : ""}
                ${r.hasReference ? `<a href="/api/custom-requests/${esc(r.number)}/reference" target="_blank" rel="noopener"><img src="/api/custom-requests/${esc(r.number)}/reference" alt="Photo d'inspiration" loading="lazy"><small>Inspiration</small></a>` : ""}
              </div>
              <div class="ao-info">
                ${r.charms ? `<p><strong>Charms :</strong><br>${charmSummary(r.charms).map(esc).join("<br>")}</p>` : ""}
                <p>${r.charms ? "" : `<strong>Couleur :</strong> ${esc(r.baseColor || "—")}<br><strong>Motifs :</strong> ${esc(r.motifs.join(", ") || "—")}<br>`}<strong>Texte :</strong> ${esc(r.text || "—")}<br>
                <strong>Quantité :</strong> ${r.qty} · <strong>Budget :</strong> ${esc(r.budget || "—")}${r.deadline ? ` · <strong>Pour le :</strong> ${esc(r.deadline)}` : ""}</p>
                ${r.details ? `<p class="cm-quote">« ${esc(r.details)} »</p>` : ""}
                <p>${r.email ? esc(r.email) + "<br>" : ""}<a href="tel:${esc(r.phone.replace(/\s/g, ""))}">${esc(r.phone)}</a></p>
                <form class="cm-quote-form" data-quote-form="${esc(r.number)}">
                  <label class="field"><span>Devis (TND)</span><input class="input" name="quote" type="number" min="0" step="0.5" value="${r.quote ?? ""}"></label>
                  <label class="field"><span>Note interne</span><input class="input" name="adminNote" value="${esc(r.adminNote)}"></label>
                  <button class="btn btn-primary btn-sm" type="submit">Enregistrer</button>
                </form>
                <a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="https://wa.me/216${esc(r.phone.replace(/\D/g, "").slice(-8))}?text=${encodeURIComponent(`Bonjour ${r.name}, c'est Bidi Studio à propos de votre demande sur mesure ${r.number}.`)}">${icon("whatsapp")} Contacter le client</a>
              </div>
            </div>
          </details>`).join("")}</div>`
        : `<div class="empty-state"><p>Aucune demande sur mesure${st ? " avec ce statut" : ""} pour le moment.</p></div>`}
      </div>`;
  }
  const adminSwitch = (cur) => `<div class="seg admin-seg"><a href="/admin" class="${cur === "orders" ? "active" : ""}">Commandes</a><a href="/admin?vue=sur-mesure" class="${cur === "sur-mesure" ? "active" : ""}">Sur mesure</a><a href="/admin?vue=produits" class="${cur === "produits" ? "active" : ""}">Produits</a><a href="/admin?vue=clients" class="${cur === "clients" ? "active" : ""}">Clients</a><a href="/admin?vue=securite" class="${cur === "securite" ? "active" : ""}">Sécurité</a></div>
    ${me?.twoFactor ? "" : `<p class="notice notice-warn">${icon("lock")} <span>Votre compte administrateur n'a pas la double authentification. <a href="/compte/securite">L'activer maintenant</a></span></p>`}`;

  async function adminUsers(seq) {
    let data;
    try { data = await apiFetch("/admin/users"); }
    catch (e) { if (seq === routeSeq) app.innerHTML = `<div class="container section"><p class="notice notice-error">${esc(e.message)}</p></div>`; return; }
    if (seq !== routeSeq) return;
    const { users } = data;
    const week = users.filter((u) => Date.now() - toDate(u.createdAt) < 7 * 864e5).length;
    const buyers = users.filter((u) => u.orders > 0).length;
    const waLink = (u) => `https://wa.me/216${u.phone.replace(/\D/g, "").slice(-8)}?text=${encodeURIComponent(`Bonjour ${u.name}, c'est Bidi Studio.`)}`;
    app.innerHTML = `
      <div class="page-head"><div class="container">${crumbs([["Administration"]])}<h1>Clients</h1></div></div>
      <div class="container section-sm">
        ${adminSwitch("clients")}
        <div class="stats-row">
          <div class="stat"><span>Comptes</span><strong>${users.length}</strong></div>
          <div class="stat"><span>Nouveaux (7 jours)</span><strong>${week}</strong></div>
          <div class="stat"><span>Ont commandé</span><strong>${buyers}</strong></div>
        </div>
        <div class="ap-tools"><input class="input" id="usSearch" type="search" placeholder="Rechercher un nom, un email, un téléphone…"></div>
        ${users.length ? `<div class="us-list">${users.map((u) => `
          <details class="admin-order us-row" data-q="${esc(norm(`${u.name} ${u.email} ${u.phone} ${u.city}`))}">
            <summary>
              <span class="us-avatar" aria-hidden="true">${esc((u.name.trim()[0] || "?").toUpperCase())}</span>
              <span class="ao-client"><strong>${esc(u.name)} ${u.isAdmin ? `<span class="pill pill-ok">admin${u.twoFactor ? " · 2FA" : ""}</span>` : ""}</strong><small>${esc(u.email)} ${u.emailVerified ? `<span class="verified" title="Email confirmé">✓</span>` : `<span class="unverified">non confirmé</span>`}</small></span>
              <span class="ao-num"><strong>${esc(u.phone || "—")}</strong><small>${esc(u.city || "Ville non renseignée")}</small></span>
              <span class="ao-total"><strong>${plural(u.orders, "commande")}</strong><small>${u.paid ? `${fmt(u.paid)} payés` : u.customs ? `${u.customs} demande${u.customs > 1 ? "s" : ""} sur mesure` : "—"}</small></span>
              <span class="ao-num us-date"><strong>Inscrit le ${fmtDate(u.createdAt)}</strong><small>${u.lastLogin ? `Vu le ${fmtDateTime(u.lastLogin)}` : "Pas de connexion récente"}</small></span>
            </summary>
            <div class="ao-body us-body">
              <div class="ao-info">
                <p><strong>Adresse :</strong> ${esc(u.address || "—")}${u.city ? `, ${esc(u.city)}` : ""}</p>
                <p><strong>Email :</strong> <a href="mailto:${esc(u.email)}">${esc(u.email)}</a>${u.phone ? `<br><strong>Téléphone :</strong> <a href="tel:${esc(u.phone.replace(/\s/g, ""))}">${esc(u.phone)}</a>` : ""}</p>
              </div>
              <div class="ao-info">${u.phone ? `<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="${esc(waLink(u))}">${icon("whatsapp")} Écrire sur WhatsApp</a>` : ""}</div>
            </div>
          </details>`).join("")}</div>
          <p class="empty-state" id="usEmpty" hidden>Aucun client ne correspond à cette recherche.</p>`
        : `<div class="empty-state"><p>Aucun compte client pour le moment.</p></div>`}
      </div>`;
  }
  document.addEventListener("input", (e) => {
    if (e.target.id !== "usSearch") return;
    const q = norm(e.target.value.trim());
    let shown = 0;
    $$(".us-row").forEach((r) => { r.hidden = !!q && !r.dataset.q.includes(q); if (!r.hidden) shown++; });
    if ($("#usEmpty")) $("#usEmpty").hidden = shown > 0;
  });

  const EVENT_LABEL = {
    login: "Connexion", login_failed: "Échec de connexion", login_2fa_failed: "Code 2FA refusé", register: "Nouveau compte",
    password_changed: "Mot de passe modifié", password_change_failed: "Échec changement de mot de passe",
    "2fa_enabled": "2FA activée", "2fa_disabled": "2FA désactivée",
    email_verified: "Email confirmé", verify_sent: "Email de confirmation envoyé", email_failed: "Échec d'envoi d'email",
    admin_product: "Produit modifié", admin_order: "Commande modifiée", admin_custom: "Demande sur mesure modifiée",
  };
  const EVENT_BAD = new Set(["login_failed", "login_2fa_failed", "password_change_failed", "2fa_disabled", "email_failed"]);
  async function adminSecurity(seq) {
    const type = query.get("type") || "";
    let data;
    try { data = await apiFetch(`/admin/security-events${type ? `?type=${encodeURIComponent(type)}` : ""}`); }
    catch (e) { if (seq === routeSeq) app.innerHTML = `<div class="container section"><p class="notice notice-error">${esc(e.message)}</p></div>`; return; }
    if (seq !== routeSeq) return;
    const { events, last24h, admins } = data;
    app.innerHTML = `
      <div class="page-head"><div class="container">${crumbs([["Administration"]])}<h1>Sécurité</h1></div></div>
      <div class="container section-sm">
        ${adminSwitch("securite")}
        <div class="stats-row">
          <div class="stat"><span>Connexions (24 h)</span><strong>${last24h.logins}</strong></div>
          <div class="stat${last24h.failed > 10 ? " stat-alert" : ""}"><span>Échecs de connexion (24 h)</span><strong>${last24h.failed}</strong></div>
          <div class="stat${last24h.failed2fa ? " stat-alert" : ""}"><span>Codes 2FA refusés (24 h)</span><strong>${last24h.failed2fa}</strong></div>
        </div>
        <h2 class="h-sm">Administrateurs</h2>
        <ul class="sec-admins">${admins.map((a) => `<li>${esc(a.email)} ${a.twoFactor ? `<span class="pill pill-ok">2FA active</span>` : `<span class="pill pill-warn">sans 2FA</span>`}</li>`).join("")}</ul>
        <div class="sec-head">
          <h2 class="h-sm">Journal <small class="muted">(300 derniers évènements, conservés 6 mois)</small></h2>
          <select class="input input-sm" id="secType"><option value="">Tous les évènements</option>${Object.entries(EVENT_LABEL).map(([k, l]) => `<option value="${k}" ${k === type ? "selected" : ""}>${l}</option>`).join("")}</select>
        </div>
        ${events.length ? `<div class="sec-table" role="table">
          <div class="sec-row sec-th" role="row"><span>Date</span><span>Évènement</span><span>Compte</span><span>Adresse IP</span><span>Détail</span></div>
          ${events.map((ev) => `<div class="sec-row${EVENT_BAD.has(ev.type) ? " bad" : ""}" role="row">
            <span>${fmtDateTime(ev.at)}</span><span><b>${esc(EVENT_LABEL[ev.type] || ev.type)}</b></span><span>${esc(ev.email || "—")}</span><span class="mono">${esc(ev.ip || "—")}</span><span>${esc(ev.detail || "")}</span>
          </div>`).join("")}</div>`
        : `<div class="empty-state"><p>Aucun évènement pour le moment.</p></div>`}
      </div>`;
  }
  document.addEventListener("change", (e) => {
    if (e.target.id === "secType") go(`/admin?vue=securite${e.target.value ? `&type=${encodeURIComponent(e.target.value)}` : ""}`);
  });

  let adminProductList = [];
  const priceInput = (v) => (v === null || v === undefined ? "" : String(v));
  function adminProductRow(p) {
    const cat = catById[p.category]?.short || catById[p.category]?.name || "";
    return `
      <div class="ap-row${p.soldOut ? " is-out" : ""}" data-pid="${esc(p.id)}" data-cat="${esc(p.category)}" data-q="${esc(norm(`${p.name} ${p.ref}`))}">
        <a class="ap-thumb" href="/produit/${esc(p.id)}" target="_blank" rel="noopener">${img(p.image, p.name)}</a>
        <div class="ap-name"><strong>${esc(p.name)}</strong><small>${esc(p.ref)} · ${esc(cat)}${p.modified ? ` · <span class="ap-mod">modifié</span>` : ""}</small></div>
        <label class="ap-field"><span>Prix (TND)</span><input class="input input-sm" data-ap="price" inputmode="decimal" placeholder="Sur demande" value="${esc(priceInput(p.price))}"></label>
        <label class="ap-field"><span>Ancien prix <small>(promo)</small></span><input class="input input-sm" data-ap="oldPrice" inputmode="decimal" placeholder="—" value="${esc(priceInput(p.oldPrice))}"></label>
        <label class="ap-stock"><input type="checkbox" data-ap="stock" ${p.soldOut ? "" : "checked"}><span class="switch" aria-hidden="true"></span><b>${p.soldOut ? "Épuisé" : "En stock"}</b></label>
        <button type="button" class="ap-reset" data-ap-reset ${p.modified ? "" : "hidden"} title="Revenir aux valeurs d'origine">Réinitialiser</button>
      </div>`;
  }
  async function adminProducts(seq) {
    let data;
    try { data = await apiFetch("/admin/products"); }
    catch (e) { if (seq === routeSeq) app.innerHTML = `<div class="container section"><p class="notice notice-error">${esc(e.message)}</p></div>`; return; }
    if (seq !== routeSeq) return;
    adminProductList = data.products;
    const out = adminProductList.filter((p) => p.soldOut).length, priced = adminProductList.filter((p) => p.price !== null).length;
    app.innerHTML = `
      <div class="page-head"><div class="container">${crumbs([["Administration"]])}<h1>Produits</h1></div></div>
      <div class="container section-sm">
        ${adminSwitch("produits")}
        <div class="stats-row">
          <div class="stat"><span>Produits</span><strong>${adminProductList.length}</strong></div>
          <div class="stat"><span>Avec prix</span><strong id="apPriced">${priced}</strong></div>
          <div class="stat"><span>Épuisés</span><strong id="apOut">${out}</strong></div>
        </div>
        <div class="ap-tools">
          <input class="input" id="apSearch" type="search" placeholder="Rechercher un produit ou une référence…">
          <select class="input" id="apCat"><option value="">Toutes les catégories</option>${CATEGORIES.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}</select>
        </div>
        <p class="small muted">Les changements sont enregistrés automatiquement et visibles tout de suite sur le site. Laissez le prix vide pour « Prix sur demande ».</p>
        <div class="ap-list">${adminProductList.map(adminProductRow).join("")}</div>
      </div>`;
  }
  function apStats() {
    if ($("#apOut")) $("#apOut").textContent = adminProductList.filter((p) => p.soldOut).length;
    if ($("#apPriced")) $("#apPriced").textContent = adminProductList.filter((p) => p.price !== null).length;
  }
  function applyLocal(id, v) {
    const p = byId[id]; if (!p) return;
    p.price = v.price; p.oldPrice = v.oldPrice ?? undefined; p.soldOut = v.soldOut;
    renderCart();
  }
  const apBusy = new Map();
  const apRowOf = (pid) => $$(".ap-row").find((r) => r.dataset.pid === pid);
  async function saveProductRow(pid) {
    if (apBusy.get(pid)) { apBusy.set(pid, "again"); return; }
    const p = adminProductList.find((x) => x.id === pid), row = apRowOf(pid); if (!p || !row) return;
    const num = (v) => { v = v.trim().replace(",", "."); return v === "" ? null : Number(v); };
    const price = num($('[data-ap="price"]', row).value), oldPrice = num($('[data-ap="oldPrice"]', row).value);
    const soldOut = !$('[data-ap="stock"]', row).checked;
    if ([price, oldPrice].some((v) => v !== null && !(v >= 0))) { toast("Prix invalide : utilisez des chiffres, ex. 45 ou 32,5"); return; }
    apBusy.set(pid, true); row.classList.add("saving");
    let ok = false;
    try {
      await apiFetch(`/admin/products/${encodeURIComponent(pid)}`, { method: "PUT", body: { price, oldPrice, soldOut } });
      Object.assign(p, { price, oldPrice, soldOut, modified: true });
      applyLocal(pid, p); apStats(); ok = true;
      toast(`${icon("check")} ${esc(p.name)} : enregistré`, true);
    } catch (err) { toast(err.message); }
    const again = apBusy.get(pid) === "again";
    apBusy.delete(pid);
    const live = apRowOf(pid);
    if (again) { live?.classList.remove("saving"); return saveProductRow(pid); }
    if (live && ok) {
      const focused = document.activeElement?.closest?.(".ap-row") === live ? document.activeElement.dataset.ap : null;
      live.outerHTML = adminProductRow(p);
      if (focused) $(`[data-ap="${focused}"]`, apRowOf(pid))?.focus();
    } else live?.classList.remove("saving");
  }
  document.addEventListener("change", (e) => {
    const t = e.target, row = t.closest?.(".ap-row");
    if (row && t.matches("[data-ap]")) saveProductRow(row.dataset.pid);
    if (t.id === "apCat") apFilter();
  });
  document.addEventListener("input", (e) => { if (e.target.id === "apSearch") apFilter(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches?.(".ap-row input.input")) { e.preventDefault(); e.target.blur(); } });
  function apFilter() {
    const q = norm($("#apSearch")?.value || ""), c = $("#apCat")?.value || "";
    $$(".ap-row").forEach((r) => { r.hidden = (q && !r.dataset.q.includes(q)) || (c && r.dataset.cat !== c); });
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-ap-reset]"); if (!b) return;
    const row = b.closest(".ap-row"), p = adminProductList.find((x) => x.id === row.dataset.pid);
    if (!p || !confirm(`Remettre « ${p.name} » à ses valeurs d'origine ?`)) return;
    try {
      await apiFetch(`/admin/products/${encodeURIComponent(p.id)}`, { method: "DELETE", body: {} });
      Object.assign(p, p.original, { modified: false });
      applyLocal(p.id, p);
      row.outerHTML = adminProductRow(p);
      apStats();
      toast(`${icon("check")} Valeurs d'origine rétablies`, true);
    } catch (err) { toast(err.message); }
  });

  document.addEventListener("change", async (e) => {
    const t = e.target;
    if (!t.matches("[data-cadmin]")) return;
    try { await apiFetch(`/admin/custom-requests/${encodeURIComponent(t.dataset.num)}`, { method: "PATCH", body: { status: t.value } }); toast(`${icon("check")} Demande ${esc(t.dataset.num)} mise à jour`, true); }
    catch (err) { toast(err.message); }
  });
  document.addEventListener("submit", async (e) => {
    const f = e.target.closest("[data-quote-form]");
    if (!f) return;
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    try { await apiFetch(`/admin/custom-requests/${encodeURIComponent(f.dataset.quoteForm)}`, { method: "PATCH", body: { quote: d.quote, adminNote: d.adminNote } }); toast(`${icon("check")} Devis enregistré`, true); }
    catch (err) { toast(err.message); }
  });

  function route() {
    stopHero();
    closeAll();
    const pathPart = location.pathname.replace(/^\/+|\/+$/g, ""), qs = location.search.slice(1);
    query = new URLSearchParams(qs);
    routeSeq++;
    const [seg = "", arg = ""] = pathPart.split("/").map((s) => decodeURIComponent(s || ""));
    currentRoute = seg;
    document.title = "Bidi Studio — Déco & accessoires en argile faits main | Tunis";

    if (!seg) pageHome();
    else if (seg === "boutique" && arg) {
      const c = catById[arg];
      if (!c) pageNotFound();
      else {
        pageCollection({ key: `cat:${arg}`, title: c.name, intro: c.intro, crumb: [["Boutique", "/boutique"], [c.name]], list: PRODUCTS.filter((p) => p.category === arg) });
        document.title = `${c.name} — Bidi Studio`;
      }
    }
    else if (seg === "boutique") pageCollection({ key: "all", title: "Boutique", intro: "Toutes nos pièces en argile, façonnées et peintes à la main à Tunis.", crumb: [["Boutique"]], list: PRODUCTS, showCats: true });
    else if (seg === "nouveautes") pageCollection({ key: "new", title: "Nouveautés", intro: "Les dernières pièces sorties de l'atelier.", crumb: [["Nouveautés"]], list: PRODUCTS.filter((p) => p.isNew) });
    else if (seg === "promotions") pageCollection({ key: "sale", title: "Promotions", intro: "Nos pièces à prix doux, dans la limite des stocks.", crumb: [["Promotions"]], list: PRODUCTS.filter((p) => discount(p)) });
    else if (seg === "recherche") {
      const q = norm(arg);
      pageCollection({ key: `q:${q}`, title: `Recherche : « ${arg} »`, crumb: [["Recherche"]], list: PRODUCTS.filter((p) => matches(p, q)) });
    }
    else if (seg === "produit") pageProduct(arg);
    else if (seg === "favoris") pageWishlist();
    else if (seg === "a-propos") pageAbout();
    else if (seg === "faq") pageFaq();
    else if (seg === "checkout") pageCheckout();
    else if (seg === "connexion") pageLogin();
    else if (seg === "compte") pageAccount(arg);
    else if (seg === "commande") pageOrder(arg);
    else if (seg === "admin") pageAdmin();
    else if (seg === "sur-mesure") pageCustom();
    else if (seg === "confirmer-email") pageVerifyEmail();
    else pageNotFound();

    $$("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === seg || (seg === "boutique" && a.dataset.nav === `cat-${arg}`)));
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    app.classList.remove("enter"); void app.offsetWidth; app.classList.add("enter");
  }
  function go(url, replace) {
    if (replace) history.replaceState(null, "", url); else history.pushState(null, "", url);
    route();
  }
  window.addEventListener("popstate", route);
  if (location.hash.startsWith("#/")) history.replaceState(null, "", location.hash.slice(1));
  window.addEventListener("hashchange", () => { if (location.hash.startsWith("#/")) go(location.hash.slice(1), true); });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download")) return;
    const href = a.getAttribute("href");
    if (!href.startsWith("/") || href.startsWith("//") || href.startsWith("/api/")) return;
    e.preventDefault();
    if (href === location.pathname + location.search) {
      closeAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else go(href);
  });

  let heroIdx = 0;
  function showSlide(i) {
    const slides = $$(".slide"), dots = $$(".hero-dots button");
    if (!slides.length) return;
    heroIdx = (i + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle("active", k === heroIdx); s.setAttribute("aria-hidden", k !== heroIdx); });
    dots.forEach((d, k) => d.classList.toggle("active", k === heroIdx));
  }
  function startHero() {
    heroIdx = 0;
    stopHero();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    heroTimer = setInterval(() => showSlide(heroIdx + 1), 6000);
  }
  function stopHero() { clearInterval(heroTimer); heroTimer = null; }

  const modal = $("#modal");
  function openQuick(id) {
    const p = byId[id];
    if (!p) return;
    $("#modalContent").innerHTML = `
      <div class="quick">
        <div class="quick-media">${img(p.images?.[0], p.name, false)}${badges(p)}</div>
        <div class="quick-info">${productForm(p, true)}</div>
      </div>`;
    modal.hidden = false;
    lockScroll();
  }
  function closeQuick() { if (!modal.hidden) { modal.hidden = true; unlockScroll(); } }

  const drawer = $("#drawer");
  const openDrawer = () => { drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); lockScroll(); };
  const closeDrawer = () => { if (drawer.classList.contains("open")) { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); unlockScroll(); } };
  const total = () => cart.reduce((s, l) => s + (hasPrice(byId[l.id]) ? byId[l.id].price * l.qty : 0), 0);
  const hasUnpriced = () => cart.some((l) => !hasPrice(byId[l.id]));
  const totalText = () => (cart.every((l) => !hasPrice(byId[l.id])) ? "Sur devis" : fmt(total()) + (hasUnpriced() ? " + articles sur devis" : ""));
  const count = () => cart.reduce((s, l) => s + l.qty, 0);

  function renderCart() {
    const n = count();
    $("#cartCount").textContent = n; $("#cartCount").hidden = !n;
    $("#drawerCount").textContent = n ? `(${n})` : "";
    $("#cartFoot").hidden = !cart.length;

    const bar = $("#shipBar");
    if (FREE_SHIPPING_FROM && cart.length) {
      const left = FREE_SHIPPING_FROM - total();
      bar.hidden = false;
      bar.innerHTML = `<p>${left > 0 ? `Plus que <strong>${fmt(left)}</strong> pour la livraison offerte` : "Bravo, la livraison est offerte !"}</p>
        <div class="ship-track"><div style="width:${Math.min(100, (total() / FREE_SHIPPING_FROM) * 100)}%"></div></div>`;
    } else bar.hidden = true;

    if (!cart.length) {
      $("#cartItems").innerHTML = `<div class="empty-state">${icon("bag", "ic-xl")}<p>Votre panier est vide</p><a href="/boutique" class="btn btn-primary" data-close-drawer>Continuer mes achats</a></div>`;
      return;
    }
    $("#cartItems").innerHTML = cart.map((l) => {
      const p = byId[l.id];
      return `
        <div class="line" data-key="${esc(l.key)}">
          <a class="line-thumb" href="/produit/${esc(p.id)}">${img(p.images?.[0], p.name)}</a>
          <div class="line-mid">
            <a class="line-name" href="/produit/${esc(p.id)}">${esc(p.name)}</a>
            <div class="line-meta">${priceText(p)}${l.color ? ` · ${esc(l.color)}` : ""}</div>
            ${l.note ? `<div class="line-meta">« ${esc(l.note)} »</div>` : ""}
            <div class="qty qty-sm">
              <button data-dec aria-label="Diminuer">−</button><span>${l.qty}</span><button data-inc aria-label="Augmenter">+</button>
            </div>
          </div>
          <div class="line-right">
            <strong>${hasPrice(p) ? fmt(p.price * l.qty) : "Sur devis"}</strong>
            <button class="remove" data-remove>Supprimer</button>
          </div>
        </div>`;
    }).join("");
    $("#cartTotal").textContent = totalText();
  }

  $("#cartItems").addEventListener("click", (e) => {
    const row = e.target.closest("[data-key]");
    if (!row) return;
    const line = cart.find((l) => l.key === row.dataset.key);
    if (!line) return;
    if (e.target.closest("[data-inc]")) line.qty = Math.min(20, line.qty + 1);
    else if (e.target.closest("[data-dec]")) line.qty -= 1;
    else if (e.target.closest("[data-remove]")) line.qty = 0;
    else return;
    cart = cart.filter((l) => l.qty > 0);
    save(STORE.cart, cart);
    renderCart();
  });

  $("#checkoutForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!cart.length) return;
    const f = new FormData(e.target);
    const lines = cart.map((l) => {
      const p = byId[l.id];
      const opts = [l.color, l.note && `« ${l.note} »`].filter(Boolean).join(", ");
      return `• ${l.qty} × ${p.name}${p.ref ? ` [${p.ref}]` : ""}${opts ? ` (${opts})` : ""} : ${priceText(p, l.qty)}`;
    });
    const msg = [
      "Bonjour Bidi Studio ! Je souhaite passer commande :",
      "",
      ...lines,
      "",
      `Sous-total : ${totalText()} (+ livraison)`,
      "",
      `Nom : ${f.get("name")}`,
      `Téléphone : ${f.get("phone")}`,
      `Ville : ${f.get("city")}`,
      f.get("address") ? `Adresse : ${f.get("address")}` : "",
    ].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n").trim();
    window.open(wa(msg), "_blank", "noopener");
  });

  const search = $("#search");
  const matches = (p, q) => norm(`${p.name} ${catById[p.category]?.name} ${p.description} ${(p.colors || []).map((c) => c.name).join(" ")} ${p.ref || ""}`).includes(q);
  function openSearch() {
    search.hidden = false;
    lockScroll();
    $("#searchInput").value = "";
    renderSearch("");
    setTimeout(() => $("#searchInput").focus(), 30);
  }
  function closeSearch() { if (!search.hidden) { search.hidden = true; unlockScroll(); } }
  function renderSearch(raw) {
    const q = norm(raw.trim());
    const box = $("#searchResults");
    if (!q) {
      box.innerHTML = `<p class="search-hint">Suggestions :</p><div class="search-tags">${CATEGORIES.map((c) => `<a href="/boutique/${esc(c.id)}">${esc(c.name)}</a>`).join("")}<a href="/nouveautes">Nouveautés</a></div>`;
      return;
    }
    const res = PRODUCTS.filter((p) => matches(p, q));
    box.innerHTML = res.length ? `
      <div class="search-list">${res.slice(0, 6).map((p) => `
        <a href="/produit/${esc(p.id)}" class="search-item">
          <span class="si-img">${img(p.images?.[0], p.name)}</span>
          <span><strong>${esc(p.name)}</strong><small>${esc(catById[p.category]?.name || "")}</small></span>
          ${priceHTML(p)}
        </a>`).join("")}</div>
      <a class="link-more" href="/recherche/${encodeURIComponent(raw.trim())}">Voir les ${plural(res.length, "résultat")} →</a>`
      : `<p class="search-hint">Aucun résultat pour « ${esc(raw)} ».</p>`;
  }
  $("#searchInput").addEventListener("input", (e) => renderSearch(e.target.value));
  $("#searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = $("#searchInput").value.trim();
    if (v) go(`/recherche/${encodeURIComponent(v)}`);
  });
  $("#searchTrigger").onclick = openSearch;

  function renderNav() {
    $("#mega").innerHTML = `
      <div class="container mega-inner">
        ${CATEGORIES.map((c) => `
          <a class="mega-col" href="/boutique/${esc(c.id)}">
            <span class="mega-img">${img(byId[c.cover]?.images?.[0], c.name)}</span>
            <strong>${esc(c.name)}</strong>
            <small>${plural(countIn(c.id), "article")}</small>
          </a>`).join("")}
        <div class="mega-side">
          <a href="/boutique">Toute la boutique →</a>
          <a href="/nouveautes">Nouveautés →</a>
          ${PRODUCTS.some(discount) ? `<a href="/promotions">Promotions →</a>` : ""}
        </div>
      </div>`;
    if ($("#navCats")) $("#navCats").outerHTML = CATEGORIES.map((c) => `<a href="/boutique/${esc(c.id)}" data-nav="cat-${esc(c.id)}">${esc(c.short || c.name)}</a>`).join("");
    if ($("#navPromo")) $("#navPromo").hidden = !PRODUCTS.some(discount);
    $("#footerCats").innerHTML = CATEGORIES.map((c) => `<li><a href="/boutique/${esc(c.id)}">${esc(c.name)}</a></li>`).join("") + `<li><a href="/nouveautes">Nouveautés</a></li>`;
    $("#mnavLinks").innerHTML = `
      <a href="/">Accueil</a>
      <a href="/nouveautes">Nouveautés</a>
      <a href="/boutique">Toute la boutique</a>
      ${CATEGORIES.map((c) => `<a class="sub" href="/boutique/${esc(c.id)}">${esc(c.name)} <small>${countIn(c.id)}</small></a>`).join("")}
      ${PRODUCTS.some(discount) ? `<a href="/promotions" class="nav-promo">Promotions</a>` : ""}
      <a href="/sur-mesure" class="nav-custom">Sur mesure ✦</a>
      <a href="/favoris">Mes favoris</a>
      <a href="/a-propos">Notre histoire</a>
      <a href="/faq">Aide & FAQ</a>`;
  }
  const mnav = $("#mnav");
  const openMnav = () => { mnav.classList.add("open"); mnav.setAttribute("aria-hidden", "false"); $("#menuBtn").setAttribute("aria-expanded", "true"); lockScroll(); };
  const closeMnav = () => { if (mnav.classList.contains("open")) { mnav.classList.remove("open"); mnav.setAttribute("aria-hidden", "true"); $("#menuBtn").setAttribute("aria-expanded", "false"); unlockScroll(); } };
  $("#menuBtn").onclick = openMnav;

  document.addEventListener("click", (e) => {
    const t = e.target;
    const q = (sel) => t.closest(sel);
    let el;

    if ((el = q("[data-add]"))) { e.preventDefault(); return addToCart(el.dataset.add); }
    if ((el = q("[data-quick]"))) { e.preventDefault(); return openQuick(el.dataset.quick); }
    if ((el = q("[data-wish]"))) { e.preventDefault(); return toggleWish(el.dataset.wish); }
    if (q("[data-close-modal]")) return closeQuick();
    if (q("[data-close-drawer]")) return closeDrawer();
    if (q("[data-close-search]")) return closeSearch();
    if (q("[data-open-search]")) return openSearch();
    if (q("[data-close-mnav]")) return closeMnav();
    if (q("#cartBtn")) return openDrawer();

    const form = q("[data-pform]");
    if (form) {
      const p = byId[form.dataset.pform];
      if ((el = q("[data-pf-color]"))) {
        form.dataset.color = el.dataset.pfColor;
        $$(".swatch", form).forEach((s) => s.classList.toggle("active", s === el));
        $("[data-color-label]", form).textContent = el.dataset.pfColor;
        return;
      }
      if ((el = q("[data-pf-qty]"))) {
        const v = Math.max(1, Math.min(20, Number(form.dataset.qty) + Number(el.dataset.pfQty)));
        form.dataset.qty = v; $("[data-qty-val]", form).textContent = v;
        return;
      }
      const note = $("[data-pf-note]", form)?.value || "";
      if (q("[data-pf-add]")) {
        addToCart(p.id, Number(form.dataset.qty), form.dataset.color, note);
        closeQuick();
        return;
      }
      if (q("[data-pf-wa]")) {
        const opts = [form.dataset.color, note && `« ${note} »`].filter(Boolean).join(", ");
        window.open(wa(`Bonjour Bidi Studio ! Je souhaite commander :\n• ${form.dataset.qty} × ${p.name}${p.ref ? ` [${p.ref}]` : ""}${opts ? ` (${opts})` : ""} : ${priceText(p, Number(form.dataset.qty))}`), "_blank", "noopener");
        return;
      }
    }

    if ((el = q("[data-hero]"))) { showSlide(heroIdx + Number(el.dataset.hero)); return startTimerAfterInteraction(); }
    if ((el = q("[data-hero-go]"))) { showSlide(Number(el.dataset.heroGo)); return startTimerAfterInteraction(); }

    if ((el = q("[data-rail]"))) {
      const r = document.getElementById(el.dataset.rail);
      r?.scrollBy({ left: Number(el.dataset.dir) * r.clientWidth * 0.8, behavior: "smooth" });
      return;
    }
    if ((el = q("[data-tab]"))) {
      $$("[data-tab]").forEach((b) => { b.classList.toggle("active", b === el); b.setAttribute("aria-selected", b === el); });
      $("#tabRail").innerHTML = rail(PRODUCTS.filter((p) => p.category === el.dataset.tab), "rail-tabs");
      $("#tabMore").href = `/boutique/${el.dataset.tab}`;
      return;
    }
    if ((el = q("[data-ptab]"))) {
      $$("[data-ptab]").forEach((b) => b.classList.toggle("active", b === el));
      $$("[data-panel]").forEach((pn) => (pn.hidden = pn.dataset.panel !== el.dataset.ptab));
      return;
    }
    if ((el = q("[data-thumb]"))) {
      $("#galleryMain img").src = el.dataset.thumb;
      $$("[data-thumb]").forEach((b) => b.classList.toggle("active", b === el));
      return;
    }

    if (q("[data-filters-open]")) { $("#filters").classList.add("open"); return lockScroll(); }
    if (q("[data-filters-close]")) { if ($("#filters")?.classList.contains("open")) { $("#filters").classList.remove("open"); unlockScroll(); } return; }
    if (q("[data-filters-reset]")) {
      Object.assign(col, { cats: new Set(), colors: new Set(), min: col.lo, max: col.hi, onlyStock: false, page: 1 });
      $("#filters")?.classList.remove("open"); unlockScroll(true);
      return route();
    }
    if ((el = q("[data-rm-cat]"))) { col.cats.delete(el.dataset.rmCat); syncFilterInputs(); return refresh(); }
    if ((el = q("[data-rm-color]"))) { col.colors.delete(el.dataset.rmColor); syncFilterInputs(); return refresh(); }
    if (q("[data-rm-price]")) { col.min = col.lo; col.max = col.hi; syncFilterInputs(); return refresh(); }
    if (q("[data-rm-stock]")) { col.onlyStock = false; syncFilterInputs(); return refresh(); }
    if ((el = q("[data-page]"))) {
      col.page = Number(el.dataset.page); renderResults();
      $(".results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if ((el = q("[data-view]"))) {
      save(STORE.view, el.dataset.view);
      $$("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b === el));
      $("#grid").classList.toggle("is-list", el.dataset.view === "list");
      return;
    }
  });

  function startTimerAfterInteraction() { if (heroTimer) { stopHero(); heroTimer = setInterval(() => showSlide(heroIdx + 1), 6000); } }
  const refresh = () => { col.page = 1; renderResults(); };
  function syncFilterInputs() {
    $$("[data-fcat]").forEach((i) => (i.checked = col.cats.has(i.dataset.fcat)));
    $$("[data-fcolor]").forEach((i) => (i.checked = col.colors.has(i.dataset.fcolor)));
    if ($("#fMin")) { $("#fMin").value = col.min; $("#fMax").value = col.max; }
    if ($("#fStock")) $("#fStock").checked = col.onlyStock;
  }

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (!col) return;
    if (t.matches("[data-fcat]")) { t.checked ? col.cats.add(t.dataset.fcat) : col.cats.delete(t.dataset.fcat); refresh(); }
    else if (t.matches("[data-fcolor]")) { t.checked ? col.colors.add(t.dataset.fcolor) : col.colors.delete(t.dataset.fcolor); refresh(); }
    else if (t.id === "fStock") { col.onlyStock = t.checked; refresh(); }
    else if (t.id === "sortSel") { col.sort = t.value; refresh(); }
    else if (t.id === "perPageSel") { col.perPage = Number(t.value); refresh(); }
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id !== "fMin" && t.id !== "fMax") return;
    let a = Number($("#fMin").value), b = Number($("#fMax").value);
    if (a > b) { if (t.id === "fMin") a = b; else b = a; t.value = t.id === "fMin" ? a : b; }
    col.min = a; col.max = b; refresh();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeQuick(); closeDrawer(); closeSearch(); closeMnav();
    if ($("#filters")?.classList.contains("open")) { $("#filters").classList.remove("open"); unlockScroll(); }
  });

  document.addEventListener("mouseover", (e) => { if (e.target.closest(".hero") && heroTimer) { stopHero(); heroTimer = "paused"; } });
  document.addEventListener("mouseout", (e) => {
    if (heroTimer === "paused" && e.target.closest(".hero") && !e.relatedTarget?.closest?.(".hero")) {
      heroTimer = setInterval(() => showSlide(heroIdx + 1), 6000);
    }
  });

  let locks = 0;
  function lockScroll() { locks++; document.body.style.overflow = "hidden"; }
  function unlockScroll(all = false) { locks = all ? 0 : Math.max(0, locks - 1); if (!locks) document.body.style.overflow = ""; }
  function closeAll() { closeQuick(); closeDrawer(); closeSearch(); closeMnav(); locks = 0; document.body.style.overflow = ""; }

  function bump(sel) { const el = $(sel); el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
  let toastTimer;
  function toast(html, isHtml = false) {
    const t = $("#toast");
    t[isHtml ? "innerHTML" : "textContent"] = html;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  let annIdx = 0;
  const ann = $("#announce");
  const showAnn = () => { ann.classList.remove("in"); void ann.offsetWidth; ann.textContent = ANNOUNCEMENTS[annIdx % ANNOUNCEMENTS.length]; ann.classList.add("in"); annIdx++; };
  if (FREE_SHIPPING_FROM) ANNOUNCEMENTS.unshift(`Livraison offerte dès ${fmt(FREE_SHIPPING_FROM)} d'achat`);
  showAnn(); setInterval(showAnn, 4000);

  const onScroll = () => {
    $("#header").classList.toggle("scrolled", scrollY > 60);
    $("#toTop").classList.toggle("show", scrollY > 600);
  };
  addEventListener("scroll", onScroll, { passive: true });
  $("#toTop").onclick = () => scrollTo({ top: 0, behavior: "smooth" });

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const REVEAL = [
    ".section-head", ".card", ".cat-circle", ".promo-media", ".promo-text", ".atelier-media", ".atelier-text", ".insta-grid > a",
    ".steps li", ".faq-list details", ".box", ".order-row", ".stat", ".trust > div", ".page-head h1", ".page-head .muted",
    ".subcat", ".auth", ".auth-perks li", ".co-block", ".checkout-side", ".timeline", ".gallery", ".product-info", ".ptabs",
    ".stats", ".admin-order", ".empty-state",
  ].join(",");
  const revealIO = "IntersectionObserver" in window && new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); }
  }), { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
  const videoIO = "IntersectionObserver" in window && new IntersectionObserver((entries) => entries.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { if (v.dataset.src && !v.src) v.src = v.dataset.src; v.play?.().catch(() => {}); }
    else v.pause?.();
  }), { threshold: 0.2 });

  function revealScan() {
    $$("img").forEach((im) => { if (im.complete && im.naturalWidth) im.classList.add("is-loaded"); });
    $$("video[data-src]").forEach((v) => { if (!v.dataset.watch) { v.dataset.watch = 1; videoIO ? videoIO.observe(v) : (v.src = v.dataset.src); } });
    if (reduced || !revealIO) return;
    const counts = new Map();
    $$(REVEAL).forEach((el) => {
      if (el.classList.contains("reveal")) return;
      const n = counts.get(el.parentElement) || 0;
      counts.set(el.parentElement, n + 1);
      el.style.setProperty("--i", Math.min(n, 8));
      el.classList.add("reveal");
      revealIO.observe(el);
    });
  }
  let scanRaf = 0;
  new MutationObserver(() => { cancelAnimationFrame(scanRaf); scanRaf = requestAnimationFrame(revealScan); })
    .observe(document.body, { childList: true, subtree: true });
  document.addEventListener("load", (e) => { if (e.target.tagName === "IMG") e.target.classList.add("is-loaded"); }, true);
  document.addEventListener("error", (e) => { if (e.target.tagName === "IMG") e.target.classList.add("is-loaded"); }, true);
  setInterval(() => $$("img:not(.is-loaded)").forEach((im) => { if (im.complete) im.classList.add("is-loaded"); }), 1500);

  let lastPointer = null;
  document.addEventListener("pointerdown", (e) => { lastPointer = e.target; }, true);
  function flyToCart() {
    if (reduced) return;
    const scope = lastPointer?.closest?.(".card, .product, .quick");
    const src = scope?.querySelector(".card-img img, .gallery-main img, .quick-media img");
    const dst = $("#cartBtn");
    if (!src || !dst || !src.getBoundingClientRect().width) return;
    const a = src.getBoundingClientRect(), b = dst.getBoundingClientRect();
    const ghost = src.cloneNode();
    ghost.className = "fly"; ghost.removeAttribute("loading"); ghost.alt = "";
    Object.assign(ghost.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.appendChild(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    ghost.animate([
      { transform: "translate(0,0) scale(1) rotate(0)", opacity: 1, borderRadius: "14px" },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 80}px) scale(.45) rotate(-8deg)`, opacity: .95, borderRadius: "30%", offset: .55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.06) rotate(10deg)`, opacity: .4, borderRadius: "50%" },
    ], { duration: 850, easing: "cubic-bezier(.45,.05,.55,.95)" }).onfinish = () => {
      ghost.remove();
      dst.animate([{ transform: "scale(1)" }, { transform: "scale(1.28) rotate(-8deg)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
    };
  }

  $("#year").textContent = new Date().getFullYear();
  $("#wishCount").textContent = wish.size; $("#wishCount").hidden = !wish.size;
  renderNav();
  hydrateIcons();
  renderCart();
  onScroll();
  (async () => {
    try {
      const [cfg, who, state] = await Promise.all([apiFetch("/config"), apiFetch("/me"), apiFetch("/products/state").catch(() => null)]);
      server = { ok: true, config: cfg };
      me = who.user;
      if (state?.products) {
        for (const [id, o] of Object.entries(state.products)) {
          const p = byId[id];
          if (p) { p.price = o.price; p.oldPrice = o.oldPrice ?? undefined; p.soldOut = o.soldOut; }
        }
        renderNav(); renderCart();
      }
      if (cfg.freeShippingFrom && !FREE_SHIPPING_FROM) {
        FREE_SHIPPING_FROM = cfg.freeShippingFrom;
        ANNOUNCEMENTS.unshift(`Livraison offerte dès ${fmt(FREE_SHIPPING_FROM)} d'achat`);
        renderCart();
      }
    } catch { server = { ok: false, config: null }; }
    updateAccountUI();
    route();
  })();
})();
