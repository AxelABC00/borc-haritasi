"""Downloads BDDK FinTürk (all provinces, every quarter) and builds veri/*.csv and web/veri.json.

  python guncelle.py          fetch new quarters and re-read the last four, then build
  python guncelle.py --kur    only build from veri/finturk.csv
Standard library only.
"""
import csv, json, re, ssl, sys, time, urllib.parse, urllib.request
from pathlib import Path

KOK = Path(__file__).parent
CSV, TUFE, NUFUS, WEB = (KOK / y for y in ("veri/finturk.csv", "veri/tufe.csv", "veri/nufus.csv", "web/veri.json"))
BDDK = "https://www.bddk.org.tr/BultenFinturk"
OECD = "https://sdmx.oecd.org/public/rest/data/OECD.SDD.TPS,DSD_PRICES{}/TUR.M.N.CPI.IX._T.N._Z?startPeriod={}"
EUROSTAT = ("https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/demo_r_pjanaggr3?format=JSON&lang=en"
            "&sex=T&unit=NR&geoLevel=nuts3&age=TOTAL&age=Y_LT15&sinceTimePeriod=2008")
SEKTOR = 10001
UA = {"User-Agent": "Mozilla/5.0 (compatible; open-data-script)"}
# bddk.org.tr leaves out its intermediate certificate, which stops Python on Linux; the check itself stays on
TLS = ssl.create_default_context()
TLS.load_verify_locations(KOK / "bddk-ara-sertifika.pem")

# table number -> columns kept
TABLOLAR = {
    1: ["ToplamNakdiKrediler", "NakdiKrediler", "TakiptekiAlacaklar"],
    2: ["TasarrufMevduati", "ToplamMevduat"],
    3: ["TasitKredisi", "KonutKredisi", "KrediliMevduatHesabi", "DigerTuketiciKredileri", "BireyselKrediKartlari",
        "TakiptekiTasitKredisi", "TakiptekiKonutKredisi", "TakiptekiDigerTuketiciKredileri"],
    6: ["SubeSayisi", "SubeyeDusenNufus", "KisiBasiNakdiKredi"],
    7: ["AltinDepoGercek"],
}
BASLANGIC = {7: (2015, 9)}  # gold accounts are published from this quarter on
# Until the end of 2008 most card debt was booked in the province of the bank's head office: 99% of it in İstanbul.
HARITA_BASI = (2009, 3)
SUTUN = [c for t in TABLOLAR.values() for c in t]
ILLER = ("Adana Adıyaman Afyonkarahisar Ağrı Amasya Ankara Antalya Artvin Aydın Balıkesir Bilecik Bingöl Bitlis Bolu Burdur "
         "Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane "
         "Hakkari Hatay Isparta Mersin İstanbul İzmir Kars Kastamonu Kayseri Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya "
         "Manisa Kahramanmaraş Mardin Muğla Muş Nevşehir Niğde Ordu Rize Sakarya Samsun Siirt Sinop Sivas Tekirdağ Tokat Trabzon "
         "Tunceli Şanlıurfa Uşak Van Yozgat Zonguldak Aksaray Bayburt Karaman Kırıkkale Batman Şırnak Bartın Ardahan Iğdır Yalova "
         "Karabük Kilis Osmaniye Düzce").split()  # in licence plate order, 1..81


def buyuk(s):
    return s.replace("i", "İ").replace("ı", "I").upper()


PLAKA = {buyuk(ad): i for i, ad in enumerate(ILLER, 1)} | {"YURT DIŞI": 0}


def getir(url, veri=None, baslik=None):
    for deneme in range(4):
        try:
            q = urllib.request.Request(url, veri, UA | (baslik or {}))
            with urllib.request.urlopen(q, timeout=40, context=TLS) as c:
                return c.read().decode("utf-8")
        except OSError:
            if deneme == 3:
                raise
            time.sleep(4 * (deneme + 1))


def donemler():
    d = re.findall(r'<option[^>]*value="(\d{4}-\d{1,2})"', getir(BDDK))
    if len(d) < 70:
        raise SystemExit(f"FinTürk sayfasında yalnız {len(d)} dönem bulundu, sayfa değişmiş olabilir")
    return sorted(set(d), key=sira)


def sira(donem):
    return tuple(map(int, donem.split("-")))


def coz(cevap):
    """The answer of one table -> {province plate: {column: value}}"""
    j = cevap.get("Json") or cevap
    ad = [c["name"] for c in j["colModels"]]
    satir = [dict(zip(ad, r["cell"])) for r in j["data"]["rows"]]
    return {PLAKA[s["Sehir"].strip()]: s for s in satir}


