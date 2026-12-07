"use strict";

/* ---------- Dati fittizi ---------- */
const COLORS = ["#c8102e","#2b6cb0","#2f855a","#b7791f","#6b46c1","#c05621","#0f766e","#be185d","#374151","#1d4ed8"];
const color = i => COLORS[i % COLORS.length];

const make = (titles, authorLabel, offset = 0, sq = false) =>
  titles.map((t, i) => ({
    title: t,
    author: authorLabel[i % authorLabel.length],
    price: +(8 + ((i * 7 + offset) % 30) + 0.9).toFixed(2),
    discount: (i + offset) % 3 === 0 ? 15 : 0,
    color: color(i + offset),
    sq
  }));

const AUTHORS = ["Autore Uno","Autrice Due","Autore Tre","Autrice Quattro","Autore Cinque"];

const DATA = {
  novita: make(["La casa sul mare","Notti di vetro","Il giardino delle ore","Cenere e miele","L'ultimo inverno","Mappe di sale","Il custode dei libri","Voci dal fiume"], AUTHORS, 0),
  prenotazione: make(["Orizzonti perduti","Il secolo breve","Una storia semplice","Il cielo di Milano","Sotto la luna","La lingua del vento","Dove finiscono le strade","Gli anni migliori"], AUTHORS, 3),
  editori: make(["Racconti d'autunno","La stanza accanto","Piccola storia d'Europa","Il peso della neve","Lettere a nessuno","La città invisibile","Il tempo dei ciliegi","Fuori dal coro"], AUTHORS, 5),
  vinile: make(["Blue Hours","Midnight Sessions","Live in Roma","Golden Age","Acoustic Dreams","Neon Streets","Coast to Coast","Silver Lining"], ["Band Alpha","Duo Beta","Gamma Trio"], 2, true),
  giochi: make(["Puzzle 1000 pezzi","Gioco da tavolo","Set costruzioni","Carte collezionabili","Peluche","Gioco di ruolo","Quiz family","Tris in legno"], ["Marca Uno","Marca Due"], 4, true),
  cartoleria: make(["Agenda 2027","Taccuino a righe","Set penne","Quaderno puntinato","Matite colorate","Zaino scuola","Portapenne","Evidenziatori"], ["Brand Uno","Brand Due"], 6, true)
};

const CHARTS = {
  libri: ["La casa sul mare","Notti di vetro","Il giardino delle ore","Cenere e miele","L'ultimo inverno"],
  film: ["Film Uno","Film Due","Film Tre","Film Quattro","Film Cinque"],
  musica: ["Blue Hours","Midnight Sessions","Live in Roma","Golden Age","Neon Streets"],
  giochi: ["Puzzle 1000 pezzi","Gioco da tavolo","Set costruzioni","Carte collezionabili","Quiz family"]
};

const SLIDES = [
  { t: "Il calendario dell'avvento", p: "24 libri, uno al giorno. Solo online.", c: "linear-gradient(120deg,#7a1f3d,#c8102e)" },
  { t: "Un pin per lettori in regalo", p: "Con ogni acquisto da 49€.", c: "linear-gradient(120deg,#0f4c5c,#2b9aa8)" },
  { t: "Giochi e giocattoli -20%", p: "Il regalo giusto per ogni età.", c: "linear-gradient(120deg,#5b3a8c,#9f7aea)" },
  { t: "Libri fino al -60%", p: "Scopri le offerte della stagione.", c: "linear-gradient(120deg,#b5651d,#e0a030)" },
  { t: "Guida ai regali di Natale", p: "Idee per tutti, a portata di clic.", c: "linear-gradient(120deg,#1f5f3a,#38a169)" }
];

const PROMOS = [
  ["Regali dagli editori","#c8102e"],["Vinili fino al -25%","#2b6cb0"],["Libri Outlet","#2f855a"],["Cartoleria 3x2","#b7791f"],
  ["Giochi da tavolo","#6b46c1"],["Audiolibri in offerta","#0f766e"],["eBook a 0,99€","#be185d"],["Box regalo","#374151"]
];

/* ---------- Rendering ---------- */
const fmt = n => n.toFixed(2).replace(".", ",") + " €";

function cardHTML(p) {
  const final = p.discount ? p.price * (1 - p.discount / 100) : p.price;
  return `<article class="card">
    <a href="#"><div class="cover ${p.sq ? "sq" : ""}" style="background:${p.color}">${p.title}<small>${p.author}</small></div></a>
    <div class="quick"><button aria-label="Aggiungi ai desideri">♡</button><button class="add" aria-label="Aggiungi al carrello">🛒</button></div>
    <h3>${p.title}</h3>
    <p class="author">di ${p.author}</p>
    <p class="price">${fmt(final)}${p.discount ? `<s>${fmt(p.price)}</s>` : ""}</p>
  </article>`;
}

document.querySelectorAll("[data-grid]").forEach(el => {
  el.innerHTML = DATA[el.dataset.grid].map(cardHTML).join("");
});

document.getElementById("promoGrid").innerHTML = PROMOS
  .map(([t, c]) => `<a href="#" class="promo-tile" style="background:${c}">${t}</a>`).join("");

/* Cart counter */
let cart = 0;
document.addEventListener("click", e => {
  if (e.target.closest(".add")) {
    document.getElementById("cartCount").textContent = ++cart;
  }
});

/* Classifica con tab */
const chartEl = document.getElementById("chart");
function renderChart(key) {
  chartEl.innerHTML = CHARTS[key].map((t, i) => {
    const sq = key !== "libri" && key !== "film";
    return `<li><span class="rank">${i + 1}</span>
      <a href="#"><div class="cover ${sq ? "sq" : ""}" style="background:${color(i * 2 + key.length)}">${t}</div></a>
      <h3 style="font-size:14px">${t}</h3></li>`;
  }).join("");
}
document.getElementById("tabs").addEventListener("click", e => {
  const b = e.target.closest(".tab");
  if (!b) return;
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t === b));
  renderChart(b.dataset.tab);
});
renderChart("libri");

/* Carousel */
const slidesEl = document.getElementById("slides");
const dotsEl = document.getElementById("dots");
slidesEl.innerHTML = SLIDES.map(s => `<div class="slide" style="background:${s.c}"><div><h2>${s.t}</h2><p>${s.p}</p><a href="#" class="btn">Scopri di più</a></div></div>`).join("");
dotsEl.innerHTML = SLIDES.map((_, i) => `<button aria-label="Slide ${i + 1}" data-i="${i}"></button>`).join("");
let idx = 0, timer;
function go(i) {
  idx = (i + SLIDES.length) % SLIDES.length;
  slidesEl.style.transform = `translateX(-${idx * 100}%)`;
  [...dotsEl.children].forEach((d, k) => d.classList.toggle("active", k === idx));
}
function auto() { clearInterval(timer); timer = setInterval(() => go(idx + 1), 5000); }
document.querySelector(".car-btn.prev").onclick = () => { go(idx - 1); auto(); };
document.querySelector(".car-btn.next").onclick = () => { go(idx + 1); auto(); };
dotsEl.onclick = e => { const b = e.target.closest("button"); if (b) { go(+b.dataset.i); auto(); } };
go(0); auto();

/* Menu mobile */
const toggle = document.getElementById("menuToggle");
toggle.onclick = () => {
  const open = document.getElementById("mainnav").classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
};
