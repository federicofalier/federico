/* Sepetteki "Kartla öde" düğmesi buraya gelir: tutarı hesaplar, siparişi kaydeder, PayTR ödeme ekranının jetonunu alır. */
import { DUKKAN, anahtarlar, cevap, denemeMi, depo, jetonImzasi, sepetHesapla, siparisNo } from "../odeme/ortak.mjs";

const temiz = (v, sinir) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, sinir + 1);

export default async (istek, baglam) => {
  if (!DUKKAN.kartOdeme && !denemeMi()) return cevap(403, { hata: "Kartla ödeme şu anda kapalı. Havale ile sipariş verebilirsiniz." });
  const a = anahtarlar();
  if (!a) return cevap(503, { hata: "Kartla ödeme henüz hazır değil. Havale ile sipariş verebilirsiniz." });
  let g;
  try { g = await istek.json(); } catch { return cevap(400, { hata: "Sipariş bilgileri okunamadı." }); }
  g = g || {};
  const ad = temiz(g.ad, 60), tel = temiz(g.tel, 20), eposta = temiz(g.eposta, 100), adres = temiz(g.adres, 400);
  if (ad.length < 3 || ad.length > 60) return cevap(400, { hata: "Ad soyad bilginizi kontrol ediniz (en fazla 60 karakter)." });
  if (tel.length > 20 || tel.replace(/\D/g, "").length < 10) return cevap(400, { hata: "Telefon numaranızı kontrol ediniz." });
  if (eposta.length > 100 || !/^[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(eposta)) return cevap(400, { hata: "E-posta adresinizi kontrol ediniz. Türkçe karakter kullanılamaz." });
  if (adres.length < 10 || adres.length > 400) return cevap(400, { hata: "Açık adresinizi kontrol ediniz (10-400 karakter)." });
  if (g.onay !== true) return cevap(400, { hata: "Sözleşmeleri onaylamanız gerekir." });

  const h = sepetHesapla(g.sepet);
  if (h.hata) return cevap(400, { hata: h.hata });
  if (g.beklenen !== h.toplam) return cevap(409, { hata: "Fiyatlar güncellenmiş. Sayfayı yenileyip tekrar deneyiniz." });

  const no = siparisNo(), kok = new URL(istek.url).origin;
  const p = {
    merchant_id: a.id, user_ip: baglam.ip, merchant_oid: no, email: eposta,
    payment_amount: String(Math.round(h.toplam * 100)),
    user_basket: Buffer.from(JSON.stringify([
      ...h.satirlar.map(s => [`${s.ad} (${s.kod})`, s.fiyat.toFixed(2), s.adet]),
      ...(h.kargo ? [["Kargo", h.kargo.toFixed(2), 1]] : [])])).toString("base64"),
    no_installment: "1", max_installment: "0", /* tek çekim; taksit açılırsa ortak.mjs içindeki tutar uyarısı da değişmeli */
    currency: "TL", test_mode: denemeMi() ? "1" : "0",
    user_name: ad, user_address: adres, user_phone: tel,
    merchant_ok_url: `${kok}/odeme-sonuc.html?no=${no}`, merchant_fail_url: `${kok}/odeme-sonuc.html?no=${no}&hata=1`,
    timeout_limit: "30", lang: "tr", debug_on: denemeMi() ? "1" : "0",
  };
  p.paytr_token = jetonImzasi(p, a);
  try {
    /* Önce kayıt, sonra jeton: ödeme bildirimi geldiğinde sipariş mutlaka depoda olmalı. */
    await depo().setJSON("bekleyen/" + no, { no, zaman: new Date().toISOString(), ad, tel, eposta, adres, ...h });
    const r = await fetch("https://www.paytr.com/odeme/api/get-token", { method: "POST", body: new URLSearchParams(p), signal: AbortSignal.timeout(8000) });
    const s = await r.json();
    if (s.status === "success" && s.token) return cevap(200, { token: s.token, no });
    console.error("PayTR jeton vermedi:", no, s.reason);
  } catch (e) { console.error("Ödeme başlatılamadı:", no, e.name, e.message); }
  return cevap(502, { hata: "Ödeme ekranı şu anda açılamadı. Biraz sonra tekrar deneyebilir veya havale ile sipariş verebilirsiniz." });
};
export const config = { path: "/api/odeme-baslat", method: "POST", rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] } };
