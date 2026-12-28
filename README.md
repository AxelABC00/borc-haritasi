# 81 ilin borcu

[English below](#what-81-provinces-owe)

**[Haritayı aç →](https://axelabc00.github.io/borc-haritasi/)**

[![Hareketli harita: kişi başına kart borcu 2018 sonundan Eylül 2026'ya koyulaşıyor, ardından ödenmeyen kredilerin payı görünüyor](docs/harita-tr.gif)](https://axelabc00.github.io/borc-haritasi/)

Türkiye'nin 81 ilinde kişi başına düşen kart borcunu, krediyi, birikimi ve altın hesabını Mart 2009'dan bugüne gösteren harita. Bütün tutarlar bugünün parasıyladır, yani 2010 ile bugünü doğrudan karşılaştırabilirsin.

- İlini seç: kaçıncı sırada olduğunu ve Türkiye geneline göre nasıl değiştiğini gör.
- Oynat düğmesiyle 17 yılı izle.
- İlinin resmini indirip paylaş. Adres çubuğundaki bağlantı da seçtiğin ili ve ölçüyü açar.
- Verinin tamamı tek dosyada: [veri/finturk.csv](veri/finturk.csv).

## Eylül 2026'da ne görünüyor?

- Kişi başına kart borcu 41.131 TL. Aralık 2022'de, bugünün parasıyla, 20.685 TL idi.
- İhtiyaç kredisi ve ek hesap borcunun yüzde 6,3'ü yasal takipte. 2009'dan beri en yüksek düzey; ikinci sırada yüzde 6,25 ile Eylül 2016 var.
- Kişi başına birikim en çok İstanbul'da (392.750 TL), en az Şırnak'ta (23.366 TL).

## Ölçüler

| Ölçü | Nasıl hesaplanıyor |
|---|---|
| Kart borcu | bireysel kredi kartı borcu ÷ nüfus |
| Toplam bireysel borç | taşıt, konut ve ihtiyaç kredisi + ek hesap + kart borcu ÷ nüfus |
| Ödenmeyen kredi | takipteki ihtiyaç kredisi ÷ (ihtiyaç kredisi + ek hesap + takipteki) |
| Birikim | tasarruf mevduatı ÷ nüfus |
| Altın hesabı | gerçek kişilerin altın depo hesapları ÷ nüfus (Eylül 2015'ten beri) |

## Bilmen gerekenler

- **İl, şubenin ilidir.** Başka ildeki bir şubeyle çalışan kişinin borcu o ilde görünür.
- **Kişi başı, çocuklar dahil bütün nüfusa bölünmüştür.** "15 yaşından küçükleri sayma" kutusu çocukları dışarıda bırakır. Genç illerde fark büyük: Şanlıurfa'nın yüzde 37'si 15 yaşından küçük; kart borcu 20.282 TL yerine 32.366 TL, sırası 72 yerine 65 olur. 2026'nın yaş dağılımı henüz yayımlanmadığı için 2025'inki kullanılıyor.
- **Yasal takipteki kart borcu haritada yok.** FinTürk bunu il il vermiyor. BDDK'nın aylık bültenine göre Eylül 2026'da Türkiye genelinde 199 milyar TL; haritadaki kart borcu ise 3.541 milyar TL.
- **2025 nüfusu düzeltildi.** BDDK'nın kişi başı sütunları 2025'in dört çeyreğinde yalnız 15 yaş ve üstüne bölünmüş; sayı 81 ilin hepsinde Eurostat'takiyle aynı. Öteki yıllarda bütün nüfus kullanılmış. Olduğu gibi alınırsa kişi başı borç 2026 başında birdenbire düşmüş görünür. Burada her yıl için resmî nüfus kullanılıyor ([veri/nufus.csv](veri/nufus.csv)).
- **Harita Mart 2009'dan başlar.** Daha eski çeyreklerde kart borcunun yüzde 99'a varan bölümü İstanbul'da görünüyor, çünkü borç bankanın genel merkezinin iline yazılmış. İstanbul'un payı Eylül 2016'da da bir çeyrekte üçte bir düşüyor; bu ilin eski yıllarını okurken bunu hesaba kat. Eski çeyrekler CSV dosyasında duruyor.
- BDDK son çeyrekleri sonradan düzeltebilir. Bu yüzden son dört çeyrek her güncellemede yeniden okunur.

## Kendin çalıştır

Python 3 yeter, ek paket gerekmez.

```bash
python guncelle.py                       # yeni çeyrekleri indirir, veriyi kurar
python -m unittest tests.test_guncelle   # denetimler
python -m http.server -d web             # http://localhost:8000
```

Kaynaklar: [BDDK FinTürk](https://www.bddk.org.tr/BultenFinturk), TÜİK tüketici fiyat endeksi ([OECD](https://data-explorer.oecd.org) üzerinden), il nüfusu ve yaşlar [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/demo_r_pjanaggr3), il sınırları [Natural Earth](https://www.naturalearthdata.com). Kod MIT lisanslıdır. BDDK'nın resmî bir yayını değildir.

---

# What 81 provinces owe

**[Open the map →](https://axelabc00.github.io/borc-haritasi/?dil=en)**

[![Animated map: card debt per person darkens from late 2018 to September 2026, then the share of unpaid loans appears](docs/harita-en.gif)](https://axelabc00.github.io/borc-haritasi/?dil=en)

A map of card debt, loans, savings and gold accounts per person in the 81 provinces of Türkiye, every quarter since March 2009. All amounts are in today's money, so 2010 and today can be compared directly.

Choose a province to see its rank and its history against the country, play the 17 years, download a picture to share, or take [all the data in one file](veri/finturk.csv).

**In September 2026:** card debt is ₺41,131 per person, up from ₺20,685 in December 2022 (both in September 2026 prices). 6.3% of personal loans and overdrafts are in legal follow-up, the highest since the map begins in 2009.

**Good to know**

- The province is that of the bank branch, not of the customer's home.
- Per person means the whole population, children included. Tick "Leave out children under 15" to change that. It matters in young provinces: 37% of Şanlıurfa is under 15, so its card debt goes from ₺20,282 to ₺32,366 and its rank from 72 to 65. Ages for 2026 are not published yet, so those of 2025 are used.
- Card debt in legal follow-up is not on the map, because FinTürk does not publish it by province. BDDK's monthly bulletin puts it at ₺199 billion for the whole country in September 2026, next to the ₺3,541 billion of card debt shown here.
- BDDK's own per-person columns for 2025 are divided by people aged 15 and over only; the number equals Eurostat's in all 81 provinces. Other years use the whole population. Taken as they are, debt per person seems to drop suddenly in early 2026. This map uses the official population in every year ([veri/nufus.csv](veri/nufus.csv)).
- The map starts in March 2009. In earlier quarters up to 99% of card debt was booked in İstanbul, the province of the banks' head offices. İstanbul's share also falls by a third in one quarter, September 2016. The older quarters are in the CSV file.
- BDDK may revise recent quarters, so the last four are read again at every update.

Run it with `python guncelle.py`; no packages needed. Sources: [BDDK FinTürk](https://www.bddk.org.tr/BultenFinturk), TurkStat consumer prices through the [OECD](https://data-explorer.oecd.org), population and ages from [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/demo_r_pjanaggr3), borders from [Natural Earth](https://www.naturalearthdata.com). MIT licence. Not an official BDDK publication.
