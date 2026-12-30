/* Her gün: gönderilemeyen sipariş e-postalarını yeniden dener, 7 günden eski ödenmemiş siparişlerin kişisel bilgilerini siler. */
import { depo, dukkanaBildir } from "../odeme/ortak.mjs";

export default async () => {
  const d = depo(), liste = async on => (await d.list({ prefix: on + "/" })).blobs.map(b => b.key.slice(on.length + 1));
  const bildirilen = new Set(await liste("bildirildi"));
  for (const no of await liste("odendi")) if (!bildirilen.has(no)) await dukkanaBildir(await d.get("odendi/" + no, { type: "json" }));
  const sinir = new Date(Date.now() - 7 * 864e5).toISOString().slice(2, 10).replace(/-/g, "");
  for (const on of ["bekleyen", "basarisiz"]) for (const no of await liste(on)) if (no.slice(2, 8) < sinir) await d.delete(`${on}/${no}`);
};
export const config = { schedule: "0 6 * * *" };
