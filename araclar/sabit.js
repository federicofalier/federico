/* Ana ekrandaki üç salon ve aşağıdaki yazıları */
const SALONLAR = [
  { id: "kadin", ad: "Kadın", kisa: "Yakından incelemek istediğiniz parfümü seçiniz.",
    baslik: "Salondaki beş kadın parfümü",
    metin: "Temiz misk ve beyaz çiçeklerden gülün derinliğine, vanilyanın sıcaklığına uzanan beş farklı karakter.",
    harita: "Haritada sağa doğru koku ısınır, yukarı doğru yoğunlaşır. Gündüz için sol alt, akşam için sağ üst bölgeyi tercih edebilirsiniz.",
    raf: "Kadın parfümleri",
    ipucuBaslik: "Kokunuz gün boyu sizinle kalsın",
    ipucu: [["Önce cildinizi nemlendiriniz", "Kuru cilt kokuyu daha çabuk bırakır. Kokusuz bir nemlendiricinin ardından uygulanan parfüm daha uzun süre kalır."],
      ["Sıcak noktaları tercih ediniz", "Boyun, bilek içi, kulak arkası ve dirsek içi, kokuyu gün içinde yavaşça yayar."],
      ["Bileklerinizi ovuşturmayınız", "Ovuşturmak ilk notaların etkisini azaltır. Parfümün kendiliğinden kurumasını bekleyiniz."]] },
  { id: "unisex", ad: "Unisex", kisa: "Yakından incelemek istediğiniz parfümü seçiniz.",
    baslik: "Salondaki beş unisex parfüm",
    metin: "Serin narenciyeden incire, amberden öd ağacına uzanan beş koku. Kadın ve erkek ayrımı gözetmez, tende tamamlanır.",
    harita: "Haritada sağa doğru koku ısınır, yukarı doğru yoğunlaşır. Ortadaki kokular her güne uyum sağlar.",
    raf: "Unisex parfümler",
    ipucuBaslik: "İki kişi, tek şişe",
    ipucu: [["Kendi teninizde deneyiniz", "Aynı parfüm iki kişide farklı kokabilir. Kararınızı kâğıt üzerinde değil, teninizde veriniz."],
      ["Dip notaları bekleyiniz", "İlk dakikalarda üst notalar duyulur. Kokunun asıl karakteri kuruduktan sonra ortaya çıkar."],
      ["Katmanlamayı deneyiniz", "Ferah bir kokuyu sıcak bir kokunun üzerine uygulayarak size özel bir birleşim elde edebilirsiniz."]] },
  { id: "erkek", ad: "Erkek", kisa: "Yakından incelemek istediğiniz parfümü seçiniz.",
    baslik: "Salondaki beş erkek parfümü",
    metin: "Lavantanın ferahlığından tütün ve öd ağacının yoğunluğuna, günün her saatine eşlik eden beş koku.",
    harita: "Haritada sağa doğru koku ısınır, yukarı doğru yoğunlaşır. İş saatleri için sol, gece için sağ üst bölgeyi tercih edebilirsiniz.",
    raf: "Erkek parfümleri",
    ipucuBaslik: "Ölçülü ve doğru uygulama",
    ipucu: [["Duştan sonra uygulayınız", "Temiz ve nemli cilt kokuyu daha iyi tutar. Kurulandıktan hemen sonra uygulayabilirsiniz."],
      ["Boyun ve göğüs bölgesini seçiniz", "Sıcak bölgeler kokuyu gün içinde yavaşça yayar. Yoğun kokularda iki püskürtme yeterlidir."],
      ["Tıraştan hemen sonra uygulamayınız", "Alkol, tahriş olmuş cildi yakabilir. Bir süre bekleyiniz veya göğüs bölgesine uygulayınız."]] }
];

/* Salonlarda duran 15 şişe. Aşağıdaki her parfüm bu şişelerden birini kullanır (sise: "luna" gibi).
   urun: salonda o şişeyle duran parfümün kodu. sicak, yogun: koku haritasındaki yer, 0 ile 100 arası.
   odak, taban, yakin ve sprey: şişenin fotoğraftaki yeri, fotoğraf değişmedikçe dokunma. */
