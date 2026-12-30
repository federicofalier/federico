const $ = id => document.getElementById(id);
const tl = n => n.toLocaleString("tr-TR") + " TL";
const ORAN = .58;
const sahne = $("sahne"), dunya = $("dunya"), bilgi = $("bilgi");
const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
let secili = -1, zaman, gecmiste = false, donus = null;
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
/* Her parfüm salondaki şişelerden birini kullanır. secili: URUNLER sırası, nisler: SISELER sırası. */
const siseNo = i => SISELER.findIndex(s => s.id === URUNLER[i].sise && s.salon === URUNLER[i].salon);
const siseOf = i => SISELER[siseNo(i)];
const kodNo = k => URUNLER.findIndex(u => u.kod === k);
const stokta = i => URUNLER[i].stokta !== false;
/* Panelden ürüne özel fotoğraf yüklendiyse o, yoksa salondaki şişenin fotoğrafı */
const resim = i => { const u = URUNLER[i], s = siseOf(i); return u.foto ? { src: u.foto, yer: "50% 50%" } : { src: s.foto, yer: s.odak * 100 + "% 60%" }; };

/* ---------- Şişe katmanları: kapaksız fotoğraf, püskürtme başlığı, kapak ---------- */
function sise(u) {
  const s = u.sprey;
  if (!s) return `<img class="sise" loading="lazy" src="${u.foto}" alt="">`;
  const y = v => v / s.boyut * 100 + "%";
  const [kx, ky, kw, kh] = s.kapak, [px, py, pw, ph] = s.pompa;
  const kapakYaz = `<img class="kapak" loading="lazy" src="${s.dosya}-kapak.webp" alt="" style="left:${y(kx)};top:${y(ky)};width:${y(kw)};height:${y(kh)};--kalk:${-(ph + s.boyut * .03) / kh * 100}%">`;
  const yer = `style="left:${y(px - pw / 2)};top:${y(py - ph)};width:${y(pw)};height:${y(ph)}"`;
  /* 3D çekimlerde başlık zaten fotoğrafın içinde, sadece yeri gerekir */
  if (s.hazir) return `<img class="sise" loading="lazy" src="${s.dosya}-acik.jpg" alt=""><span class="pompa" ${yer}></span>${kapakYaz}`;
  return `<img class="sise" loading="lazy" src="${s.dosya}-acik.jpg" alt="">
    <svg class="pompa" viewBox="0 0 100 130" preserveAspectRatio="none" ${yer}>
      <defs><linearGradient id="altin"><stop offset="0" stop-color="#2b1705"/><stop offset=".1" stop-color="#8a5a20"/><stop offset=".24" stop-color="#fff0c8"/><stop offset=".42" stop-color="#d9a95a"/><stop offset=".5" stop-color="#241205"/><stop offset=".64" stop-color="#3a1f08"/><stop offset=".7" stop-color="#c08d45"/><stop offset=".86" stop-color="#fbe3ad"/><stop offset="1" stop-color="#3a2008"/></linearGradient></defs>
      <g class="bas"><rect x="34" y="66" width="32" height="50" fill="url(#altin)"/>
        <path d="M12 22Q12 4 50 4T88 22V70Q50 80 12 70Z" fill="url(#altin)"/>
        <ellipse cx="50" cy="17" rx="35" ry="10" fill="#f6d795" opacity=".75"/>
        <ellipse cx="20" cy="42" rx="5" ry="7" fill="#1a0c03"/><ellipse cx="19" cy="42" rx="2" ry="3" fill="#e9c27c"/></g>
      <path d="M4 102Q50 92 96 102V128Q50 134 4 128Z" fill="url(#altin)"/><path d="M4 102Q50 112 96 102" fill="none" stroke="#ffe9b8" stroke-width="2" opacity=".7"/>
    </svg>
    ${kapakYaz}`;
}

/* ---------- Nişler ---------- */
const nisYaz = (u, i) => `
  <button class="nis sonuk" type="button" data-i="${i}" aria-label="${URUNLER[kodNo(u.urun)].ad}, yakından incele">
    <span class="oyuk"><span class="foto">${sise(u)}</span></span>
    <span class="isim">${URUNLER[kodNo(u.urun)].ad}</span>
    <span class="yansima" aria-hidden="true"><div><img loading="lazy" src="${u.sprey ? u.sprey.dosya + "-acik.jpg" : u.foto}" alt=""></div></span>
  </button>`;
$("salonlar").innerHTML = SALONLAR.map((s, k) => `<div class="salon" style="left:${k * 100}%"><div class="nisler">${SISELER.map((u, i) => u.salon === s.id ? nisYaz(u, i) : "").join("")}</div></div>`).join("");
/* nisler[i] her zaman SISELER[i] ile eşleşir */
const nisler = []; document.querySelectorAll(".nis").forEach(n => nisler[+n.dataset.i] = n);
const salonEl = [...document.querySelectorAll(".salon")];
const salonIci = (k, l = URUNLER) => l.map((u, i) => i).filter(i => l[i].salon === SALONLAR[k].id);
let salon = Math.max(0, SALONLAR.findIndex(s => "#" + s.id === location.hash));

function yerlestir() {
  nisler.forEach((n, i) => {
    const u = SISELER[i], h = n.offsetHeight, boy = h * u.yakin;
    const sol = h * ORAN / 2 - u.odak * boy, ust = h * (u.yakin > 1 ? .855 : u.taban) - u.taban * boy;
    n.querySelectorAll(".foto, .yansima img").forEach(g => Object.assign(g.style, { width: boy + "px", height: boy + "px", left: sol + "px", top: ust + "px" }));
    n._sol = sol; n._boy = boy;
    const o = n.querySelector(".oyuk");
    o.style.left = o.style.width = o.style.borderRadius = "";
  });
  if (secili >= 0) kamera(secili); else dunya.style.transform = `translateX(${-salon * 100}%)`;
}