def ceyrek(donem, oku=None):
    """All kept columns of one quarter, one row per province."""
    yil, ay = donem.split("-")
    il = {}
    for t, kolon in TABLOLAR.items():
        if sira(donem) < BASLANGIC.get(t, (0, 0)):
            continue
        if oku:
            c = oku(t, donem)
        else:
            f = {"tabloNo": t, "donem": donem, "yil": yil, "ay": ay, "tarafList[0]": SEKTOR, "taraf": SEKTOR,
                 "sehirList[0]": "HEPSİ", "sehir": "HEPSİ"}
            c = json.loads(getir(BDDK + "/tr/Home/VeriGetir", urllib.parse.urlencode(f).encode()))
            time.sleep(.5)
        for p, s in coz(c).items():
            il.setdefault(p, {}).update({k: s.get(k) for k in kolon})
    eksik = set(range(1, 82)) - il.keys()
    if eksik:
        raise SystemExit(f"{donem}: şu plakalar yok: {sorted(eksik)}")
    return il


def yaz_csv(tum):
    with CSV.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["donem", "plaka", "il", *SUTUN])
        for d in sorted(tum, key=sira):
            y, a = sira(d)
            for p in sorted(tum[d]):
                w.writerow([f"{y}-{a:02d}", p, ILLER[p - 1] if p else "Yurt dışı",
                            *("" if tum[d][p].get(k) is None else f"{tum[d][p][k]:.13g}" for k in SUTUN)])


def oku_csv():
    tum = {}
    with CSV.open(encoding="utf-8") as f:
        for r in csv.DictReader(f):
            y, a = sira(r["donem"])
            tum.setdefault(f"{y}-{a}", {})[int(r["plaka"])] = {k: float(r[k]) if r[k] else None for k in SUTUN}
    return tum


def tufe_guncelle():
    """Consumer prices, 2015 = 100. The first series ended in 2025, the second one goes on; they agree where both exist."""
    seri = {}
    for akis, bas in (("@DF_PRICES_ALL,1.0", "2007-01"), ("_COICOP2018@DF_PRICES_C2018_ALL,1.0", "2024-01")):
        m = getir(OECD.format(akis, bas), baslik={"Accept": "application/vnd.sdmx.data+csv"})
        for r in csv.DictReader(m.splitlines()):
            v = float(r["OBS_VALUE"])
            eski = seri.get(r["TIME_PERIOD"])
            if eski and abs(eski / v - 1) > .001:
                raise SystemExit(f"TÜFE serileri {r['TIME_PERIOD']} ayında uyuşmuyor: {eski} / {v}")
            seri[r["TIME_PERIOD"]] = v
    with TUFE.open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["ay", "tufe_2015_100"])
        w.writerows(sorted(seri.items()))


def oku_tufe():
    with TUFE.open() as f:
        return {r["ay"]: float(r["tufe_2015_100"]) for r in csv.DictReader(f)}


def coz_eurostat(j):
    """Eurostat's answer -> {year: {plate: (population, under 15)}} for the 81 provinces, on 1 January"""
    ad = {k: list(b["category"]["index"]) for k, b in j["dimension"].items()}
    etiket, tum = j["dimension"]["geo"]["category"]["label"], {}
    for n, v in j["value"].items():
        n, yer = int(n), {}
        for k, boy in zip(reversed(j["id"]), reversed(j["size"])):
            n, i = divmod(n, boy)
            yer[k] = ad[k][i]
        if yer["geo"].startswith("TR"):
            tum.setdefault(int(yer["time"]), {}).setdefault(PLAKA[buyuk(etiket[yer["geo"]])], {})[yer["age"]] = v
    return {y: {p: (s["TOTAL"], s["Y_LT15"]) for p, s in il.items()} for y, il in tum.items()}


def nufus_guncelle():
    tum = coz_eurostat(json.loads(getir(EUROSTAT)))
    for y, il in tum.items():
        if sorted(il) != list(range(1, 82)):
            raise SystemExit(f"Eurostat {y}: 81 il yerine {len(il)} il var")
    with NUFUS.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["yil", "plaka", "il", "nufus", "on_bes_alti"])
        w.writerows([y, p, ILLER[p - 1], *tum[y][p]] for y in sorted(tum) for p in range(1, 82))


