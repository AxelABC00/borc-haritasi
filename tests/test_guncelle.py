import json
import unittest
from pathlib import Path

import guncelle as g

KOK = Path(__file__).parent.parent


class Veri(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tum, cls.web = g.oku_csv(), json.loads(g.WEB.read_text(encoding="utf-8"))
        cls.don, cls.resmi = sorted(cls.tum, key=g.sira), g.oku_nufus()

    def test_her_ceyrek_ve_her_il_var(self):
        for a, b in zip(self.don, self.don[1:]):
            (y1, m1), (y2, m2) = g.sira(a), g.sira(b)
            self.assertEqual((y2 - y1) * 12 + m2 - m1, 3, f"{a} ile {b} arasında çeyrek eksik")
        for d in self.don:
            self.assertEqual(sorted(self.tum[d]), list(range(82)), d)

    def test_toplam_kredi_parcalarina_esit(self):
        for d in self.don:
            for p, s in self.tum[d].items():
                self.assertAlmostEqual(s["ToplamNakdiKrediler"], s["NakdiKrediler"] + s["TakiptekiAlacaklar"], delta=2, msg=f"{d} {p}")

    def test_nufus_iki_yoldan_ayni(self):
        for d in self.don:
            for p in range(1, 82):
                s = self.tum[d][p]
                self.assertAlmostEqual(g.bddk_nufusu(s) / (s["SubeSayisi"] * s["SubeyeDusenNufus"]), 1, delta=.001, msg=f"{d} {p}")

    def test_bddk_2025_disinda_resmi_nufusu_kullanmis(self):
        for d in self.don:
            yil = g.sira(d)[0]
            for p, (kisi, cocuk) in self.resmi.get(yil, {}).items():
                self.assertAlmostEqual(g.bddk_nufusu(self.tum[d][p]) / (kisi - cocuk if yil == 2025 else kisi), 1, places=5, msg=f"{d} {p}")

    def test_2025_nufusu_butun_nufus(self):
        self.assertEqual(sum(g.nufuslar(self.tum, self.resmi)["2025-12"]), 85_664_944)

    def test_yetiskin_payi(self):
        self.assertEqual(sorted(self.web["yetiskin"]), sorted({d[:4] for d in self.web["donem"]}))
        for y, pay in self.web["yetiskin"].items():
            self.assertEqual(len(pay), 82, y)
            self.assertTrue(all(.45 < x < .95 for x in pay), y)
        kisi, cocuk = self.resmi[2025][63]
        self.assertAlmostEqual(self.web["yetiskin"]["2025"][63], (kisi - cocuk) / kisi, places=5)

    def test_bilinmeyen_nufus_sicramasi_durdurur(self):
        bozuk = {d: {p: dict(s) for p, s in self.tum[d].items()} for d in self.don}
        for p in range(1, 82):
            bozuk["2026-9"][p]["KisiBasiNakdiKredi"] *= 1.2
        with self.assertRaises(SystemExit):
            g.nufuslar(bozuk, {y: il for y, il in self.resmi.items() if y < 2026})

    def test_web_verisi_csv_ile_ayni(self):
        self.assertEqual(len(self.web["donem"]), len([d for d in self.don if g.sira(d) >= g.HARITA_BASI]))
        for k, o in self.web["olcu"].items():
            self.assertEqual({len(r) for r in o}, {82}, k)
        ank = self.tum["2026-9"][6] if "2026-9" in self.tum else None
        if ank and self.web["donem"][-1] == "2026-09":
            self.assertEqual(self.web["olcu"]["kart"][-1][6], round(ank["BireyselKrediKartlari"] * 1000 / g.bddk_nufusu(ank)))

    def test_haritada_kart_borcu_tek_ilde_toplanmaz(self):
        def istanbul(d):
            s = [self.tum[d][p]["BireyselKrediKartlari"] for p in range(1, 82)]
            return s[33] / sum(s)
        self.assertGreater(istanbul("2008-3"), .95)
        self.assertLess(max(istanbul(d) for d in self.don if g.sira(d) >= g.HARITA_BASI), .45)

    def test_bugunun_fiyatlari(self):
        self.assertEqual(self.web["carpan"][-1], 1)
        self.assertTrue(all(c >= 1 for c in self.web["carpan"]))

    def test_iller_plaka_sirasinda(self):
        self.assertEqual([g.ILLER[i - 1] for i in (1, 6, 34, 35, 46, 63, 67, 81)],
                         ["Adana", "Ankara", "İstanbul", "İzmir", "Kahramanmaraş", "Şanlıurfa", "Zonguldak", "Düzce"])
        self.assertEqual(len(json.loads((KOK / "web/iller.json").read_text())["il"]), 81)


if __name__ == "__main__":
    unittest.main()