/* Kamera seçilen nişe yaklaşır, niş iki yana açılıp fotoğrafın tamamını gösterir. */
function kamera(urun) {
  const i = siseNo(urun);
  nisler.forEach((n, k) => {
    const o = n.querySelector(".oyuk"), g = o.querySelector(".foto");
    n.classList.toggle("on", k === i);
    if (k !== i) { o.style.left = o.style.width = o.style.borderRadius = ""; g.style.left = n._sol + "px"; }
  });
  const n = nisler[i], kap = n.parentElement;
  const W = sahne.clientWidth, H = sahne.clientHeight, dar = W <= 760;
  const h = n.offsetHeight, w = n.offsetWidth;
  const cx = kap.parentElement.offsetLeft + kap.offsetLeft + n.offsetLeft + w / 2, cy = kap.offsetTop + n.offsetTop + h / 2;
  const boy = dar ? Math.max(200, Math.min(H * .48, H - 490)) : H * .84, s = boy / h;
  const tx = dar ? W / 2 : W * .66, ty = dar ? 66 + boy / 2 : H * .52;
  const solSinir = dar ? 0 : bilgi.offsetLeft + bilgi.offsetWidth + 40, sagSinir = dar ? W : W - 32;
  const L = Math.min((tx - solSinir) / s, w / 2 - n._sol);
  const R = Math.min((sagSinir - tx) / s, n._sol + n._boy - w / 2);
  const o = n.querySelector(".oyuk");
  o.style.left = w / 2 - L + "px";
  o.style.width = L + R + "px";
  o.style.borderRadius = "0";
  o.querySelector(".foto").style.left = n._sol - (w / 2 - L) + "px";
  dunya.style.transform = `translate(${tx - cx * s}px,${ty - cy * s}px) scale(${s})`;
}

function goster(i) {
  const onceki = secili;
  secili = i;
  clearTimeout(zaman);
  bilgi.classList.remove("hazir");
  spreyDur();
  const acik = i >= 0;
  sahne.classList.toggle("secili", acik);
  dunya.classList.toggle("acik", acik);
  document.body.classList.toggle("kilit", acik);
  bilgi.inert = !acik;
  nisler.forEach((n, k) => { n.inert = acik || SISELER[k].salon !== SALONLAR[salon].id; });
  if (!acik) {
    yerlestir();
    nisler.forEach(n => n.classList.remove("on"));
    /* Listeden açıldıysa listede kaldığı yere döner */
    if (donus) { scrollTo({ top: donus.y, behavior: "instant" }); (donus.el.isConnected ? donus.el : nisler[siseNo(onceki)]).focus({ preventScroll: true }); donus = null; }
    else if (onceki >= 0) nisler[siseNo(onceki)].focus({ preventScroll: true });
    return;
  }
  scrollTo({ top: 0, behavior: "instant" });
  derinlik(0, 0);
  kamera(i);
  puskurt(i, 850);
  zaman = setTimeout(() => {
    const u = URUNLER[i];
    $("bAd").textContent = u.ad;
    $("bAile").textContent = u.aile;
    $("bMetin").textContent = u.metin || "";
    $("bMetin").hidden = !u.metin;
    $("bNotalar").innerHTML = piramit(u);
    $("bFiyat").textContent = tl(u.fiyat);
    $("bMl").textContent = [u.ml && u.ml + " ml", "Ürün kodu: " + u.kod].filter(Boolean).join(", ");
    $("bNotalar").scrollTop = 0;
    $("bEkle").textContent = stokta(i) ? "Sepete ekle" : "Stokta yok";
    $("bEkle").disabled = !stokta(i);
    $("puskurt").hidden = sakin || !siseOf(i).sprey;
    bilgi.classList.add("hazir");
    $("bAd").focus({ preventScroll: true });
  }, sakin ? 0 : 1150);
}

/* Telefonun geri tuşu da yakın plandan çıkarır. */
function ac(i) {
  const k = SALONLAR.findIndex(s => s.id === URUNLER[i].salon);
  if (k !== salon) salonaGec(k);
  history.pushState({ koku: i, salon }, ""); gecmiste = true; goster(i);
}
function gec(yon) { const l = salonIci(salon), i = l[(l.indexOf(secili) + yon + l.length) % l.length]; history.replaceState({ koku: i, salon }, ""); goster(i); }
function kapat() { if (gecmiste) history.back(); else goster(-1); }
addEventListener("popstate", e => {
  const i = e.state?.koku ?? -1;
  gecmiste = i >= 0;
  if (i >= 0 && e.state.salon !== salon) salonaGec(e.state.salon);
  if (i !== secili) goster(i);
});
history.replaceState(null, "");

/* ---------- Salonlar ---------- */
function piramit(u) {
  return [["Notalar", u.nota], ["Üst", u.ust], ["Kalp", u.kalp], ["Dip", u.dip]].filter(x => x[1]).map(([a, b], s) => `<div style="--s:${s}"><dt>${a}</dt><dd>${b}</dd></div>`).join("");
}
const salonDugme = SALONLAR.map((s, k) => `<button type="button" data-salon="${k}">${s.ad}</button>`).join("");
$("salonSec").innerHTML = $("ustSalon").innerHTML = salonDugme;

