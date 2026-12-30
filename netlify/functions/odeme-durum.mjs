/* Sonuç sayfası siparişin gerçekten ödenip ödenmediğini buradan sorar. Kişisel bilgi döndürmez. */
import { cevap, depo, noGecerli } from "../odeme/ortak.mjs";

export default async istek => {
  const no = new URL(istek.url).searchParams.get("no");
  if (!noGecerli(no)) return cevap(400, { durum: "yok" });
  const d = depo();
  const s = await d.get("odendi/" + no, { type: "json" });
  if (s) return cevap(200, { durum: "odendi", deneme: s.deneme });
  return cevap(200, { durum: await d.get("basarisiz/" + no) ? "basarisiz" : "bekliyor" });
};
export const config = { path: "/api/odeme-durum", method: "GET" };
