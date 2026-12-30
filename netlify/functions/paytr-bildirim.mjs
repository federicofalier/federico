/* PayTR ödeme sonucunu buraya bildirir. PayTR panelindeki Bildirim URL: https://federicofalier.com/api/paytr-bildirim
   Sipariş yalnızca bu bildirimle ödenmiş sayılır. Cevap sadece "OK" olmalı; hata olursa PayTR yeniden dener. */
import { anahtarlar, bildirimGecerli, depo, dukkanaBildir, noGecerli } from "../odeme/ortak.mjs";

export default async istek => {
  const a = anahtarlar();
  if (!a) return new Response("Ayar eksik", { status: 503 });
  let f;
  try { f = Object.fromEntries(await istek.formData()); } catch { return new Response("Gecersiz istek", { status: 400 }); }
  if (!bildirimGecerli(f, a)) { console.error("Geçersiz imzalı bildirim reddedildi"); return new Response("Gecersiz imza", { status: 400 }); }
  const no = f.merchant_oid, d = depo();
  if (!noGecerli(no)) { console.error("Bu siteye ait olmayan sipariş bildirimi:", no); return new Response("OK"); }

  if (f.status !== "success") {
    await d.setJSON("basarisiz/" + no, { zaman: new Date().toISOString(), kod: f.failed_reason_code || "", neden: f.failed_reason_msg || "" });
    return new Response("OK");
  }
  let s = await d.get("odendi/" + no, { type: "json" });
  if (!s) {
    const bekleyen = await d.get("bekleyen/" + no, { type: "json" });
    if (!bekleyen) { console.error("Ödenen siparişin kaydı bulunamadı, PayTR panelinden kontrol edin:", no); return new Response("Siparis bulunamadi", { status: 500 }); }
    s = { ...bekleyen, odenen: Number(f.total_amount) / 100, odemeZamani: new Date().toISOString(), deneme: f.test_mode === "1" };
    const { modified } = await d.setJSON("odendi/" + no, s, { onlyIfNew: true });
    if (!modified) return new Response("OK"); /* aynı anda gelen ikinci bildirim */
    await d.delete("bekleyen/" + no);
    await dukkanaBildir(s);
  }
  return new Response("OK");
};
export const config = { path: "/api/paytr-bildirim", method: "POST" };