def oku_nufus():
    tum = {}
    with NUFUS.open(encoding="utf-8") as f:
        for r in csv.DictReader(f):
            tum.setdefault(int(r["yil"]), {})[int(r["plaka"])] = (int(r["nufus"]), int(r["on_bes_alti"]))
    return tum


def bddk_nufusu(s):
    """The population BDDK divided by, from its own per-person column."""
    return s["NakdiKrediler"] * 1000 / s["KisiBasiNakdiKredi"]


def nufuslar(tum, resmi):
    """quarter -> 81 populations, whole population in every year.

    BDDK divides by the population of 1 January, but in 2025 it left out everyone under 15. So the official count is used
    wherever it exists, and BDDK's own number only for a year Eurostat has not published yet.
    """
    don = sorted(tum, key=sira)
    n = {}
    for d in don:
        yil = resmi.get(sira(d)[0])
        n[d] = [yil[p][0] if yil else bddk_nufusu(tum[d][p]) for p in range(1, 82)]
    for a, b in zip(don, don[1:]):
        if abs(sum(n[b]) / sum(n[a]) - 1) > .03:
            raise SystemExit(f"{b}: nüfus bir çeyrekte yüzde 3'ten çok değişti, BDDK başka bir nüfus kullanmış olabilir")
    return n


def yetiskin_payi(yil, resmi):
    """Share of people aged 15 and over: the country first, then 81 provinces. A year without a count takes the last one."""
    il = resmi[max(y for y in resmi if y <= yil)]
    ulke = [sum(il[p][i] for p in il) for i in (0, 1)]
    return [round(1 - cocuk / kisi, 5) for kisi, cocuk in [ulke, *(il[p] for p in range(1, 82))]]


def olcu(s, n):
    """The five measures. Amounts are thousand TL in the source; the first four come out as TL per person."""
    b = lambda *k: None if any(s[x] is None for x in k) else sum(s[x] for x in k)
    kisi = lambda v: None if v is None else v * 1000 / n
    acik, takip = b("KrediliMevduatHesabi", "DigerTuketiciKredileri"), s["TakiptekiDigerTuketiciKredileri"]
    return {
        "kart": kisi(b("BireyselKrediKartlari")),
        "borc": kisi(b("TasitKredisi", "KonutKredisi", "KrediliMevduatHesabi", "DigerTuketiciKredileri", "BireyselKrediKartlari")),
        "takip": None if acik is None or takip is None or not acik + takip else 100 * takip / (acik + takip),
        "birikim": kisi(b("TasarrufMevduati")),
        "altin": kisi(b("AltinDepoGercek")),
    }


def kur():
    tum, tufe, resmi = oku_csv(), oku_tufe(), oku_nufus()
    don, nufus = [d for d in sorted(tum, key=sira) if sira(d) >= HARITA_BASI], nufuslar(tum, resmi)
    ay = lambda d: "{}-{:02d}".format(*sira(d))
    son = tufe[ay(don[-1])]
    olc = {k: [] for k in ("kart", "borc", "takip", "birikim", "altin")}
    for d in don:
        il = [tum[d][p] for p in range(1, 82)]
        n = nufus[d]
        ulke = {k: None if any(s[k] is None for s in il) else sum(s[k] for s in il) for k in SUTUN}
        carp = son / tufe[ay(d)]
        for i, (s, m) in enumerate([(ulke, sum(n)), *zip(il, n)]):
            if i == 0:
                for v in olc.values():
                    v.append([])
            for k, v in olcu(s, m).items():
                olc[k][-1].append(None if v is None else round(v, 2) if k == "takip" else round(v * carp))
    WEB.write_text(json.dumps({"donem": [ay(d) for d in don], "il": ILLER, "carpan": [round(son / tufe[ay(d)], 4) for d in don],
                               "yetiskin": {y: yetiskin_payi(y, resmi) for y in sorted({sira(d)[0] for d in don})}, "olcu": olc}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(don)} çeyrek ({ay(don[0])} – {ay(don[-1])}), web/veri.json {WEB.stat().st_size // 1024} KB")


def main():
    if "--kur" not in sys.argv:
        tum = oku_csv() if CSV.exists() else {}
        liste = donemler()
        # BDDK may correct earlier quarters, so the last four are always read again
        for d in liste:
            if d not in tum or d in liste[-4:]:
                tum[d] = ceyrek(d)
                print(d, "okundu", flush=True)
        yaz_csv(tum)
        tufe_guncelle()
        nufus_guncelle()
    kur()


if __name__ == "__main__":
    main()
