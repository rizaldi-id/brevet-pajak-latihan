(function (global) {
  "use strict";

  const MONTHS = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const PTKP_OPTIONS = [
    { code: "TK/0", label: "TK/0 - Tidak Kawin, 0 Tanggungan", amount: 54000000 },
    { code: "TK/1", label: "TK/1 - Tidak Kawin, 1 Tanggungan", amount: 58500000 },
    { code: "TK/2", label: "TK/2 - Tidak Kawin, 2 Tanggungan", amount: 63000000 },
    { code: "TK/3", label: "TK/3 - Tidak Kawin, 3 Tanggungan", amount: 67500000 },
    { code: "K/0", label: "K/0 - Kawin, 0 Tanggungan", amount: 58500000 },
    { code: "K/1", label: "K/1 - Kawin, 1 Tanggungan", amount: 63000000 },
    { code: "K/2", label: "K/2 - Kawin, 2 Tanggungan", amount: 67500000 },
    { code: "K/3", label: "K/3 - Kawin, 3 Tanggungan", amount: 72000000 },
    { code: "-/-", label: "-/- - Status PH / MT (Diisi 0)", amount: 0 }
  ];

  const PASAL17_BRACKETS = [
    { limit: 60000000, rate: 0.05, label: "s.d. Rp60.000.000" },
    { limit: 250000000, rate: 0.15, label: "> Rp60.000.000 s.d. Rp250.000.000" },
    { limit: 500000000, rate: 0.25, label: "> Rp250.000.000 s.d. Rp500.000.000" },
    { limit: 5000000000, rate: 0.30, label: "> Rp500.000.000 s.d. Rp5.000.000.000" },
    { limit: Infinity, rate: 0.35, label: "> Rp5.000.000.000" }
  ];

  const ASSET_CODES = {
    kas: [
      { code: "0101", label: "Uang Tunai/Bank Note/Koin" },
      { code: "0102", label: "Tabungan (Bank/Lembaga Keuangan)" },
      { code: "0103", label: "Giro" },
      { code: "0104", label: "Deposito" },
      { code: "0109", label: "Uang Elektronik / Setara Kas Lainnya" }
    ],
    bergerak: [
      { code: "0401", label: "Sepeda" },
      { code: "0402", label: "Sepeda Motor" },
      { code: "0403", label: "Mobil Penumpang" },
      { code: "0404", label: "Mobil Bus/Mikrobus" },
      { code: "0405", label: "Kendaraan Angkutan / Niaga" },
      { code: "0409", label: "Harta Bergerak Lainnya" }
    ],
    tidakBergerak: [
      { code: "0501", label: "Tanah/Lahan untuk Tempat Tinggal" },
      { code: "0502", label: "Tanah dan/atau Bangunan untuk Tempat Tinggal / Rumah Toko" },
      { code: "0503", label: "Tanah/Lahan untuk Usaha" },
      { code: "0504", label: "Tanah dan/atau Bangunan untuk Usaha" },
      { code: "0505", label: "Apartemen/Kondominium" },
      { code: "0509", label: "Harta Tidak Bergerak Lainnya" }
    ]
  };

  const DEBT_CODES = [
    { code: "101", label: "Utang Bank / Lembaga Keuangan Bukan Bank (KPR, Leasing Kendaraan, dll.)" },
    { code: "102", label: "Kartu Kredit" },
    { code: "103", label: "Utang Afiliasi" },
    { code: "109", label: "Utang Lainnya" }
  ];

  const FINAL_OBJECT_CODES = [
    { code: "28-423-99", label: "Penghasilan yang dikenakan pajak bersifat final sesuai PP 23 Tahun 2018 / PP 55 Tahun 2022 (Peredaran Bruto Tertentu 0,5%)" },
    { code: "28-404-01", label: "Bunga Deposito, Tabungan, Diskonto SBI (20%)" },
    { code: "28-402-01", label: "Pengalihan Hak atas Tanah dan/atau Bangunan (2,5%)" },
    { code: "28-403-02", label: "Persewaan Tanah dan/atau Bangunan (10%)" },
    { code: "28-419-01", label: "Dividen yang Diterima WP OP Dalam Negeri (10%)" }
  ];

  const COUNTRIES = [
    "Indonesia", "Singapura", "Malaysia", "Australia", "Jepang", "Amerika Serikat", "Lainnya"
  ];

  const OWNERSHIP_TYPES = [
    "Atas nama sendiri", "Atas nama pasangan", "Atas nama anggota keluarga lain", "Kepemilikan bersama"
  ];

  const SOURCE_TYPES = [
    "Hasil Sendiri", "Warisan", "Hibah", "Kredit / Pinjaman", "Lainnya"
  ];

  const DEFAULT_GAS_URL = "https://script.google.com/macros/s/AKfycbxRilsaIuNuEPFxnoQdp3aANdNkmsB954INDfh-WVZ9C06Xm5lPTFlcJiuRxFhz_BcN/exec";

  const GAS_SCRIPT_TEMPLATE = [
    "// Google Apps Script (Code.gs) - Rekap Simulator SPT PPh OP Coretax",
    "// Deploy: Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone",
    "const FOLDER_NAME = 'Rekap Simulator SPT Coretax';",
    "const SHEET_NAME = 'Log Hasil Simulator SPT Coretax';",
    "",
    "function doPost(e) {",
    "  const lock = LockService.getScriptLock();",
    "  lock.waitLock(30000);",
    "  try {",
    "    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';",
    "    const data = JSON.parse(raw);",
    "    const now = new Date();",
    "",
    "    // 1. Siapkan folder Google Drive",
    "    const folders = DriveApp.getFoldersByName(FOLDER_NAME);",
    "    const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(FOLDER_NAME);",
    "",
    "    // 2. Simpan detail JSON per peserta",
    "    const safeNama = String((data.participant && data.participant.nama) || 'Peserta').replace(/[^a-zA-Z0-9_-]/g, '_');",
    "    const safeCase = String(data.caseId || 'kasus').replace(/[^a-zA-Z0-9_-]/g, '_');",
    "    const stamp = Utilities.formatDate(now, 'Asia/Jakarta', 'yyyyMMdd_HHmmss');",
    "    const fileName = 'SPT_' + safeCase + '_' + safeNama + '_' + stamp + '.json';",
    "    const file = folder.createFile(fileName, JSON.stringify(data, null, 2), MimeType.PLAIN_TEXT);",
    "",
    "    // 3. Catat baris rekap ke Google Spreadsheet",
    "    const files = folder.getFilesByName(SHEET_NAME);",
    "    let ss;",
    "    if (files.hasNext()) {",
    "      ss = SpreadsheetApp.open(files.next());",
    "    } else {",
    "      ss = SpreadsheetApp.create(SHEET_NAME);",
    "      DriveApp.getFileById(ss.getId()).moveTo(folder);",
    "      const firstSheet = ss.getSheets()[0];",
    "      const headers = [",
    "        'Waktu Kirim', 'Nama Peserta', 'NIM / NIP', 'Kelas', 'Kasus',",
    "        'Nomor BPE', 'Status Bayar', 'Skor Evaluasi (%)', 'Benar / Total',",
    "        'Item Salah / Perlu Dicek', 'Ph. Neto', 'PKP', 'PPh Terutang',",
    "        'Kredit Pajak', 'Kurang/Lebih Bayar', 'Omzet UMKM',",
    "        'PPh Final UMKM', 'Total Harta', 'Total Utang', 'Tautan Detail JSON'",
    "      ];",
    "      firstSheet.appendRow(headers);",
    "      firstSheet.setFrozenRows(1);",
    "      firstSheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');",
    "    }",
    "    const sheet = ss.getSheets()[0];",
    "    const p = data.participant || {};",
    "    const s = data.summary || {};",
    "    const benarTotal = (s.totalChecks ? (s.passed + '/' + s.totalChecks) : '-');",
    "    sheet.appendRow([",
    "      Utilities.formatDate(now, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss'),",
    "      p.nama || '-', p.nim || '-', p.kelas || '-', data.caseTitle || data.caseId || '-',",
    "      data.bpeNumber || '-', data.paymentMethod || 'Nihil',",
    "      s.scorePercent !== null && s.scorePercent !== undefined ? s.scorePercent : '-',",
    "      benarTotal, s.wrongItems || '-',",
    "      s.neto || 0, s.pkp || 0, s.pphTerutang || 0, s.kreditPajak || 0,",
    "      s.kurangLebihBayar || 0, s.umkmTotalOmzet || 0, s.umkmPphFinal || 0,",
    "      s.totalHarta || 0, s.totalUtang || 0, file.getUrl()",
    "    ]);",
    "",
    "    return ContentService.createTextOutput(JSON.stringify({",
    "      ok: true,",
    "      fileName: fileName,",
    "      fileUrl: file.getUrl(),",
    "      sheetUrl: ss.getUrl()",
    "    })).setMimeType(ContentService.MimeType.JSON);",
    "  } catch (err) {",
    "    return ContentService.createTextOutput(JSON.stringify({",
    "      ok: false,",
    "      error: String((err && err.message) || err)",
    "    })).setMimeType(ContentService.MimeType.JSON);",
    "  } finally {",
    "    lock.releaseLock();",
    "  }",
    "}",
    "",
    "function doGet() {",
    "  return ContentService.createTextOutput(JSON.stringify({",
    "    ok: true,",
    "    message: 'Endpoint Simulator SPT PPh OP Coretax aktif.'",
    "  })).setMimeType(ContentService.MimeType.JSON);",
    "}"
  ].join("\n");

  function getPtkpAmount(code) {
    const found = PTKP_OPTIONS.find(function (x) {
      return x.code === code;
    });
    return found ? found.amount : 0;
  }

  function calculatePasal17(pkpRaw) {
    const numeric = Number(pkpRaw) || 0;
    if (numeric <= 0) return 0;
    // Pembulatan ribuan penuh ke bawah sesuai Pasal 17 ayat (4) UU PPh
    const pkp = Math.floor(numeric / 1000) * 1000;
    let remaining = pkp;
    let prevLimit = 0;
    let totalTax = 0;
    for (let i = 0; i < PASAL17_BRACKETS.length; i++) {
      if (remaining <= 0) break;
      const br = PASAL17_BRACKETS[i];
      const span = br.limit === Infinity ? remaining : Math.min(remaining, br.limit - prevLimit);
      totalTax += span * br.rate;
      remaining -= span;
      prevLimit = br.limit;
    }
    return Math.round(totalTax);
  }

  function calculateUmkmMonthly(omzet12, disetor12, dipotong12) {
    const THRESHOLD = 500000000;
    const RATE = 0.005;
    const rows = [];
    let akumulasi = 0;
    let totalBruto = 0;
    let totalKenaPajak = 0;
    let totalTerutang = 0;
    let totalDisetor = 0;
    let totalDipotong = 0;
    let totalSelisih = 0;

    for (let i = 0; i < 12; i++) {
      const bruto = Math.max(0, Math.round(Number(omzet12 && omzet12[i]) || 0));
      const disetor = Math.max(0, Math.round(Number(disetor12 && disetor12[i]) || 0));
      const dipotong = Math.max(0, Math.round(Number(dipotong12 && dipotong12[i]) || 0));

      const prevAkum = akumulasi;
      akumulasi += bruto;
      const kenaPajak = Math.max(0, akumulasi - THRESHOLD) - Math.max(0, prevAkum - THRESHOLD);
      const tidakKena = bruto - kenaPajak;
      const terutang = Math.round(kenaPajak * RATE);
      const selisih = terutang - disetor - dipotong;

      rows.push({
        monthIndex: i,
        month: MONTHS[i],
        bruto: bruto,
        akumulasi: akumulasi,
        tidakKenaPajak: tidakKena,
        kenaPajak: kenaPajak,
        terutang: terutang,
        disetor: disetor,
        dipotong: dipotong,
        selisih: selisih
      });

      totalBruto += bruto;
      totalKenaPajak += kenaPajak;
      totalTerutang += terutang;
      totalDisetor += disetor;
      totalDipotong += dipotong;
      totalSelisih += selisih;
    }

    return {
      threshold: THRESHOLD,
      rate: RATE,
      rows: rows,
      totalBruto: totalBruto,
      tidakKenaPajak: Math.min(totalBruto, THRESHOLD),
      totalKenaPajak: totalKenaPajak,
      totalTerutang: totalTerutang,
      totalDisetor: totalDisetor,
      totalDipotong: totalDipotong,
      totalSelisih: totalSelisih,
      kelebihanSetor: totalSelisih < 0 ? Math.abs(totalSelisih) : 0
    };
  }

  const CASES = [
    {
      id: "karyawan",
      shortTitle: "Kasus 1: Karyawan",
      title: "Kasus 1: WP OP Karyawan (1 Pemberi Kerja, Status Nihil)",
      statusBadge: "Status Nihil",
      statusTone: "nihil",
      sourcePdf: "SPT Tahunan PPh OP Karyawan.pdf (Direktorat P2Humas DJP, v20250910)",
      summary: "Pegawai tetap satu pemberi kerja selama tahun pajak 2025 dengan Bukti Potong BPA1, PTKP TK/0, harta kas & mobil, serta utang bank.",
      profile: {
        nikNpwp: "1234567890123456",
        nama: "TUAN A",
        jenisId: "KTP",
        noId: "1234567890123456",
        telepon: "+6281999760161",
        email: "testingctas@kemenkeu.go.id",
        profesi: "Pegawai Tetap (1 Pemberi Kerja)",
        kpp: "KPP PRATAMA JAKARTA SETIABUDI SATU",
        kppCode: "KPP.011",
        tkuList: []
      },
      nppnFacility: null,
      bpa1Document: {
        nomor: "A5789006688",
        periode: "01-2025 s.d. 12-2025",
        sifat: "TIDAK FINAL",
        status: "NORMAL",
        tanggal: "31-12-2025",
        nikPenerima: "1234567890123456",
        namaPenerima: "TUAN A",
        ptkpCode: "TK/0",
        posisi: "Pegawai Tetap",
        kodeObjek: "21-100-01",
        objek: "Penghasilan yang Diterima atau Diperoleh Pegawai Tetap",
        npwpPemotong: "0024204638439000",
        namaPemotong: "PT NUSANTARA KARYA MANDIRI",
        bruto: 533500000,
        biayaJabatan: 6000000,
        neto: 527500000,
        ptkpAmount: 54000000,
        pkp: 473500000,
        pph21Terutang: 87375000,
        pph21Dipotong: 87375000
      },
      narrativePoints: [
        "Tuan A bekerja pada satu pemberi kerja sebagai pegawai tetap selama Januari 2025 s.d. Desember 2025 dan telah memiliki Bukti Potong BPA1.",
        "Penghasilan bruto Rp533.500.000, pengurang biaya jabatan Rp6.000.000, penghasilan neto Rp527.500.000, dan dipotong PPh Pasal 21 Rp87.375.000.",
        "Status PTKP: TK/0 (Tidak Kawin, 0 tanggungan) = Rp54.000.000.",
        "Harta akhir tahun 2025: Kas/Tabungan kode 0102 di Indonesia (tahun perolehan 2024) senilai Rp300.000.000; Mobil Penumpang kode 0403 (tahun perolehan 2025) biaya perolehan dan nilai saat ini Rp200.000.000.",
        "Utang akhir tahun 2025: Utang Bank kode 101 dari pemberi pinjaman di Indonesia (tahun perolehan 2025) saldo Rp200.000.000.",
        "Tidak memiliki penghasilan lain, zakat/sumbangan wajib keagamaan, fasilitas pengurang pajak, maupun kredit pajak selain BPA1."
      ],
      caseTables: [
        {
          title: "Ringkasan Penghasilan & PPh 21 (BPA1)",
          headers: ["Uraian", "Nominal (Rp)"],
          rows: [
            ["Penghasilan Bruto Setahun", "533.500.000"],
            ["Pengurang Penghasilan Bruto (Biaya Jabatan)", "6.000.000"],
            ["Penghasilan Neto Setahun", "527.500.000"],
            ["PTKP (TK/0)", "54.000.000"],
            ["Penghasilan Kena Pajak (PKP)", "473.500.000"],
            ["PPh Pasal 21 Terutang (Pasal 17)", "87.375.000"],
            ["Kredit Pajak BPA1", "87.375.000"],
            ["PPh Kurang / Lebih Bayar", "0 (Nihil)"]
          ]
        },
        {
          title: "Daftar Harta & Utang per 31 Desember 2025",
          headers: ["Jenis", "Kode", "Keterangan", "Tahun", "Nilai (Rp)"],
          rows: [
            ["Kas & Setara Kas", "0102", "Tabungan (Bank di Indonesia)", "2024", "300.000.000"],
            ["Harta Bergerak", "0403", "Mobil Penumpang", "2025", "200.000.000"],
            ["Utang", "101", "Utang Bank (Indonesia)", "2025", "200.000.000"]
          ]
        }
      ],
      stepsGuide: [
        "Opsional: klik Lihat BPA1 untuk mempelajari dokumen Bukti Potong A1.",
        "Buat Konsep SPT (PPh Orang Pribadi -> SPT Tahunan Januari-Desember 2025 -> Normal), lalu klik ikon Pensil.",
        "Header: Sumber Penghasilan = Pekerjaan, Metode = Pencatatan.",
        "Induk B: 1.a = Ya, 1.b.1 = Tidak, 1.c = Tidak, 1.d = Tidak. Induk C: PTKP = TK/0. Induk D: 10a = Ya. Induk I: 14b = Ya.",
        "Buka Tab L-1: tambahkan Harta Kas (0102, Rp300jt), Harta Bergerak Mobil (0403, Rp200jt), Utang (101, Rp200jt), lalu tarik data pre-populated di Bagian D dan Bagian E.",
        "Kembali ke Induk K. Pernyataan, centang pernyataan, klik Bayar dan Lapor, lalu tanda tangani dengan Kode Otorisasi DJP hingga terbit BPE Nihil."
      ],
      prepopulated: {
        l1c: [],
        l1d: [
          {
            id: "pre-d-1",
            namaPemberiKerja: "PT NUSANTARA KARYA MANDIRI",
            npwpPemberiKerja: "0024204638439000",
            bruto: 533500000,
            pengurang: 6000000,
            neto: 527500000
          }
        ],
        l1e: [
          {
            id: "pre-e-1",
            namaPemotong: "PT NUSANTARA KARYA MANDIRI",
            npwpPemotong: "0024204638439000",
            nomorBupot: "A5789006688",
            tanggal: "2025-12-31",
            jenisPajak: "PPh Pasal 21",
            dpp: 473500000,
            pphDipotong: 87375000
          }
        ],
        l3b_a_disetor: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
      },
      answerKey: {
        header: { sumberPenghasilan: "Pekerjaan", metode: "Pencatatan" },
        induk: {
          q1a: "Ya", q1b1: "Tidak", q1b2: "Tidak", q1b3: "Pembukuan", q1c: "Tidak", q1d: "Tidak",
          q3: "Tidak", ptkp: "TK/0", q8: "Tidak",
          q10a: "Ya", q10d: "Tidak", q11b: "Tidak",
          q13a: "Tidak", q13b: "Tidak", q13c: "Tidak",
          q14b: "Ya", q14c: "Tidak", q14d: "Tidak", q14e: "Tidak", q14f: "Tidak", q14g: "Tidak",
          j_a: "Tidak", j_b: "Tidak", j_c: "Tidak", j_d: "Tidak", j_e: "Tidak"
        },
        l1: {
          kas: [
            {
              id: "ak-kas-1",
              kode: "0102",
              deskripsi: "Tabungan (Bank/Lembaga Keuangan)",
              nomorAkun: "11111111",
              atasNama: "TUAN A",
              institusi: "BANK XXXX",
              lokasi: "Indonesia",
              tahun: "2024",
              saldo: 300000000,
              keterangan: ""
            }
          ],
          bergerak: [
            {
              id: "ak-brg-1",
              kode: "0403",
              tipe: "Mobil Penumpang",
              merk: "Mobil Penumpang",
              nopol: "B 1234 AAA",
              kepemilikan: "Atas nama sendiri",
              npwpPemilik: "1234567890123456",
              namaPemilik: "TUAN A",
              tahun: "2025",
              biayaPerolehan: 200000000,
              nilaiSaatIni: 200000000,
              keterangan: ""
            }
          ],
          tidakBergerak: [],
          utang: [
            {
              id: "ak-utg-1",
              kode: "101",
              deskripsi: "Utang Bank / Lembaga Keuangan Bukan Bank (KPR, Leasing Kendaraan, dll.)",
              npwpKreditur: "0000000000000000",
              namaKreditur: "BANK XXXX",
              negara: "Indonesia",
              tahun: "2025",
              saldo: 200000000,
              keterangan: ""
            }
          ],
          keluarga: [],
          pekerjaan: [
            {
              id: "pre-d-1",
              namaPemberiKerja: "PT NUSANTARA KARYA MANDIRI",
              npwpPemberiKerja: "0024204638439000",
              bruto: 533500000,
              pengurang: 6000000,
              neto: 527500000
            }
          ],
          buktiPotong: [
            {
              id: "pre-e-1",
              namaPemotong: "PT NUSANTARA KARYA MANDIRI",
              npwpPemotong: "0024204638439000",
              nomorBupot: "A5789006688",
              tanggal: "2025-12-31",
              jenisPajak: "PPh Pasal 21",
              dpp: 473500000,
              pphDipotong: 87375000
            }
          ]
        },
        l2: { finalList: [], nonObjekList: [], luarNegeriList: [] },
        l3b: {
          umkmOmzet: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          umkmDisetor: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          umkmDipotong: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          nppnList: []
        },
        l3a4: { pencatatanList: [], dnLainnyaList: [] },
        expectedTotals: {
          neto: 527500000,
          ptkpAmount: 54000000,
          pkp: 473500000,
          pphTerutang: 87375000,
          kreditPajak: 87375000,
          kurangLebihBayar: 0,
          totalHarta: 500000000,
          totalUtang: 200000000
        }
      }
    },
    {
      id: "pekerjaan_bebas",
      shortTitle: "Kasus 2: Pekerjaan Bebas NPPN",
      title: "Kasus 2: WP OP Pekerjaan Bebas / Akuntan dengan NPPN (Status Kurang Bayar)",
      statusBadge: "Kurang Bayar",
      statusTone: "kb",
      sourcePdf: "SPT Tahunan PPh OP Pekerjaan Bebas V20251024.pdf (Direktorat P2Humas DJP)",
      summary: "Tenaga ahli Akuntan di Jakarta dengan fasilitas aktif NPPN 50% (PER-17/PJ/2015), omzet Rp2,4 Miliar, PTKP K/1, kredit PPh 21 Rp4.875.000.",
      profile: {
        nikNpwp: "1234567890123456",
        nama: "TUAN A",
        jenisId: "KTP",
        noId: "1234567890123456",
        telepon: "+6281999760161",
        email: "testingctas@kemenkeu.go.id",
        profesi: "Akuntan (Tenaga Ahli Lepas) - DKI Jakarta",
        kpp: "KPP PRATAMA JAKARTA SETIABUDI SATU",
        kppCode: "KPP.011",
        tkuList: [
          {
            id: "1234567890123456000000",
            nama: "1234567890123456 - CABANG 1234567890123456000000",
            alamat: "Jl. Gatot Subroto, Jakarta"
          }
        ]
      },
      nppnFacility: {
        active: true,
        serviceCode: "AS.04-01 / LA.04-01",
        title: "Pemberitahuan Penggunaan NPPN Tahun Pajak 2025",
        status: "Disetujui KPP",
        normaRujukan: "50% (Akuntan di Jakarta, PER-17/PJ/2015)",
        nomorKasus: "LA.04-01/2025/000812"
      },
      bpa1Document: null,
      narrativePoints: [
        "Tuan A memberikan jasa tenaga ahli sebagai Akuntan lepas di Jakarta selama Januari-Desember 2025 dengan penghasilan bruto Rp200.000.000/bulan (total Rp2.400.000.000/tahun).",
        "Telah menyampaikan Pemberitahuan Penggunaan NPPN (AS.04-01 / LA.04-01) untuk Tahun Pajak 2025. Tarif norma Akuntan di Jakarta sesuai PER-17/PJ/2015 adalah 50%.",
        "Status PTKP: K/1 (Kawin, 1 tanggungan = Rp63.000.000), dengan 2 anggota keluarga pada Unit Pajak Keluarga (Istri & Anak).",
        "Memiliki kredit pajak PPh Pasal 21 (pre-populated) dari Perusahaan Z sebesar Rp4.875.000.",
        "Harta akhir tahun 2025: Tabungan kode 0102 (2025) Rp100.000.000 dan Rumah Tinggal kode 0502 (2015, Jl. Gatot Subroto Jakarta, perolehan Rp200.000.000, nilai saat ini Rp375.000.000).",
        "Utang akhir tahun 2025: Bank XYZ kode 101 (tahun 2018), sisa saldo Rp30.000.000."
      ],
      caseTables: [
        {
          title: "Ringkasan Perhitungan PPh (NPPN 50%)",
          headers: ["Uraian", "Nominal (Rp)"],
          rows: [
            ["Peredaran Bruto Jan-Des 2025 (12 x 200.000.000)", "2.400.000.000"],
            ["Tarif NPPN Akuntan Jakarta (PER-17/PJ/2015)", "50%"],
            ["Penghasilan Neto (Induk 1.b.5)", "1.200.000.000"],
            ["PTKP (K/1)", "63.000.000"],
            ["Penghasilan Kena Pajak (PKP)", "1.137.000.000"],
            ["PPh Terutang (Pasal 17 UU HPP)", "285.100.000"],
            ["Kredit Pajak PPh 21 (L-1 Bagian E)", "4.875.000"],
            ["PPh Kurang Bayar (11a & 11c)", "280.225.000"]
          ]
        },
        {
          title: "Daftar Harta & Utang per 31 Desember 2025",
          headers: ["Jenis", "Kode", "Keterangan", "Perolehan", "Nilai Akhir (Rp)"],
          rows: [
            ["Kas & Setara Kas", "0102", "Tabungan (Bank XYZ, 2025)", "-", "100.000.000"],
            ["Harta Tidak Bergerak", "0502", "Rumah Tinggal Jl. Gatot Subroto (2015)", "200.000.000", "375.000.000"],
            ["Utang", "101", "Bank XYZ (2018)", "-", "30.000.000"]
          ]
        }
      ],
      stepsGuide: [
        "Perhatikan badge Fasilitas Aktif: NPPN 2025 (AS.04-01 / LA.04-01) pada panel kasus & sidebar.",
        "Buat Konsep SPT Normal Tahun Pajak 2025, lalu buka formulir dengan ikon Pensil.",
        "Header: Sumber Penghasilan = Pekerjaan Bebas, Metode = Pencatatan.",
        "Induk B: 1.a = Tidak, 1.b.1 = Ya, 1.b.2 = Tidak, 1.b.3 = Ya, saya berhak menggunakan NPPN. Tab L-3B dan L-3A-4 akan muncul otomatis.",
        "Isi L-3B Bagian C: tambah TKU jenis usaha Akuntan, masukkan omzet Rp200.000.000 per bulan Jan-Des (Total Rp2.400.000.000).",
        "Isi L-3A-4 Bagian A: edit baris Akuntan, masukkan Norma 50% -> Neto Rp1.200.000.000 ter-prefill ke Induk 1.b.5.",
        "Induk C: pilih PTKP K/1. Induk D: 10a = Ya. L-1: lengkapi Harta (Tabungan Rp100jt, Rumah Rp375jt), Utang (Rp30jt), dan tarik pre-populated Bukti Potong Rp4.875.000.",
        "Kembali ke Induk K. Pernyataan, centang pernyataan, klik Bayar dan Lapor, pilih Cara Pembayaran (Pemindahbukuan Deposit atau Buat Kode Billing), lalu tanda tangani hingga BPE terbit."
      ],
      prepopulated: {
        l1c: [
          {
            id: "pre-c-1",
            nama: "NYONYA A",
            nik: "1234567890001234",
            tglLahir: "1993-07-08",
            hubungan: "Istri",
            pekerjaan: "Dokter"
          },
          {
            id: "pre-c-2",
            nama: "ANAK A",
            nik: "2345678901234567",
            tglLahir: "2018-09-05",
            hubungan: "Anak Kandung",
            pekerjaan: "Belum/Tidak Bekerja"
          }
        ],
        l1d: [],
        l1e: [
          {
            id: "pre-e-pb-1",
            namaPemotong: "PERUSAHAAN Z",
            npwpPemotong: "0098765432100000",
            nomorBupot: "BP21-2025-0088",
            tanggal: "2025-12-31",
            jenisPajak: "PPh Pasal 21",
            dpp: 97500000,
            pphDipotong: 4875000
          }
        ],
        l3b_a_disetor: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
      },
      answerKey: {
        header: { sumberPenghasilan: "Pekerjaan Bebas", metode: "Pencatatan" },
        induk: {
          q1a: "Tidak", q1b1: "Ya", q1b2: "Tidak", q1b3: "NPPN", q1c: "Tidak", q1d: "Tidak",
          q3: "Tidak", ptkp: "K/1", q8: "Tidak",
          q10a: "Ya", q10d: "Tidak", q11b: "Tidak",
          q13a: "Tidak", q13b: "Tidak", q13c: "Tidak",
          q14b: "Ya", q14c: "Tidak", q14d: "Tidak", q14e: "Tidak", q14f: "Tidak", q14g: "Tidak",
          j_a: "Tidak", j_b: "Tidak", j_c: "Tidak", j_d: "Tidak", j_e: "Tidak"
        },
        l1: {
          kas: [
            {
              id: "ak-pb-kas-1",
              kode: "0102",
              deskripsi: "Tabungan (Bank/Lembaga Keuangan)",
              nomorAkun: "22223333",
              atasNama: "TUAN A",
              institusi: "BANK XYZ",
              lokasi: "Indonesia",
              tahun: "2025",
              saldo: 100000000,
              keterangan: ""
            }
          ],
          bergerak: [],
          tidakBergerak: [
            {
              id: "ak-pb-tb-1",
              kode: "0502",
              deskripsi: "Tanah dan/atau Bangunan untuk Tempat Tinggal / Rumah Toko",
              lokasi: "Jl. Gatot Subroto Jakarta",
              luasTanah: 200,
              luasBangunan: 150,
              sumberKepemilikan: "Hasil Sendiri",
              nomorSertifikat: "123",
              tahun: "2015",
              biayaPerolehan: 200000000,
              nilaiSaatIni: 375000000,
              keterangan: ""
            }
          ],
          utang: [
            {
              id: "ak-pb-utg-1",
              kode: "101",
              deskripsi: "Utang Bank / Lembaga Keuangan Bukan Bank (KPR, Leasing Kendaraan, dll.)",
              npwpKreditur: "0011223344556600",
              namaKreditur: "BANK XYZ",
              negara: "Indonesia",
              tahun: "2018",
              saldo: 30000000,
              keterangan: ""
            }
          ],
          keluarga: [
            {
              id: "pre-c-1",
              nama: "NYONYA A",
              nik: "1234567890001234",
              tglLahir: "1993-07-08",
              hubungan: "Istri",
              pekerjaan: "Dokter"
            },
            {
              id: "pre-c-2",
              nama: "ANAK A",
              nik: "2345678901234567",
              tglLahir: "2018-09-05",
              hubungan: "Anak Kandung",
              pekerjaan: "Belum/Tidak Bekerja"
            }
          ],
          pekerjaan: [],
          buktiPotong: [
            {
              id: "pre-e-pb-1",
              namaPemotong: "PERUSAHAAN Z",
              npwpPemotong: "0098765432100000",
              nomorBupot: "BP21-2025-0088",
              tanggal: "2025-12-31",
              jenisPajak: "PPh Pasal 21",
              dpp: 97500000,
              pphDipotong: 4875000
            }
          ]
        },
        l2: { finalList: [], nonObjekList: [], luarNegeriList: [] },
        l3b: {
          umkmOmzet: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          umkmDisetor: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          umkmDipotong: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          nppnList: [
            {
              id: "ak-nppn-1",
              tku: "1234567890123456 - CABANG 1234567890123456000000",
              jenisUsaha: "Akuntan",
              monthly: [
                200000000, 200000000, 200000000, 200000000, 200000000, 200000000,
                200000000, 200000000, 200000000, 200000000, 200000000, 200000000
              ]
            }
          ]
        },
        l3a4: {
          pencatatanList: [
            {
              id: "ak-nppn-1",
              tku: "1234567890123456 - CABANG 1234567890123456000000",
              jenisUsaha: "Akuntan",
              bruto: 2400000000,
              normaPct: 50,
              neto: 1200000000
            }
          ],
          dnLainnyaList: []
        },
        expectedTotals: {
          neto: 1200000000,
          ptkpAmount: 63000000,
          pkp: 1137000000,
          pphTerutang: 285100000,
          kreditPajak: 4875000,
          kurangLebihBayar: 280225000,
          nppnBruto: 2400000000,
          nppnNorma: 50,
          totalHarta: 475000000,
          totalUtang: 30000000
        }
      }
    },
    {
      id: "umkm",
      shortTitle: "Kasus 3: UMKM Final 0,5%",
      title: "Kasus 3: WP OP UMKM Peredaran Bruto Tertentu (< Rp4,8 M, PPh Final 0,5%)",
      statusBadge: "PPh Final 0,5%",
      statusTone: "final",
      sourcePdf: "SPT Tahunan WP OP Penghasilan Bruto Tertentu (omzet kurang 4,8M).pdf (v20251001)",
      summary: "UMKM Perdagangan dengan omzet Rp1,71 Miliar, fasilitas omzet tidak kena pajak Rp500 Juta, PPh Final 0,5% Rp6.050.000 lunas setor sendiri.",
      profile: {
        nikNpwp: "1234567890123456",
        nama: "TUAN A",
        jenisId: "KTP",
        noId: "1234567890123456",
        telepon: "+6281999760161",
        email: "testingctas@kemenkeu.go.id",
        profesi: "UMKM Perdagangan",
        kpp: "KPP PRATAMA JAKARTA SETIABUDI SATU",
        kppCode: "KPP.011",
        tkuList: [
          {
            id: "1234567890123456000000",
            nama: "1234567890123456 - CABANG JL KUNINGAN TIMUR",
            alamat: "Jl. Kuningan Timur, Jakarta"
          }
        ]
      },
      nppnFacility: null,
      bpa1Document: null,
      narrativePoints: [
        "Tuan A adalah WNI dengan profesi UMKM Perdagangan, tahun buku Januari-Desember 2025, omzet kurang dari Rp4.800.000.000, metode Pencatatan, status PTKP TK/0.",
        "Rekap peredaran bruto 12 bulan: Jan 125jt, Feb 150jt, Mar 120jt, Apr 135jt, Mei 145jt, Jun 165jt, Jul 175jt, Agu 125jt, Sep 120jt, Okt 100jt, Nov 150jt, Des 200jt (Total Rp1.710.000.000).",
        "Batas peredaran bruto tidak kena pajak Rp500.000.000 -> Peredaran Bruto Kena Pajak Rp1.210.000.000 -> PPh Final Terutang 0,5% = Rp6.050.000.",
        "Seluruh PPh Final telah disetor sendiri (KAP-KJS 411128-420) sebesar Rp6.050.000 sehingga selisih = Rp0.",
        "Pada Lampiran L-2 Bagian A, baris otomatis kode objek pajak 28-423-99 harus dilengkapi nilai DPP sebesar Rp1.710.000.000.",
        "Harta akhir tahun: Tabungan 0102 (2005, Rp500.000.000), Rumah Toko 0502 (2010, perolehan Rp600.000.000, nilai pasar Rp1.200.000.000), Kendaraan Usaha 0403 (2024, perolehan Rp400.000.000, nilai pasar Rp380.000.000). Utang: Bank Suip 101 (2024, Rp800.000.000)."
      ],
      caseTables: [
        {
          title: "Rekap Peredaran Bruto & PPh Final 0,5% (PP 55/2022)",
          headers: ["Bulan", "Bruto (Rp)", "Kena Pajak (Rp)", "PPh Final 0,5% (Rp)"],
          rows: [
            ["Januari", "125.000.000", "0", "0"],
            ["Februari", "150.000.000", "0", "0"],
            ["Maret", "120.000.000", "0", "0"],
            ["April", "135.000.000", "30.000.000", "150.000"],
            ["Mei", "145.000.000", "145.000.000", "725.000"],
            ["Juni", "165.000.000", "165.000.000", "825.000"],
            ["Juli", "175.000.000", "175.000.000", "875.000"],
            ["Agustus", "125.000.000", "125.000.000", "625.000"],
            ["September", "120.000.000", "120.000.000", "600.000"],
            ["Oktober", "100.000.000", "100.000.000", "500.000"],
            ["November", "150.000.000", "150.000.000", "750.000"],
            ["Desember", "200.000.000", "200.000.000", "1.000.000"],
            ["TOTAL", "1.710.000.000", "1.210.000.000", "6.050.000"]
          ]
        },
        {
          title: "Daftar Harta & Utang per 31 Desember 2025",
          headers: ["Jenis", "Kode", "Keterangan", "Perolehan (Rp)", "Nilai Pasar (Rp)"],
          rows: [
            ["Kas & Setara Kas", "0102", "Tabungan (2005)", "-", "500.000.000"],
            ["Harta Tidak Bergerak", "0502", "Rumah Toko (2010)", "600.000.000", "1.200.000.000"],
            ["Harta Bergerak", "0403", "Kendaraan Usaha (2024)", "400.000.000", "380.000.000"],
            ["Utang", "101", "Bank Suip (2024)", "-", "800.000.000"]
          ]
        }
      ],
      stepsGuide: [
        "Buat Konsep SPT Normal Tahun Pajak 2025, lalu buka formulir dengan ikon Pensil.",
        "Header: Sumber Penghasilan = Kegiatan Usaha, Metode = Pencatatan.",
        "Induk B: 1.a = Tidak, 1.b.1 = Ya, 1.b.2 = Ya, WP OP Peredaran Bruto Tertentu (PPh Final), 1.b.3 = Tidak, hanya penghasilan final usaha. Induk I: 14b = Ya, 14c = Ya.",
        "Tab L-3B Bagian A: klik Edit Omset 12 Bulan, masukkan omzet Jan-Des (Total Rp1.710.000.000), lalu tarik data Setoran Buku Besar (411128-420) agar Selisih = Rp0.",
        "Tab L-2 Bagian A: klik Edit pada baris otomatis kode objek pajak 28-423-99, lalu isi DPP sebesar Rp1.710.000.000.",
        "Tab L-1: lengkapi 3 Harta (Tabungan Rp500jt, Rumah Toko Rp1,2M, Kendaraan Rp380jt) dan Utang Bank Suip (Rp800jt).",
        "Kembali ke Induk K. Pernyataan, centang pernyataan, klik Bayar dan Lapor, dan tanda tangani hingga BPE terbit."
      ],
      prepopulated: {
        l1c: [],
        l1d: [],
        l1e: [],
        l3b_a_disetor: [0, 0, 0, 150000, 725000, 825000, 875000, 625000, 600000, 500000, 750000, 1000000]
      },
      answerKey: {
        header: { sumberPenghasilan: "Kegiatan Usaha", metode: "Pencatatan" },
        induk: {
          q1a: "Tidak", q1b1: "Ya", q1b2: "UMKM", q1b3: "Final", q1c: "Tidak", q1d: "Tidak",
          q3: "Tidak", ptkp: "TK/0", q8: "Tidak",
          q10a: "Tidak", q10d: "Tidak", q11b: "Tidak",
          q13a: "Tidak", q13b: "Tidak", q13c: "Tidak",
          q14b: "Ya", q14c: "Ya", q14d: "Tidak", q14e: "Tidak", q14f: "Tidak", q14g: "Tidak",
          j_a: "Tidak", j_b: "Tidak", j_c: "Tidak", j_d: "Tidak", j_e: "Tidak"
        },
        l1: {
          kas: [
            {
              id: "ak-umkm-kas-1",
              kode: "0102",
              deskripsi: "Tabungan (Bank/Lembaga Keuangan)",
              nomorAkun: "55556666",
              atasNama: "TUAN A",
              institusi: "BANK NASIONAL",
              lokasi: "Indonesia",
              tahun: "2005",
              saldo: 500000000,
              keterangan: ""
            }
          ],
          bergerak: [
            {
              id: "ak-umkm-brg-1",
              kode: "0403",
              tipe: "Mobil Penumpang",
              merk: "Kendaraan Usaha",
              nopol: "B 8899 UMKM",
              kepemilikan: "Atas nama sendiri",
              npwpPemilik: "1234567890123456",
              namaPemilik: "TUAN A",
              tahun: "2024",
              biayaPerolehan: 400000000,
              nilaiSaatIni: 380000000,
              keterangan: ""
            }
          ],
          tidakBergerak: [
            {
              id: "ak-umkm-tb-1",
              kode: "0502",
              deskripsi: "Tanah dan/atau Bangunan untuk Tempat Tinggal / Rumah Toko",
              lokasi: "Jl. Kuningan Timur, Jakarta",
              luasTanah: 150,
              luasBangunan: 200,
              sumberKepemilikan: "Hasil Sendiri",
              nomorSertifikat: "SHM-2010-88",
              tahun: "2010",
              biayaPerolehan: 600000000,
              nilaiSaatIni: 1200000000,
              keterangan: ""
            }
          ],
          utang: [
            {
              id: "ak-umkm-utg-1",
              kode: "101",
              deskripsi: "Utang Bank / Lembaga Keuangan Bukan Bank (KPR, Leasing Kendaraan, dll.)",
              npwpKreditur: "0044556677889900",
              namaKreditur: "Bank Suip",
              negara: "Indonesia",
              tahun: "2024",
              saldo: 800000000,
              keterangan: ""
            }
          ],
          keluarga: [],
          pekerjaan: [],
          buktiPotong: []
        },
        l2: {
          finalList: [
            {
              id: "auto-umkm-final",
              isAutoUmkm: true,
              npwpPemotong: "1234567890123456",
              namaPemotong: "Penyetoran Sendiri (KAP-KJS 411128-420)",
              kodeObjek: "28-423-99",
              objek: "Penghasilan yang dikenakan pajak bersifat final sesuai PP 23 Tahun 2018 / PP 55 Tahun 2022 (Peredaran Bruto Tertentu 0,5%)",
              dpp: 1710000000,
              pphTerutang: 6050000
            }
          ],
          nonObjekList: [],
          luarNegeriList: []
        },
        l3b: {
          umkmOmzet: [
            125000000, 150000000, 120000000, 135000000, 145000000, 165000000,
            175000000, 125000000, 120000000, 100000000, 150000000, 200000000
          ],
          umkmDisetor: [0, 0, 0, 150000, 725000, 825000, 875000, 625000, 600000, 500000, 750000, 1000000],
          umkmDipotong: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          nppnList: []
        },
        l3a4: { pencatatanList: [], dnLainnyaList: [] },
        expectedTotals: {
          neto: 0,
          ptkpAmount: 54000000,
          pkp: 0,
          pphTerutang: 0,
          kreditPajak: 0,
          kurangLebihBayar: 0,
          umkmTotalOmzet: 1710000000,
          umkmPphFinal: 6050000,
          l2UmkmDpp: 1710000000,
          totalHarta: 2080000000,
          totalUtang: 800000000
        }
      }
    }
  ];

  global.SPT_CORETAX_DATA = {
    DEFAULT_GAS_URL: DEFAULT_GAS_URL,
    GAS_SCRIPT_TEMPLATE: GAS_SCRIPT_TEMPLATE,
    MONTHS: MONTHS,
    PTKP_OPTIONS: PTKP_OPTIONS,
    PASAL17_BRACKETS: PASAL17_BRACKETS,
    ASSET_CODES: ASSET_CODES,
    DEBT_CODES: DEBT_CODES,
    FINAL_OBJECT_CODES: FINAL_OBJECT_CODES,
    COUNTRIES: COUNTRIES,
    OWNERSHIP_TYPES: OWNERSHIP_TYPES,
    SOURCE_TYPES: SOURCE_TYPES,
    CASES: CASES,
    getPtkpAmount: getPtkpAmount,
    calculatePasal17: calculatePasal17,
    calculateUmkmMonthly: calculateUmkmMonthly
  };
})(window);