function isikYak(k, bekle) {
  salonIci(k, SISELER).forEach((i, s) => setTimeout(() => {
    const n = nisler[i];
    if (k !== salon || !n.classList.contains("sonuk")) return;
    n.classList.remove("sonuk");
    if (sakin) return;
    n.classList.add("yaniyor");
    setTimeout(() => n.classList.remove("yaniyor"), 800);
  }, sakin ? 0 : bekle + s * 170));
}
/* Kamera yan salona kayar, eski salon söner, yenisi sırayla yanar; aşağıdaki bölümler de değişir. */
function salonaGec(k, ilkAcilis) {
  salon = k;
  const s = SALONLAR[k];
  document.querySelectorAll("[data-salon]").forEach(b => b.tagName === "BUTTON" && b.setAttribute("aria-pressed", +b.dataset.salon === k));
  $("salonYazi").textContent = s.kisa;
  $("listeyeIn").textContent = `${salonIci(k).length} ${s.ad.toLocaleLowerCase("tr")} parfümünün tümünü görün`;
  salonEl.forEach((e, j) => e.classList.toggle("uzak", j !== k));
  nisler.forEach((n, i) => { const burada = SISELER[i].salon === s.id; n.inert = !burada || secili >= 0; if (!burada) n.classList.add("sonuk"); });
  if (secili < 0) yerlestir();
  seckiYaz(s);
  if (!ilkAcilis) isikYak(k, 420);
}
function salonSec(k) {
  if (k === salon) return;
  salonaGec(k);
  history.replaceState(null, "", "#" + SALONLAR[k].id);
}
/* Salona basınca kamera o salona geçer ve alttaki liste değişir; açık olan salona basınca listeye iner. */
const listeyeIn = () => $("raf").scrollIntoView();
$("salonSec").onclick = e => { const b = e.target.closest("button"); if (b) +b.dataset.salon === salon ? listeyeIn() : salonSec(+b.dataset.salon); };
$("listeyeIn").onclick = listeyeIn;
/* Aşağıdayken üst menüden salon değişirse o salonun bölümü baştan gösterilir. */
$("ustSalon").onclick = e => { const b = e.target.closest("button"); if (b) { salonSec(+b.dataset.salon); listeyeIn(); } };

const kart = (i, ust = "") => { const u = URUNLER[i], r = resim(i); return `<article class="urun${stokta(i) ? "" : " tukendi"}">
      <button class="resim" type="button" data-ac="${i}" aria-label="${u.ad}, yakından incele"><img src="${r.src}" alt="" loading="lazy" style="object-position:${r.yer}">${stokta(i) ? "" : '<span class="etiket">Stokta yok</span>'}</button>
      ${ust}<h3>${u.ad}</h3><p class="aile">${u.aile}</p>
      <dl class="piramit">${piramit(u)}</dl>
      <div class="alt"><p><strong>${tl(u.fiyat)}</strong> <span>${u.ml ? u.ml + " ml, " : ""}${u.kod}</span></p>${stokta(i) ? `<button class="dugme" type="button" data-ekle="${i}" aria-label="${u.ad}, sepete ekle">Sepete ekle</button>` : '<button class="dugme" type="button" disabled>Stokta yok</button>'}</div>
    </article>`; };
const sade = s => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
const aramaMetni = u => sade([u.ad, u.kod, u.aile, u.nota, u.ust, u.kalp, u.dip].filter(Boolean).join(" ").replace(/\bUd\b/g, "Ud Öd ağacı").replace(/Öd Ağacı/g, "Öd Ağacı Ud"));
/* kısa kelime tam kelime olarak aranır: "od" yazınca "odunsu" gelmesin */
const uyar = (m, w) => w.length < 3 ? m.split(/[^a-z0-9]+/).includes(w) : m.includes(w);

function seckiYaz(s) {
  const l = salonIci(SALONLAR.indexOf(s)), oteki = SALONLAR.filter(x => x !== s);
  const k = $("secki");
  k.dataset.salon = s.id;
  k.innerHTML = `
    <section class="raf" id="raf" aria-labelledby="rafBaslik"><h2 id="rafBaslik">${s.raf}</h2>
      <div class="rafUst"><div class="rafSalon" role="group" aria-label="Koleksiyon seç">${SALONLAR.map((x, j) => `<button type="button" data-git="${j}" data-liste aria-pressed="${x === s}">${x.ad} <span>${salonIci(j).length}</span></button>`).join("")}</div>
        <label class="ara"><span>Parfüm veya nota arayın</span><span class="araKutu"><input type="search" id="ara" autocomplete="off" placeholder="Örneğin vanilya"><button type="button" id="araSil" aria-label="Aramayı temizle" hidden>×</button></span></label></div>
      <div class="turler" id="turler" role="group" aria-label="Koku türüne göre süz">${["", ...new Set(l.map(i => URUNLER[i].aile))].map(a => `<button type="button" data-tur="${a}" aria-pressed="${!a}">${a || "Tümü"}</button>`).join("")}</div>
      <p class="sonuc" id="sonuc" role="status"></p>
      <div class="urunler">${l.map(i => kart(i)).join("")}</div></section>
    <section class="tanit"><div><h2>${s.baslik}</h2><p>${s.metin}</p><p>${s.harita}</p></div>
      <div class="harita" role="group" aria-label="Koku haritası"><span>Ferah</span><span>Sıcak</span><span>Yoğun</span><span>Hafif</span>
        ${SISELER.filter(x => x.salon === s.id).map(x => `<button class="nokta" type="button" data-ac="${kodNo(x.urun)}" style="left:${x.sicak}%;top:${100 - x.yogun}%"><i style="background-image:url(${x.foto});background-position:${x.odak * 100}% ${x.taban * 82}%"></i>${URUNLER[kodNo(x.urun)].ad}</button>`).join("")}</div></section>
    <section class="ipucu"><h2>${s.ipucuBaslik}</h2><ul>${s.ipucu.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join("")}</ul></section>
    <section class="gecis" aria-label="Diğer koleksiyonlar">${oteki.map(o => `<button type="button" data-git="${SALONLAR.indexOf(o)}"><img src="${SISELER.find(x => x.salon === o.id).foto}" alt="" loading="lazy"><span>${o.ad} koleksiyonu</span></button>`).join("")}</section>`;
  const kartlar = [...k.querySelectorAll(".urun")], metin = l.map(i => aramaMetni(URUNLER[i]));
  let tur = "";
  const suz = $("ara").oninput = () => {
    const q = sade($("ara").value.trim()).split(/\s+/).filter(Boolean); let n = 0;
    kartlar.forEach((e, j) => { e.hidden = (tur && URUNLER[l[j]].aile !== tur) || !q.every(w => uyar(metin[j], w)); if (!e.hidden) n++; });
    $("sonuc").textContent = !q.length && !tur ? "" : n ? n + " parfüm bulundu." : "Aramanıza uygun parfüm bulunamadı. Başka bir nota veya isim deneyebilirsiniz.";
  };
  /* çarpı: yazılanı siler, liste yeniden tamamı görünür */
  $("ara").addEventListener("input", () => $("araSil").hidden = !$("ara").value);
  $("araSil").onclick = () => { $("ara").value = ""; $("araSil").hidden = true; suz(); $("ara").focus(); };
  $("ara").onkeydown = e => { if (e.key === "Escape" && $("ara").value) { e.stopPropagation(); $("araSil").click(); } };
  $("turler").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    tur = b.dataset.tur;
    $("turler").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    suz();
  };
  k.classList.remove("degisti"); void k.offsetWidth; k.classList.add("degisti");
}
function listeTik(e) {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.ac) { donus = { y: scrollY, el: b }; scrollTo({ top: 0, behavior: "instant" }); ac(+b.dataset.ac); }
  if (b.dataset.git) {
    if ("liste" in b.dataset) { salonSec(+b.dataset.git); $("raf").scrollIntoView({ behavior: "instant" }); $("raf").querySelector("[aria-pressed=true]").focus({ preventScroll: true }); }
    else { scrollTo({ top: 0, behavior: "instant" }); salonSec(+b.dataset.git); }
  }
  if (b.dataset.ekle) sepeteEkle(+b.dataset.ekle, b, b.closest(".urun").querySelector(".resim"));
}
$("secki").onclick = $("gununListe").onclick = listeTik;

