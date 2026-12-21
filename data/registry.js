(function (global) {
  "use strict";

  global.BREVET_MODULES = [
    {
      id: "pph21",
      title: "PPh Pasal 21",
      subtitle: "PMK 168/2023, PP 58/2023 & PMK 66/2023",
      description:
        "Latihan tryout Brevet Pajak materi Pajak Penghasilan Pasal 21/26 yang mencakup konsep pemotong & penerima penghasilan, PTKP, skema TER Bulanan & Harian, penghitungan Masa Pajak Terakhir, Bukan Pegawai, Peserta Kegiatan, Mantan Pegawai, serta Natura dan Kenikmatan.",
      sources: [
        "Materi PPh Pasal 21 (Konsep - Penghitungan).pdf",
        "2023pmkeuangan168.pdf (PMK 168/2023)",
        "Slide PMK Natura Rev.2.pptx (PMK 66/2023)"
      ],
      questions: global.QUIZ_BANK_PPH21 || [],
      reference: global.PPH21_REFERENCE || null
    }
  ];
})(window);
