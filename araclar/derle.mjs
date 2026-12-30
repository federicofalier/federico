/* veri/ klasöründeki dosyalardan (yönetim panelinin düzenlediği) sitenin urunler.js dosyasını üretir.
   Netlify her güncellemede bunu kendisi çalıştırır. Hata bulursa durur, site bir önceki haliyle kalır.
   Elle çalıştırmak için: node araclar/derle.mjs */
import fs from 'fs';
const oku = f => JSON.parse(fs.readFileSync(new URL('../veri/' + f, import.meta.url), 'utf8'));
const sabit = fs.readFileSync(new URL('./sabit.js', import.meta.url), 'utf8');
const { SISELER } = new Function(sabit + ';return {SISELER}')();
const hatalar = [], URUNLER = [], kodlar = new Map();
const dukkan = { taslak: false, ...oku("dukkan.json") };
const genelFiyat = Number(dukkan.fiyat);
if (!(genelFiyat > 0)) hatalar.push("Dükkan ayarlarında bütün parfümlerin fiyatı yazılmalı.");
const salonAd = { kadin: 'Kadın', unisex: 'Unisex', erkek: 'Erkek' };
for (const salon of ['kadin', 'unisex', 'erkek']) {
  (oku(salon + '.json').parfumler || []).forEach((p, j) => {
    const yer = `${salonAd[salon]} listesi ${j + 1}. parfüm (${p.ad || 'adsız'})`;
    const kod = String(p.kod || '').trim().toUpperCase();
    if (!kod) hatalar.push(`${yer}: ürün kodu boş.`);
    else if (kodlar.has(kod)) hatalar.push(`${yer}: ${kod} kodu ${kodlar.get(kod)} için de kullanılmış. Her kod tek olmalı.`);
    kodlar.set(kod, yer);
    if (!String(p.ad || '').trim()) hatalar.push(`${yer}: parfüm adı boş.`);
    const fiyat = p.fiyat === undefined || p.fiyat === null || p.fiyat === "" ? genelFiyat : Number(p.fiyat);
    if (!(fiyat > 0)) hatalar.push(`${yer}: özel fiyat geçersiz.`);
    if (!SISELER.some(s => s.salon === salon && s.id === p.sise)) hatalar.push(`${yer}: şişe seçimi bu salona ait değil.`);
    if (![p.nota, p.ust, p.kalp, p.dip].some(x => String(x || '').trim())) hatalar.push(`${yer}: en az bir nota yazılmalı.`);
    const u = { kod, salon, ad: String(p.ad || '').trim(), sise: p.sise, fiyat };
    if (p.ml) u.ml = Number(p.ml);
    u.aile = String(p.aile || '').trim();
    for (const k of ['nota', 'ust', 'kalp', 'dip', 'metin', 'foto']) if (String(p[k] || '').trim()) u[k] = String(p[k]).trim();
    if (u.foto && !/^(https?:)?\//.test(u.foto)) u.foto = u.foto.replace(/^\.?\//, '');
    else if (u.foto) u.foto = u.foto.replace(/^\//, '');
    if (p.stokta === false) u.stokta = false;
    URUNLER.push(u);
  });
}
/* Salonda duran parfüm silinmiş ya da stokta değilse yerine aynı şişeyi kullanan başka bir parfüm geçer. */
for (const s of SISELER) {
  const uygun = u => u.salon === s.salon && u.stokta !== false;
  if (!URUNLER.some(u => u.kod === s.urun && uygun(u))) {
    const yeni = URUNLER.find(u => uygun(u) && u.sise === s.id) || URUNLER.find(uygun);
    if (!yeni) hatalar.push(`${salonAd[s.salon]} salonunda stokta parfüm kalmadı.`);
    else { console.log(`Salondaki ${s.id} şişesinde artık ${yeni.ad} (${yeni.kod}) duruyor.`); s.urun = yeni.kod; }
  }
}
if (hatalar.length) { console.error('Site güncellenmedi, şu hataları düzeltin:\n- ' + hatalar.join('\n- ')); process.exit(1); }
const js = v => JSON.stringify(v, null, 2);
const cikti = `/* BU DOSYA OTOMATİK ÜRETİLİR, ELLE DEĞİŞTİRMEYİN.
   Bilgiler veri/ klasöründen ve yönetim panelinden (federicofalier.com/admin) gelir.
   Salon yazıları ve şişeler: araclar/sabit.js */

const DUKKAN = ${js(dukkan)};

${sabit.replace(/(const SISELER = \[)[\s\S]*?\n\];/, '$1\n' + SISELER.map(s => '  ' + JSON.stringify(s)).join(',\n') + '\n];')}
const URUNLER = [
${URUNLER.map(u => '  ' + JSON.stringify(u)).join(',\n')}
];

const HIKAYE = ${js(oku('hikaye.json'))};
`;
fs.writeFileSync(new URL('../urunler.js', import.meta.url), cikti);
/* Kartla ödemede tutarı hesaplayan sunucu kodu da aynı fiyatları kullanır (netlify/functions). */
fs.mkdirSync(new URL('../netlify/odeme/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../netlify/odeme/veri.mjs', import.meta.url), `/* OTOMATİK ÜRETİLİR: node araclar/derle.mjs */
export const DUKKAN = ${js(dukkan)};
export const URUNLER = ${js(URUNLER.map(u => ({ kod: u.kod, ad: u.ad, fiyat: u.fiyat, stokta: u.stokta !== false })))};
`);
console.log(`Site derlendi: ${URUNLER.length} parfüm (${['kadin', 'unisex', 'erkek'].map(s => salonAd[s] + ' ' + URUNLER.filter(u => u.salon === s).length).join(', ')}).`);