/* ---------- Günün parfümü: her salondan bir koku, her gün kendiliğinden değişir ---------- */
{
  const t = new Date(), gun = Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
  $("gununTarih").textContent = t.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" });
  $("gununListe").innerHTML = SALONLAR.map((s, k) => { const l = salonIci(k).filter(stokta); return kart(l[gun * 7 % l.length], `<p class="hangi">${s.ad}</p>`); }).join("");
}

nisler.forEach((n, i) => n.onclick = () => ac(kodNo(SISELER[i].urun)));
$("geri").onclick = kapat;
$("onceki").onclick = () => gec(-1);
$("sonraki").onclick = () => gec(1);
document.querySelector(".marka").onclick = e => { e.preventDefault(); secili >= 0 ? kapat() : scrollTo({ top: 0 }); };
document.querySelectorAll(".ust nav a").forEach(a => a.onclick = e => {
  e.preventDefault();
  const git = () => document.querySelector(a.hash).scrollIntoView();
  if (secili >= 0) { kapat(); setTimeout(git, 100); } else git();
});
addEventListener("keydown", e => {
  if ($("sepet").open || $("araPencere").open) return;
  if (secili < 0) {
    const y = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (y && scrollY < innerHeight / 2) salonSec(Math.min(SALONLAR.length - 1, Math.max(0, salon + y)));
    return;
  }
  if (e.key === "Escape") kapat();
  if (e.key === "ArrowLeft") gec(-1);
  if (e.key === "ArrowRight") gec(1);
});
let dokunma, dokunmaY;
sahne.addEventListener("touchstart", e => { dokunma = e.touches[0].clientX; dokunmaY = e.touches[0].clientY; }, { passive: true });
sahne.addEventListener("touchend", e => {
  const fark = e.changedTouches[0].clientX - dokunma;
  if (Math.abs(fark) < 60 || Math.abs(fark) < 1.5 * Math.abs(e.changedTouches[0].clientY - dokunmaY)) return;
  if (secili >= 0) gec(fark < 0 ? 1 : -1);
  else salonSec(Math.min(SALONLAR.length - 1, Math.max(0, salon + (fark < 0 ? 1 : -1))));
}, { passive: true });
addEventListener("resize", yerlestir);

/* ---------- Püskürtme ---------- */
const tuval = $("bulut"), firca = tuval.getContext("2d");
let taneler = [], kaynak = -1, puskuruyor = 0, kare = 0, spreyZaman = [], sonAn = 0;
const pus = document.createElement("canvas"); pus.width = pus.height = 128;
{ const g = pus.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(250,240,226,.5)"); r.addColorStop(.4, "rgba(246,232,214,.2)"); r.addColorStop(1, "rgba(246,232,214,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); }