const SISELER = [
  { id: "4", salon: "kadin", urun: "K04", foto: "img/4.jpg", sicak: 30, yogun: 38, odak: 0.504, taban: 0.72, yakin: 1.28, sprey: {"dosya":"img/4","boyut":1024,"kapak":[417,270,197,91],"pompa":[516,359,50,54]} },
  { id: "luna", salon: "kadin", urun: "K10", foto: "img/luna.jpg", sicak: 17, yogun: 17, odak: 0.5, taban: 0.806, yakin: 1.2, sprey: {"dosya":"img/luna","boyut":1024,"kapak":[439,211,146,147],"pompa":[512,353,53,77],"hazir":true} },
  { id: "rosa", salon: "kadin", urun: "K37", foto: "img/rosa.jpg", sicak: 56, yogun: 76, odak: 0.5, taban: 0.806, yakin: 1.2, sprey: {"dosya":"img/rosa","boyut":1024,"kapak":[421,224,182,139],"pompa":[512,362,53,77],"hazir":true} },
  { id: "perla", salon: "kadin", urun: "K72", foto: "img/perla.jpg", sicak: 80, yogun: 38, odak: 0.5, taban: 0.806, yakin: 1.2, sprey: {"dosya":"img/perla","boyut":1024,"kapak":[435,246,154,155],"pompa":[512,396,53,77],"hazir":true} },
  { id: "2", salon: "kadin", urun: "K07", foto: "img/2.jpg", sicak: 55, yogun: 48, odak: 0.5, taban: 0.85, yakin: 1, sprey: {"dosya":"img/2","boyut":1024,"kapak":[370,165,297,229],"pompa":[519,392,62,80]} },
  { id: "3", salon: "unisex", urun: "U06", foto: "img/3.jpg", sicak: 66, yogun: 36, odak: 0.5, taban: 0.85, yakin: 1, sprey: {"dosya":"img/3","boyut":1024,"kapak":[319,161,387,135],"pompa":[511,292,58,62]} },
  { id: "sale", salon: "unisex", urun: "U14", foto: "img/sale.jpg", sicak: 12, yogun: 21, odak: 0.5, taban: 0.806, yakin: 1.2, sprey: {"dosya":"img/sale","boyut":1024,"kapak":[434,222,156,123],"pompa":[512,345,53,77],"hazir":true} },
  { id: "1", salon: "unisex", urun: "U09", foto: "img/1.jpg", sicak: 70, yogun: 66, odak: 0.35, taban: 0.89, yakin: 1, sprey: {"dosya":"img/1","boyut":1248,"kapak":[306,262,264,191],"pompa":[437,451,66,72]} },
  { id: "fico", salon: "unisex", urun: "U04", foto: "img/fico.jpg", sicak: 36, yogun: 50, odak: 0.5, taban: 0.806, yakin: 1.2, sprey: {"dosya":"img/fico","boyut":1024,"kapak":[428,262,168,118],"pompa":[512,379,53,77],"hazir":true} },
  { id: "oud", salon: "unisex", urun: "U12", foto: "img/oud.jpg", sicak: 88, yogun: 89, odak: 0.5, taban: 0.806, yakin: 1.2, sprey: {"dosya":"img/oud","boyut":1024,"kapak":[425,210,174,135],"pompa":[512,345,53,77],"hazir":true} },
  { id: "5", salon: "erkek", urun: "E05", foto: "img/5.jpg", sicak: 69, yogun: 57, odak: 0.504, taban: 0.72, yakin: 1.28, sprey: {"dosya":"img/5","boyut":1024,"kapak":[417,270,197,91],"pompa":[516,359,50,54]} },
  { id: "blu", salon: "erkek", urun: "E11", foto: "img/blu.jpg", sicak: 17, yogun: 38, odak: 0.5, taban: 0.806, yakin: 1.2, sprey: {"dosya":"img/blu","boyut":1024,"kapak":[425,228,174,135],"pompa":[512,362,53,77],"hazir":true} },
  { id: "nero", salon: "erkek", urun: "E34", foto: "img/nero.jpg", sicak: 40, yogun: 72, odak: 0.5, taban: 0.806, yakin: 1.2, sprey: {"dosya":"img/nero","boyut":1024,"kapak":[423,222,178,123],"pompa":[512,345,53,77],"hazir":true} },
  { id: "cuoio", salon: "erkek", urun: "E15", foto: "img/cuoio.jpg", sicak: 88, yogun: 84, odak: 0.5, taban: 0.806, yakin: 1.2, sprey: {"dosya":"img/cuoio","boyut":1024,"kapak":[425,283,174,115],"pompa":[512,396,53,77],"hazir":true} },
  { id: "vetiver", salon: "erkek", urun: "E21", foto: "img/vetiver.jpg", sicak: 44, yogun: 36, odak: 0.5, taban: 0.806, yakin: 1.2, sprey: {"dosya":"img/vetiver","boyut":1024,"kapak":[425,241,174,131],"pompa":[512,370,53,77],"hazir":true} }
];
