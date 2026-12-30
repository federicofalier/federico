/* Kartla ödeme (PayTR iFrame API) için ortak işler. Belge: https://dev.paytr.com/iframe-api
   Gizli bilgiler burada DEĞİL, Netlify > Environment variables içinde durur:
   PAYTR_MERCHANT_ID, PAYTR_MERCHANT_KEY, PAYTR_MERCHANT_SALT, PAYTR_TEST (deneme için 1),
   RESEND_API_KEY ve SIPARIS_GONDEREN (sipariş e-postası için). */
import crypto from "node:crypto";
import { getStore } from "@netlify/blobs";
import { DUKKAN, URUNLER } from "./veri.mjs";

export const depo = () => getStore({ name: "siparisler", consistency: "strong" });
export const cevap = (durum, veri) => Response.json(veri, { status: durum, headers: { "Cache-Control": "no-store" } });
export const anahtarlar = () => {
  const { PAYTR_MERCHANT_ID: id, PAYTR_MERCHANT_KEY: key, PAYTR_MERCHANT_SALT: salt } = process.env;
  return id && key && salt ? { id, key, salt } : null;
};
export const denemeMi = () => process.env.PAYTR_TEST === "1";
const imza = (metin, key) => crypto.createHmac("sha256", key).update(metin).digest("base64");

/* Tutar her zaman sunucudaki fiyatlardan hesaplanır, tarayıcıdan gelen fiyata güvenilmez. */
export function sepetHesapla(sepet, dukkan = DUKKAN, urunler = URUNLER) {
  if (!sepet || typeof sepet !== "object" || Array.isArray(sepet)) return { hata: "Sepetiniz boş." };
  const satirlar = [];
  for (const [kod, adet] of Object.entries(sepet)) {
    const u = urunler.find(x => x.kod === kod);
    if (!u) return { hata: "Sepetinizdeki bir parfüm artık satışta değil. Sayfayı yenileyiniz." };
    if (!u.stokta) return { hata: `${u.ad} şu anda stokta yok. Sepetten çıkarıp tekrar deneyiniz.` };
    if (!Number.isInteger(adet) || adet < 1 || adet > 50) return { hata: "Sepetteki adet geçersiz." };
    satirlar.push({ kod, ad: u.ad, fiyat: u.fiyat, adet });
  }
  if (!satirlar.length) return { hata: "Sepetiniz boş." };
  const urunToplam = satirlar.reduce((t, s) => t + s.fiyat * s.adet, 0);
  let kargo = 0;
  if (urunToplam < dukkan.ucretsizKargo) {
    if (typeof dukkan.kargoUcreti !== "number") return { hata: `Kartla ödeme, ${dukkan.ucretsizKargo} TL ve üzeri siparişlerde kullanılabilir.` };
    kargo = dukkan.kargoUcreti;
  }
  return { satirlar, kargo, toplam: urunToplam + kargo };
}

export function jetonImzasi(p, { key, salt }) {
  return imza(p.merchant_id + p.user_ip + p.merchant_oid + p.email + p.payment_amount + p.user_basket + p.no_installment + p.max_installment + p.currency + p.test_mode + salt, key);
}
export function bildirimGecerli(f, { key, salt }) {
  const beklenen = Buffer.from(imza(f.merchant_oid + salt + f.status + f.total_amount, key)), gelen = Buffer.from(String(f.hash || ""));
  return beklenen.length === gelen.length && crypto.timingSafeEqual(beklenen, gelen);
}
/* FF + yıl ay gün + tahmin edilemez 10 karakter. PayTR yalnızca harf ve rakam kabul eder. */
export const siparisNo = () => "FF" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + crypto.randomBytes(5).toString("hex").toUpperCase();
export const noGecerli = no => /^FF\d{6}[0-9A-F]{10}$/.test(no || "");

/* Ödenen siparişi dükkana e-postayla bildirir. Gönderilemezse sipariş depoda kalır, günlük görev yeniden dener. */
export async function dukkanaBildir(s) {
  const { RESEND_API_KEY, SIPARIS_GONDEREN } = process.env;
  if (!RESEND_API_KEY || !SIPARIS_GONDEREN) { console.error("Sipariş e-postası ayarlanmamış:", s.no); return false; }
  const tl = n => n.toLocaleString("tr-TR") + " TL";
  const text = [
    ...(s.deneme ? ["*** DENEME ÖDEMESİ, GERÇEK SİPARİŞ DEĞİL, KARGOYA VERMEYİN ***", ""] : []),
    ...(s.odenen !== s.toplam ? [`*** DİKKAT: Beklenen tutar ${tl(s.toplam)}, ödenen ${tl(s.odenen)}. Göndermeden önce PayTR panelinden kontrol edin. ***`, ""] : []),
    `Sipariş no: ${s.no}`, `Ödenen: ${tl(s.odenen)} (kart, PayTR)`, "",
    ...s.satirlar.map(x => `${x.adet} x ${x.ad} (${x.kod}): ${tl(x.fiyat * x.adet)}`), `Kargo: ${s.kargo ? tl(s.kargo) : "ücretsiz"}`, "",
    `Ad soyad: ${s.ad}`, `Telefon: ${s.tel}`, `E-posta: ${s.eposta}`, `Adres: ${s.adres}`].join("\n");
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(8000),
      headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json", "Idempotency-Key": "siparis-" + s.no },
      body: JSON.stringify({ from: SIPARIS_GONDEREN, to: [DUKKAN.eposta], reply_to: s.eposta, subject: `${s.deneme ? "[DENEME] " : ""}Yeni sipariş ${s.no}, ${tl(s.odenen)}`, text }),
    });
    if (!r.ok) { console.error("Sipariş e-postası gönderilemedi:", s.no, r.status); return false; }
  } catch (e) { console.error("Sipariş e-postası gönderilemedi:", s.no, e.name); return false; }
  await depo().setJSON("bildirildi/" + s.no, { zaman: new Date().toISOString() });
  return true;
}
export { DUKKAN };