function spreyDur() {
  spreyZaman.forEach(clearTimeout); spreyZaman = []; puskuruyor = 0;
  nisler.forEach(n => n.classList.remove("kapaksiz", "basili"));
}
/* Kapak açılır, başlığa iki kez basılır, kapak yerine oturur. */
function puskurt(i, bekle) {
  if (sakin || i < 0 || !siseOf(i).sprey || spreyZaman.length) return;
  i = siseNo(i);
  const n = nisler[i], sonra = (ms, f) => spreyZaman.push(setTimeout(f, ms));
  n.classList.add("kapaksiz"); kaynak = i; sesHazirla();
  const bas = (t, sure) => {
    sonra(t, () => { n.classList.add("basili"); fis(sure); puskuruyor = performance.now() + sure; if (!kare) { sonAn = performance.now(); kare = requestAnimationFrame(ciz); } });
    sonra(t + sure, () => n.classList.remove("basili"));
  };
  bas(bekle, 420); bas(bekle + 720, 560);
  sonra(bekle + 2100, () => n.classList.remove("kapaksiz"));
  sonra(bekle + 2700, tik);
  sonra(bekle + 2900, () => { spreyZaman = []; });
}
function ciz(an) {
  const W = sahne.clientWidth, H = sahne.clientHeight, k = Math.min(devicePixelRatio || 1, 1.5);
  if (tuval.width !== Math.round(W * k) || tuval.height !== Math.round(H * k)) { tuval.width = Math.round(W * k); tuval.height = Math.round(H * k); }
  const dt = Math.min((an - sonAn) / 1000, .05); sonAn = an;
  if (an < puskuruyor) {
    const p = nisler[kaynak].querySelector(".pompa").getBoundingClientRect(), s = sahne.getBoundingClientRect();
    const x = p.left - s.left + p.width * .18, y = p.top - s.top + p.height * .42, b = Math.max(620, Math.min(W, 1100));
    for (let z = 0; z < dt * 420; z++) {
      const aci = Math.PI + .1 + (Math.random() + Math.random() - 1) * .34, damla = Math.random() < .5;
      const hiz = b * (damla ? 1.1 + Math.random() * 1.5 : .7 + Math.random() * 1.3);
      taneler.push({ x, y, vx: Math.cos(aci) * hiz, vy: Math.sin(aci) * hiz, damla, yas: 0,
        omur: damla ? .5 + Math.random() * .9 : 1.5 + Math.random() * 1.7, r: p.width * (damla ? .012 + Math.random() * .022 : .1), buyu: b * (.05 + Math.random() * .085) });
    }
  }
  firca.setTransform(k, 0, 0, k, 0, 0); firca.clearRect(0, 0, W, H); firca.globalCompositeOperation = "source-over";
  taneler = taneler.filter(t => (t.yas += dt) < t.omur);
  for (const t of taneler) {
    const o = t.yas / t.omur, fren = Math.exp(-dt * (t.damla ? 2.4 : 3.1));
    t.vx *= fren; t.vy = t.vy * fren + (t.damla ? 130 : -16) * dt;
    t.x += t.vx * dt; t.y += t.vy * dt;
    if (t.damla) {
      firca.globalAlpha = (1 - o) * .6; firca.strokeStyle = "#fff3de"; firca.lineWidth = Math.max(.7, t.r); firca.lineCap = "round";
      firca.beginPath(); firca.moveTo(t.x, t.y); firca.lineTo(t.x - t.vx * .005, t.y - t.vy * .005 + .1); firca.stroke();
    } else {
      const r = t.r + t.buyu * Math.sqrt(t.yas);
      firca.globalAlpha = Math.min(1, t.yas * 14) * (1 - o) ** 1.5 * .3;
      firca.drawImage(pus, t.x - r, t.y - r, r * 2, r * 2);
    }
  }
  kare = taneler.length || an < puskuruyor ? requestAnimationFrame(ciz) : 0;
}
$("puskurt").onclick = () => puskurt(secili, 550);
/* Yakın plandayken şişeye tıklamak da püskürtür. */
sahne.addEventListener("click", e => {
  if (secili < 0 || e.target.closest(".bilgi")) return;
  const r = nisler[siseNo(secili)].querySelector(".oyuk").getBoundingClientRect();
  if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) puskurt(secili, 550);
});
addEventListener("scroll", () => {
  document.querySelector(".ust").classList.toggle("dolu", scrollY > innerHeight * .6);
  $("yukari").hidden = scrollY < innerHeight * 2.5;
}, { passive: true });
$("yukari").onclick = () => { scrollTo({ top: 0 }); document.querySelector(".marka").focus({ preventScroll: true }); };

dunya.style.transition = "none";
salonaGec(salon, true);
void dunya.offsetWidth;
dunya.style.transition = "";
/* Açılış bir oturumda bir kez oynar. */
let ilk = !sakin;
try { ilk = ilk && !sessionStorage.getItem("ff-giris"); sessionStorage.setItem("ff-giris", "1"); } catch {}
const giris = $("giris");
giris.hidden = !ilk;
giris.onclick = () => giris.hidden = true;
if (ilk) setTimeout(() => giris.hidden = true, 2400);
isikYak(salon, ilk ? 1900 : 250);

/* ---------- Derinlik: fare hareket edince duvar ve şişeler farklı hızda kayar ---------- */
const derinlik = (x, y) => { dunya.style.setProperty("--px", x); dunya.style.setProperty("--py", y); };
if (!sakin && matchMedia("(hover: hover)").matches)
  sahne.addEventListener("pointermove", e => { if (secili < 0) derinlik((e.clientX / innerWidth * 2 - 1).toFixed(3), (e.clientY / innerHeight * 2 - 1).toFixed(3)); });

/* ---------- Işıkta süzülen altın tozu ---------- */
if (!sakin) {
  const c = $("toz"), g = c.getContext("2d");
  const tozlar = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random() * .78, r: .6 + Math.random() * 1.3, vx: (Math.random() - .5) * .006, vy: .004 + Math.random() * .009, f: Math.random() * 6.3 }));
  let son = 0, gorunur = true, donuyor = 0;
  const dongu = an => {
    const W = sahne.clientWidth, H = sahne.clientHeight, dt = Math.min((an - son) / 1000, .05); son = an;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    g.clearRect(0, 0, W, H); g.fillStyle = "#ffdf9e";
    for (const t of tozlar) {
      t.x = (t.x + t.vx * dt + 1) % 1; t.y += t.vy * dt; if (t.y > .78) t.y = 0;
      g.globalAlpha = (.28 + .26 * Math.sin(an / 900 + t.f)) * Math.min(1, t.y * 9, (.78 - t.y) * 9);
      g.beginPath(); g.arc(t.x * W, t.y * H, t.r, 0, 6.3); g.fill();
    }
    donuyor = gorunur ? requestAnimationFrame(dongu) : 0;
  };
  new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; if (gorunur && !donuyor) donuyor = requestAnimationFrame(dongu); }).observe(sahne);
}

