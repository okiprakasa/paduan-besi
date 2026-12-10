/* =========================================================
   Peta Paduan Besi · data
   Klaster, produk, proses, alur pohon industri, Kamus HS,
   glosarium, uji laboratorium, mutu khas, peta pikiran.
   Kode HS: analisis penyusun untuk belajar (BTKI 2022,
   PMK 26/2022 jo. PMK 10/2024 jo. PMK 62/2025
   jo. PMK 50/2026).
   ========================================================= */
(function () {
  "use strict";

  /* ---------------- klaster ---------------- */
  const clusters = {
    bahan: { name: "Bahan baku & reduktor", c: "#4a4d55", t: "#eceef1", pos: "Bab 25 · 26 · 27 · 72.04 · 76.01",
      desc: "Bijih mangan, kromit, nikel laterit, kuarsit, konsentrat logam khusus, serta reduktor (kokas, batubara, aluminium) dan fluks (kapur). Semua masih di luar pos 72.02." },
    mn: { name: "Mangan: FeMn & SiMn", c: "#7b3fa0", t: "#f2eaf8", pos: "7202.11 · 7202.19 · 7202.30 · 7201.50 · 81.11",
      desc: "Paduan fero terbesar di dunia. Bijih mangan dilebur dengan kokas menjadi FeMn karbon tinggi dan silikomangan; dimurnikan menjadi FeMn karbon sedang dan rendah." },
    si: { name: "Silikon: FeSi, Si logam & paduan Ca/Mg", c: "#2a6497", t: "#e3eef8", pos: "7202.21 · 7202.29 · 7202.99 · 2804.69 · 28.50",
      desc: "Kuarsit direduksi karbon menjadi ferosilikon atau silikon logam. Turunannya: FeSi media berat, FeSiMg (nodulariser), kalsium silikon. Kadar besi 4 % menjadi garis batas Bab 72 vs Bab 28." },
    cr: { name: "Kromium: FeCr & FeSiCr", c: "#1f7a5a", t: "#e3f3ec", pos: "7202.41 · 7202.49 · 7202.50 · 8112.21",
      desc: "Kromit dilebur menjadi FeCr karbon tinggi dan charge chrome untuk baja stainless. Silikokromium dipakai untuk membuat FeCr karbon rendah. Batas karbon 4 % membagi subpos." },
    ni: { name: "Nikel: NPI, feronikel & matte", c: "#a8741a", t: "#f8f0e0", pos: "7201.50 · 7202.60 · 75.01 · 75.02 · 72.18",
      desc: "Bijih laterit Indonesia diolah lewat RKEF atau tanur tiup menjadi NPI dan feronikel untuk baja stainless. Kadar nikel 10 % dan belerang 0,5 % menjadi garis batas pos." },
    khusus: { name: "Logam khusus: Mo, W, Ti, V, Nb, B", c: "#b4460f", t: "#fbebe2", pos: "7202.70 · 7202.80 · 7202.91–93 · 7202.99",
      desc: "Paduan fero 'minor' bernilai tinggi, kebanyakan dibuat secara aluminotermik atau dari skrap. Dipakai untuk baja perkakas, baja HSLA, dan paduan khusus." },
    samping: { name: "Produk samping & baja hilir", c: "#6b6660", t: "#efedea", pos: "26.18 · 26.19 · 2811.22 · 72.07 · 72.18 · 72.24",
      desc: "Terak, mikrosilika, dan baja yang dibuat memakai paduan fero. Penting untuk melihat kapan barang keluar dari pos 72.02." }
  };

  /* ---------------- produk ----------------
     [id, nama, nama lain, klaster, kode HS, uraian, kegunaan, alasan kode] */
  const P = [
    // ---- bahan
    ["bijih_mn", "Bijih mangan", "manganese ore, pirolusit, konsentrat mangan", "bahan", "2602.00.00", "Batuan berisi mineral mangan oksida (mis. pirolusit MnO2, braunit) atau karbonat mangan. Bijih dagang untuk peleburan umumnya berkadar Mn tinggi dan rendah fosfor.", "Bahan utama FeMn, silikomangan, mangan logam elektrolitik.", "Bijih dan konsentrat mangan, termasuk bijih mangan mengandung besi dengan Mn 20 % atau lebih (berat kering) → 2602.00.00."],
    ["sinter_mn", "Sinter mangan", "manganese sinter, bijih mangan diaglomerasi", "bahan", "2602.00.00", "Bijih mangan halus yang dipanggang bersama kokas halus sampai menggumpal menjadi bongkah berpori.", "Muatan tanur busur terendam agar gas mudah lewat.", "Aglomerasi (sinter, pelet, briket) tidak mengubah sifat bijih → tetap 2602.00.00."],
    ["bijih_cr", "Bijih kromit", "chromite, chrome ore, konsentrat kromium", "bahan", "2610.00.00", "Mineral kromit (Fe,Mg)(Cr,Al)2O4, oksida kromium-besi yang sangat stabil dan tahan api.", "Bahan FeCr, charge chrome, FeSiCr; juga refraktori dan kimia kromium.", "Bijih dan konsentrat kromium → 2610.00.00."],
    ["bijih_ni", "Bijih nikel laterit", "saprolit, limonit, nickel ore", "bahan", "2604.00.00", "Tanah dan batuan hasil pelapukan batuan ultrabasa di daerah tropis. Saprolit: Ni ±2 %, MgO dan SiO2 tinggi. Limonit: Ni ±1,3 %, besi tinggi (±45 % Fe).", "Saprolit untuk RKEF (NPI, feronikel); limonit untuk tanur tiup NPI atau pelindian (HPAL).", "Bijih dan konsentrat nikel → 2604.00.00. Larangan ekspor bijih nikel adalah ketentuan perdagangan; kode HS-nya tetap."],
    ["kuarsit", "Kuarsit", "quartzite, kuarsa, silika", "bahan", "2506.20.00", "Batuan yang hampir seluruhnya silika (SiO2), keras dan tahan panas.", "Sumber silikon untuk FeSi, silikon logam, SiMn, FeSiCr, CaSi.", "Kuarsit → 2506.20.00; kuarsa → 2506.10.00. Pasir silika alam masuk pos 25.05."],
    ["kokas", "Kokas metalurgi", "coke, nut coke, kokas batubara", "bahan", "2704.00.10", "Padatan karbon berpori hasil karbonisasi batubara kokas. Kuat, rendah zat terbang.", "Reduktor utama tanur busur terendam dan tanur tiup.", "Kokas dan semikokas dari batubara → 2704.00.10."],
    ["batubara", "Batubara reduktor", "batubara bitumen, coal", "bahan", "2701.12.90", "Batubara bitumen yang dipakai sebagai reduktor tambahan dan bahan bakar rotary kiln.", "Reduktor FeSi dan silikon logam; bahan bakar dan reduktor kiln RKEF.", "Batubara bitumen selain coking coal → 2701.12.90; subpos pasti mengikuti CoA (zat terbang dmmf, nilai kalori mmmf)."],
    ["kapur", "Batu kapur fluks", "limestone, kapur tohor, fluks", "bahan", "2521.00.00", "Batuan kalsium karbonat; dipanaskan menjadi kapur tohor (CaO).", "Fluks pembentuk terak dan pengikat silika di proses silikotermik.", "Fluks batu kapur → 2521.00.00; kapur tohor → 2522.10.00."],
    ["skrap", "Skrap besi/baja", "scrap, gram besi, potongan baja", "bahan", "7204.49.00", "Sisa dan potongan besi atau baja yang dilebur kembali.", "Sumber besi tambahan untuk FeSi, FeTi, FeAl; muatan EAF baja.", "Sisa dan skrap besi/baja lainnya → 7204.49.00; gram dan serutan → 7204.41.00."],
    ["mo_konsentrat", "Konsentrat molibdenum dipanggang", "roasted molybdenite, MoO3 teknis, tech oxide", "bahan", "2613.10.00", "Konsentrat molibdenit (MoS2) yang dipanggang sehingga belerangnya terbakar dan menjadi MoO3 teknis.", "Bahan FeMo; juga ditambahkan langsung ke baja sebagai pengganti FeMo.", "Bijih/konsentrat Mo dipanggang → 2613.10.00 (belum dipanggang 2613.90.00). EN 72.02: molibdenum oksida yang dipakai seperti paduan fero tetap di luar 72.02."],
    ["v2o5", "Vanadium pentoksida", "V2O5, vanadium flake", "bahan", "2825.30.00", "Oksida vanadium berwarna jingga kecokelatan, diperoleh dari terak vanadium atau magnetit titaniferus.", "Bahan FeV secara aluminotermik atau silikoaluminotermik.", "Oksida dan hidroksida vanadium → 2825.30.00 (Bab 28)."],
    ["bijih_w", "Konsentrat tungsten", "wolframit, scheelite, tungsten concentrate", "bahan", "2611.00.00", "Konsentrat mineral wolframit (Fe,Mn)WO4 atau scheelite CaWO4.", "Bahan FeW.", "Bijih dan konsentrat tungsten → 2611.00.00."],
    ["bijih_nb", "Konsentrat niobium (piroklor)", "pyrochlore, Nb2O5 teknis", "bahan", "2615.90.00", "Konsentrat mineral piroklor, sumber utama niobium.", "Bahan FeNb secara aluminotermik.", "Bijih niobium, tantalum, vanadium → 2615.90.00 (zirkonium punya subpos 2615.10.00)."],
    ["skrap_ti", "Skrap titanium", "titanium scrap, turning titanium", "bahan", "8108.30.00", "Sisa potongan dan serutan titanium dari industri pesawat dan kimia.", "Bahan utama FeTi70 lewat peleburan induksi.", "Sisa dan skrap titanium → 8108.30.00."],
    ["aluminium", "Aluminium reduktor", "aluminium ingot, granul aluminium", "bahan", "7601.10.00", "Aluminium murni berbentuk ingot, granul, atau bubuk; afinitasnya terhadap oksigen sangat tinggi.", "Reduktor proses aluminotermik (FeV, FeNb, FeB, kromium logam) dan bahan FeAl.", "Aluminium tidak ditempa bukan paduan → 7601.10.00; bubuk → 76.03."],
    ["elektroda", "Pasta elektroda Söderberg", "electrode paste, pasta karbon", "bahan", "3801.30.00", "Campuran antrasit kalsinasi, kokas, dan pek yang dimasukkan ke selongsong baja lalu terpanggang sendiri di atas tungku.", "Elektroda tanur busur terendam (FeMn, FeSi, FeCr, FeNi).", "Pasta mengandung karbon untuk elektroda → 3801.30.00."],

    // ---- mangan
    ["femn_hc", "FeMn karbon tinggi", "HC FeMn, high-carbon ferromanganese, FeMn78", "mn", "7202.11.00", "Paduan besi-mangan dengan Mn ±70–82 % dan karbon sampai ±7 %, dilebur dari bijih mangan dan kokas di tanur busur terendam.", "Deoksidator dan penambah mangan baja karbon; bahan FeMn karbon sedang.", "Fe ≥ 4 % dan Mn > 30 % → paduan fero. Hanya Mn yang melewati batas → biner fero-mangan; C > 2 % → 7202.11.00."],
    ["femn_mc", "FeMn karbon sedang", "MC FeMn, medium-carbon ferromanganese", "mn", "7202.19.00", "FeMn dengan karbon 1–2 %, dibuat dengan menghembuskan oksigen ke FeMn karbon tinggi cair atau secara silikotermik.", "Baja yang membatasi karbon: pelat, lembaran, baja pipa.", "Fero-mangan dengan C ≤ 2 % → 7202.19.00."],
    ["femn_lc", "FeMn karbon rendah", "LC FeMn, low-carbon ferromanganese", "mn", "7202.19.00", "FeMn dengan Mn ≥ 85 % dan C ≤ 0,5 %, dibuat secara silikotermik dari silikomangan dan bijih kaya mangan.", "Baja tahan karat seri 200, baja karbon sangat rendah, kawat las.", "Fero-mangan dengan C ≤ 2 % → 7202.19.00."],
    ["simn", "Silikomangan", "SiMn, ferro-silico-manganese, FeSiMn", "mn", "7202.30.00", "Paduan Fe-Mn-Si dengan Mn ±60–68 % dan Si ±10–35 % (kelas umum SiMn17: Si 15–20 %).", "Deoksidator gabungan Mn dan Si untuk baja tulangan dan baja konstruksi; reduktor FeMn karbon rendah.", "Mn > 30 % dan Si > 8 % → dua unsur melewati batas → terner Fe-Si-Mn (Catatan Subpos 2) → 7202.30.00."],
    ["briket_simn", "Briket halus SiMn", "SiMn fines briquette, brex", "mn", "7202.30.00", "Butiran halus silikomangan yang dipadatkan dengan pengikat (semen atau pengikat lain) menjadi briket.", "Memanfaatkan halus sisa pemecahan; dimasukkan ke ladle baja.", "EN 72.02: paduan fero yang dihaluskan lalu diaglomerasi dengan pengikat tetap pos 72.02; subpos mengikuti komposisi paduannya."],
    ["spiegel", "Besi cermin", "spiegeleisen", "mn", "7201.50.00", "Paduan besi karbon dengan mangan lebih dari 6 % sampai 30 % dan karbon > 2 %. Patahannya berkilau seperti cermin.", "Deoksidasi dan rekarburasi baja.", "Catatan 1(b) Bab 72: Mn > 6 % tetapi ≤ 30 % dan selebihnya seperti besi pig → 7201.50.00. Belum paduan fero karena Mn ≤ 30 %."],
    ["mn_logam", "Mangan logam elektrolitik", "electrolytic manganese metal, EMM", "mn", "8111.00.90", "Mangan dengan kemurnian ≥ 99,7 %, diendapkan di katoda dari larutan mangan sulfat.", "Baja tahan karat seri 200, paduan aluminium, baja khusus.", "Fe < 4 % → bukan paduan fero; mangan tidak ditempa → 8111.00.90 (skrapnya 8111.00.10)."],

    // ---- silikon
    ["fesi75", "Ferosilikon 75", "FeSi75, ferrosilicon 72–80 %", "si", "7202.21.00", "Paduan Fe-Si dengan Si 72–80 %, dilebur dari kuarsit, reduktor karbon, dan potongan besi di tanur busur terendam.", "Deoksidator baja, penambah silikon, reduktor silikotermik (FeMo, FeW, Mg).", "Si > 8 % → paduan fero; hanya Si yang melewati batas → biner fero-silikon; Si > 55 % → 7202.21.00."],
    ["fesi90", "Ferosilikon 90", "FeSi90, high-silicon ferrosilicon", "si", "7202.21.00", "Ferosilikon dengan Si 87–95 %; besinya tinggal sekitar 5–12 %.", "Baja listrik, paduan khusus.", "Selama Fe ≥ 4 % tetap paduan fero → 7202.21.00. Bila Fe turun di bawah 4 % barang menjadi silikon logam (Bab 28)."],
    ["fesi45", "Ferosilikon 45", "FeSi45, ferrosilicon 41–47 %", "si", "7202.29.00", "Ferosilikon dengan Si 41–47 %.", "Paduan besi tuang, deoksidasi, bahan FeSiMg.", "Fero-silikon dengan Si ≤ 55 % → 7202.29.00."],
    ["fesi15", "Ferosilikon media berat", "FeSi15 gilingan/atomisasi, dense medium ferrosilicon", "si", "7202.29.00", "Ferosilikon ±15 % Si yang dihaluskan atau diatomisasi menjadi butir bulat keras.", "Media berat (pulp) untuk memisahkan bijih dan intan secara gravitasi; bisa ditarik kembali dengan magnet.", "EN 72.02 menyebut tegas: FeSi bubuk bulat untuk media berat tetap di pos ini. Si ≤ 55 % → 7202.29.00."],
    ["fesimg", "Ferosilikon-magnesium", "FeSiMg, nodulariser, MgFeSi", "si", "7202.29.00", "Ferosilikon yang dilarutkan magnesium 5–7 % (kadang ditambah Ca dan logam tanah jarang).", "Membuat besi tuang nodular (grafit bulat) agar ulet.", "Mg sebagai 'unsur lainnya' baru dihitung bila > 10 % (Catatan Subpos 2). Mg 5–7 % tidak dihitung → biner fero-silikon; Si ≤ 55 % → 7202.29.00, Si > 55 % → 7202.21.00. Bila Mg > 10 % → terner → 7202.99.00."],
    ["casi", "Kalsium silikon", "CaSi, silikokalsium, SiCa30", "si", "7202.99.00", "Paduan Ca ±30 %, Si ±55–65 %, besi sampai ±6 %.", "Deoksidasi dan desulfurisasi baja, modifikasi inklusi (biasanya dalam kawat berinti).", "Fe ≥ 4 %, Si > 8 % dan Ca > 10 % → terner Fe-Si-Ca tanpa subpos sendiri → 7202.99.00."],
    ["ca_silisida", "Kalsium silisida (Fe < 4 %)", "calcium silicide, CaSi rendah besi", "si", "2850.00.00", "Kalsium silikon yang besinya kurang dari 4 %.", "Sama seperti CaSi.", "EN 72.02 pengecualian (a): kalsium silisida dan mangan silisida dengan Fe < 4 % masuk Bab 28 → 2850.00.00."],
    ["si_logam", "Silikon logam", "metallurgical silicon, Si 553, Si 441, silikon kristal", "si", "2804.69.00", "Silikon 96–99 % dengan pengotor utama Fe, Al, Ca masing-masing kurang dari 1,5 %.", "Paduan aluminium (silumin), silikon organik (silikon/silikona), polisilikon surya.", "Fe < 4 % → tidak memenuhi definisi paduan fero. Silikon adalah unsur bukan logam: < 99,99 % Si → 2804.69.00; ≥ 99,99 % → 2804.61.00."],
    ["sic", "Silikon karbida", "SiC, karborundum", "si", "2849.20.00", "Senyawa silikon dan karbon yang sangat keras, dibuat di tanur Acheson dari pasir silika dan kokas.", "Deoksidator pengganti FeSi di tanur listrik; bahan abrasif dan refraktori.", "EN 72.02 pengecualian (a): silikon karbida dipakai seperti paduan fero tetapi tetap senyawa kimia → 2849.20.00."],

    // ---- kromium
    ["fecr_hc", "FeCr karbon tinggi", "HC FeCr, high-carbon ferrochrome", "cr", "7202.41.00", "Paduan Fe-Cr dengan Cr ±60–70 % dan C 6–8 %, dilebur dari kromit dan kokas di tanur busur terendam.", "Bahan utama baja tahan karat (lewat AOD); baja paduan Cr.", "Cr > 10 % → paduan fero; hanya Cr yang melewati batas → biner fero-kromium; C > 4 % → 7202.41.00."],
    ["charge_chrome", "Charge chrome", "FeCr 50–55 % Cr, charge FeCr", "cr", "7202.41.00", "FeCr karbon tinggi berkadar Cr lebih rendah (±50–55 %) dari kromit berkadar Cr:Fe rendah.", "Baja tahan karat via EAF–AOD.", "Sama dengan FeCr karbon tinggi: C > 4 % → 7202.41.00. Perhatikan Si: bila Si > 8 % barang berpindah ke 7202.50.00."],
    ["fecr_mc", "FeCr karbon sedang", "MC FeCr, ferrochrome affiné", "cr", "7202.49.00", "FeCr dengan C 1–4 %, dibuat dengan menghembuskan oksigen ke FeCr karbon tinggi cair atau secara silikotermik.", "Baja paduan Cr yang membatasi karbon.", "Fero-kromium dengan C ≤ 4 % → 7202.49.00."],
    ["fecr_lc", "FeCr karbon rendah", "LC FeCr, ferrochrome suraffiné", "cr", "7202.49.00", "FeCr dengan Cr ≥ 65 % dan C ≤ 0,1 %, dibuat secara silikotermik dari silikokromium dan bijih kromit kaya.", "Penyesuaian akhir kadar Cr baja tahan karat karbon rendah, baja tahan panas.", "Fero-kromium dengan C ≤ 4 % → 7202.49.00."],
    ["fesicr", "Ferosilikokromium", "FeSiCr, silikokrom", "cr", "7202.50.00", "Paduan Fe-Si-Cr, mis. kelas FeSiCr40: Si 37–45 %, Cr ≥ 35 %, C ≤ 0,2 %.", "Reduktor proses FeCr karbon rendah; paduan baja tahan karat.", "Cr > 10 % dan Si > 8 % → terner (Catatan Subpos 2) → 7202.50.00. Karbon tidak ikut dihitung."],
    ["cr_logam", "Kromium logam", "chromium metal, aluminothermic chromium", "cr", "8112.21.00", "Kromium ±97–99 % yang dibuat secara aluminotermik dari kromium oksida.", "Superalloy nikel, paduan aluminium dan tembaga, pelapisan.", "Fe < 4 % → bukan paduan fero; kromium tidak ditempa dan bubuk → 8112.21.00."],

    // ---- nikel
    ["npi_bf", "NPI kadar rendah", "nickel pig iron Ni rendah, NPI tanur tiup", "ni", "7201.50.00", "Besi kasar mengandung nikel dari tanur tiup kecil berbahan bijih laterit limonit. Karbon tinggi, nikel di bawah 10 %.", "Bahan baku baja tahan karat seri 200/300.", "C > 2 %, Cr ≤ 10 %, Mn ≤ 6 %, P ≤ 3 %, Si ≤ 8 %, dan unsur lain (termasuk Ni) total ≤ 10 % → besi pig (Catatan 1(a)). Ni > 0,3 % → besi pig paduan (Catatan Subpos 1(a)) → 7201.50.00."],
    ["npi_rkef", "NPI kadar tinggi", "nickel pig iron Ni > 10 %, NPI RKEF", "ni", "7202.60.00", "Paduan besi-nikel dari tanur listrik RKEF dengan Ni lebih dari 10 %, karbon dan silikon beberapa persen.", "Bahan baku utama baja tahan karat; bahan nikel matte.", "Fe ≥ 4 % dan Ni > 10 % → 'unsur lain' melebihi 10 % → paduan fero. Hanya Ni yang melewati batas → biner fero-nikel → 7202.60.00. Nama 'pig iron' tidak menentukan pos."],
    ["feni", "Feronikel", "ferronickel, FeNi20–40, feronikel granul", "ni", "7202.60.00", "Paduan besi-nikel yang sudah dimurnikan (belerang, fosfor, silikon diturunkan), biasanya Ni 15–40 %, dicor menjadi ingot atau granul.", "Penambah nikel baja tahan karat dan baja paduan.", "EN 75.01: feronikel murni dipakai hampir semata-mata di industri baja → paduan fero 7202.60.00 (dengan syarat Catatan 1(c))."],
    ["feni_kasar", "Feronikel kasar", "crude ferronickel, feronikel belum dimurnikan", "ni", "7501.20.00", "Feronikel langsung dari tanur yang masih tinggi belerang (0,5 % atau lebih), fosfor, dan pengotor lain.", "Harus dimurnikan dulu sebelum dipakai di pabrik baja.", "EN 75.01 butir (2)(ii): feronikel tak murni yang belum dapat dipakai sebagai bahan paduan baja tanpa pemurnian → produk antara metalurgi nikel 7501.20.00."],
    ["matte", "Nikel matte", "nickel matte, mate nikel", "ni", "7501.10.00", "Campuran sulfida nikel-besi (kadang tembaga) hasil peleburan dengan belerang; di Indonesia dibuat dari NPI/feronikel cair yang disulfidasi lalu dihembus di konverter.", "Bahan pemurnian nikel menjadi nikel sulfat (baterai) atau katoda nikel.", "Mate nikel → 7501.10.00. Penambahan belerang mengubah barang dari paduan logam (72.02) menjadi produk antara metalurgi nikel."],
    ["ni_logam", "Nikel murni", "katoda nikel, nickel not alloyed", "ni", "7502.10.00", "Nikel ≥ 99 % berbentuk katoda, briket, atau pelet.", "Baja paduan, superalloy, pelapisan, baterai.", "Nikel bukan paduan tidak ditempa → 7502.10.00."],
    ["ni_slag", "Terak nikel", "nickel slag, terak feronikel/NPI", "ni", "2619.00.00", "Sisa oksida (SiO2, MgO, FeO) yang dipisahkan dari feronikel/NPI di tanur listrik. Volumenya beberapa kali lipat produk logamnya.", "Bahan timbunan, agregat, beton, bata.", "Analisis penyusun: terak dari peleburan paduan fero diperlakukan sebagai terak pembuatan besi/baja → tidak berbutir 2619.00.00; digranulasi 2618.00.00. Bila kadar logam berharga tinggi dan dipakai untuk ekstraksi, pos 26.20 perlu dikaji."],
    ["stainless", "Slab baja tahan karat", "stainless slab seri 200/300", "ni", "7218.91.00", "Baja paduan dengan Cr ≥ 10,5 % dan C ≤ 1,2 % (Catatan 1(e) Bab 72), dicor kontinu menjadi slab.", "Dicanai menjadi lembaran stainless (alat dapur, konstruksi, otomotif).", "Produk setengah jadi baja tahan karat penampang empat persegi panjang (bukan bujur sangkar) → 7218.91.00."],

    // ---- logam khusus
    ["femo", "Feromolibdenum", "FeMo60, FeMo70, ferromolybdenum", "khusus", "7202.70.00", "Paduan Fe-Mo dengan Mo ±55–75 %, dibuat secara silikoaluminotermik dari konsentrat molibdenum dipanggang.", "Baja perkakas, baja tahan karat Mo (316), baja pipa.", "Mo sebagai 'unsur lainnya' > 10 % → paduan fero; biner Fe-Mo → 7202.70.00."],
    ["few", "Ferotungsten", "FeW70–80, ferrowolfram", "khusus", "7202.80.00", "Paduan Fe-W dengan W ±65–80 %, titik leburnya sangat tinggi.", "Baja kecepatan tinggi (HSS), baja perkakas panas.", "W > 10 % → paduan fero → 7202.80.00 (pos ini juga mencakup fero-silikon-tungsten)."],
    ["feti", "Ferotitanium", "FeTi30, FeTi70, ferrotitanium", "khusus", "7202.91.00", "Paduan Fe-Ti: FeTi70 (Ti 65–75 %) dari peleburan skrap titanium dan besi; FeTi30–40 dari konsentrat secara aluminotermik.", "Deoksidasi dan pengikat nitrogen/karbon pada baja tahan karat dan baja IF.", "Ti > 10 % → biner Fe-Ti → 7202.91.00. Perhatikan Al: bila Al juga > 10 %, barang menjadi terner Fe-Ti-Al → 7202.99.00."],
    ["fev", "Ferovanadium", "FeV40, FeV50, FeV80", "khusus", "7202.92.00", "Paduan Fe-V dengan V 35–85 %, dibuat secara aluminotermik atau silikoaluminotermik dari V2O5.", "Baja HSLA, baja tulangan mutu tinggi, baja perkakas.", "V > 10 % → biner Fe-V → 7202.92.00."],
    ["fenb", "Feroniobium", "FeNb60–65, ferroniobium", "khusus", "7202.93.00", "Paduan Fe-Nb dengan Nb ±55–65 %, dibuat secara aluminotermik dari konsentrat piroklor.", "Baja HSLA (pipa gas, otomotif), baja tahan karat stabil.", "Nb > 10 % → biner Fe-Nb → 7202.93.00. Kelas ber-Si tinggi (Si > 8 %) menjadi terner → 7202.99.00."],
    ["feb", "Feroboron", "FeB17–20, ferroboron", "khusus", "7202.99.00", "Paduan Fe-B dengan B ±17–20 %.", "Baja boron (meningkatkan kemampukerasan), magnet NdFeB, paduan amorf.", "B > 10 % → paduan fero; tidak ada subpos fero-boron → 7202.99.00."],
    ["fep", "Ferofosfor", "FeP, ferrophosphorus", "khusus", "7202.99.00", "Paduan Fe-P dengan P ±20–26 %, produk samping tanur listrik pembuat fosfor.", "Baja tahan cuaca, besi tuang khusus, cat antikarat.", "P > 3 % → paduan fero; tidak ada subpos fero-fosfor → 7202.99.00."],
    ["feal", "Feroaluminium", "FeAl, ferroaluminium", "khusus", "7202.99.00", "Paduan Fe-Al dengan Al ±30–50 %.", "Deoksidator baja yang lebih mudah larut daripada aluminium murni.", "Al > 10 % → 'unsur lainnya' → paduan fero; tidak ada subpos fero-aluminium → 7202.99.00. Bila Al justru dominan dan Fe < 4 %, menjadi paduan aluminium (76.01)."],
    ["fecerium", "Fero-serium", "ferrocerium, paduan piroforik, batu api", "khusus", "3606.90.30", "Paduan serium (misch metal) dengan besi yang memercikkan api bila digores.", "Batu api pemantik, pemantik las.", "EN 72.02 pengecualian (c): fero-serium dan paduan piroforik dalam segala bentuk → 3606.90.30."],

    // ---- samping & hilir
    ["slag_mn", "Terak FeMn kaya MnO", "high-MnO slag, terak mangan", "samping", "2619.00.00", "Terak dari peleburan FeMn karbon tinggi cara 'tanpa fluks' yang masih mengandung MnO cukup tinggi.", "Bahan baku silikomangan (mangan didaur ulang).", "Analisis penyusun: terak dari pembuatan paduan fero diperlakukan sebagai terak pembuatan besi/baja → 2619.00.00. Perlu kajian bila diperdagangkan sebagai sumber mangan."],
    ["ni_slag_gran", "Terak nikel granulasi", "granulated nickel slag, pasir terak", "samping", "2618.00.00", "Terak nikel cair yang disemprot air sehingga menjadi butiran seperti pasir.", "Pasir pengganti, bahan semen, beton.", "Terak butiran (pasir terak) dari industri pembuatan besi atau baja → 2618.00.00 (analisis penyusun, lihat terak nikel)."],
    ["mikrosilika", "Mikrosilika", "silica fume, microsilica", "samping", "2811.22.10", "Debu SiO2 amorf sangat halus (±0,1–0,2 µm) yang ditangkap filter tungku FeSi dan silikon logam.", "Bahan tambah beton mutu tinggi, refraktori.", "Analisis penyusun: silikon dioksida dalam bentuk bubuk → 2811.22.10. Bila dinilai sebagai residu/debu tanpa pengolahan, pos 26.21 bisa dikaji."],
    ["billet", "Billet baja karbon", "billet, baja bukan paduan", "samping", "7207.11.00", "Produk setengah jadi baja bukan paduan berpenampang bujur sangkar, hasil cor kontinu; untuk baja tulangan umumnya C < 0,25 %.", "Dicanai menjadi besi beton dan kawat.", "Baja bukan paduan setengah jadi dengan C < 0,25 %, penampang empat persegi panjang (termasuk bujur sangkar) dengan lebar < 2× tebal → 7207.11.00. Bila C ≥ 0,25 % → 7207.20."],
    ["baja_paduan", "Ingot baja paduan", "alloy steel ingot", "samping", "7224.10.00", "Baja paduan lainnya (bukan baja stainless) yang mengandung Mo, V, Nb, Ti, Cr sama dengan atau di atas batas Catatan 1(f) Bab 72.", "Baja perkakas, baja HSLA, baja pegas.", "Ingot dan bentuk asal baja paduan lainnya → 7224.10.00."]
  ];

  const items = {};
  P.forEach(([id, n, a, k, hs, d, u, h], i) => { items[id] = { id, n, a, k, hs, d, u, h, i }; });

  /* ---------------- proses ---------------- */
  const processes = {
    p_kokas: { n: "Karbonisasi batubara", t: "±1.000–1.100 °C, tanpa udara", d: "Batubara kokas dipanaskan di oven tanpa udara; zat terbang keluar dan tersisa kokas yang keras dan berpori.", why: "Reduktor tanur harus kuat dan berpori agar gas bisa lewat dan muatan tidak runtuh.", out: "27.01 → 27.04 (kokas 2704.00.10)." },
    p_sinter: { n: "Sintering bijih", t: "±1.100–1.300 °C", d: "Bijih halus dicampur kokas halus lalu dibakar di mesin sinter sehingga butirannya melekat menjadi bongkah berpori.", why: "Tanur busur terendam tidak tahan muatan halus: gas tersumbat dan terjadi letupan.", out: "Bijih yang diaglomerasi tetap di Bab 26." },
    p_saf: { n: "Peleburan karbotermik (tanur busur terendam)", t: "±1.500–2.000 °C · reduktor karbon", d: "Bijih, reduktor karbon, dan fluks dimasukkan dari atas. Elektroda karbon terbenam di dalam muatan; arus listrik memanaskannya sampai oksida logam direduksi karbon menjadi logam cair dan gas CO. Logam dan terak dikeluarkan berkala lewat lubang tap.", why: "Cara paling ekonomis mereduksi oksida yang sangat stabil (SiO2, Cr2O3, MnO) dalam jumlah besar.", out: "Bijih (Bab 26) → paduan fero (72.02) atau silikon (28.04): terjadi reaksi kimia dan terbentuk paduan baru. Subpos mengikuti komposisi hasil." },
    p_tiup: { n: "Tanur tiup (blast furnace)", t: "±1.500 °C · kokas + udara panas", d: "Bijih dan kokas diisikan dari puncak, udara panas ditiupkan dari bawah. Kokas terbakar menjadi CO yang mereduksi bijih; logam cair jenuh karbon menetes ke dasar.", why: "Murah untuk bijih besi kaya; tetapi hanya menghasilkan logam berkarbon tinggi dan tidak bisa membuat paduan rendah karbon.", out: "Hasilnya umumnya 72.01 (besi pig, besi cermin) selama memenuhi Catatan 1(a)/(b) Bab 72." },
    p_rkef: { n: "RKEF (rotary kiln–electric furnace)", t: "kiln ±800–1.000 °C → tanur listrik ±1.500–1.600 °C", d: "Bijih laterit dikeringkan, lalu di rotary kiln dikalsinasi dan direduksi sebagian dengan batubara. Kalsin panas langsung dimasukkan ke tanur listrik; feronikel/NPI cair dan terak dipisahkan.", why: "Bijih laterit berkadar Ni rendah (1–3 %) dan basah; panas kiln menghemat listrik tanur.", out: "Kadar Ni produk menentukan pos: C > 2 % dan Ni serta unsur lain dalam batas besi pig (total ≤ 10 %) → 7201.50; Ni > 10 % dan hanya Ni yang lewat batas → 7202.60; belerang ≥ 0,5 % dan belum dimurnikan → 7501.20." },
    p_mor: { n: "Pemurnian oksigen (dekarburisasi)", t: "±1.600–1.750 °C · hembusan O2", d: "Oksigen dihembuskan ke paduan karbon tinggi yang masih cair (mis. proses MOR untuk FeMn) sehingga karbon terbakar menjadi CO.", why: "Membuat kelas karbon sedang tanpa harus melebur ulang dari bijih.", out: "Karbon turun melewati batas subpos: FeMn 2 % (7202.11 → 7202.19), FeCr 4 % (7202.41 → 7202.49). Pos tetap 72.02." },
    p_silikoterm: { n: "Reduksi silikotermik", t: "±1.600–1.700 °C · Si sebagai reduktor", d: "Paduan kaya silikon (silikomangan, silikokromium) cair mereaksikan MnO atau Cr2O3 dari bijih dan kapur di tanur busur rafinasi. Silikon menjadi SiO2 di terak, mangan/kromium masuk ke logam.", why: "Satu-satunya jalan ekonomis membuat FeMn dan FeCr berkarbon sangat rendah; karbon tidak dipakai sama sekali.", out: "Tetap 72.02; berpindah ke subpos karbon rendah (7202.19, 7202.49)." },
    p_alumino: { n: "Reduksi aluminotermik", t: "±2.100–2.500 °C dari panas reaksi sendiri", d: "Oksida logam dicampur bubuk aluminium (dan kadang ferosilikon serta oksida besi) di bejana berlapis refraktori, lalu dinyalakan. Reaksinya sangat eksotermik sehingga semuanya mencair; logam turun ke dasar, terak alumina di atas.", why: "Dapat mereduksi oksida yang sulit direduksi karbon dan menghasilkan paduan rendah karbon tanpa tanur listrik.", out: "Oksida (Bab 26/28) → paduan fero (7202.70, 7202.92, 7202.93, 7202.99) atau logam (Bab 81)." },
    p_induksi: { n: "Peleburan induksi", t: "±1.600 °C · tanpa reduksi", d: "Skrap logam (mis. titanium) dan besi atau baja dilebur bersama dalam tanur induksi, lalu dicor.", why: "Cara cepat membuat paduan dari logam yang sudah tereduksi, tanpa reaksi reduksi.", out: "Skrap (Bab 72/81) → paduan fero (72.02) bila komposisinya memenuhi Catatan 1(c)." },
    p_elektrolisis: { n: "Elektrolisis mangan", t: "±35–40 °C, larutan sulfat", d: "Bijih mangan dilarutkan dalam asam sulfat, dimurnikan, lalu dialiri listrik; mangan murni mengendap di katoda baja tahan karat dan dikelupas.", why: "Menghasilkan mangan sangat murni tanpa besi dan karbon.", out: "Bijih → mangan logam 8111.00.90 (bukan paduan fero karena Fe < 4 %)." },
    p_panggang: { n: "Pemanggangan oksidatif", t: "±600–700 °C · udara", d: "Konsentrat molibdenit (MoS2) dipanggang di tungku bertingkat sehingga belerang terbakar menjadi SO2 dan tersisa MoO3 teknis.", why: "Belerang harus dibuang sebelum reduksi; MoO3 mudah direduksi silikon dan aluminium.", out: "2613.90.00 → 2613.10.00 (tetap bijih/konsentrat dipanggang)." },
    p_mg: { n: "Pelarutan magnesium", t: "±1.400–1.500 °C", d: "Magnesium batangan dimasukkan ke ferosilikon cair (kadang dengan kalsium dan logam tanah jarang), lalu dicor tipis dan dipecah.", why: "Magnesium murni terlalu ganas di besi cair; di dalam FeSi reaksinya lebih tenang.", out: "Tetap 72.02; subpos ditentukan Catatan Subpos 2 (Mg dihitung bila > 10 %)." },
    p_acheson: { n: "Tanur Acheson", t: "±2.000–2.500 °C · tahanan listrik", d: "Campuran pasir silika dan kokas dipanaskan dengan arus listrik melalui inti grafit; terbentuk kristal silikon karbida.", why: "SiC tidak bisa dilebur; harus dibentuk dalam keadaan padat pada suhu sangat tinggi.", out: "Terbentuk senyawa kimia → 2849.20.00." },
    p_atomisasi: { n: "Atomisasi / penggilingan", t: "logam cair disemprot gas/air, atau digiling dingin", d: "Ferosilikon cair disemprot sehingga membeku menjadi butir bulat, atau bongkahnya digiling sampai halus.", why: "Butir bulat tahan aus dan mudah dipulihkan dengan magnet di sirkuit media berat.", out: "Bentuk berubah, pos tetap 72.02 (EN 72.02 dan EN 72.05)." },
    p_briket: { n: "Briketisasi halus", t: "suhu ruang · pengikat", d: "Butiran halus sisa pemecahan dicampur pengikat dan dipres menjadi briket, silinder, atau lempeng tipis.", why: "Halus mudah terbang dan hilang terbawa terak; briket lebih mudah ditangani.", out: "EN 72.02: diaglomerasi dengan pengikat tetap 72.02." },
    p_sulfidasi: { n: "Sulfidasi & konverter matte", t: "±1.300–1.500 °C · belerang + O2", d: "Belerang ditambahkan ke NPI/feronikel cair sehingga terbentuk sulfida nikel-besi; di konverter oksigen dihembuskan untuk mengoksidasi besi ke terak sampai tersisa matte kaya nikel.", why: "Mengubah nikel kelas 2 (untuk baja) menjadi bahan nikel kelas 1 dan nikel sulfat baterai.", out: "72.02 → 7501.10.00 (mate nikel)." },
    p_rafinasi_ni: { n: "Pemurnian feronikel", t: "ladle + konverter asam + konverter basa", d: "Feronikel kasar didesulfurisasi dengan soda di ladle (belerang turun ±50–60 %), lalu dihembus oksigen di konverter berlapis asam untuk membuang Si dan Cr, kemudian di konverter berlapis basa untuk membuang fosfor.", why: "Belerang dan fosfor merusak baja; pabrik baja hanya menerima feronikel yang bersih.", out: "7501.20.00 (feronikel kasar) → 7202.60.00 (feronikel murni)." },
    p_elektrorefining: { n: "Pemurnian nikel", t: "pelindian + elektrolisis", d: "Matte dilarutkan, nikelnya dipisahkan dari kobalt dan tembaga, lalu diendapkan di katoda atau dikristalkan menjadi nikel sulfat.", why: "Menghasilkan nikel murni untuk superalloy, pelapisan, dan baterai.", out: "7501.10.00 → 7502.10.00 (atau 2833.24 bila nikel sulfat)." },
    p_aod: { n: "Pembuatan baja tahan karat (EAF–AOD)", t: "±1.600–1.700 °C · O2 + argon", d: "NPI/feronikel, FeCr karbon tinggi, dan skrap dilebur di tanur busur listrik, lalu karbonnya dibakar di konverter AOD dengan campuran oksigen-argon agar kromium tidak ikut teroksidasi; baja dicor kontinu menjadi slab.", why: "AOD membuat FeCr karbon tinggi yang murah bisa dipakai untuk baja tahan karat karbon rendah.", out: "Paduan fero (72.02) → baja tahan karat (Sub-Bab III Bab 72, mis. 7218.91.00)." },
    p_baja: { n: "Pembuatan baja & penambahan paduan", t: "±1.600 °C · ladle", d: "Paduan fero dimasukkan ke tanur atau ladle baja untuk mengikat oksigen (deoksidasi), mengikat belerang, dan menambah unsur paduan; baja lalu dicor kontinu.", why: "Hampir semua baja memerlukan Mn dan Si; baja paduan memerlukan Cr, Ni, Mo, V, Nb, Ti, B.", out: "Paduan fero larut dalam baja → produk baja (72.06–72.29) menurut komposisi dan bentuknya." },
    p_granulasi: { n: "Penanganan terak", t: "pendinginan udara atau semprotan air", d: "Terak cair dibiarkan membeku di udara (bongkahan) atau disemprot air sehingga menjadi butiran seperti pasir.", why: "Terak bisa dimanfaatkan sebagai agregat dan bahan semen; logam yang terperangkap bisa dipulihkan dengan magnet.", out: "Terak tidak berbutir 2619.00.00; terak butiran 2618.00.00 (analisis penyusun)." }
  };

  /* ---------------- alur pohon industri per klaster ----------------
     "@proses" = kotak proses ("#x" bila proses yang sama dipakai lagi), "!teks" = sumber alam */
  const flows = {
    bahan: [
      ["!Tambang mangan", "bijih_mn"], ["!Tambang kromit", "bijih_cr"], ["!Tambang nikel laterit", "bijih_ni"], ["!Tambang kuarsit", "kuarsit"], ["!Tambang batu kapur", "kapur"],
      ["!Tambang batubara", "batubara"], ["batubara", "@p_kokas"], ["@p_kokas", "kokas"],
      ["bijih_mn", "@p_sinter"], ["kokas", "@p_sinter"], ["@p_sinter", "sinter_mn"],
      ["!Molibdenit (MoS2)", "@p_panggang"], ["@p_panggang", "mo_konsentrat"],
      ["!Tambang tungsten", "bijih_w"], ["!Tambang piroklor", "bijih_nb"], ["!Terak vanadium", "v2o5"],
      ["!Industri pesawat & kimia", "skrap_ti"], ["!Pabrik & bengkel logam", "skrap"], ["!Smelter aluminium", "aluminium"], ["!Antrasit kalsinasi + pek", "elektroda"]
    ],
    mn: [
      ["bijih_mn", "@p_saf"], ["sinter_mn", "@p_saf"], ["kokas", "@p_saf"], ["kapur", "@p_saf"], ["@p_saf", "femn_hc"], ["@p_saf", "slag_mn"],
      ["slag_mn", "@p_saf#s"], ["kuarsit", "@p_saf#s"], ["bijih_mn", "@p_saf#s"], ["@p_saf#s", "simn"],
      ["femn_hc", "@p_mor"], ["@p_mor", "femn_mc"],
      ["simn", "@p_silikoterm"], ["bijih_mn", "@p_silikoterm"], ["kapur", "@p_silikoterm"], ["@p_silikoterm", "femn_lc"],
      ["bijih_mn", "@p_tiup"], ["kokas", "@p_tiup"], ["@p_tiup", "spiegel"],
      ["bijih_mn", "@p_elektrolisis"], ["@p_elektrolisis", "mn_logam"],
      ["simn", "@p_briket"], ["@p_briket", "briket_simn"],
      ["femn_hc", "@p_baja"], ["simn", "@p_baja"], ["@p_baja", "billet"]
    ],
    si: [
      ["kuarsit", "@p_saf"], ["kokas", "@p_saf"], ["batubara", "@p_saf"], ["skrap", "@p_saf"], ["@p_saf", "fesi75"], ["@p_saf", "fesi90"], ["@p_saf", "fesi45"], ["@p_saf", "mikrosilika"],
      ["kuarsit", "@p_saf#si"], ["batubara", "@p_saf#si"], ["@p_saf#si", "si_logam"],
      ["fesi45", "@p_atomisasi"], ["@p_atomisasi", "fesi15"],
      ["fesi45", "@p_mg"], ["!Magnesium logam", "@p_mg"], ["@p_mg", "fesimg"],
      ["kuarsit", "@p_saf#ca"], ["kapur", "@p_saf#ca"], ["@p_saf#ca", "casi"], ["@p_saf#ca", "ca_silisida"],
      ["kuarsit", "@p_acheson"], ["kokas", "@p_acheson"], ["@p_acheson", "sic"],
      ["fesi75", "@p_baja"], ["@p_baja", "billet"]
    ],
    cr: [
      ["bijih_cr", "@p_saf"], ["kokas", "@p_saf"], ["kuarsit", "@p_saf"], ["@p_saf", "fecr_hc"], ["@p_saf", "charge_chrome"],
      ["fecr_hc", "@p_saf#sc"], ["kuarsit", "@p_saf#sc"], ["@p_saf#sc", "fesicr"],
      ["fesicr", "@p_silikoterm"], ["bijih_cr", "@p_silikoterm"], ["kapur", "@p_silikoterm"], ["@p_silikoterm", "fecr_lc"],
      ["fecr_hc", "@p_mor"], ["@p_mor", "fecr_mc"],
      ["!Kromium oksida (Cr2O3)", "@p_alumino"], ["aluminium", "@p_alumino"], ["@p_alumino", "cr_logam"],
      ["charge_chrome", "@p_aod"], ["fecr_hc", "@p_aod"], ["@p_aod", "stainless"]
    ],
    ni: [
      ["bijih_ni", "@p_rkef"], ["batubara", "@p_rkef"], ["@p_rkef", "npi_rkef"], ["@p_rkef", "feni_kasar"], ["@p_rkef", "ni_slag"],
      ["bijih_ni", "@p_tiup"], ["kokas", "@p_tiup"], ["@p_tiup", "npi_bf"],
      ["feni_kasar", "@p_rafinasi_ni"], ["@p_rafinasi_ni", "feni"],
      ["npi_rkef", "@p_sulfidasi"], ["@p_sulfidasi", "matte"], ["matte", "@p_elektrorefining"], ["@p_elektrorefining", "ni_logam"],
      ["npi_rkef", "@p_aod"], ["npi_bf", "@p_aod"], ["feni", "@p_aod"], ["fecr_hc", "@p_aod"], ["skrap", "@p_aod"], ["@p_aod", "stainless"]
    ],
    khusus: [
      ["mo_konsentrat", "@p_alumino"], ["fesi75", "@p_alumino"], ["aluminium", "@p_alumino"], ["@p_alumino", "femo"],
      ["v2o5", "@p_alumino#v"], ["aluminium", "@p_alumino#v"], ["@p_alumino#v", "fev"],
      ["bijih_nb", "@p_alumino#nb"], ["aluminium", "@p_alumino#nb"], ["@p_alumino#nb", "fenb"],
      ["!Asam borat / B2O3", "@p_alumino#b"], ["aluminium", "@p_alumino#b"], ["@p_alumino#b", "feb"],
      ["bijih_w", "@p_saf"], ["fesi75", "@p_saf"], ["@p_saf", "few"],
      ["!Fosforit (tanur fosfor)", "@p_saf#p"], ["@p_saf#p", "fep"],
      ["skrap_ti", "@p_induksi"], ["skrap", "@p_induksi"], ["@p_induksi", "feti"],
      ["aluminium", "@p_induksi#al"], ["skrap", "@p_induksi#al"], ["@p_induksi#al", "feal"],
      ["!Misch metal (serium)", "@p_induksi#ce"], ["@p_induksi#ce", "fecerium"],
      ["femo", "@p_baja"], ["fev", "@p_baja"], ["fenb", "@p_baja"], ["feti", "@p_baja"], ["feb", "@p_baja"], ["@p_baja", "baja_paduan"]
    ],
    samping: [
      ["bijih_mn", "@p_saf"], ["@p_saf", "femn_hc"], ["@p_saf", "slag_mn"], ["slag_mn", "@p_saf#s"], ["@p_saf#s", "simn"],
      ["kuarsit", "@p_saf#si"], ["@p_saf#si", "fesi75"], ["@p_saf#si", "mikrosilika"],
      ["bijih_ni", "@p_rkef"], ["@p_rkef", "npi_rkef"], ["@p_rkef", "ni_slag"], ["ni_slag", "@p_granulasi"], ["@p_granulasi", "ni_slag_gran"],
      ["femn_hc", "@p_baja"], ["simn", "@p_baja"], ["fesi75", "@p_baja"], ["@p_baja", "billet"],
      ["femo", "@p_baja#p"], ["fev", "@p_baja#p"], ["@p_baja#p", "baja_paduan"],
      ["npi_rkef", "@p_aod"], ["fecr_hc", "@p_aod"], ["@p_aod", "stainless"]
    ]
  };

  /* ---------------- Kamus HS (BTKI 2022, uraian diringkas) ---------------- */
  const hsDict = {
    "25": "Garam; belerang; tanah dan batu; bahan plester, kapur dan semen",
    "25.06": "Kuarsa (selain pasir alam); kuarsit",
    "2506.10.00": "Kuarsa",
    "2506.20.00": "Kuarsit",
    "25.21": "Fluks batu kapur; batu kapur untuk pembuatan kapur atau semen",
    "2521.00.00": "Fluks batu kapur; batu kapur dan batu mengandung kapur lainnya",
    "25.22": "Kapur tohor, kapur kembang dan kapur hidrolis",
    "2522.10.00": "Kapur tohor",
    "26": "Bijih, terak dan abu",
    "26.02": "Bijih mangan dan konsentratnya (termasuk bijih mangan mengandung besi dengan Mn ≥ 20 % berat kering)",
    "2602.00.00": "Bijih mangan dan konsentratnya, termasuk bijih mangan mengandung besi dengan Mn 20 % atau lebih",
    "26.04": "Bijih nikel dan konsentratnya",
    "2604.00.00": "Bijih nikel dan konsentratnya",
    "26.10": "Bijih kromium dan konsentratnya",
    "2610.00.00": "Bijih kromium dan konsentratnya",
    "26.11": "Bijih tungsten dan konsentratnya",
    "2611.00.00": "Bijih tungsten dan konsentratnya",
    "26.13": "Bijih molibdenum dan konsentratnya",
    "2613.10.00": "Bijih molibdenum dan konsentratnya, digongseng (dipanggang)",
    "2613.90.00": "Bijih molibdenum dan konsentratnya, lain-lain",
    "26.15": "Bijih niobium, tantalum, vanadium atau zirkonium dan konsentratnya",
    "2615.90.00": "Bijih niobium, tantalum, vanadium dan konsentratnya (selain zirkonium)",
    "26.18": "Terak butiran (pasir terak) dari industri pembuatan besi atau baja",
    "2618.00.00": "Terak butiran (pasir terak) dari industri pembuatan besi atau baja",
    "26.19": "Terak, sampah (selain terak butiran), kerak logam dan sisa lainnya dari pembuatan besi atau baja",
    "2619.00.00": "Terak, sampah (selain terak butiran), kerak logam dan sisa lainnya dari pembuatan besi atau baja",
    "27": "Bahan bakar mineral, minyak mineral dan produk penyulingannya",
    "27.01": "Batu bara; briket, ovoid dan bahan bakar padat semacam itu dari batu bara",
    "2701.12.10": "Batu bara bitumen: coking coal",
    "2701.12.90": "Batu bara bitumen: lain-lain",
    "27.04": "Kokas dan semikokas dari batu bara, lignit atau gambut; retort carbon",
    "2704.00.10": "Kokas dan semikokas dari batu bara",
    "28": "Bahan kimia anorganik",
    "28.04": "Hidrogen, gas mulia dan bukan logam lainnya",
    "2804.61.00": "Silikon mengandung tidak kurang dari 99,99 % silikon",
    "2804.69.00": "Silikon, lain-lain",
    "28.11": "Asam anorganik lainnya dan senyawa oksigen anorganik lainnya dari bukan logam",
    "2811.22": "Silikon dioksida",
    "2811.22.10": "Silikon dioksida dalam bentuk bubuk",
    "2811.22.90": "Silikon dioksida, lain-lain",
    "28.25": "Hidrazin dan hidroksilamin; basa anorganik lainnya; oksida, hidroksida dan peroksida logam lainnya",
    "2825.30.00": "Vanadium oksida dan vanadium hidroksida",
    "2825.70.00": "Molibdenum oksida dan molibdenum hidroksida",
    "28.49": "Karbida",
    "2849.20.00": "Karbida dari silikon",
    "28.50": "Hidrida, nitrida, azida, silisida dan borida",
    "2850.00.00": "Hidrida, nitrida, azida, silisida dan borida (selain yang juga karbida pos 28.49)",
    "36": "Bahan peledak; produk piroteknik; korek api; paduan piroforik",
    "36.06": "Fero-serium dan paduan piroforik lainnya dalam segala bentuk; barang dari bahan yang dapat menyala",
    "3606.90.30": "Fero-serium dan paduan piroforik lainnya dalam segala bentuk",
    "38": "Berbagai produk kimia",
    "38.01": "Grafit artifisial; grafit koloidal; pasta mengandung karbon untuk elektroda",
    "3801.30.00": "Pasta mengandung karbon untuk elektroda dan pasta semacam itu untuk lapisan tanur",
    "72": "Besi dan baja",
    "72.01": "Besi pig dan besi cermin (spiegeleisen) dalam bentuk pig, blok atau bentuk asal lainnya",
    "7201.10.00": "Besi pig bukan paduan mengandung fosfor 0,5 % atau kurang",
    "7201.20.00": "Besi pig bukan paduan mengandung fosfor lebih dari 0,5 %",
    "7201.50.00": "Besi pig paduan; besi cermin (spiegeleisen)",
    "72.02": "Paduan fero",
    "7202.1": "Fero-mangan",
    "7202.11.00": "Fero-mangan mengandung karbon lebih dari 2 %",
    "7202.19.00": "Fero-mangan, lain-lain (karbon 2 % atau kurang)",
    "7202.2": "Fero-silikon",
    "7202.21.00": "Fero-silikon mengandung silikon lebih dari 55 %",
    "7202.29.00": "Fero-silikon, lain-lain (silikon 55 % atau kurang)",
    "7202.30.00": "Fero-silikon-mangan",
    "7202.4": "Fero-kromium",
    "7202.41.00": "Fero-kromium mengandung karbon lebih dari 4 %",
    "7202.49.00": "Fero-kromium, lain-lain (karbon 4 % atau kurang)",
    "7202.50.00": "Fero-silikon-kromium",
    "7202.60.00": "Fero-nikel",
    "7202.70.00": "Fero-molibdenum",
    "7202.80.00": "Fero-tungsten dan fero-silikon-tungsten",
    "7202.9": "Paduan fero lain-lain",
    "7202.91.00": "Fero-titanium dan fero-silikon-titanium",
    "7202.92.00": "Fero-vanadium",
    "7202.93.00": "Fero-niobium",
    "7202.99.00": "Paduan fero lain-lain",
    "72.03": "Produk fero hasil reduksi langsung bijih besi dan produk besi spon lainnya; besi ≥ 99,94 %",
    "7203.10.00": "Produk besi yang diperoleh dengan reduksi langsung dari bijih besi",
    "72.04": "Sisa dan skrap fero; ingot hasil peleburan kembali skrap besi atau baja",
    "7204.41.00": "Skrap bentuk gram, serutan, kepingan, sisa gilingan, kikiran, potongan",
    "7204.49.00": "Sisa dan skrap besi atau baja lainnya",
    "7204.50.00": "Ingot hasil peleburan kembali skrap",
    "72.05": "Butir dan bubuk, dari besi pig, besi cermin (spiegeleisen), besi atau baja (paduan fero tidak termasuk di sini)",
    "72.07": "Produk setengah jadi dari besi atau baja bukan paduan",
    "7207.11.00": "Setengah jadi baja bukan paduan, C < 0,25 %, penampang empat persegi panjang (termasuk bujur sangkar), lebar kurang dari 2× tebal",
    "72.18": "Baja stainless berbentuk ingot atau bentuk asal lainnya; produk setengah jadi dari baja stainless",
    "7218.91.00": "Setengah jadi baja stainless, penampang empat persegi panjang (selain bujur sangkar)",
    "72.24": "Baja paduan lainnya dalam bentuk ingot atau bentuk asal lainnya; produk setengah jadi",
    "7224.10.00": "Baja paduan lainnya: ingot dan bentuk asal lainnya",
    "74": "Tembaga dan barang daripadanya",
    "74.03": "Tembaga dimurnikan dan paduan tembaga, tidak ditempa",
    "7403.29.00": "Paduan tembaga lainnya (selain paduan utama dari pos 74.05)",
    "74.05": "Paduan utama (master alloy) dari tembaga",
    "7405.00.00": "Paduan utama dari tembaga",
    "75": "Nikel dan barang daripadanya",
    "75.01": "Mate nikel, sinter oksida nikel dan produk antara lainnya dari metalurgi nikel",
    "7501.10.00": "Mate nikel",
    "7501.20.00": "Sinter oksida nikel dan produk antara lainnya dari metalurgi nikel",
    "75.02": "Nikel tidak ditempa",
    "7502.10.00": "Nikel, bukan paduan",
    "7502.20.00": "Paduan nikel",
    "76": "Aluminium dan barang daripadanya",
    "76.01": "Aluminium tidak ditempa",
    "7601.10.00": "Aluminium, bukan paduan",
    "7601.20.00": "Paduan aluminium",
    "81": "Logam tidak mulia lainnya; sermet; barang daripadanya",
    "81.01": "Tungsten (wolfram) dan barang daripadanya",
    "8101.94.00": "Tungsten tidak ditempa",
    "81.02": "Molibdenum dan barang daripadanya",
    "8102.94.00": "Molibdenum tidak ditempa",
    "81.04": "Magnesium dan barang daripadanya",
    "8104.19.00": "Magnesium tidak ditempa, lain-lain (termasuk paduan)",
    "81.05": "Mate kobalt dan produk antara; kobalt",
    "8105.20.10": "Kobalt tidak ditempa",
    "81.08": "Titanium dan barang daripadanya",
    "8108.20.00": "Titanium tidak ditempa; bubuk",
    "8108.30.00": "Sisa dan skrap titanium",
    "81.09": "Zirkonium dan barang daripadanya",
    "8109.29.00": "Zirkonium tidak ditempa; bubuk, lain-lain",
    "81.11": "Mangan dan barang daripadanya, termasuk sisa dan skrap",
    "8111.00.10": "Mangan: sisa dan skrap",
    "8111.00.90": "Mangan: lain-lain (termasuk mangan tidak ditempa)",
    "81.12": "Berilium, kromium, hafnium, renium, talium, kadmium, germanium, vanadium, galium, indium, niobium",
    "8112.21.00": "Kromium tidak ditempa; bubuk",
    "8112.92.00": "Logam lain pos 81.12 (mis. vanadium, niobium) tidak ditempa; sisa dan skrap; bubuk"
  };

  /* ---------------- glosarium ----------------
     t istilah, a nama lain (dipisah |), c kategori, d definisi */
  const glos = [
    // dasar
    ["Paduan fero", "ferroalloy|ferro-alloy|ferroalloys|paduan besi", "Dasar", "Paduan besi dengan satu atau lebih unsur dalam kadar tinggi (Mn, Si, Cr, Ni, Mo, V, dll.) yang dipakai sebagai bahan tambahan pembuatan baja dan paduan lain, atau sebagai deoksidator dan desulfurisator. Definisi hukumnya ada di Catatan 1(c) Bab 72; di Catatan 5 Bagian XV BTKI menyebutnya 'paduan besi'."],
    ["Besi pig", "pig iron|besi kasar", "Dasar", "Istilah BTKI untuk pig iron. Paduan besi karbon yang tidak digunakan sebagai bahan yang dapat ditempa, C > 2 %, dengan unsur lain dalam batas Catatan 1(a) Bab 72 (Cr ≤ 10 %, Mn ≤ 6 %, P ≤ 3 %, Si ≤ 8 %, unsur lain total ≤ 10 %)."],
    ["Besi pig paduan", "alloy pig iron", "Dasar", "Besi pig yang mengandung Cr > 0,2 %, Cu > 0,3 %, Ni > 0,3 %, atau Al/Mo/Ti/W/V > 0,1 % (Catatan Subpos 1(a) Bab 72). Pos tarifnya 7201.50.00."],
    ["Besi cermin", "spiegeleisen", "Dasar", "Paduan besi karbon dengan Mn lebih dari 6 % tetapi tidak lebih dari 30 % yang selain itu memenuhi syarat besi pig (Catatan 1(b) Bab 72). Bukan besi pig karena Mn > 6 %, tetapi masuk pos yang sama (7201.50). Patahannya berkilau."],
    ["Paduan besi karbon", "paduan besi-karbon|iron-carbon alloy|iron-carbon alloys", "Dasar", "Paduan besi dengan karbon sebagai unsur pembentuk utama. Catatan 1(a) dan 1(b) Bab 72 memakai frasa ini untuk besi pig dan besi cermin (C > 2 %); keduanya bukan paduan fero."],
    ["Baja", "steel", "Dasar", "Bahan mengandung besi (selain pos 72.03) yang dapat digunakan sebagai bahan yang dapat ditempa dan mengandung karbon 2 % atau kurang (Catatan 1(d) Bab 72). Tipe tertentu dalam bentuk tuangan tetap baja walau tidak dapat ditempa; baja kromium boleh berkarbon lebih tinggi."],
    ["Baja tahan karat", "stainless steel|baja stainless|stainless", "Dasar", "Di BTKI disebut 'baja stainless'. Baja paduan dengan C ≤ 1,2 % dan Cr ≥ 10,5 % menurut berat, dengan atau tanpa unsur lain (Catatan 1(e) Bab 72); pos 72.18–72.23."],
    ["Unsur pemimpin", "leading element|unsur utama", "Dasar", "Unsur yang menjadi alasan paduan fero dibuat, mis. Mn pada FeMn atau Cr pada FeCr. Kadarnya menentukan mutu dan harga."],
    ["Unsur lainnya", "other elements", "HS", "Dalam Catatan 1(c) Bab 72: semua unsur selain besi, karbon, Cr, Mn, P, dan Si. Bila Fe ≥ 4 % dan syarat bentuk serta penggunaan terpenuhi, jumlahnya > 10 % sudah cukup menjadikan barang paduan fero; untuk Catatan Subpos 2, masing-masing harus > 10 % agar dihitung."],
    ["Deoksidator", "deoksidasi|deoxidiser|de-oxidant", "Dasar", "Bahan yang mengikat oksigen terlarut di baja cair (mis. Si, Mn, Al, Ca) agar baja tidak berpori dan bersih dari oksida."],
    ["Desulfurisator", "desulfurisasi|de-sulphurising", "Dasar", "Bahan yang mengikat belerang di logam cair, mis. kalsium atau magnesium."],
    ["Nodulariser", "nodulator|nodularisasi", "Dasar", "Bahan (umumnya FeSiMg) yang membuat grafit di besi tuang berbentuk bulat sehingga besi menjadi ulet."],
    ["Dapat ditempa secara berguna", "usefully malleable|mampu tempa", "HS", "Terjemahan 'usefully malleable'; BTKI menulisnya 'digunakan sebagai bahan yang dapat ditempa'. Artinya dapat dibentuk dengan ditempa, dicanai, atau ditarik untuk keperluan industri. Besi pig dan paduan fero umumnya tidak; baja dapat, kecuali tipe tertentu dalam bentuk tuangan."],
    ["Bentuk asal", "primary form|pig|blok|bongkah", "HS", "Istilah BTKI untuk primary forms: pig, blok, bongkah, dan bentuk kasar semacam itu hasil peleburan. Catatan 1(c) Bab 72 menyebut bentuk asal ini bersama bentuk hasil penuangan kontinyu, butir, dan bubuk (diaglomerasi maupun tidak). Paduan yang sudah dibentuk menjadi barang tidak memenuhi definisi paduan fero."],
    ["Bubuk", "powder", "HS", "Catatan 8(b) Bagian XV: produk yang 90 % atau lebih menurut berat lolos ayakan dengan ukuran lubang 1 mm."],
    ["Butir", "granules|granul", "HS", "Catatan 1(h) Bab 72: produk yang kurang dari 90 % menurut berat lolos ayakan 1 mm dan 90 % atau lebih lolos ayakan 5 mm. Potongan yang lebih kasar (mis. 10–50 mm) adalah bongkah, bukan butir."],
    ["Logam tidak mulia", "base metal|base metals", "HS", "Catatan 3 Bagian XV: besi dan baja, tembaga, nikel, aluminium, timbal, seng, timah, tungsten, molibdenum, tantalum, magnesium, kobalt, bismut, kadmium, titanium, zirkonium, antimon, mangan, berilium, kromium, germanium, vanadium, galium, hafnium, indium, niobium, renium, talium."],
    ["Paduan utama", "master alloy|ligatur", "Dasar", "Istilah BTKI untuk master alloy: paduan kaya satu unsur yang ditambahkan ke logam lain (mis. Al-Ti, Cu-P). Hanya paduan utama tembaga yang didefinisikan (Catatan 1(c) Bab 74: Cu > 10 % bersama unsur lain, tidak digunakan sebagai bahan yang dapat ditempa, dipakai dalam metalurgi logam tidak mengandung besi) dan punya pos sendiri 74.05; tembaga fosfida dengan P > 15 % masuk 28.53. Paduan utama logam lain mengikuti Catatan 5 Bagian XV."],
    ["Sermet", "cermet", "HS", "Produk berisi kombinasi heterogen mikroskopis komponen metalik dan komponen keramik, termasuk karbida logam disinter (Catatan 4 Bagian XV); pos 81.13."],
    // HS
    ["KUMHS", "Ketentuan Umum Menginterpretasi HS|GIR", "HS", "Ketentuan Umum Menginterpretasi Harmonized System: enam aturan dasar klasifikasi. KUMHS 1: teks pos dan catatan; KUMHS 6: subpos dengan teks subpos dan catatan subpos."],
    ["Catatan Subpos 2 Bab 72", "Catatan Subpos 2|Subheading Note 2|biner|terner|kuaterner", "HS", "Untuk subpos 72.02: paduan fero dianggap biner (BTKI: 'pasangan') dan masuk subpos yang relevan, bila ada, bila hanya satu unsur paduannya melebihi persentase minimum Catatan 1(c); dengan analogi dianggap terner atau kuaterner (BTKI: 'bersusun tiga atau empat') bila dua atau tiga unsur melebihinya. 'Unsur lainnya' yang tidak dirinci di Catatan 1(c) masing-masing harus melebihi 10 % menurut berat."],
    ["Catatan 1(a) Bab 72", "Catatan 1(a)|Note 1(a)", "HS", "Definisi besi pig: paduan besi karbon yang tidak digunakan sebagai bahan yang dapat ditempa, mengandung karbon lebih dari 2 % menurut berat, dan boleh mengandung satu atau lebih unsur lain dengan batas: kromium tidak lebih dari 10 %, mangan tidak lebih dari 6 %, fosfor tidak lebih dari 3 %, silikon tidak lebih dari 8 %, dan unsur lainnya jumlah total tidak lebih dari 10 %. Pos 72.01."],
    ["Catatan 1(b) Bab 72", "Catatan 1(b)|Note 1(b)", "HS", "Definisi besi cermin (spiegeleisen): paduan besi karbon yang mengandung mangan lebih dari 6 % tetapi tidak lebih dari 30 % menurut berat dan selain itu sesuai dengan spesifikasi besi pig di Catatan 1(a). Pos 72.01, subpos 7201.50."],
    ["Catatan 1(c) Bab 72", "Catatan 1(c)|Note 1(c)", "HS", "Definisi paduan fero: paduan dalam bentuk pig, blok, bongkah atau bentuk asal semacam itu, bentuk hasil penuangan kontinyu, dan juga bentuk butir atau bubuk (diaglomerasi maupun tidak); biasanya digunakan sebagai tambahan dalam pembuatan paduan lain atau sebagai de-oksidan, de-sulfurisasi, atau keperluan semacam itu dalam metalurgi besi; umumnya tidak digunakan sebagai bahan yang dapat ditempa; mengandung besi 4 % atau lebih menurut berat dan satu atau lebih dari: kromium lebih dari 10 %, mangan lebih dari 30 %, fosfor lebih dari 3 %, silikon lebih dari 8 %, atau unsur lainnya jumlah total lebih dari 10 % (tidak termasuk karbon; tembaga paling banyak 10 %). Pos 72.02."],
    ["Catatan 1(d) Bab 72", "Catatan 1(d)|Note 1(d)", "HS", "Definisi baja: bahan mengandung besi selain yang dimaksud dalam pos 72.03 yang dapat digunakan sebagai bahan yang dapat ditempa dan mengandung karbon 2 % atau kurang menurut berat. Tipe tertentu yang dihasilkan dalam bentuk tuangan dikecualikan dari syarat dapat ditempa (tetap baja). Baja kromium boleh mengandung karbon lebih tinggi."],
    ["Catatan 1(e) Bab 72", "Catatan 1(e)|Note 1(e)", "HS", "Definisi baja stainless (istilah BTKI; di situs ini juga disebut baja tahan karat): baja paduan yang mengandung karbon 1,2 % atau kurang dan kromium 10,5 % atau lebih menurut berat, dengan atau tanpa unsur lainnya. Pos 72.18–72.23."],
    ["Catatan 1(f) Bab 72", "Catatan 1(f)|Note 1(f)", "HS", "Definisi baja paduan lainnya: baja yang tidak memenuhi definisi baja stainless dan mengandung satu atau lebih unsur berikut sebanyak atau lebih dari: Al 0,3 %, B 0,0008 %, Cr 0,3 %, Co 0,3 %, Cu 0,4 %, Pb 0,4 %, Mn 1,65 %, Mo 0,08 %, Ni 0,3 %, Nb 0,06 %, Si 0,6 %, Ti 0,05 %, W 0,3 %, V 0,1 %, Zr 0,05 %, atau unsur lainnya 0,1 % masing-masing (kecuali belerang, fosfor, karbon, dan nitrogen). Pos 72.24–72.29."],
    ["Catatan 1(h) Bab 72", "Catatan 1(h)|Note 1(h)", "HS", "Definisi butir (granul): produk yang kurang dari 90 % menurut berat lolos ayakan dengan ukuran lubang 1 mm dan 90 % atau lebih menurut berat lolos ayakan dengan ukuran lubang 5 mm."],
    ["Catatan Subpos 1(a) Bab 72", "Catatan Subpos 1(a)|Catatan Subpos 1|Subheading Note 1(a)", "HS", "Definisi besi pig paduan: besi pig yang mengandung satu atau lebih unsur berikut menurut berat: kromium lebih dari 0,2 %, tembaga lebih dari 0,3 %, nikel lebih dari 0,3 %, atau lebih dari 0,1 % salah satu dari aluminium, molibdenum, titanium, tungsten (wolfram), vanadium. Pos tarifnya 7201.50.00 (bersama besi cermin)."],
    ["Catatan 5 Bagian XV", "Catatan 5(a) Bagian XV|Catatan 5(b) Bagian XV|Note 5 Section XV", "HS", "Pengklasifikasian paduan, selain paduan besi (paduan fero, Bab 72) dan paduan utama (Bab 74): (a) paduan logam tidak mulia diklasifikasikan sebagai paduan dari logam yang beratnya melebihi berat setiap logam lainnya; (b) paduan logam tidak mulia Bagian XV dengan unsur di luar Bagian XV diperlakukan sebagai paduan logam Bagian XV bila berat total logam itu sama dengan atau melebihi berat total unsur lainnya; (c) 'paduan' meliputi campuran bubuk logam yang disinter, campuran heterogen hasil peleburan (selain sermet), dan senyawa intermetalik. Di situs ini dipakai antara lain untuk barang yang bukan paduan fero karena Fe < 4 %."],
    ["Catatan 8(b) Bagian XV", "Note 8(b) Section XV", "HS", "Definisi bubuk: produk yang 90 % atau lebih menurut berat lolos ayakan dengan ukuran lubang 1 mm."],
    ["Pos", "heading", "HS", "Kode 4 digit HS (mis. 72.02)."],
    ["Subpos", "subheading", "HS", "Kode 6 digit HS (mis. 7202.41)."],
    ["Pos tarif", "tariff line|8 digit", "HS", "Kode 8 digit BTKI/AHTN (mis. 7202.41.00)."],
    ["BTKI", "Buku Tarif Kepabeanan Indonesia", "HS", "Daftar kode HS 8 digit Indonesia beserta tarifnya; BTKI 2022 ditetapkan dengan PMK 26/2022 dan perubahannya."],
    ["AHTN", "ASEAN Harmonized Tariff Nomenclature", "HS", "Nomenklatur tarif 8 digit bersama ASEAN yang dipakai BTKI."],
    ["Explanatory Notes", "EN|Catatan Penjelasan", "HS", "Catatan Penjelasan WCO yang menafsirkan cakupan setiap pos HS. Bukan bagian hukum nomenklatur, tetapi rujukan resmi penafsiran."],
    ["SEN", "Supplementary Explanatory Notes", "HS", "Catatan penjelasan tambahan ASEAN untuk pos tarif 8 digit AHTN. Untuk pos 72.02 tidak ada pos tarif nasional sehingga SEN tidak menambah catatan."],
    // unsur
    ["Mangan", "Mn|manganese", "Unsur", "Logam keras dan rapuh. Di baja mengikat belerang (MnS), mendeoksidasi, dan menambah kekuatan. Hampir semua baja memakai mangan."],
    ["Silikon", "Si|silicon", "Unsur", "Unsur bukan logam (metaloid). Deoksidator kuat dan penambah kekuatan serta sifat magnet baja listrik; reduktor proses silikotermik."],
    ["Kromium", "Cr|chromium|krom", "Unsur", "Logam yang membentuk lapisan oksida pelindung. Baja paduan dengan Cr ≥ 10,5 % dan C ≤ 1,2 % adalah baja stainless (Catatan 1(e) Bab 72)."],
    ["Nikel", "Ni|nickel", "Unsur", "Logam yang menstabilkan struktur austenit pada baja tahan karat seri 300 sehingga ulet dan tidak magnetik."],
    ["Molibdenum", "Mo|molybdenum", "Unsur", "Menambah ketahanan korosi sumuran dan kekuatan pada suhu tinggi."],
    ["Tungsten", "W|wolfram", "Unsur", "Logam dengan titik lebur tertinggi; membentuk karbida keras di baja kecepatan tinggi."],
    ["Vanadium", "V", "Unsur", "Membentuk karbida/nitrida halus yang menghaluskan butir dan menaikkan kekuatan baja HSLA."],
    ["Niobium", "Nb|columbium|kolumbium", "Unsur", "Mikropaduan baja HSLA; kadar 0,02–0,05 % sudah menaikkan kekuatan secara nyata."],
    ["Titanium", "Ti", "Unsur", "Mengikat nitrogen dan karbon; deoksidator dan penstabil baja tahan karat."],
    ["Boron", "B", "Unsur", "Kadar sangat kecil (puluhan ppm) sudah menaikkan kemampukerasan baja."],
    ["Fosfor", "P|phosphorus", "Unsur", "Umumnya pengotor yang membuat baja getas; sengaja ditambahkan pada baja tahan cuaca. Batas 3 % membedakan besi pig dan paduan fero."],
    ["Karbon", "C|carbon", "Unsur", "Unsur pengeras utama baja. Dalam paduan fero berasal dari reduktor; batas 2 % (FeMn) dan 4 % (FeCr) membagi subpos. Karbon tidak dihitung sebagai 'unsur lainnya'."],
    ["Belerang", "S|sulphur|sulfur", "Unsur", "Pengotor yang membuat baja getas panas. Pada feronikel, belerang 0,5 % atau lebih menjadi tanda produk kasar (EN 75.01)."],
    ["Magnesium", "Mg", "Unsur", "Logam ringan yang sangat reaktif; dipakai untuk nodularisasi besi tuang dan desulfurisasi."],
    ["Kalsium", "Ca", "Unsur", "Logam alkali tanah (pos 28.05) yang mengikat oksigen dan belerang serta mengubah bentuk inklusi di baja."],
    ["Aluminium", "Al", "Unsur", "Deoksidator terkuat yang umum; reduktor proses aluminotermik."],
    // proses & alat
    ["Tanur busur terendam", "submerged arc furnace|SAF|tanur busur listrik terendam|tungku busur terendam|tanur busur rendam", "Tanur & alat", "Tanur listrik yang elektrodanya terbenam di dalam muatan; panas timbul dari busur dan tahanan muatan. Sebagian besar tonase paduan fero (Mn, Si, Cr, Ni) dibuat di sini."],
    ["Elektroda Söderberg", "elektroda swapanggang|self-baking electrode", "Tanur & alat", "Elektroda karbon yang dibentuk dari pasta di dalam selongsong baja dan terpanggang sendiri oleh panas tanur."],
    ["Rotary kiln", "tanur putar|kiln", "Tanur & alat", "Silinder baja berlapis refraktori yang berputar miring untuk mengeringkan, mengkalsinasi, dan mereduksi sebagian bijih."],
    ["RKEF", "rotary kiln-electric furnace|rotary kiln–electric furnace", "Proses", "Rangkaian rotary kiln dan tanur listrik untuk melebur bijih nikel laterit menjadi feronikel atau NPI."],
    ["HPAL", "high pressure acid leaching|pelindian asam tekanan tinggi", "Proses", "Pelindian bijih limonit dengan asam sulfat pada suhu dan tekanan tinggi; menghasilkan MHP untuk baterai, bukan paduan fero."],
    ["Tanur tiup", "blast furnace|BF|mini blast furnace", "Tanur & alat", "Tanur tegak yang diisi bijih dan kokas dari atas dan ditiup udara panas dari bawah; menghasilkan logam jenuh karbon."],
    ["AOD", "argon oxygen decarburization|argon-oxygen decarburisation", "Proses", "Konverter yang meniupkan campuran oksigen-argon untuk membakar karbon baja tahan karat tanpa banyak kehilangan kromium."],
    ["Karbotermik", "carbothermic|reduksi karbotermik", "Proses", "Reduksi oksida logam dengan karbon; menghasilkan gas CO dan logam berkarbon."],
    ["Silikotermik", "silicothermic", "Proses", "Reduksi oksida logam dengan silikon (dari SiMn, FeSiCr, FeSi); menghasilkan logam rendah karbon."],
    ["Aluminotermik", "aluminothermic|termit|thermit", "Proses", "Reduksi oksida logam dengan aluminium; sangat eksotermik sehingga umumnya tidak memerlukan listrik (kadang dibantu tanur listrik)."],
    ["Metalotermik", "metallothermic", "Proses", "Istilah umum reduksi oksida dengan logam (Al, Si, Mg, Ca)."],
    ["Reduktor", "reducing agent|bahan pereduksi", "Proses", "Bahan yang mengambil oksigen dari oksida logam: karbon (kokas, batubara, arang), silikon, atau aluminium."],
    ["Fluks", "flux", "Proses", "Bahan (kapur, dolomit, fluorspar) yang ditambahkan agar terak mencair pada suhu yang diinginkan dan mengikat pengotor."],
    ["Terak", "slag", "Proses", "Lelehan oksida yang mengapung di atas logam cair dan dipisahkan saat tap."],
    ["Tap", "tapping|penyadapan", "Proses", "Mengeluarkan logam dan terak cair dari tanur lewat lubang tap."],
    ["Kalsinasi", "calcination|kalsin", "Proses", "Pemanasan untuk membuang air terikat dan CO2; produk RKEF di kiln disebut kalsin."],
    ["Sinter", "sintering", "Proses", "Aglomerasi bijih halus dengan pembakaran sehingga butirannya melekat."],
    ["Briket", "briquette|brex", "Proses", "Gumpalan yang dipres dari butiran halus dengan atau tanpa pengikat."],
    ["Dekarburisasi", "decarburisation|dekarburasi", "Proses", "Penurunan kadar karbon dengan oksidasi (oksigen) atau vakum."],
    ["Mate", "matte|nickel matte", "Produk", "Lelehan sulfida logam (nikel, tembaga, kobalt) hasil peleburan dengan belerang."],
    ["NPI", "nickel pig iron|besi kasar nikel", "Produk", "Nama dagang paduan besi-nikel kadar rendah dari Tiongkok dan Indonesia. Kodenya ditentukan kadar Ni dan unsur lain, bukan namanya: bisa 7201.50.00 atau 7202.60.00."],
    ["Feronikel", "ferronickel|FeNi|fero-nikel", "Produk", "Paduan besi-nikel untuk industri baja; biner fero-nikel 7202.60.00 bila memenuhi Catatan 1(c)."],
    ["Charge chrome", "charge FeCr", "Produk", "FeCr karbon tinggi berkadar Cr 50–55 % dari bijih kromit ber-Cr:Fe rendah."],
    ["Laterit", "lateritic ore|laterite", "Produk", "Bijih hasil pelapukan tropis batuan ultrabasa; lapisan atas limonit (kaya besi), lapisan bawah saprolit (kaya magnesium dan nikel)."],
    ["Saprolit", "saprolite", "Produk", "Lapisan bawah laterit dengan Ni ±1,5–2,5 % dan MgO tinggi; bahan RKEF."],
    ["Limonit", "limonite", "Produk", "Lapisan atas laterit kaya besi (±45 % Fe) dengan Ni ±1–1,5 %; bahan HPAL atau tanur tiup NPI."],
    ["MHP", "mixed hydroxide precipitate", "Produk", "Endapan hidroksida nikel-kobalt dari HPAL, bahan baterai. Bukan paduan fero."],
    ["Mikrosilika", "silica fume|microsilica", "Produk", "Debu SiO2 amorf sangat halus dari tanur FeSi/Si."],
    ["Kokas", "coke", "Produk", "Padatan karbon berpori hasil karbonisasi batubara."],
    ["HSLA", "high strength low alloy|baja paduan rendah berkekuatan tinggi", "Produk", "Baja dengan mikropaduan (Nb, V, Ti) dalam jumlah sangat kecil untuk menaikkan kekuatan."],
    ["Baja kecepatan tinggi", "high speed steel|HSS", "Produk", "BTKI memakai istilah 'high speed steel'. Baja paduan yang mengandung paling sedikit dua dari tiga unsur Mo, W, V dengan jumlah 7 % atau lebih, karbon 0,6 % atau lebih, dan kromium 3–6 % (Catatan Subpos 1(d) Bab 72)."],
    // mutu & uji
    ["Pemulihan unsur", "recovery|perolehan|rendemen paduan", "Mutu & uji", "Persentase unsur dari paduan fero yang benar-benar masuk ke baja (sisanya hilang ke terak atau teroksidasi)."],
    ["Ton dasar", "base ton", "Mutu & uji", "Satu ton paduan dengan kadar unsur pemimpin baku (mis. FeSi45 = 45 % Si) untuk membandingkan produksi dan harga."],
    ["Unit nikel", "Ni unit|nickel unit|kandungan nikel", "Mutu & uji", "Berat nikel di dalam barang (berat × % Ni). NPI dan feronikel diperdagangkan per ton nikel terkandung."],
    ["Segregasi", "segregation|ketidakhomogenan", "Mutu & uji", "Perbedaan komposisi di dalam bongkah akibat pembekuan; alasan pengambilan contoh paduan fero harus mengikuti aturan."],
    ["XRF", "X-ray fluorescence|fluoresensi sinar-X", "Mutu & uji", "Analisis unsur dengan menembakkan sinar-X dan membaca sinar balik khas tiap unsur; untuk paduan fero contoh biasanya dilebur menjadi manik kaca."],
    ["ICP-OES", "ICP|inductively coupled plasma", "Mutu & uji", "Analisis unsur dari larutan contoh yang disemprotkan ke plasma; cocok untuk unsur minor dan jejak."],
    ["Analisator karbon-belerang", "C/S analyzer|pembakaran inframerah", "Mutu & uji", "Contoh dibakar dalam oksigen; CO2 dan SO2 yang terbentuk diukur dengan detektor inframerah."],
    ["Sertifikat analisis", "certificate of analysis|CoA", "Mutu & uji", "Dokumen hasil uji komposisi dari produsen atau laboratorium; dasar utama penentuan subpos paduan fero."]
  ].map(([t, a, c, d]) => ({ t, a: a ? a.split("|") : [], c, d }));

  /* ---------------- uji laboratorium ----------------
     [uji, standar/metode acuan, prinsip & alat, dipakai untuk, kenapa penting untuk HS] */
  const tests = [
    ["Pengambilan & penyiapan contoh", "ISO 3713; ISO 4552", "Contoh inkremen diambil acak dari lot, bongkah dipecah, dikurangi dan digerus bertahap sampai butiran analisis.", "Semua paduan fero", "Paduan fero tidak homogen (segregasi saat membeku). Salah ambil contoh dapat memindahkan kode, mis. Ni 9,8 % vs 10,2 %."],
    ["Analisis ukuran butir", "ISO 4551", "Ayakan bertingkat, ditimbang tiap fraksi.", "Semua paduan fero", "Menunjukkan bubuk/butir (Catatan 8(b) Bagian XV, Catatan 1(h) Bab 72). Ukuran tidak mengubah pos 72.02, tetapi menentukan uraian barang."],
    ["Kadar mangan", "ISO 4159 (potensiometri)", "Mn dioksidasi lalu dititrasi; titik akhir dibaca dengan elektroda.", "FeMn, SiMn, besi cermin", "Batas 6 % dan 30 % (besi pig, besi cermin, paduan fero)."],
    ["Kadar silikon", "ISO 4158 (gravimetri)", "Si diendapkan sebagai SiO2, dipijarkan dan ditimbang.", "FeSi, SiMn, FeSiCr, CaSi", "Batas 8 % (paduan fero, besi pig) dan 55 % (7202.21 vs 7202.29)."],
    ["Kadar kromium", "ISO 4140 (potensiometri)", "Cr dioksidasi menjadi dikromat lalu dititrasi.", "FeCr, FeSiCr", "Batas 10 % (paduan fero, besi pig)."],
    ["Kadar nikel", "ISO 6352 (gravimetri dimetilglioksim)", "Ni diendapkan sebagai kompleks dimetilglioksim berwarna merah, dikeringkan dan ditimbang.", "Feronikel, NPI", "Batas 10 % 'unsur lainnya' (7201.50 vs 7202.60) dan 0,3 % (besi pig paduan)."],
    ["Karbon total", "pembakaran–inframerah (mis. ISO 9556 untuk besi/baja)", "Contoh dibakar dalam oksigen di tanur induksi; CO2 diukur detektor inframerah.", "Semua; penting FeMn, FeCr, NPI", "Batas 2 % (FeMn, besi pig vs baja) dan 4 % (FeCr)."],
    ["Belerang total", "pembakaran–inframerah (mis. ISO 4935 untuk besi/baja)", "Seperti karbon; SO2 diukur detektor inframerah.", "Feronikel, NPI", "Belerang 0,5 % atau lebih menandai feronikel kasar (EN 75.01 → 7501.20.00)."],
    ["Fosfor", "spektrofotometri (biru molibdenum)", "P membentuk kompleks berwarna yang serapannya diukur.", "FeP, FeMn, besi pig", "Batas 3 % (paduan fero) dan 0,5 % (7201.10 vs 7201.20)."],
    ["Analisis multi-unsur", "XRF manik lebur; ICP-OES", "Contoh dilebur dengan fluks borat atau dilarutkan asam, lalu diukur banyak unsur sekaligus.", "Semua paduan fero", "Menjumlahkan 'unsur lainnya' (batas total 10 %) dan mengecek unsur > 10 % untuk Catatan Subpos 2."],
    ["Spektrometri emisi percikan", "spark-OES", "Permukaan logam padat dipercik listrik; cahaya tiap unsur diukur.", "Besi pig, NPI homogen, baja", "Cepat untuk membedakan besi pig, baja, dan paduan; kurang cocok untuk paduan fero getas berkadar sangat tinggi."],
    ["Mg dan Ca", "ICP-OES / AAS", "Larutan contoh diukur emisi atau serapan atomnya.", "FeSiMg, CaSi", "Mg/Ca > 10 % mengubah paduan menjadi terner (7202.99) dan Fe < 4 % mengeluarkan CaSi ke 2850."],
    ["Pengamatan sifat fisik", "uji ketuk/tekuk, kekerasan, patahan", "Bongkah dipukul atau ditekuk; paduan fero umumnya getas dan patahannya berbutir.", "Paduan yang diragukan", "Catatan 1(c): paduan fero umumnya tidak dapat ditempa; EN 72.02 (d) mengeluarkan paduan Fe-Ni/Fe-Ni-Cr yang dapat ditempa."]
  ];

  /* ---------------- daftar sumber: [label singkat, rujukan lengkap, tautan] ---------------- */
  const src = {
    btki: ["BTKI 2022", "Buku Tarif Kepabeanan Indonesia 2022 (PMK 26/PMK.010/2022 jo. PMK 10/2024 jo. PMK 62/2025 jo. PMK 50/2026): Catatan Bagian XV, Catatan Bab 72 dan Catatan Subpos Bab 72 (Lampiran II; Catatan Bab 72 dimuat ulang tanpa perubahan isi di PMK 62/2025), pos 25.06–28.50, 36.06, 72.01–72.24, 74.05, 75.01–75.02, 76.01, 81.01–81.12.", ""],
    wco: ["WCO EN 2022", "World Customs Organization, Explanatory Notes to the Harmonized System 2022: Ketentuan Umum Bagian XV (paduan logam tidak mulia), pos 72.01, 72.02, 72.05, 75.01.", ""],
    sen: ["AHTN SEN 2022", "ASEAN, Supplementary Explanatory Notes AHTN 2022, Bab 72 (tidak memuat catatan untuk pos 72.02).", ""],
    gasik20: ["Gasik dkk. 2020", "Gasik, M., Dashevskii, V., Bizhanov, A. (2020). Ferroalloys: Theory and Practice. Springer (Topics in Mining, Metallurgy and Materials Engineering).", "https://doi.org/10.1007/978-3-030-57502-1"],
    gasik13: ["Handbook 2013", "Gasik, M. (ed.) (2013). Handbook of Ferroalloys: Theory and Technology. Butterworth-Heinemann/Elsevier.", ""],
    iso5445: ["ISO 5445", "ISO 5445:1980 Ferrosilicon — Specification and conditions of delivery (tabel kelas dikutip dalam Gasik dkk. 2020, Tabel 5.3).", ""],
    iso6501: ["ISO 6501", "ISO 6501:1998 Ferronickel — Specification and conditions of delivery (kelas FeNi20 dikutip dalam Gasik dkk. 2020, Tabel 19.2).", ""],
    gost: ["GOST (dalam Gasik 2020)", "Standar GOST/DSTU kelas paduan fero sebagaimana dikutip dalam Gasik dkk. 2020: FeMn GOST 4755-80 (Tabel 6.6), SiMn (Tabel 6.10), Mn logam GOST 6008-90 (Tabel 6.13), FeMn karbon sedang/rendah (Tabel 6.16), FeCr (Tabel 7.3, 7.8, 7.14), FeSiCr GOST 11861-77 (Tabel 7.6), FeW (Tabel 8.3), FeMo (Tabel 9.3), FeV GOST 27130-94 (Tabel 10.2), FeTi GOST 4760-91 (Tabel 11.2), SiCa (Tabel 12.4), FeNb GOST 16773-85 (Tabel 13.1), FeB (Tabel 16.3), silikon kristal (Tabel 4.3).", ""],
    iso_tc132: ["ISO/TC 132", "Standar ISO Komite Teknis 132 (Ferroalloys) untuk pengambilan contoh dan analisis kimia; nomor standar dicantumkan untuk ditelusuri, cek edisi yang berlaku.", "https://www.iso.org/committee/48802.html"],
    kira: ["Perkiraan penyusun", "Kisaran umum dari literatur industri yang belum dirujuk satu per satu; untuk belajar, bukan spesifikasi.", ""]
  };

  /* ---------------- mutu khas (kisaran tipikal untuk belajar) ----------------
     [parameter, nilai, sumber] */
  const specs = {
    bijih_ni: [["Limonit: Ni / Fe / MgO", "1,26 % / 46,5 % / 0,1 %", "gasik20"], ["Saprolit: Ni / Fe / MgO", "2,20 % / 15–20 % / 15–20 %", "gasik20"], ["Ni bijih untuk RKEF", "±0,8–3,0 %", "gasik20"]],
    femn_hc: [["Mangan", "70–82 % (kelas FeMn78: 78–82 %)", "gost"], ["Karbon", "≤ 6–7 %", "gost"], ["Silikon", "≤ 1–6 % (kelas FeMn75C9: ≤ 9 %)", "gost"], ["Fosfor", "≤ 0,05–0,60 %", "gost"], ["Belerang", "≤ 0,03 %", "gost"]],
    femn_mc: [["Mangan", "≥ 75–85 %", "gost"], ["Karbon", "≤ 1,0–2,0 %", "gost"], ["Silikon", "≤ 1,5–2,5 %", "gost"], ["Fosfor", "≤ 0,10–0,35 %", "gost"]],
    femn_lc: [["Mangan", "≥ 85 %", "gost"], ["Karbon", "≤ 0,5 %", "gost"], ["Silikon", "≤ 2,0 %", "gost"], ["Fosfor", "≤ 0,30 %", "gost"]],
    simn: [["SiMn17: Si / Mn", "15–20 % / ≥ 65 %", "gost"], ["SiMn17: C", "≤ 2,5 %", "gost"], ["SiMn25: Si / Mn / C", "25–35 % / ≥ 60 % / ≤ 0,5 %", "gost"], ["SiMn12: Si / Mn / C", "10–15 % / ≥ 65 % / ≤ 3,5 %", "gost"], ["Belerang", "≤ 0,03 %", "gost"]],
    mn_logam: [["Mangan (elektrolitik)", "≥ 99,7–99,8 %", "gost"], ["Karbon", "≤ 0,04–0,06 %", "gost"], ["Fosfor", "≤ 0,003–0,05 %", "gost"]],
    spiegel: [["Mangan", "> 6 % dan ≤ 30 % (definisi)", "btki"], ["Karbon", "> 2 % (definisi)", "btki"]],
    fesi75: [["Silikon", "72,0–80,0 %", "iso5445"], ["Aluminium", "≤ 1,0–3,0 % (tergantung kelas)", "iso5445"], ["Karbon", "≤ 0,15–0,20 %", "iso5445"], ["Fosfor / belerang", "≤ 0,05 / ≤ 0,04 %", "iso5445"]],
    fesi90: [["Silikon", "87,0–95,0 %", "iso5445"], ["Aluminium", "≤ 1,5–3,0 %", "iso5445"], ["Karbon", "≤ 0,15 %", "iso5445"]],
    fesi45: [["Silikon", "41,0–47,0 %", "iso5445"], ["Aluminium", "≤ 2,0 %", "iso5445"], ["Karbon", "≤ 0,20 %", "iso5445"], ["Fosfor", "≤ 0,05 %", "iso5445"]],
    fesi15: [["Silikon (FeSi15)", "14,0–20,0 %", "iso5445"], ["Karbon", "≤ 1,5 %", "iso5445"], ["Fosfor / belerang", "≤ 0,15 / ≤ 0,06 %", "iso5445"]],
    fesimg: [["Magnesium", "5–7 %", "gasik20"], ["Silikon", "53–65 %", "gasik20"], ["Besi", "sisa", "gasik20"]],
    casi: [["Kalsium (SiCa30)", "≥ 30 %", "gost"], ["Besi", "≤ 6 %", "gost"], ["Aluminium", "≤ 2,0 %", "gost"], ["Karbon", "≤ 0,5 %", "gost"]],
    si_logam: [["Silikon", "≥ 96,0–99,0 % (kelas Si3–Si00)", "gost"], ["Besi", "≤ 0,4–1,5 %", "gost"], ["Aluminium", "≤ 0,4–1,5 %", "gost"], ["Kalsium", "≤ 0,4–1,5 %", "gost"]],
    fecr_hc: [["Kromium", "≥ 65 % (kelas ber-Si: ≥ 60 %)", "gost"], ["Karbon", "≤ 6,5–8,0 %", "gost"], ["Silikon", "≤ 2,0 % (kelas FeCr800C: 5–10 %)", "gost"], ["Fosfor", "≤ 0,03–0,05 %", "gost"], ["Belerang", "≤ 0,03–0,08 %", "gost"]],
    charge_chrome: [["Kromium", "±50–55 %", "gasik13"], ["Karbon", "±6–8 %", "kira"]],
    fecr_mc: [["Kromium", "65 %", "gost"], ["Karbon", "< 1, < 2, atau < 4 %", "gost"], ["Silikon", "2 %", "gost"], ["Fosfor", "< 0,03–0,05 %", "gost"]],
    fecr_lc: [["Kromium", "≥ 65–68 %", "gost"], ["Karbon", "≤ 0,01–0,10 %", "gost"], ["Silikon", "≤ 0,8–1,5 %", "gost"], ["Fosfor", "≤ 0,02–0,05 %", "gost"]],
    fesicr: [["FeSiCr40: Si / Cr / C", "37–45 % / ≥ 35 % / ≤ 0,2 %", "gost"], ["FeSiCr13: Si / Cr / C", "10–16 % / ≥ 55 % / ≤ 6,0 %", "gost"], ["FeSiCr48: Si / Cr", "> 45 % / ≥ 28 %", "gost"]],
    feni: [["Nikel (FeNi20)", "15–25 %", "iso6501"], ["Karbon", "1,0–2,5 %", "iso6501"], ["Silikon", "< 0,4 %", "iso6501"], ["Kromium", "< 2,0 %", "iso6501"], ["Belerang", "< 0,4 %", "iso6501"], ["Fosfor", "< 0,03 %", "iso6501"]],
    feni_kasar: [["Hasil per ton kalsin", "120–140 kg feronikel kasar + 650–700 kg terak", "gasik20"], ["Desulfurisasi soda di ladle", "turun ±50–60 % (soda 4–5 % berat logam)", "gasik20"], ["Belerang yang memindah ke 75.01", "≥ 0,5 %", "wco"]],
    npi_rkef: [["Nikel", "> 10 % (umum ±10–15 %)", "kira"], ["Karbon", "±1,5–3,5 %", "kira"], ["Silikon", "±1–3 %", "kira"], ["Kromium", "±1–2 %", "kira"]],
    npi_bf: [["Nikel", "umumnya < 10 %", "kira"], ["Karbon", "> 2 % (jenuh karbon)", "kira"]],
    stainless: [["Kromium", "≥ 10,5 % (definisi)", "btki"], ["Karbon", "≤ 1,2 % (definisi)", "btki"], ["Contoh 18/8 (austenitik)", "18 % Cr, 8 % Ni", "gasik13"]],
    femo: [["Molibdenum", "≥ 50–60 %", "gost"], ["Silikon", "≤ 0,5–3,0 %", "gost"], ["Karbon", "≤ 0,05–0,50 %", "gost"], ["Tembaga", "≤ 0,5–2,0 %", "gost"]],
    few: [["Tungsten", "≥ 65–80 %", "gost"], ["Karbon", "≤ 0,1–0,7 %", "gost"], ["Silikon", "≤ 0,5–2,0 %", "gost"], ["Molibdenum", "≤ 1–7 %", "gost"]],
    feti: [["FeTi70: Ti / Al / Si", "68–75 % / ≤ 5 % / ≤ 0,5 %", "gost"], ["FeTi35: Ti / Al / Si", "28–40 % / ≤ 8–14 % / ≤ 5–8 %", "gost"], ["Karbon", "≤ 0,2–0,4 %", "gost"]],
    fev: [["FeV50: V", "48–60 %", "gost"], ["FeV40: V", "35–48 %", "gost"], ["Silikon", "≤ 1,8–2,0 %", "gost"], ["Aluminium", "≤ 0,2–2,5 %", "gost"], ["Karbon", "≤ 0,3–1,0 %", "gost"]],
    fenb: [["Nb + Ta (FeNb60)", "55–65 %", "gost"], ["Tantalum", "≤ 1,0 %", "gost"], ["Silikon", "≤ 1,5 % (kelas FeNb50C: ≤ 20 %)", "gost"], ["Aluminium", "≤ 3,0 %", "gost"], ["Karbon", "≤ 0,1 %", "gost"]],
    feb: [["Boron (FeB20 / FeB17)", "≥ 20 % / ≥ 17 %", "gost"], ["Silikon", "≤ 2–3 %", "gost"], ["Aluminium", "≤ 3–5 %", "gost"], ["Karbon", "≤ 0,05–0,20 %", "gost"]]
  };

  /* ---------------- peta pikiran ---------------- */
  const mind = ["Paduan besi (paduan fero) & kode HS", [
    ["1. Apa itu paduan fero", [
      ["Besi sebagai 'pelarut' unsur paduan"],
      ["Untuk paduan, deoksidasi, desulfurisasi"],
      ["85–90 % dipakai di pabrik baja"],
      ["Bulk: Mn, Si, Cr · minor: Mo, W, V, Nb, Ti, B"]
    ], "apa"],
    ["2. Cara membuat", [
      ["Karbotermik: tanur busur terendam"], ["Silikotermik: karbon rendah"], ["Aluminotermik: tanpa listrik"], ["RKEF: laterit → NPI/feronikel"], ["Tanur tiup: besi pig, besi cermin"]
    ], "pembuatan"],
    ["3. Batas Bab 72 (Catatan 1)", [
      ["Besi pig · 72.01", [["C > 2 %; tidak dapat ditempa"], ["Cr ≤ 10 · Mn ≤ 6 · P ≤ 3 · Si ≤ 8"], ["Unsur lain total ≤ 10 %"]]],
      ["Besi cermin · 7201.50.00", [["Mn > 6 % s.d. 30 %"]]],
      ["Paduan fero · 72.02", [["Fe ≥ 4 %"], ["Cr > 10 · Mn > 30 · P > 3 · Si > 8"], ["atau unsur lain total > 10 %"], ["Cu maksimum 10 %"]]],
      ["Fe < 4 % → Bab 28 / 75 / 81"]
    ], "hs"],
    ["4. Subpos 72.02 (Catatan Subpos 2)", [
      ["Biner · terner · kuaterner"], ["Unsur lain dihitung bila > 10 %"], ["FeMn: C 2 % · 7202.11 / .19"], ["FeSi: Si 55 % · 7202.21 / .29"], ["FeCr: C 4 % · 7202.41 / .49"], ["Si + Mn · 7202.30.00"], ["Si + Cr · 7202.50.00"], ["Tanpa subpos sendiri · 7202.99.00"]
    ], "penentu"],
    ["5. Nikel Indonesia", [
      ["NPI Ni ≤ 10 % · 7201.50.00"], ["NPI/feronikel Ni > 10 % · 7202.60.00"], ["Feronikel kasar S ≥ 0,5 % · 7501.20.00"], ["Nikel matte · 7501.10.00"], ["Baja tahan karat · 72.18"]
    ], "nikel"],
    ["6. Di luar 72.02", [
      ["Silikon logam · 2804.69.00"], ["CaSi Fe < 4 % · 2850.00.00"], ["SiC · 2849.20.00"], ["Oksida Mo, V · Bab 28"], ["Fero-serium · 3606.90.30"], ["Mn logam · 8111.00.90"], ["Cr logam · 8112.21.00"], ["Terak · 26.18 / 26.19"]
    ], "batas"],
    ["7. Pembuktian", [
      ["Sampling ISO 3713 / 4552"], ["Mn, Si, Cr, Ni, C, S, P"], ["Jumlah 'unsur lainnya'"], ["CoA menentukan subpos"]
    ], "ujilab"]
  ]];

  window.FA = { clusters, items, processes, flows, hsDict, glos, tests, mind, specs, src };
})();