/* ---------- Ses: dosya yok, tarayıcı üretir ---------- */
let sesAcik = true, sesAlan, hisirti;
try { sesAcik = localStorage.getItem("ff-ses") !== "0"; } catch {}
const sesYaz = () => { $("ses").textContent = sesAcik ? "Ses açık" : "Ses kapalı"; $("ses").setAttribute("aria-pressed", sesAcik); };
$("ses").onclick = () => { sesAcik = !sesAcik; sesYaz(); try { localStorage.setItem("ff-ses", sesAcik ? "1" : "0"); } catch {} };
sesYaz();
function sesHazirla() {
  if (!sesAcik || !window.AudioContext) return;
  if (!sesAlan) {
    sesAlan = new AudioContext();
    hisirti = sesAlan.createBuffer(1, sesAlan.sampleRate, sesAlan.sampleRate);
    const v = hisirti.getChannelData(0); for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
  }
  sesAlan.resume();
}
function fis(ms) {
  if (!sesAcik || sesAlan?.state !== "running") return;
  const t = sesAlan.currentTime, s = ms / 1000, k = sesAlan.createBufferSource(), f = sesAlan.createBiquadFilter(), g = sesAlan.createGain();
  k.buffer = hisirti; f.type = "bandpass"; f.frequency.setValueAtTime(7200, t); f.frequency.exponentialRampToValueAtTime(4200, t + s); f.Q.value = .7;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .025); g.gain.setValueAtTime(.13, t + s * .55); g.gain.exponentialRampToValueAtTime(.0005, t + s + .12);
  k.connect(f).connect(g).connect(sesAlan.destination); k.start(t, Math.random() * .3); k.stop(t + s + .15);
}
/* kapak yerine otururken çıkan ince tık */
function tik() {
  if (!sesAcik || sesAlan?.state !== "running") return;
  const t = sesAlan.currentTime;
  for (const [hz, v] of [[2350, .035], [3720, .018]]) {
    const o = sesAlan.createOscillator(), g = sesAlan.createGain();
    o.frequency.value = hz; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + .16);
    o.connect(g).connect(sesAlan.destination); o.start(t); o.stop(t + .18);
  }
}

/* ---------- Sepet ---------- */
let sepet = {};
try { sepet = JSON.parse(localStorage.getItem("ff-sepet-3")) || {}; } catch {}
const urunOf = k => URUNLER[kodNo(k)];
for (const k in sepet) if (!urunOf(k) || urunOf(k).stokta === false || !(sepet[k] > 0)) delete sepet[k];
const toplam = () => Object.entries(sepet).reduce((t, [i, a]) => t + urunOf(i).fiyat * a, 0);
{ const k = document.getElementById("kargoBilgi"); if (k) k.textContent = DUKKAN.ucretsizKargo > 0 ? DUKKAN.ucretsizKargo.toLocaleString("tr-TR") + " TL ve üzeri alışverişlerinizde kargo ücretsizdir." : "Bütün siparişlerde kargo ücretsizdir."; }
/* Kargo ücreti panelde yazılıysa toplama eklenir; boşsa sipariş onayında bildirilir. */
const kargoBelli = typeof DUKKAN.kargoUcreti === "number";
const kargoTutar = () => toplam() >= DUKKAN.ucretsizKargo || !kargoBelli ? 0 : DUKKAN.kargoUcreti;
const kargoYazi = () => toplam() >= DUKKAN.ucretsizKargo || (kargoBelli && !DUKKAN.kargoUcreti) ? "Kargo ücretsiz" : kargoBelli ? `${tl(DUKKAN.kargoUcreti)} kargo dahil` : "Kargo ücreti sipariş onayında bildirilir";
/* Kartla ödeme panelden açılır. Yayına almadan önce denemek için adresin sonuna ?kart=dene yazılır. */
const kartAcik = DUKKAN.kartOdeme || new URLSearchParams(location.search).get("kart") === "dene";
const kartOlur = () => kartAcik && (toplam() >= DUKKAN.ucretsizKargo || kargoBelli);
const kartSecili = () => kartOlur() && $("siparis").elements.odeme.value === "kart";
const havaleNotu = $("odemeNot").textContent;
function odemeCiz() {
  const olur = kartOlur(), kart = kartSecili();
  $("odemeSec").hidden = !olur;
  $("epostaSatir").hidden = !kart; $("siparis").elements.eposta.required = kart; $("siparis").elements.eposta.disabled = !kart;
  $("odemeNot").textContent = kart ? "Kart bilgilerinizi PayTR'nin güvenli ödeme ekranında girersiniz, bu bilgiler bize ulaşmaz."
    : (kartAcik && !olur ? `Kartla ödeme ${tl(DUKKAN.ucretsizKargo)} ve üzeri siparişlerde kullanılabilir. ` : "") + havaleNotu;
  $("siparisVer").textContent = kart ? `${tl(toplam() + kargoTutar())} öde` : "WhatsApp ile sipariş ver";
}
$("odemeSec").onchange = odemeCiz;
function kartKapat() { $("kartEkrani").hidden = true; $("kartCerceve").replaceChildren(); $("kalemler").hidden = false; $("siparis").hidden = !Object.keys(sepet).length; }
$("kartVazgec").onclick = kartKapat;
async function kartlaOde(f) {
  const d = $("siparisVer"), uyar = t => { $("onizleme").hidden = false; $("onizleme").textContent = t; $("onizleme").scrollIntoView({ block: "nearest" }); };
  d.disabled = true; d.textContent = "Ödeme ekranı açılıyor"; $("onizleme").hidden = true;
  try {
    const r = await fetch("/api/odeme-baslat", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sepet, beklenen: toplam() + kargoTutar(), ad: f.get("ad"), tel: f.get("tel"), eposta: f.get("eposta"), adres: f.get("adres"), onay: f.get("onay") === "on" }) });
    const c = await r.json();
    if (!r.ok) return uyar(c.hata || "Ödeme ekranı açılamadı. Lütfen tekrar deneyiniz.");
    const e = document.createElement("iframe");
    e.id = "paytriframe"; e.title = "PayTR güvenli ödeme ekranı"; e.src = "https://www.paytr.com/odeme/guvenli/" + encodeURIComponent(c.token);
    $("kartCerceve").replaceChildren(e);
    $("kalemler").hidden = true; $("siparis").hidden = true; $("kartEkrani").hidden = false; $("sepet").scrollTop = 0;
    /* PayTR'nin çerçeve boyu betiği yalnızca ödeme sırasında yüklenir */
    const boyla = () => window.iFrameResize && iFrameResize({}, "#paytriframe");
    if (window.iFrameResize) boyla(); else { const s = document.createElement("script"); s.src = "https://www.paytr.com/js/iframeResizer.min.js"; s.onload = boyla; document.head.append(s); }
  } catch { uyar("Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyiniz."); }
  finally { d.disabled = false; odemeCiz(); }
}

function sepetCiz() {
  try { localStorage.setItem("ff-sepet-3", JSON.stringify(sepet)); } catch {}
  const k = Object.entries(sepet);
  $("adet").textContent = k.reduce((t, [, a]) => t + a, 0);
  $("kalemler").innerHTML = k.length ? k.map(([i, a]) => [i, a, urunOf(i), resim(kodNo(i))]).map(([i, a, u, r]) => `
    <div class="kalem"><img src="${r.src}" alt="" style="object-position:${r.yer}">
      <div><h3>${u.ad}</h3><p class="aile">${SALONLAR.find(x => x.id === u.salon).ad}, ${u.kod}</p>${tl(u.fiyat)}</div>
      <div class="sayi"><button type="button" data-i="${i}" data-d="-1" aria-label="${u.ad} azalt">−</button>${a}<button type="button" data-i="${i}" data-d="1" aria-label="${u.ad} artır">+</button></div>
    </div>`).join("") : `<p class="bos">Sepetiniz boş. Koleksiyondan dilediğiniz kokuyu ekleyebilirsiniz.</p>`;
  $("siparis").hidden = !k.length;
  $("toplam").textContent = tl(toplam() + kargoTutar());
  $("kargo").textContent = kargoYazi();
  $("onizleme").hidden = true;
  odemeCiz();
}
$("kalemler").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  const { i, d } = b.dataset;
  sepet[i] += +d; if (sepet[i] < 1) delete sepet[i];
  sepetCiz();
  ($("kalemler").querySelector(`[data-i="${i}"][data-d="${d}"]`) || $("sepetKapat")).focus();
};
function sepeteEkle(i, dugme, resim) {
  if (!stokta(i)) return;
  const k = URUNLER[i].kod;
  sepet[k] = (sepet[k] || 0) + 1; sepetCiz(); ucur(i, resim);
  dugme.textContent = "Sepete eklendi";
  clearTimeout(dugme._geri); dugme._geri = setTimeout(() => dugme.textContent = "Sepete ekle", 1800);
}
$("bEkle").onclick = () => sepeteEkle(secili, $("bEkle"));
/* Şişe sepete uçar, sayaç zıplar. */
function ucur(i, kaynakEl) {
  if (sakin) return;
  const u = siseOf(i), a = (kaynakEl || nisler[siseNo(i)].querySelector(".kapak, .sise")).getBoundingClientRect(), b = $("adet").getBoundingClientRect();
  const e = document.createElement("div"); e.className = "ucan";
  Object.assign(e.style, { left: a.left + a.width / 2 - 65 + "px", top: a.top + a.height / 2 + "px", backgroundImage: `url(${u.foto})`, backgroundSize: "230%", backgroundPosition: `${u.odak * 100}% 55%` });
  document.body.append(e);
  const r = e.getBoundingClientRect(), x = b.left + b.width / 2 - r.left - 65, y = b.top + b.height / 2 - r.top - 65;
  e.animate([{ transform: "scale(.5)", opacity: 0 }, { transform: "translateY(-20px) scale(1)", opacity: 1, offset: .25 }, { transform: `translate(${x}px,${y}px) scale(.12)`, opacity: .7 }], { duration: 950, easing: "cubic-bezier(.5,0,.3,1)" })
    .finished.finally(() => { e.remove(); $("adet").animate([{ transform: "scale(1)" }, { transform: "scale(1.55)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" }); });
}
$("sepetAc").onclick = () => { kartKapat(); $("sepet").showModal(); };

/* ---------- Üst menüdeki arama: üç koleksiyonda birden arar ---------- */
{
  const tumMetin = URUNLER.map(aramaMetni), salonAd = id => SALONLAR.find(s => s.id === id).ad;
  const ara = () => {
    const q = sade($("genelAra").value.trim()).split(/\s+/).filter(Boolean);
    $("genelSil").hidden = !$("genelAra").value;
    const bulunan = q.length ? URUNLER.map((u, i) => i).filter(i => q.every(w => uyar(tumMetin[i], w))) : [];
    $("genelSonuc").textContent = !q.length ? "" : bulunan.length ? bulunan.length + " parfüm bulundu." : "Aramanıza uygun parfüm bulunamadı. Başka bir nota veya isim deneyebilirsiniz.";
    $("genelListe").innerHTML = bulunan.map(i => { const u = URUNLER[i], r = resim(i); return `<li><button type="button" data-ac="${i}">
      <img src="${r.src}" alt="" loading="lazy" style="object-position:${r.yer}">
      <span><strong>${u.ad}</strong><small>${salonAd(u.salon)} · ${u.aile} · ${u.kod}</small><small class="nota">${[u.nota, u.ust, u.kalp, u.dip].filter(Boolean).join(", ")}</small></span>
      <b>${stokta(i) ? tl(u.fiyat) : "Stokta yok"}</b></button></li>`; }).join("");
  };
  $("genelAra").oninput = ara;
  $("genelSil").onclick = () => { $("genelAra").value = ""; ara(); $("genelAra").focus(); };
  $("araAc").onclick = () => { if (secili >= 0) kapat(); $("araPencere").showModal(); $("genelAra").focus(); $("genelAra").select(); };
  $("araKapat").onclick = () => $("araPencere").close();
  $("araPencere").onclick = e => {
    if (e.target === $("araPencere") && e.clientX < $("araPencere").getBoundingClientRect().left) return $("araPencere").close();
    const b = e.target.closest("[data-ac]"); if (!b) return;
    $("araPencere").close(); scrollTo({ top: 0, behavior: "instant" }); ac(+b.dataset.ac);
  };
}
$("sepetKapat").onclick = () => $("sepet").close();
$("sepet").onclick = e => { if (e.target === $("sepet") && e.clientX < $("sepet").getBoundingClientRect().left) $("sepet").close(); };

$("siparis").onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  if (kartSecili()) return void kartlaOde(f);
  const mesaj = ["Merhaba, sipariş vermek istiyorum.", "",
    ...Object.entries(sepet).map(([i, a]) => `${a} x ${urunOf(i).ad} (${urunOf(i).kod}): ${tl(urunOf(i).fiyat * a)}`),
    `Toplam: ${tl(toplam() + kargoTutar())} (${kargoYazi()})`, "",
    `Ad soyad: ${f.get("ad")}`, `Telefon: ${f.get("tel")}`, `Adres: ${f.get("adres")}`, "Ödeme: Havale", "", "Ön bilgilendirme formunu ve mesafeli satış sözleşmesini okudum, kabul ediyorum."].join("\n");
  if (DUKKAN.whatsapp) return void open(`https://wa.me/${DUKKAN.whatsapp}?text=${encodeURIComponent(mesaj)}`, "_blank", "noopener");
  $("onizleme").hidden = false;
  $("onizleme").textContent = "WhatsApp numarası henüz eklenmedi. Numara girilince şu mesaj gidecek:\n\n" + mesaj;
  $("onizleme").scrollIntoView({ block: "nearest" });
};
const instaAdres = "https://www.instagram.com/" + DUKKAN.instagram + "/";
$("insta").href = instaAdres;

/* ---------- Hikâye: yönetim panelinden gelir (urunler.js içindeki HIKAYE) ---------- */
if (typeof HIKAYE !== "undefined") {
  const h = HIKAYE, kac = t => String(t || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const par = t => String(t || "").split(/\n\s*\n/).map(x => x.trim()).filter(Boolean).map(x => `<p>${kac(x)}</p>`).join("");
  const bolum = (b, m) => b || m ? `<div>${b ? `<h3>${kac(b)}</h3>` : ""}${par(m)}</div>` : "";
  $("hikaye").innerHTML = `
    <div class="hikayeBas"><img src="img/arma.png" alt="Federico Falier arması" width="720" height="350" loading="lazy">
      ${h.ustYazi ? `<p class="hikayeUst">${kac(h.ustYazi)}</p>` : ""}<h2>${kac(h.baslik)}</h2>${h.giris ? `<p>${kac(h.giris)}</p>` : ""}</div>
    <div class="hikayeMetin">${par(h.metin)}${h.alinti ? `<blockquote>${kac(h.alinti)}</blockquote>` : ""}${par(h.alintiSonrasi)}</div>
    <div class="hikayeIki">${bolum(h.bolum1Baslik, h.bolum1Metin)}${bolum(h.bolum2Baslik, h.bolum2Metin)}</div>
    <div class="hikayeSon">${par(h.kapanis)}${h.imza ? `<p class="imza">${kac(h.imza)}</p>` : ""}${par(h.imzaAlti)}${h.slogan ? `<p class="slogan">${kac(h.slogan)}</p>` : ""}</div>`;
}
const bag = (href, yazi) => { const a = document.createElement("a"); a.href = href; a.textContent = yazi; if (/^http/.test(href)) { a.target = "_blank"; a.rel = "noopener"; } return a; };
[["Sipariş saatleri", DUKKAN.saat], ["WhatsApp", DUKKAN.whatsapp && bag("https://wa.me/" + DUKKAN.whatsapp, DUKKAN.whatsapp.replace(/^90(\d{3})(\d{3})(\d{2})(\d{2})$/, "0$1 $2 $3 $4"))], ["Telefon", DUKKAN.telefon && bag("tel:" + DUKKAN.telefon.replace(/\s/g, ""), DUKKAN.telefon)],
  ["E-posta", DUKKAN.eposta && bag("mailto:" + DUKKAN.eposta, DUKKAN.eposta)], ["Adres", DUKKAN.adres], ["Instagram", DUKKAN.instagram && bag(instaAdres, "@" + DUKKAN.instagram)]]
  .filter(x => x[1]).forEach(([a, b]) => { const d = document.createElement("div"), t = document.createElement("dt"), y = document.createElement("dd"); t.textContent = a; y.append(b); d.append(t, y); $("iletisimListe").append(d); });
$("taslak").hidden = !DUKKAN.taslak;
if (DUKKAN.kartOdeme) { $("odemeBilgi").textContent = "Kredi kartı, banka kartı veya havale/EFT ile ödeyebilirsiniz. Kart ödemeleri PayTR'nin güvenli ödeme ekranında alınır."; $("siparis").elements.odeme.value = "kart"; }
sepetCiz();
if (new URLSearchParams(location.search).has("sepet")) $("sepet").showModal();
