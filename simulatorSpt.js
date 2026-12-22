(function (global, doc) {
  "use strict";

  const STORAGE_KEY = "brevet_spt_coretax_v1";
  const GAS_URL_KEY = "brevet_spt_gas_url_v1";
  const PARTICIPANT_KEY = "brevet_spt_participant_v1";
  const DATA = global.SPT_CORETAX_DATA;
  if (!DATA) return;

  const store = global.safeStorage || {
    getItem: function () { return null; },
    setItem: function () {},
    removeItem: function () {}
  };

  const ICONS = {
    pencil: '<svg class="spt-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    trash: '<svg class="spt-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
    plus: '<svg class="spt-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    eye: '<svg class="spt-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    printer: '<svg class="spt-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    download: '<svg class="spt-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
    chevron: '<svg class="spt-acc-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    check: '<svg class="spt-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
    doc: '<svg class="spt-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>',
    shield: '<svg class="spt-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 4v6c0 5-3.5 9.2-8 10-4.5-.8-8-5-8-10V6l8-4Z"/><path d="M9 12l2 2 4-4"/></svg>',
    gear: '<svg class="spt-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 .99-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51.99H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
    refresh: '<svg class="spt-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>'
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(val) {
    return String(val === null || val === undefined ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatID(num) {
    const n = Math.round(Number(num) || 0);
    const neg = n < 0;
    const absStr = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return neg ? "-" + absStr : absStr;
  }

  function formatRp(num) {
    const n = Math.round(Number(num) || 0);
    return n < 0 ? "-Rp" + formatID(Math.abs(n)) : "Rp" + formatID(n);
  }

  function parseID(str, allowNegative) {
    let s = String(str === null || str === undefined ? "" : str).trim();
    const neg = allowNegative && s.indexOf("-") === 0;
    const digits = s.replace(/[^\d]/g, "");
    if (!digits) return 0;
    const val = Number(digits);
    return neg ? -val : val;
  }

  function makeId(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function formatDateID(dateObj) {
    const d = dateObj || new Date();
    return d.getDate() + " " + DATA.MONTHS[d.getMonth()] + " " + d.getFullYear();
  }

  function getCaseById(caseId) {
    return DATA.CASES.find(function (c) { return c.id === caseId; }) || DATA.CASES[0];
  }

  function createBlankForm(caseObj, modelStatus) {
    const p = caseObj.profile;
    const preKeluarga = deepClone((caseObj.prepopulated && caseObj.prepopulated.l1c) || []);
    return {
      header: {
        tahunPajak: 2025,
        periodeMulai: 1,
        periodeAkhir: 12,
        status: modelStatus || "Normal",
        sumberPenghasilan: "Pekerjaan",
        metode: "Pencatatan"
      },
      identitas: {
        nikNpwp: p.nikNpwp,
        nama: p.nama,
        jenisId: p.jenisId,
        noId: p.noId,
        telepon: p.telepon,
        email: p.email,
        statusSuamiIstri: "",
        npwpSuamiIstri: ""
      },
      induk: {
        q1a: "Tidak",
        q1b1: "Tidak",
        q1b2: "Tidak",
        q1b3: "Pembukuan",
        q1c: "Tidak",
        q1d: "Tidak",
        q3: "Tidak",
        angka3Nominal: 0,
        ptkp: "TK/0",
        q8: "Tidak",
        angka8Nominal: 0,
        q10a: "Tidak",
        angka10b: 0,
        angka10c: 0,
        q10d: "Tidak",
        angka10dNominal: 0,
        q11b: "Tidak",
        angka11bNominal: 0,
        f_sebelumnya: 0,
        g_opsi: "",
        g_bank: "",
        g_rekening: "",
        g_namaRekening: "",
        q13a: "Tidak",
        q13b: "Tidak",
        q13c: "Tidak",
        q14b: "Tidak",
        q14c: "Tidak",
        q14d: "Tidak",
        q14e: "Tidak",
        q14f: "Tidak",
        q14g: "Tidak",
        j_a: "Tidak",
        j_b: "Tidak",
        j_c: "Tidak",
        j_d: "Tidak",
        j_e: "Tidak",
        k_pernyataan: false,
        k_penandatangan: "Wajib Pajak"
      },
      l1: {
        kas: [],
        bergerak: [],
        tidakBergerak: [],
        utang: [],
        keluarga: preKeluarga,
        pekerjaan: [],
        buktiPotong: []
      },
      l2: {
        finalList: [],
        nonObjekList: [],
        luarNegeriList: []
      },
      l3b: {
        umkmOmzet: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        umkmDisetor: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        umkmDipotong: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        opptList: [],
        nppnList: []
      },
      l3a4: {
        pencatatanList: [],
        dnLainnyaList: []
      },
      computed: {}
    };
  }

  function createEmptyCaseBucket() {
    return {
      portalSection: "konsep", // "konsep" | "menunggu" | "dilaporkan"
      subView: "list",         // "list" | "wizard" | "editor"
      wizardStep: 1,
      wizardData: {
        jenisPajak: "PPh Orang Pribadi",
        jenisPeriode: "SPT Tahunan",
        periodeLabel: "Januari 2025 - Desember 2025",
        model: "Normal"
      },
      drafts: [],
      waitingPayments: [],
      reportedSpts: [],
      activeRecordId: null,
      activeRecordMode: "draft", // "draft" | "readonly"
      activeFormTab: "induk"
    };
  }

  function loadAllState() {
    const fallback = {
      activeCaseId: DATA.CASES[0].id,
      showSoalDrawer: true,
      cases: {}
    };
    DATA.CASES.forEach(function (c) {
      fallback.cases[c.id] = createEmptyCaseBucket();
    });

    try {
      const raw = store.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return fallback;
      const res = {
        activeCaseId: parsed.activeCaseId && fallback.cases[parsed.activeCaseId] ? parsed.activeCaseId : DATA.CASES[0].id,
        showSoalDrawer: typeof parsed.showSoalDrawer === "boolean" ? parsed.showSoalDrawer : true,
        cases: {}
      };
      DATA.CASES.forEach(function (c) {
        const savedBucket = parsed.cases && parsed.cases[c.id];
        res.cases[c.id] = savedBucket && typeof savedBucket === "object"
          ? Object.assign(createEmptyCaseBucket(), savedBucket)
          : createEmptyCaseBucket();
      });
      return res;
    } catch (_e) {
      return fallback;
    }
  }

  let appState = loadAllState();
  let accordionState = {
    header: true, A: true, B: true, C: true, D: true, E: true,
    F: false, G: false, H: true, I: true, J: true, K: true
  };
  let rootEl = null;
  let toastTimer = null;
  let currentModalCleanup = null;
  let modalOpen = false;
  let modalKeyHandlerBound = false;

  function saveState() {
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (_e) {
      // Abaikan
    }
  }

  function getActiveCase() {
    return getCaseById(appState.activeCaseId);
  }

  function getBucket(caseId) {
    const id = caseId || appState.activeCaseId;
    if (!appState.cases[id]) appState.cases[id] = createEmptyCaseBucket();
    return appState.cases[id];
  }

  function getActiveRecord() {
    const bucket = getBucket();
    if (!bucket.activeRecordId) return null;
    if (bucket.activeRecordMode === "readonly") {
      return bucket.reportedSpts.find(function (r) { return r.id === bucket.activeRecordId; }) ||
        bucket.waitingPayments.find(function (r) { return r.id === bucket.activeRecordId; }) || null;
    }
    return bucket.drafts.find(function (r) { return r.id === bucket.activeRecordId; }) || null;
  }

  function getGasUrl() {
    const saved = store.getItem(GAS_URL_KEY);
    return (saved !== null && saved !== "") ? saved : (DATA.DEFAULT_GAS_URL || "");
  }

  function getParticipant() {
    try {
      const raw = store.getItem(PARTICIPANT_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === "object") {
          return { nama: p.nama || "", nim: p.nim || "", kelas: p.kelas || "" };
        }
      }
    } catch (_e) {
      // Abaikan
    }
    return { nama: "", nim: "", kelas: "" };
  }

  function saveParticipant(p) {
    store.setItem(PARTICIPANT_KEY, JSON.stringify({
      nama: String(p.nama || "").trim(),
      nim: String(p.nim || "").trim(),
      kelas: String(p.kelas || "").trim()
    }));
  }

  function syncNppnToL3a4(form) {
    const existingById = {};
    (form.l3a4.pencatatanList || []).forEach(function (row) {
      existingById[row.id] = row;
    });
    const next = (form.l3b.nppnList || []).map(function (src) {
      const bruto = (src.monthly || []).reduce(function (sum, v) { return sum + (Number(v) || 0); }, 0);
      const prev = existingById[src.id];
      const normaPct = prev ? (Number(prev.normaPct) || 0) : 0;
      return {
        id: src.id,
        tku: src.tku,
        jenisUsaha: src.jenisUsaha,
        bruto: bruto,
        normaPct: normaPct,
        neto: Math.round(bruto * normaPct / 100)
      };
    });
    form.l3a4.pencatatanList = next;
  }

  function syncUmkmToL2(form, umkmCalc) {
    const list = form.l2.finalList || [];
    const idx = list.findIndex(function (x) { return x.isAutoUmkm; });
    const shouldShow = form.induk.q1b1 === "Ya" && form.induk.q1b2 === "UMKM" && (umkmCalc.totalTerutang > 0 || umkmCalc.totalDisetor > 0 || umkmCalc.totalBruto > 0);
    if (shouldShow) {
      const pphAuto = umkmCalc.totalDisetor > 0 ? umkmCalc.totalDisetor : umkmCalc.totalTerutang;
      if (idx === -1) {
        list.unshift({
          id: "auto-umkm-final",
          isAutoUmkm: true,
          npwpPemotong: form.identitas.nikNpwp,
          namaPemotong: "Penyetoran Sendiri (KAP-KJS 411128-420)",
          kodeObjek: "28-423-99",
          objek: DATA.FINAL_OBJECT_CODES[0].label,
          dpp: 0,
          pphTerutang: pphAuto
        });
      } else {
        list[idx].pphTerutang = pphAuto;
      }
    } else if (idx !== -1 && list[idx].dpp === 0) {
      list.splice(idx, 1);
    }
    form.l2.finalList = list;
  }

  function getVisibleTabs(form) {
    const tabs = ["induk", "L1"];
    const i = form.induk;
    if (i.q14c === "Ya" || i.q14d === "Ya" || i.q1d === "Ya") {
      tabs.push("L2");
    }
    if (i.q1b1 === "Ya" && (i.q1b2 === "UMKM" || i.q1b2 === "OPPT" || i.q1b3 === "NPPN")) {
      tabs.push("L3B");
    }
    if ((i.q1b1 === "Ya" && i.q1b3 === "NPPN") || i.q1c === "Ya") {
      tabs.push("L3A4");
    }
    return tabs;
  }

  function recomputeForm(form) {
    if (!form) return {};

    // Metode Pencatatan mengunci 14e, 14f, dan J.a
    if (form.header.metode === "Pencatatan") {
      form.induk.q14e = "Tidak";
      form.induk.q14f = "Tidak";
      form.induk.j_a = "Tidak";
    }

    // Sinkronisasi UMKM & NPPN
    const umkmCalc = DATA.calculateUmkmMonthly(form.l3b.umkmOmzet, form.l3b.umkmDisetor, form.l3b.umkmDipotong);
    syncNppnToL3a4(form);
    syncUmkmToL2(form, umkmCalc);

    // Total L-1
    const totalKas = (form.l1.kas || []).reduce(function (s, x) { return s + (Number(x.saldo) || 0); }, 0);
    const totalBergerak = (form.l1.bergerak || []).reduce(function (s, x) { return s + (Number(x.nilaiSaatIni) || 0); }, 0);
    const totalTidakBergerak = (form.l1.tidakBergerak || []).reduce(function (s, x) { return s + (Number(x.nilaiSaatIni) || 0); }, 0);
    const totalHarta = totalKas + totalBergerak + totalTidakBergerak;
    const totalUtang = (form.l1.utang || []).reduce(function (s, x) { return s + (Number(x.saldo) || 0); }, 0);
    const totalL1d = (form.l1.pekerjaan || []).reduce(function (s, x) { return s + (Number(x.neto) || 0); }, 0);
    const totalL1e = (form.l1.buktiPotong || []).reduce(function (s, x) { return s + (Number(x.pphDipotong) || 0); }, 0);

    // Total L-3A-4 & L-2
    const totalNppnBruto = (form.l3a4.pencatatanList || []).reduce(function (s, x) { return s + (Number(x.bruto) || 0); }, 0);
    const totalNppnNeto = (form.l3a4.pencatatanList || []).reduce(function (s, x) { return s + (Number(x.neto) || 0); }, 0);
    const totalDnLain = (form.l3a4.dnLainnyaList || []).reduce(function (s, x) { return s + (Number(x.neto) || 0); }, 0);
    const totalLnNeto = (form.l2.luarNegeriList || []).reduce(function (s, x) { return s + (Number(x.neto) || 0); }, 0);
    const totalFinalDpp = (form.l2.finalList || []).reduce(function (s, x) { return s + (Number(x.dpp) || 0); }, 0);
    const totalFinalPph = (form.l2.finalList || []).reduce(function (s, x) { return s + (Number(x.pphTerutang) || 0); }, 0);

    // Induk Bagian B
    const angka1a = form.induk.q1a === "Ya" ? totalL1d : 0;
    const angka1b5 = (form.induk.q1b1 === "Ya" && form.induk.q1b3 === "NPPN") ? totalNppnNeto : 0;
    const angka1c = form.induk.q1c === "Ya" ? totalDnLain : 0;
    const angka1d = form.induk.q1d === "Ya" ? totalLnNeto : 0;

    // Induk Bagian C
    const angka2 = angka1a + angka1b5 + angka1c + angka1d;
    const angka3 = form.induk.q3 === "Ya" ? (Number(form.induk.angka3Nominal) || 0) : 0;
    const angka4 = Math.max(0, angka2 - angka3);
    const ptkpAmount = DATA.getPtkpAmount(form.induk.ptkp);
    const angka6 = Math.max(0, angka4 - ptkpAmount);
    const angka7 = DATA.calculatePasal17(angka6);
    const angka8 = form.induk.q8 === "Ya" ? Math.min(angka7, Number(form.induk.angka8Nominal) || 0) : 0;
    const angka9 = Math.max(0, angka7 - angka8);

    // Induk Bagian D
    const angka10a = form.induk.q10a === "Ya" ? totalL1e : 0;
    const angka10b = Number(form.induk.angka10b) || 0;
    const angka10c = Number(form.induk.angka10c) || 0;
    const angka10d = form.induk.q10d === "Ya" ? (Number(form.induk.angka10dNominal) || 0) : 0;

    // Induk Bagian E
    const angka11a = angka9 - angka10a - angka10b - angka10c + angka10d;
    const angka11b = (angka11a > 0 && form.induk.q11b === "Ya") ? Math.min(angka11a, Number(form.induk.angka11bNominal) || 0) : 0;
    const angka11c = angka11a - angka11b;

    form.computed = {
      umkm: umkmCalc,
      totalKas: totalKas,
      totalBergerak: totalBergerak,
      totalTidakBergerak: totalTidakBergerak,
      totalHarta: totalHarta,
      totalUtang: totalUtang,
      totalL1d: totalL1d,
      totalL1e: totalL1e,
      totalNppnBruto: totalNppnBruto,
      totalNppnNeto: totalNppnNeto,
      totalDnLain: totalDnLain,
      totalLnNeto: totalLnNeto,
      totalFinalDpp: totalFinalDpp,
      totalFinalPph: totalFinalPph,
      angka1a: angka1a,
      angka1b5: angka1b5,
      angka1c: angka1c,
      angka1d: angka1d,
      angka2: angka2,
      angka3: angka3,
      angka4: angka4,
      ptkpAmount: ptkpAmount,
      angka6: angka6,
      angka7: angka7,
      angka8: angka8,
      angka9: angka9,
      angka10a: angka10a,
      angka10b: angka10b,
      angka10c: angka10c,
      angka10d: angka10d,
      angka11a: angka11a,
      angka11b: angka11b,
      angka11c: angka11c,
      angka14h: umkmCalc.kelebihanSetor
    };
    return form.computed;
  }

  function showToast(msg, tone) {
    let existing = doc.getElementById("sptToast");
    if (existing) existing.remove();
    const div = doc.createElement("div");
    div.id = "sptToast";
    div.className = "spt-toast" + (tone === "error" ? " toast-error" : tone === "success" ? " toast-success" : "");
    div.setAttribute("role", tone === "error" ? "alert" : "status");
    div.textContent = msg;
    doc.body.appendChild(div);
    if (toastTimer) global.clearTimeout(toastTimer);
    toastTimer = global.setTimeout(function () {
      if (div.parentNode) div.remove();
    }, 3600);
  }

  function closeModal() {
    const overlay = doc.getElementById("sptModalOverlay");
    if (overlay) overlay.remove();
    modalOpen = false;
    if (typeof currentModalCleanup === "function") {
      const fn = currentModalCleanup;
      currentModalCleanup = null;
      fn();
    }
  }

  function ensureModalEscHandler() {
    if (modalKeyHandlerBound) return;
    modalKeyHandlerBound = true;
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modalOpen) {
        e.preventDefault();
        closeModal();
      }
    });
  }

  function openModal(opts) {
    ensureModalEscHandler();
    closeModal();
    const triggerEl = doc.activeElement;
    const overlay = doc.createElement("div");
    overlay.id = "sptModalOverlay";
    overlay.className = "spt-modal-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "sptModalTitle");

    const dialog = doc.createElement("div");
    dialog.className = "spt-modal-dialog" + (opts.wide ? " wide" : "");

    const header = doc.createElement("div");
    header.className = "spt-modal-header";
    header.innerHTML = '<h3 id="sptModalTitle">' + esc(opts.title || "Dialog") + '</h3>' +
      '<button type="button" class="spt-modal-close" aria-label="Tutup dialog">&times;</button>';

    const body = doc.createElement("div");
    body.className = "spt-modal-body";
    if (typeof opts.bodyHtml === "string") body.innerHTML = opts.bodyHtml;
    else if (opts.bodyNode) body.appendChild(opts.bodyNode);

    const footer = doc.createElement("div");
    footer.className = "spt-modal-footer";
    if (typeof opts.footerHtml === "string") footer.innerHTML = opts.footerHtml;

    dialog.appendChild(header);
    dialog.appendChild(body);
    if (opts.footerHtml) dialog.appendChild(footer);
    overlay.appendChild(dialog);
    doc.body.appendChild(overlay);
    modalOpen = true;

    currentModalCleanup = function () {
      if (triggerEl && typeof triggerEl.focus === "function" && doc.body.contains(triggerEl)) {
        triggerEl.focus();
      }
    };

    header.querySelector(".spt-modal-close").addEventListener("click", closeModal);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeModal();
    });

    if (typeof opts.onMount === "function") {
      opts.onMount(body, footer, overlay);
    }

    const firstInput = body.querySelector("input, select, textarea, button");
    if (firstInput) firstInput.focus();
    else header.querySelector(".spt-modal-close").focus();
  }

  function bindMoneyInputs(scopeEl, onUpdate) {
    scopeEl.querySelectorAll("input[data-money]").forEach(function (inp) {
      const allowNeg = inp.getAttribute("data-allow-neg") === "1";
      inp.addEventListener("input", function () {
        const num = parseID(inp.value, allowNeg);
        inp.value = inp.value === "" ? "" : (inp.value === "-" && allowNeg ? "-" : formatID(num));
        if (typeof onUpdate === "function") onUpdate(inp, num);
      });
      inp.addEventListener("blur", function () {
        const num = parseID(inp.value, allowNeg);
        inp.value = formatID(num);
      });
    });
  }

  function generateBpeNumber(kppCode) {
    const num = String(Math.floor(10000 + Math.random() * 89999));
    return "BPE-" + num + "/" + (kppCode || "KPP.011") + "/2026";
  }

  function generateBillingCode() {
    let out = "041";
    for (let i = 0; i < 12; i++) out += String(Math.floor(Math.random() * 10));
    return out;
  }

  function generateNtpn() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
    let out = "";
    for (let i = 0; i < 16; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }

  function generateQrSvg(seed) {
    const size = 21;
    let hash = 2166136261;
    const str = String(seed || "BPE-CORETAX");
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const cells = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinder = (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
        let on = false;
        if (inFinder) {
          const lr = r >= size - 7 ? r - (size - 7) : r;
          const lc = c >= size - 7 ? c - (size - 7) : c;
          on = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        } else {
          const bit = Math.abs(Math.imul(hash ^ (r * 31 + c * 17), 2654435761)) % 7;
          on = bit < 3;
        }
        if (on) cells.push('<rect x="' + c + '" y="' + r + '" width="1" height="1"/>');
      }
    }
    return '<svg width="88" height="88" viewBox="0 0 ' + size + ' ' + size + '" fill="#0f172a" role="img" aria-label="Kode QR Verifikasi BPE">' +
      '<rect width="' + size + '" height="' + size + '" fill="#ffffff"/>' + cells.join("") + '</svg>';
  }

  // Evaluasi Jawaban terhadap Kunci Studi Kasus
  function evaluateForm(caseObj, form) {
    const c = recomputeForm(form);
    const ak = caseObj.answerKey;
    const exp = ak.expectedTotals;
    const checks = [];

    function push(label, ok, userVal, expectedVal, note) {
      checks.push({ label: label, ok: Boolean(ok), userVal: userVal, expectedVal: expectedVal, note: note || "" });
    }

    push(
      "Header: Sumber Penghasilan & Metode",
      form.header.sumberPenghasilan === ak.header.sumberPenghasilan && form.header.metode === ak.header.metode,
      form.header.sumberPenghasilan + " / " + form.header.metode,
      ak.header.sumberPenghasilan + " / " + ak.header.metode,
      "Menentukan kolom lampiran dan fasilitas pembukuan/pencatatan."
    );

    push(
      "Induk B.1.a (Penghasilan DN dari Pekerjaan)",
      form.induk.q1a === ak.induk.q1a,
      form.induk.q1a,
      ak.induk.q1a,
      ak.induk.q1a === "Ya" ? "Aktifkan untuk mengisi L-1 Bagian D dari BPA1." : "Pilih Tidak jika tidak bekerja sebagai karyawan."
    );

    push(
      "Induk B.1.b.1 (Usaha dan/atau Pekerjaan Bebas)",
      form.induk.q1b1 === ak.induk.q1b1,
      form.induk.q1b1,
      ak.induk.q1b1,
      "Menampilkan opsi 1.b.2 (UMKM/OPPT) dan 1.b.3 (NPPN/Final/Pembukuan)."
    );

    if (caseObj.id === "pekerjaan_bebas") {
      push(
        "Induk B.1.b.3 (Penggunaan NPPN)",
        form.induk.q1b3 === "NPPN",
        form.induk.q1b3,
        "NPPN",
        "Wajib memilih NPPN agar tab L-3B dan L-3A-4 muncul."
      );
      push(
        "Lampiran L-3B Bagian C (Total Peredaran Bruto)",
        c.totalNppnBruto === exp.nppnBruto,
        formatRp(c.totalNppnBruto),
        formatRp(exp.nppnBruto),
        "Omzet Akuntan 12 bulan x Rp200.000.000."
      );
      const normaRow = (form.l3a4.pencatatanList || [])[0];
      push(
        "Lampiran L-3A-4 Bagian A (Tarif Norma %)",
        normaRow && Number(normaRow.normaPct) === exp.nppnNorma,
        normaRow ? normaRow.normaPct + "%" : "Kosong",
        exp.nppnNorma + "%",
        "Sesuai PER-17/PJ/2015 untuk Akuntan di Jakarta."
      );
    }

    if (caseObj.id === "umkm") {
      push(
        "Induk B.1.b.2 & 1.b.3 (WP OP UMKM PPh Final)",
        form.induk.q1b2 === "UMKM" && form.induk.q1b3 === "Final",
        form.induk.q1b2 + " / " + form.induk.q1b3,
        "UMKM / Final",
        "Mengaktifkan L-3B Bagian A dan memastikan neto non-final = 0."
      );
      push(
        "Induk I.14c (Penghasilan PPh Final)",
        form.induk.q14c === "Ya",
        form.induk.q14c,
        "Ya",
        "Wajib Ya agar Lampiran L-2 Bagian A muncul."
      );
      push(
        "Lampiran L-3B Bagian A (Omzet & PPh Final 0,5%)",
        c.umkm.totalBruto === exp.umkmTotalOmzet && c.umkm.totalTerutang === exp.umkmPphFinal && c.umkm.totalSelisih === 0,
        "Omzet " + formatRp(c.umkm.totalBruto) + ", PPh " + formatRp(c.umkm.totalTerutang) + ", Selisih " + formatRp(c.umkm.totalSelisih),
        "Omzet " + formatRp(exp.umkmTotalOmzet) + ", PPh " + formatRp(exp.umkmPphFinal) + ", Selisih Rp0",
        "Batas tidak kena pajak Rp500.000.000; pastikan setoran Buku Besar ditarik."
      );
      const umkmL2 = (form.l2.finalList || []).find(function (x) { return x.kodeObjek === "28-423-99"; });
      push(
        "Lampiran L-2 Bagian A (DPP Kode 28-423-99)",
        umkmL2 && Number(umkmL2.dpp) === exp.l2UmkmDpp,
        umkmL2 ? formatRp(umkmL2.dpp) : "Kosong",
        formatRp(exp.l2UmkmDpp),
        "DPP penyetoran mandiri PPh Final PP 23/55 sama dengan total omzet."
      );
    }

    push(
      "Induk C.5 (Status PTKP)",
      form.induk.ptkp === ak.induk.ptkp,
      form.induk.ptkp + " (" + formatRp(c.ptkpAmount) + ")",
      ak.induk.ptkp + " (" + formatRp(exp.ptkpAmount) + ")",
      "Sesuai kondisi keluarga pada awal tahun pajak."
    );

    if (caseObj.id !== "umkm") {
      push(
        "Induk C.2 (Penghasilan Neto Setahun)",
        c.angka2 === exp.neto,
        formatRp(c.angka2),
        formatRp(exp.neto),
        "Ter-prefill otomatis dari lampiran sumber penghasilan."
      );
      push(
        "Induk C.6 & C.7 (PKP & PPh Terutang Pasal 17)",
        c.angka6 === exp.pkp && c.angka7 === exp.pphTerutang,
        "PKP " + formatRp(c.angka6) + " | PPh " + formatRp(c.angka7),
        "PKP " + formatRp(exp.pkp) + " | PPh " + formatRp(exp.pphTerutang),
        "Tarif progresif Pasal 17 UU HPP atas PKP dibulatkan ribuan ke bawah."
      );
      push(
        "Induk D.10a (Kredit Pajak Dipotong Pihak Lain)",
        form.induk.q10a === "Ya" && c.angka10a === exp.kreditPajak,
        formatRp(c.angka10a),
        formatRp(exp.kreditPajak),
        "Tarik data bukti potong pre-populated pada L-1 Bagian E."
      );
      push(
        "Induk E.11a/11c (Status Kurang/Lebih Bayar)",
        c.angka11c === exp.kurangLebihBayar,
        formatRp(c.angka11c),
        formatRp(exp.kurangLebihBayar),
        exp.kurangLebihBayar === 0 ? "Status SPT harus Nihil (Rp0)." : "Status SPT Kurang Bayar sebesar Rp280.225.000."
      );
    }

    push(
      "Lampiran L-1 Bagian A (Total Nilai Harta)",
      c.totalHarta === exp.totalHarta,
      formatRp(c.totalHarta),
      formatRp(exp.totalHarta),
      "Jumlah saldo kas + nilai saat ini harta bergerak dan tidak bergerak."
    );

    push(
      "Lampiran L-1 Bagian B (Utang Akhir Tahun)",
      form.induk.q14b === "Ya" && c.totalUtang === exp.totalUtang,
      "14b=" + form.induk.q14b + " | " + formatRp(c.totalUtang),
      "14b=Ya | " + formatRp(exp.totalUtang),
      "Pilih Ya pada Induk I.14b lalu catat saldo utang di L-1 Bagian B."
    );

    const passed = checks.filter(function (x) { return x.ok; }).length;
    const total = checks.length;
    const scorePercent = total > 0 ? Math.round((passed / total) * 100) : 0;
    return { passed: passed, total: total, scorePercent: scorePercent, checks: checks };
  }

  function buildInfoPillText(key, form) {
    const i = form.induk;
    switch (key) {
      case "q1a":
        return i.q1a === "Ya" ? "Ya, silahkan mengisi Lampiran 1 Bagian D" : "Tidak, silahkan lanjut pertanyaan berikutnya";
      case "q1b1":
        return i.q1b1 === "Ya" ? "Ya, lanjutkan ke pertanyaan 1.b.2 dan 1.b.3" : "Tidak, lanjutkan ke pertanyaan 1.c";
      case "q1b2":
        if (i.q1b2 === "UMKM") return "Ya, WP OP Peredaran Bruto Tertentu (Isi Lampiran 3B Bagian A)";
        if (i.q1b2 === "OPPT") return "Ya, WP OPPT (Isi Lampiran 3B Bagian B)";
        return "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "q1b3":
        if (i.q1b3 === "NPPN") return "Ya, pengguna NPPN (Isi Lampiran 3B Bagian C dan Lampiran 3A-4 Bagian A)";
        if (i.q1b3 === "Final") return "Tidak, hanya menerima penghasilan final usaha dan tidak menyelenggarakan pembukuan";
        return "Tidak, saya menyelenggarakan pembukuan";
      case "q1c":
        return i.q1c === "Ya" ? "Ya, silahkan mengisi Lampiran 3A-4 Bagian B" : "Tidak, lanjutkan ke pertanyaan 1.d";
      case "q1d":
        return i.q1d === "Ya" ? "Ya, silahkan mengisi Lampiran 2 Bagian C" : "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "q3":
        return i.q3 === "Ya" ? "Ya, masukkan jumlah pengurang penghasilan neto" : "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "q8":
        return i.q8 === "Ya" ? "Ya, masukkan jumlah pengurang PPh terutang" : "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "q10a":
        return i.q10a === "Ya" ? "Ya, silahkan mengisi Lampiran 1 Bagian E" : "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "q10d":
        return i.q10d === "Ya" ? "Ya, masukkan jumlah pengembalian/pengurangan kredit PPh LN" : "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "q11b":
        return i.q11b === "Ya" ? "Ya, masukkan nilai pada Surat Keputusan Persetujuan" : "Tidak. Saya tidak memiliki";
      case "q13a":
        return i.q13a === "Ya" ? "Ya, angsuran dihitung 1/12 dari PPh terutang" : "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "q13b":
        return i.q13b === "Ya" ? "Ya, isi Lampiran 4 Bagian A" : "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "q13c":
        return i.q13c === "Ya" ? "Ya, angsuran 0,75% dari peredaran bruto tiap tempat usaha" : "Tidak, tidak ada kewajiban angsuran PPh Pasal 25";
      case "q14b":
        return i.q14b === "Ya" ? "Ya, silahkan mengisi Lampiran 1 Tabel B" : "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "q14c":
        return i.q14c === "Ya" ? "Ya, silahkan mengisi Lampiran 2 Tabel A" : "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "q14d":
        return i.q14d === "Ya" ? "Ya, silahkan mengisi Lampiran 2 Tabel B" : "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "q14e":
        return form.header.metode === "Pencatatan" ? "Otomatis Tidak (metode Pencatatan)" : (i.q14e === "Ya" ? "Ya, isi Lampiran 3C" : "Tidak, lanjutkan");
      case "q14f":
        return form.header.metode === "Pencatatan" ? "Otomatis Tidak (metode Pencatatan)" : (i.q14f === "Ya" ? "Ya, isi Lampiran 3D" : "Tidak, lanjutkan");
      case "q14g":
        return i.q14g === "Ya" ? "Ya, pastikan laporan realisasi investasi telah disampaikan" : "Tidak, lanjutkan ke pertanyaan berikutnya";
      case "j_a":
        return form.header.metode === "Pencatatan" ? "Tidak, jenis pencatatan tidak wajib melampirkan laporan keuangan." : (i.j_a === "Ya" ? "Ya, unggah laporan keuangan" : "Tidak ada berkas");
      case "j_b":
        return i.j_b === "Ya" ? "Ya, lampirkan bukti zakat/sumbangan keagamaan" : "Tidak ada berkas yang perlu dilampirkan";
      case "j_c":
        return i.j_c === "Ya" ? "Ya, lampirkan bukti potong luar negeri" : "Tidak ada berkas yang perlu dilampirkan";
      default:
        return "";
    }
  }

  function infoPill(text) {
    return '<div class="spt-info-pill">' + ICONS.info + '<span>' + esc(text) + '</span></div>';
  }

  // ===== RENDER FUNCTIONS =====
  function renderToolbarHtml(caseObj) {
    const casesHtml = DATA.CASES.map(function (c) {
      const active = c.id === caseObj.id;
      const chipCls = c.statusTone === "kb" ? "spt-chip-kb" : c.statusTone === "final" ? "spt-chip-final" : "spt-chip-nihil";
      return '<button type="button" class="spt-case-btn' + (active ? " active" : "") + '" data-action="select-case" data-case-id="' + esc(c.id) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        '<div class="spt-case-btn-top"><span class="spt-case-btn-title">' + esc(c.shortTitle) + '</span>' +
        '<span class="spt-case-chip ' + chipCls + '">' + esc(c.statusBadge) + '</span></div>' +
        '<div class="spt-case-btn-sub">' + esc(c.summary) + '</div></button>';
    }).join("");

    const facilityHtml = caseObj.nppnFacility
      ? '<span class="spt-facility-badge">' + ICONS.shield + ' Fasilitas Aktif: NPPN 2025 (' + esc(caseObj.nppnFacility.serviceCode) + ')</span>'
      : "";

    const bpa1Btn = caseObj.bpa1Document
      ? '<button type="button" class="spt-btn" data-action="view-bpa1">' + ICONS.doc + '<span>Lihat / Unduh BPA1</span></button>'
      : "";

    return '<section class="spt-toolbar" aria-label="Pengaturan dan Alat Belajar Simulator">' +
      '<div class="spt-toolbar-top">' +
        '<div class="spt-toolbar-heading">' +
          '<h2>Simulator SPT Tahunan PPh Orang Pribadi (Coretax DJP)</h2>' +
        '</div>' + facilityHtml +
      '</div>' +
      '<div class="spt-case-picker">' + casesHtml + '</div>' +
      '<div class="spt-toolbar-actions">' +
        '<button type="button" class="spt-btn' + (appState.showSoalDrawer ? " spt-btn-navy" : "") + '" data-action="toggle-soal">' + ICONS.doc + '<span>' + (appState.showSoalDrawer ? "Tutup Panel Soal" : "Buka Panel Soal") + '</span></button>' +
        bpa1Btn +
        '<button type="button" class="spt-btn" data-action="reset-case">' + ICONS.refresh + '<span>Reset Formulir</span></button>' +
      '</div></section>';
  }

  function renderSoalDrawerHtml(caseObj) {
    if (!appState.showSoalDrawer) return "";
    const points = caseObj.narrativePoints.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("");
    const tables = caseObj.caseTables.map(function (t) {
      const ths = t.headers.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("");
      const trs = t.rows.map(function (row) {
        return "<tr>" + row.map(function (cell, idx) {
          const isNum = idx === row.length - 1 && /^[\d.\-]+/.test(String(cell));
          return '<td' + (isNum ? ' class="num"' : "") + '>' + esc(cell) + '</td>';
        }).join("") + "</tr>";
      }).join("");
      return '<div class="spt-soal-table-wrap"><div class="spt-soal-table-title">' + esc(t.title) + '</div>' +
        '<div class="table-scroll"><table class="spt-table"><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table></div></div>';
    }).join("");

    return '<aside class="spt-soal-drawer" aria-label="Panel Soal Kasus">' +
      '<div class="spt-soal-head"><h3>Soal Kasus Aktif</h3>' +
      '<button type="button" class="spt-modal-close" data-action="toggle-soal" aria-label="Tutup panel soal">&times;</button></div>' +
      '<div class="spt-soal-body">' +
        '<p class="spt-soal-source"><strong>' + esc(caseObj.title) + '</strong></p>' +
        '<div class="spt-soal-section"><h4>Uraian Kasus</h4><ul class="spt-soal-list">' + points + '</ul></div>' +
        '<div class="spt-soal-section">' + tables + '</div>' +
      '</div></aside>';
  }

  function renderSidebarHtml(caseObj, bucket) {
    const p = caseObj.profile;
    const facPill = caseObj.nppnFacility
      ? '<span class="spt-wp-pill">NPPN 2025 Aktif</span>'
      : "";
    const links = [
      { id: "konsep", label: "Konsep SPT", count: bucket.drafts.length },
      { id: "menunggu", label: "SPT Menunggu Pembayaran", count: bucket.waitingPayments.length },
      { id: "dilaporkan", label: "SPT Dilaporkan", count: bucket.reportedSpts.length }
    ];
    const menuHtml = links.map(function (l) {
      const act = bucket.portalSection === l.id;
      return '<button type="button" class="spt-side-link' + (act ? " active" : "") + '" data-action="portal-nav" data-section="' + l.id + '"' + (act ? ' aria-current="page"' : "") + '>' +
        '<span>' + esc(l.label) + '</span><span class="spt-side-count">' + l.count + '</span></button>';
    }).join("");

    return '<aside class="spt-sidebar" aria-label="Menu Portal Coretax">' +
      '<div class="spt-wp-box">' +
        '<div class="spt-wp-npwp">' + esc(p.nikNpwp) + '</div>' +
        '<div class="spt-wp-nama">' + esc(p.nama) + '</div>' +
        '<div class="spt-wp-profesi">' + esc(p.profesi) + '</div>' + facPill +
      '</div>' +
      '<div class="spt-side-group">Surat Pemberitahuan (SPT)</div>' +
      '<div class="spt-side-menu">' + menuHtml + '</div>' +
    '</aside>';
  }

  function renderListViewHtml(bucket) {
    if (bucket.portalSection === "konsep") {
      const rowsHtml = bucket.drafts.length === 0
        ? '<tr><td colspan="5" class="spt-empty-cell">Belum ada konsep SPT. Klik tombol <strong>Buat Konsep SPT</strong> di atas untuk memulai Wizard 3 langkah.</td></tr>'
        : bucket.drafts.map(function (d, idx) {
          recomputeForm(d.form);
          return '<tr>' +
            '<td class="center"><div class="spt-actions-cell">' +
              '<button type="button" class="spt-btn-icon" data-action="edit-draft" data-id="' + esc(d.id) + '" title="Edit / Isi SPT" aria-label="Edit konsep SPT">' + ICONS.pencil + '</button>' +
              '<button type="button" class="spt-btn-icon spt-btn-icon-danger" data-action="delete-draft" data-id="' + esc(d.id) + '" title="Hapus Konsep SPT" aria-label="Hapus konsep SPT">' + ICONS.trash + '</button>' +
            '</div></td>' +
            '<td>PPh Orang Pribadi</td>' +
            '<td>SPT Tahunan PPh Wajib Pajak Orang Pribadi</td>' +
            '<td>' + esc(d.periodeLabel) + '</td>' +
            '<td>' + esc(d.form.header.status) + ' (Draf #' + (idx + 1) + ')</td>' +
          '</tr>';
        }).join("");

      return '<div class="spt-banner"><div><h3>SPT Belum Disampaikan</h3>' +
        '<p>Pastikan belum ada konsep SPT yang sama sebelum membuat konsep baru.</p></div>' +
        '<button type="button" class="spt-btn spt-btn-navy" data-action="open-wizard">' + ICONS.plus + '<span>Buat Konsep SPT</span></button></div>' +
        '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table">' +
          '<thead><tr><th class="center">Tindakan</th><th>Jenis Pajak</th><th>Jenis Surat Pemberitahuan Pajak</th><th>Masa Pajak</th><th>Model / Status</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody></table></div></div>';
    }

    if (bucket.portalSection === "menunggu") {
      const rowsHtml = bucket.waitingPayments.length === 0
        ? '<tr><td colspan="5" class="spt-empty-cell">Tidak ada SPT yang menunggu pembayaran. Status Kurang Bayar dengan Kode Billing akan muncul di sini.</td></tr>'
        : bucket.waitingPayments.map(function (w) {
          return '<tr>' +
            '<td><div class="spt-actions-cell">' +
              '<button type="button" class="spt-btn spt-btn-gold spt-btn-sm" data-action="pay-billing" data-id="' + esc(w.id) + '">Bayar Billing &amp; Tanda Tangan</button>' +
              '<button type="button" class="spt-btn-icon" data-action="view-readonly" data-id="' + esc(w.id) + '" title="Lihat SPT" aria-label="Lihat SPT">' + ICONS.eye + '</button>' +
            '</div></td>' +
            '<td>' + esc(w.billingCode) + '</td>' +
            '<td>' + esc(w.periodeLabel) + '</td>' +
            '<td class="num"><strong>' + esc(formatRp(w.amount)) + '</strong></td>' +
            '<td>Menunggu Pembayaran Billing</td>' +
          '</tr>';
        }).join("");

      return '<div class="spt-banner"><div><h3>SPT Menunggu Pembayaran</h3>' +
        '<p>Selesaikan simulasi pelunasan Kode Billing untuk melanjutkan penandatanganan SPT.</p></div></div>' +
        '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table">' +
          '<thead><tr><th>Tindakan</th><th>Kode Billing (Simulasi)</th><th>Masa Pajak</th><th class="num">Jumlah Kurang Bayar</th><th>Status</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody></table></div></div>';
    }

    // Dilaporkan
    const repRows = bucket.reportedSpts.length === 0
      ? '<tr><td colspan="6" class="spt-empty-cell">Belum ada SPT yang dilaporkan. Selesaikan pengisian, centang pernyataan K, lalu klik Bayar dan Lapor.</td></tr>'
      : bucket.reportedSpts.map(function (r) {
        return '<tr>' +
          '<td class="center"><div class="spt-actions-cell">' +
            '<button type="button" class="spt-btn-icon" data-action="view-readonly" data-id="' + esc(r.id) + '" title="Lihat kembali SPT" aria-label="Lihat kembali SPT">' + ICONS.eye + '</button>' +
            '<button type="button" class="spt-btn-icon" data-action="view-bpe" data-id="' + esc(r.id) + '" title="Lihat / Unduh BPE" aria-label="Lihat atau unduh BPE">' + ICONS.download + '</button>' +
            '<button type="button" class="spt-btn-icon" data-action="print-induk" data-id="' + esc(r.id) + '" title="Cetak halaman induk SPT" aria-label="Cetak halaman induk SPT">' + ICONS.printer + '</button>' +
          '</div></td>' +
          '<td>PPh Orang Pribadi</td>' +
          '<td>SPT Tahunan PPh Wajib Pajak Orang Pribadi</td>' +
          '<td>' + esc(r.periodeLabel) + '</td>' +
          '<td><strong>' + esc(r.bpeNumber) + '</strong></td>' +
          '<td>' + esc(r.reportedAtLabel) + '</td>' +
        '</tr>';
      }).join("");

    return '<div class="spt-banner"><div><h3>SPT yang Disampaikan</h3>' +
      '<p>Klik ikon mata untuk melihat SPT, ikon unduh untuk BPE, dan ikon printer untuk mencetak Induk SPT.</p></div></div>' +
      '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table">' +
        '<thead><tr><th class="center">Tindakan</th><th>Jenis Pajak</th><th>Jenis Surat Pemberitahuan Pajak</th><th>Masa Pajak</th><th>Nomor BPE</th><th>Tanggal Terima</th></tr></thead>' +
        '<tbody>' + repRows + '</tbody></table></div></div>';
  }

  function renderWizardHtml(bucket) {
    const step = bucket.wizardStep;
    const wd = bucket.wizardData;
    const stepCls = function (n) { return n < step ? "done" : n === step ? "active" : ""; };

    let bodyHtml = "";
    if (step === 1) {
      const types = [
        { name: "PPh Final Pengungkapan Harta Bersih", desc: "Tidak tersedia pada skenario ini", disabled: true },
        { name: "PPh Orang Pribadi", desc: "SPT Tahunan PPh Wajib Pajak Orang Pribadi", disabled: false },
        { name: "PPh Pasal 21/26", desc: "SPT Masa Pemotong (bukan skenario ini)", disabled: true },
        { name: "PPh Unifikasi", desc: "SPT Masa Unifikasi (bukan skenario ini)", disabled: true }
      ];
      bodyHtml = '<p><strong>Langkah 1.</strong> Pilih jenis SPT yang akan dilaporkan:</p>' +
        '<div class="spt-tax-grid">' + types.map(function (t) {
          const sel = wd.jenisPajak === t.name;
          return '<button type="button" class="spt-tax-card' + (sel ? " selected" : "") + '" data-action="wizard-tax" data-val="' + esc(t.name) + '"' + (t.disabled ? " disabled" : "") + '>' +
            '<strong>' + esc(t.name) + '</strong><span>' + esc(t.desc) + '</span></button>';
        }).join("") + '</div>' +
        '<div class="spt-wizard-footer"><button type="button" class="spt-btn" data-action="wizard-cancel">Batal</button>' +
        '<button type="button" class="spt-btn spt-btn-navy" data-action="wizard-next">Lanjut</button></div>';
    } else if (step === 2) {
      bodyHtml = '<p><strong>Langkah 2.</strong> Pilih periode pelaporan SPT:</p>' +
        '<p style="margin:8px 0 12px;color:var(--text-muted)">Jenis Surat Pemberitahuan Pajak: <strong>SPT Tahunan PPh Wajib Pajak Orang Pribadi</strong></p>' +
        '<div class="spt-form-grid">' +
          '<div class="spt-form-field"><label>Jenis Periode SPT *</label>' +
            '<div class="spt-radio-group">' +
              '<label class="spt-radio-label"><input type="radio" name="wizPeriode" value="SPT Bagian Tahun Pajak" disabled /> SPT Bagian Tahun Pajak</label>' +
              '<label class="spt-radio-label"><input type="radio" name="wizPeriode" value="SPT Tahunan" checked /> SPT Tahunan</label>' +
            '</div></div>' +
          '<div class="spt-form-field"><label for="wizPeriodeSelect">Periode dan Tahun Pajak *</label>' +
            '<select id="wizPeriodeSelect" class="spt-select">' +
              '<option value="Januari 2025 - Desember 2025"' + (wd.periodeLabel === "Januari 2025 - Desember 2025" ? " selected" : "") + '>Januari 2025 - Desember 2025</option>' +
              '<option value="Januari 2024 - Desember 2024"' + (wd.periodeLabel === "Januari 2024 - Desember 2024" ? " selected" : "") + '>Januari 2024 - Desember 2024</option>' +
            '</select></div></div>' +
        '<div class="spt-wizard-footer"><button type="button" class="spt-btn" data-action="wizard-prev">Kembali</button>' +
        '<button type="button" class="spt-btn spt-btn-navy" data-action="wizard-next">Lanjut</button></div>';
    } else {
      bodyHtml = '<p><strong>Langkah 3.</strong> Pilih Model SPT:</p>' +
        '<table class="spt-paper-table" style="max-width:520px;margin:12px 0">' +
          '<tr><td class="label-cell">Jenis SPT</td><td>SPT Tahunan PPh Wajib Pajak Orang Pribadi</td></tr>' +
          '<tr><td class="label-cell">Jenis Periode</td><td>' + esc(wd.jenisPeriode) + '</td></tr>' +
          '<tr><td class="label-cell">Periode Pajak</td><td>' + esc(wd.periodeLabel) + '</td></tr>' +
        '</table>' +
        '<div class="spt-form-field" style="max-width:300px"><label for="wizModelSelect">Model SPT *</label>' +
          '<select id="wizModelSelect" class="spt-select">' +
            '<option value="Normal"' + (wd.model === "Normal" ? " selected" : "") + '>Normal</option>' +
            '<option value="Pembetulan"' + (wd.model === "Pembetulan" ? " selected" : "") + '>Pembetulan</option>' +
          '</select></div>' +
        '<div class="spt-wizard-footer"><button type="button" class="spt-btn" data-action="wizard-prev">Kembali</button>' +
        '<button type="button" class="spt-btn spt-btn-navy" data-action="wizard-create">' + ICONS.check + '<span>Buat Konsep SPT</span></button></div>';
    }

    return '<div class="spt-wizard">' +
      '<div class="spt-wizard-head"><h3>Buat Konsep SPT</h3><span style="font-size:0.8rem;color:var(--text-muted)">Langkah ' + step + ' dari 3</span></div>' +
      '<div class="spt-stepper">' +
        '<div class="spt-step ' + stepCls(1) + '"><span class="spt-step-num">1</span><span class="spt-step-label">Pilih Jenis Pajak</span></div>' +
        '<div class="spt-step ' + stepCls(2) + '"><span class="spt-step-num">2</span><span class="spt-step-label">Pilih Periode Pelaporan</span></div>' +
        '<div class="spt-step ' + stepCls(3) + '"><span class="spt-step-num">3</span><span class="spt-step-label">Pilih Jenis SPT</span></div>' +
      '</div><div class="spt-wizard-body">' + bodyHtml + '</div></div>';
  }

  function accordionHtml(key, title, innerHtml, padded) {
    const open = accordionState[key] !== false;
    return '<section class="spt-accordion">' +
      '<button type="button" class="spt-acc-head" data-action="toggle-acc" data-acc="' + esc(key) + '" aria-expanded="' + (open ? "true" : "false") + '">' +
        '<span>' + esc(title) + '</span>' + ICONS.chevron + '</button>' +
      '<div class="spt-acc-body' + (padded ? " padded" : "") + (open ? "" : " hidden") + '">' + innerHtml + '</div></section>';
  }

  function yesNoRow(code, text, field, form, disabled, ro, amountHtml) {
    const val = form.induk[field];
    const dis = disabled || ro ? " disabled" : "";
    const pill = buildInfoPillText(field, form);
    return '<div class="spt-q-row">' +
      '<span class="spt-q-code">' + esc(code) + '</span>' +
      '<span class="spt-q-text">' + esc(text) + '</span>' +
      '<div class="spt-radio-group">' +
        '<label class="spt-radio-label"><input type="radio" data-induk-radio="' + esc(field) + '" name="induk_' + esc(field) + '" value="Ya"' + (val === "Ya" ? " checked" : "") + dis + ' /> Ya</label>' +
        '<label class="spt-radio-label"><input type="radio" data-induk-radio="' + esc(field) + '" name="induk_' + esc(field) + '" value="Tidak"' + (val === "Tidak" ? " checked" : "") + dis + ' /> Tidak</label>' +
      '</div>' +
      '<div class="spt-q-info-cell">' + infoPill(pill) + '</div>' +
      '<div class="spt-q-amount-cell">' + (amountHtml || "") + '</div></div>';
  }

  function numRow(code, text, amount, extraInfoHtml) {
    return '<div class="spt-q-row spt-q-row-numeric">' +
      '<span class="spt-q-code">' + esc(code) + '</span>' +
      '<span class="spt-q-text">' + esc(text) + '</span>' +
      '<div class="spt-q-info-cell">' + (extraInfoHtml || "") + '</div>' +
      '<div class="spt-q-amount-cell"><input type="text" class="spt-input spt-input-money" value="' + esc(formatID(amount)) + '" readonly aria-label="' + esc(text) + '" /></div></div>';
  }

  function renderIndukHtml(caseObj, form, ro) {
    const c = form.computed;
    const h = form.header;
    const idn = form.identitas;
    const dis = ro ? " disabled" : "";
    const lockEnc = ro || h.metode === "Pencatatan";

    // HEADER
    const headerHtml = '<div class="spt-header-grid">' +
      '<div class="spt-form-field"><label for="hdrTahun">Tahun Pajak/Bagian Tahun Pajak</label><input id="hdrTahun" type="text" class="spt-input" value="' + esc(h.tahunPajak) + '" readonly /></div>' +
      '<div class="spt-form-field"><label for="hdrStatus">Status</label><input id="hdrStatus" type="text" class="spt-input" value="' + esc(h.status) + '" readonly /></div>' +
      '<div class="spt-form-field"><label for="hdrMetode">Metode Pembukuan/Pencatatan *</label><select id="hdrMetode" class="spt-select" data-header="metode"' + dis + '>' +
        ['Pencatatan', 'Pembukuan Stelsel Akrual', 'Pembukuan Stelsel Kas'].map(function (m) {
          return '<option value="' + esc(m) + '"' + (h.metode === m ? " selected" : "") + '>' + esc(m) + '</option>';
        }).join("") + '</select></div>' +
      '<div class="spt-form-field"><label>Periode Pembukuan</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<input type="text" class="spt-input" value="' + esc(h.periodeMulai) + '" readonly aria-label="Bulan mulai" />' +
        '<input type="text" class="spt-input" value="' + esc(h.periodeAkhir) + '" readonly aria-label="Bulan akhir" /></div></div>' +
      '<div class="spt-form-field"><label for="hdrSumber">Sumber Penghasilan *</label><select id="hdrSumber" class="spt-select" data-header="sumberPenghasilan"' + dis + '>' +
        ['Pekerjaan', 'Pekerjaan Bebas', 'Kegiatan Usaha'].map(function (s) {
          return '<option value="' + esc(s) + '"' + (h.sumberPenghasilan === s ? " selected" : "") + '>' + esc(s) + '</option>';
        }).join("") + '</select></div>' +
      '<div class="spt-form-field"><label>Status Fasilitas</label><input type="text" class="spt-input" value="' + esc(caseObj.nppnFacility ? "NPPN 2025 Disetujui (AS.04-01)" : "Tidak Ada Fasilitas Khusus") + '" readonly /></div>' +
    '</div>';

    // A. IDENTITAS WP
    const bagianA =
      '<div class="spt-field-row"><span class="spt-field-label">1. NIK / NPWP *</span><input type="text" class="spt-input" value="' + esc(idn.nikNpwp) + '" readonly /></div>' +
      '<div class="spt-field-row"><span class="spt-field-label">2. Nama *</span><input type="text" class="spt-input" value="' + esc(idn.nama) + '" readonly /></div>' +
      '<div class="spt-field-row"><span class="spt-field-label">3. Jenis ID *</span><input type="text" class="spt-input" value="' + esc(idn.jenisId) + '" readonly /></div>' +
      '<div class="spt-field-row"><span class="spt-field-label">4. No. ID *</span><input type="text" class="spt-input" value="' + esc(idn.noId) + '" readonly /></div>' +
      '<div class="spt-field-row"><span class="spt-field-label">5. No. Telepon *</span><input type="text" class="spt-input" value="' + esc(idn.telepon) + '" readonly /></div>' +
      '<div class="spt-field-row"><span class="spt-field-label">6. Email *</span><input type="text" class="spt-input" value="' + esc(idn.email) + '" readonly /></div>' +
      '<div class="spt-field-row"><label class="spt-field-label" for="idnStatusSI">7. Status Kewajiban Perpajakan Suami dan Istri (PH/MT)</label>' +
        '<select id="idnStatusSI" class="spt-select" data-idn="statusSuamiIstri"' + dis + '>' +
          '<option value=""' + (!idn.statusSuamiIstri ? " selected" : "") + '>Silakan Pilih (Kosongkan jika bukan PH/MT)</option>' +
          '<option value="PH"' + (idn.statusSuamiIstri === "PH" ? " selected" : "") + '>Pisah Harta (PH)</option>' +
          '<option value="MT"' + (idn.statusSuamiIstri === "MT" ? " selected" : "") + '>Memilih Terpisah (MT)</option>' +
        '</select></div>' +
      '<div class="spt-field-row"><label class="spt-field-label" for="idnNpwpSI">8. NIK/NPWP Suami/Istri</label>' +
        '<input id="idnNpwpSI" type="text" class="spt-input" data-idn="npwpSuamiIstri" value="' + esc(idn.npwpSuamiIstri) + '" placeholder="Diisi hanya jika status PH atau MT"' + (ro || !idn.statusSuamiIstri ? " disabled" : "") + ' /></div>';

    // B. IKHTISAR PENGHASILAN NETO
    let bagianB = yesNoRow("1.a", "Apakah Anda menerima penghasilan dalam negeri dari pekerjaan? *", "q1a", form, false, ro,
      '<input type="text" class="spt-input spt-input-money" value="' + esc(formatID(c.angka1a)) + '" readonly aria-label="Nilai 1.a" />');
    bagianB += yesNoRow("1.b.1", "Apakah Anda menerima penghasilan dalam negeri dari usaha dan/atau pekerjaan bebas? *", "q1b1", form, false, ro, "");

    if (form.induk.q1b1 === "Ya") {
      bagianB += '<div class="spt-q-row">' +
        '<span class="spt-q-code">1.b.2</span>' +
        '<span class="spt-q-text">Apakah Anda termasuk WP OP yang memiliki peredaran bruto tertentu atau OPPT? *</span>' +
        '<select class="spt-select" data-induk-select="q1b2" aria-label="Pertanyaan 1.b.2"' + dis + '>' +
          '<option value="Tidak"' + (form.induk.q1b2 === "Tidak" ? " selected" : "") + '>Tidak, lanjutkan ke pertanyaan selanjutnya</option>' +
          '<option value="UMKM"' + (form.induk.q1b2 === "UMKM" ? " selected" : "") + '>Ya, termasuk WP OP peredaran bruto tertentu (PPh final)</option>' +
          '<option value="OPPT"' + (form.induk.q1b2 === "OPPT" ? " selected" : "") + '>Ya, termasuk WP OPPT</option>' +
        '</select>' +
        '<div class="spt-q-info-cell">' + infoPill(buildInfoPillText("q1b2", form)) + '</div>' +
        '<div class="spt-q-amount-cell"></div></div>';

      bagianB += '<div class="spt-q-row">' +
        '<span class="spt-q-code">1.b.3</span>' +
        '<span class="spt-q-text">Apakah Anda menggunakan Norma dalam menghitung penghasilan neto? *</span>' +
        '<select class="spt-select" data-induk-select="q1b3" aria-label="Pertanyaan 1.b.3"' + dis + '>' +
          '<option value="Pembukuan"' + (form.induk.q1b3 === "Pembukuan" ? " selected" : "") + '>Tidak, saya menyelenggarakan pembukuan</option>' +
          '<option value="Final"' + (form.induk.q1b3 === "Final" ? " selected" : "") + '>Tidak, hanya penghasilan usaha final dan tidak pembukuan</option>' +
          '<option value="NPPN"' + (form.induk.q1b3 === "NPPN" ? " selected" : "") + '>Ya, saya berhak menggunakan NPPN</option>' +
        '</select>' +
        '<div class="spt-q-info-cell">' + infoPill(buildInfoPillText("q1b3", form)) + '</div>' +
        '<div class="spt-q-amount-cell"></div></div>';

      if (form.induk.q1b3 === "NPPN" && !caseObj.nppnFacility) {
        bagianB += '<div class="spt-warn-note"><strong>Catatan Coretax:</strong> Kasus ini belum memiliki pemberitahuan penggunaan NPPN aktif (AS.04-01). Pada portal Coretax asli, opsi NPPN hanya dapat dipilih bila WP sudah menyampaikan pemberitahuan NPPN.</div>';
      }

      bagianB += numRow("1.b.5", "Penghasilan neto dari usaha dan/atau pekerjaan bebas (non-final)", c.angka1b5,
        infoPill(form.induk.q1b3 === "NPPN" ? "Otomatis ter-prefill dari Lampiran L-3A-4 Bagian A" : "Penghasilan final UMKM tidak masuk baris ini (bernilai 0)"));
    }

    bagianB += yesNoRow("1.c", "Apakah Anda menerima penghasilan dalam negeri lainnya? *", "q1c", form, false, ro,
      '<input type="text" class="spt-input spt-input-money" value="' + esc(formatID(c.angka1c)) + '" readonly aria-label="Nilai 1.c" />');
    bagianB += yesNoRow("1.d", "Apakah Anda menerima penghasilan luar negeri? *", "q1d", form, false, ro,
      '<input type="text" class="spt-input spt-input-money" value="' + esc(formatID(c.angka1d)) + '" readonly aria-label="Nilai 1.d" />');

    // C. PERHITUNGAN PAJAK TERUTANG
    const q3Amt = form.induk.q3 === "Ya"
      ? '<input type="text" class="spt-input spt-input-money" data-money data-induk-money="angka3Nominal" value="' + esc(formatID(c.angka3)) + '"' + dis + ' />'
      : '<input type="text" class="spt-input spt-input-money" value="0" readonly />';
    const q8Amt = form.induk.q8 === "Ya"
      ? '<input type="text" class="spt-input spt-input-money" data-money data-induk-money="angka8Nominal" value="' + esc(formatID(c.angka8)) + '"' + dis + ' />'
      : '<input type="text" class="spt-input spt-input-money" value="0" readonly />';

    const bagianC =
      numRow("2", "Penghasilan neto setahun (1.a + 1.b.5 + 1.c + 1.d)", c.angka2) +
      yesNoRow("3", "Apakah terdapat pengurang penghasilan neto (zakat, kompensasi kerugian, dll.)? *", "q3", form, false, ro, q3Amt) +
      numRow("4", "Penghasilan neto setelah pengurang penghasilan neto (2 - 3)", c.angka4) +
      '<div class="spt-q-row spt-q-row-numeric">' +
        '<span class="spt-q-code">5</span>' +
        '<span class="spt-q-text">Penghasilan tidak kena pajak (PTKP)</span>' +
        '<div class="spt-q-info-cell"><select class="spt-select" data-induk-select="ptkp" aria-label="Pilih status PTKP"' + dis + '>' +
          DATA.PTKP_OPTIONS.map(function (pt) {
            return '<option value="' + esc(pt.code) + '"' + (form.induk.ptkp === pt.code ? " selected" : "") + '>' + esc(pt.label) + '</option>';
          }).join("") + '</select></div>' +
        '<div class="spt-q-amount-cell"><input type="text" class="spt-input spt-input-money" value="' + esc(formatID(c.ptkpAmount)) + '" readonly aria-label="Nominal PTKP" /></div></div>' +
      numRow("6", "Penghasilan kena pajak (4 - 5)", c.angka6) +
      numRow("7", "PPh Terutang (Tarif Progresif Pasal 17 UU HPP)", c.angka7) +
      yesNoRow("8", "Apakah terdapat pengurang PPh terutang? *", "q8", form, false, ro, q8Amt) +
      numRow("9", "PPh terutang setelah pengurang PPh terutang (7 - 8)", c.angka9);

    // D. KREDIT PAJAK
    const bagianD =
      yesNoRow("10a", "Apakah terdapat PPh yang telah dipotong/dipungut oleh pihak lain? *", "q10a", form, false, ro,
        '<input type="text" class="spt-input spt-input-money" value="' + esc(formatID(c.angka10a)) + '" readonly aria-label="Nilai 10a" />') +
      '<div class="spt-q-row spt-q-row-numeric"><span class="spt-q-code">10b</span><span class="spt-q-text">Angsuran PPh Pasal 25</span><div class="spt-q-info-cell">' + infoPill("Pre-populated dari pembayaran PPh 25") + '</div>' +
        '<div class="spt-q-amount-cell"><input type="text" class="spt-input spt-input-money" data-money data-induk-money="angka10b" value="' + esc(formatID(c.angka10b)) + '"' + dis + ' /></div></div>' +
      '<div class="spt-q-row spt-q-row-numeric"><span class="spt-q-code">10c</span><span class="spt-q-text">STP PPh Pasal 25 (Hanya pokok pajak)</span><div class="spt-q-info-cell"></div>' +
        '<div class="spt-q-amount-cell"><input type="text" class="spt-input spt-input-money" data-money data-induk-money="angka10c" value="' + esc(formatID(c.angka10c)) + '"' + dis + ' /></div></div>' +
      yesNoRow("10d", "Apakah Anda menerima pengembalian/pengurangan kredit PPh luar negeri yang telah dikreditkan? *", "q10d", form, false, ro,
        form.induk.q10d === "Ya"
          ? '<input type="text" class="spt-input spt-input-money" data-money data-induk-money="angka10dNominal" value="' + esc(formatID(c.angka10d)) + '"' + dis + ' />'
          : '<input type="text" class="spt-input spt-input-money" value="0" readonly />');

    // E. PPh KURANG/LEBIH BAYAR
    const statusLabel11 = c.angka11c > 0 ? "Kurang Bayar" : c.angka11c < 0 ? "Lebih Bayar" : "Nihil";
    const bagianE =
      numRow("11a", "PPh kurang/lebih bayar (9 - 10a - 10b - 10c + 10d)", c.angka11a, infoPill("Status: " + statusLabel11)) +
      yesNoRow("11b", "Apakah terdapat Surat Keputusan Persetujuan Pengangsuran atau Penundaan Pembayaran Pajak?", "q11b", form, c.angka11a <= 0, ro,
        c.angka11a > 0 && form.induk.q11b === "Ya"
          ? '<input type="text" class="spt-input spt-input-money" data-money data-induk-money="angka11bNominal" value="' + esc(formatID(c.angka11b)) + '"' + dis + ' />'
          : '<input type="text" class="spt-input spt-input-money" value="0" readonly />') +
      numRow("11c", "PPh yang masih harus dibayar (11a - 11b)", c.angka11c);

    // F. PEMBETULAN
    const bagianF = h.status === "Pembetulan"
      ? '<div class="spt-form-grid"><div class="spt-form-field"><label for="fPrev">PPh Kurang/Lebih Bayar pada SPT sebelumnya</label><input id="fPrev" type="text" class="spt-input spt-input-money" data-money data-induk-money="f_sebelumnya" value="' + esc(formatID(form.induk.f_sebelumnya)) + '"' + dis + ' /></div>' +
        '<div class="spt-form-field"><label>Selisih Pembetulan</label><input type="text" class="spt-input spt-input-money" value="' + esc(formatID(c.angka11c - (Number(form.induk.f_sebelumnya) || 0))) + '" readonly /></div></div>'
      : '<p style="margin:0;color:var(--text-muted);font-size:0.83rem">Bagian F hanya aktif apabila Status SPT adalah Pembetulan.</p>';

    // G. PERMOHONAN PENGEMBALIAN LB
    const bagianG = c.angka11c < 0
      ? '<div class="spt-form-grid"><div class="spt-form-field full"><label for="gOpsi">Pilihan Pengembalian Lebih Bayar</label><select id="gOpsi" class="spt-select" data-induk-select="g_opsi"' + dis + '>' +
          '<option value="">Silakan Pilih</option><option value="Pengembalian Pendahuluan"' + (form.induk.g_opsi === "Pengembalian Pendahuluan" ? " selected" : "") + '>Pengembalian Pendahuluan (Pasal 17C/17D)</option>' +
          '<option value="Pemeriksaan"' + (form.induk.g_opsi === "Pemeriksaan" ? " selected" : "") + '>Pemeriksaan (Pasal 17B)</option></select></div>' +
        '<div class="spt-form-field"><label for="gBank">Nama Bank</label><input id="gBank" type="text" class="spt-input" data-induk-text="g_bank" value="' + esc(form.induk.g_bank) + '"' + dis + ' /></div>' +
        '<div class="spt-form-field"><label for="gRek">Nomor Rekening</label><input id="gRek" type="text" class="spt-input" data-induk-text="g_rekening" value="' + esc(form.induk.g_rekening) + '"' + dis + ' /></div></div>'
      : '<p style="margin:0;color:var(--text-muted);font-size:0.83rem">Bagian G dilewati karena status SPT bukan Lebih Bayar.</p>';

    // H. ANGSURAN PPH 25
    const bagianH =
      yesNoRow("13a", "Apakah Anda hanya menerima penghasilan teratur dan berkewajiban membayar angsuran PPh Pasal 25 tahun berikutnya? *", "q13a", form, false, ro) +
      yesNoRow("13b", "Apakah Anda menyusun perhitungan tersendiri angsuran PPh Pasal 25 tahun berikutnya? *", "q13b", form, false, ro) +
      yesNoRow("13c", "Apakah Anda membayar angsuran PPh Pasal 25 OPPT tahun berikutnya? *", "q13c", form, false, ro);

    // I. PERNYATAAN TRANSAKSI LAINNYA
    const bagianI =
      numRow("14a", "Harta pada akhir Tahun Pajak * (otomatis dari Lampiran 1 Bagian A)", c.totalHarta) +
      yesNoRow("14b", "Apakah Anda memiliki utang pada akhir tahun pajak? *", "q14b", form, false, ro,
        '<input type="text" class="spt-input spt-input-money" value="' + esc(formatID(c.totalUtang)) + '" readonly aria-label="Nilai 14b" />') +
      yesNoRow("14c", "Apakah Anda menerima penghasilan yang dikenakan pajak penghasilan bersifat final? *", "q14c", form, false, ro) +
      yesNoRow("14d", "Apakah Anda menerima penghasilan yang tidak termasuk objek pajak? *", "q14d", form, false, ro) +
      yesNoRow("14e", "Apakah Anda melaporkan biaya penyusutan dan/atau amortisasi fiskal? *", "q14e", form, lockEnc, ro) +
      yesNoRow("14f", "Apakah Anda melaporkan biaya entertainment, promosi, natura/kenikmatan, serta piutang tak tertagih? *", "q14f", form, lockEnc, ro) +
      yesNoRow("14g", "Apakah Anda menerima dividen dan melaporkannya sebagai penghasilan tidak termasuk objek pajak? *", "q14g", form, false, ro) +
      numRow("14h", "Kelebihan PPh Final atas peredaran bruto tertentu yang dapat diminta pengembalian", c.angka14h);

    // J. LAMPIRAN TAMBAHAN
    const bagianJ =
      yesNoRow("a", "Laporan Keuangan / Laporan Keuangan yang telah diaudit", "j_a", form, lockEnc, ro) +
      yesNoRow("b", "Bukti pembayaran zakat / sumbangan keagamaan wajib", "j_b", form, false, ro) +
      yesNoRow("c", "Bukti pemotongan/pemungutan sehubungan kredit pajak luar negeri", "j_c", form, false, ro) +
      yesNoRow("d", "Surat Kuasa (Hanya untuk SPT Kertas) *", "j_d", form, false, ro) +
      yesNoRow("e", "Dokumen Lainnya *", "j_e", form, false, ro);

    // K. PERNYATAAN
    const bagianK = '<div class="spt-statement-box">' +
      '<label class="spt-check-statement" for="chkPernyataan">' +
        '<input id="chkPernyataan" type="checkbox" data-induk-check="k_pernyataan"' + (form.induk.k_pernyataan ? " checked" : "") + dis + ' />' +
        '<span>Dengan menyadari sepenuhnya akan segala akibatnya termasuk sanksi-sanksi sesuai ketentuan perundang-undangan yang berlaku, saya menyatakan bahwa apa yang telah saya beritahukan di atas beserta lampirannya adalah benar, lengkap, dan jelas.</span>' +
      '</label>' +
      '<div class="spt-form-grid" style="max-width:640px">' +
        '<div class="spt-form-field"><label>NPWP Penandatangan</label><input type="text" class="spt-input" value="' + esc(idn.nikNpwp) + '" readonly /></div>' +
        '<div class="spt-form-field"><label>Nama Lengkap</label><input type="text" class="spt-input" value="' + esc(idn.nama) + '" readonly /></div>' +
      '</div>' +
      (ro ? "" : '<div class="spt-submit-bar">' +
        '<button type="button" class="spt-btn spt-btn-navy" data-action="save-draft">Simpan Konsep</button>' +
        '<button type="button" class="spt-btn spt-btn-gold" data-action="bayar-lapor">Bayar dan Lapor</button>' +
      '</div>') + '</div>';

    return accordionHtml("header", "HEADER", headerHtml, true) +
      accordionHtml("A", "A. IDENTITAS WAJIB PAJAK", bagianA, false) +
      accordionHtml("B", "B. IKHTISAR PENGHASILAN NETO", bagianB, false) +
      accordionHtml("C", "C. PERHITUNGAN PAJAK TERUTANG", bagianC, false) +
      accordionHtml("D", "D. KREDIT PAJAK", bagianD, false) +
      accordionHtml("E", "E. PPh KURANG/LEBIH BAYAR", bagianE, false) +
      accordionHtml("F", "F. PEMBETULAN (Diisi jika status SPT Pembetulan)", bagianF, true) +
      accordionHtml("G", "G. PERMOHONAN PENGEMBALIAN PPh LEBIH BAYAR", bagianG, true) +
      accordionHtml("H", "H. ANGSURAN PPh PASAL 25 TAHUN PAJAK BERIKUTNYA", bagianH, false) +
      accordionHtml("I", "I. PERNYATAAN TRANSAKSI LAINNYA", bagianI, false) +
      accordionHtml("J", "J. LAMPIRAN TAMBAHAN", bagianJ, false) +
      accordionHtml("K", "K. PERNYATAAN", bagianK, false);
  }

  function renderL1Html(caseObj, form, ro) {
    const c = form.computed;
    const actBtns = function (type, id) {
      if (ro) return "-";
      return '<div class="spt-actions-cell">' +
        '<button type="button" class="spt-btn-icon" data-action="l1-edit" data-type="' + type + '" data-id="' + esc(id) + '" aria-label="Edit baris">' + ICONS.pencil + '</button>' +
        '<button type="button" class="spt-btn-icon spt-btn-icon-danger" data-action="l1-del" data-type="' + type + '" data-id="' + esc(id) + '" aria-label="Hapus baris">' + ICONS.trash + '</button>' +
      '</div>';
    };

    const kasRows = form.l1.kas.length === 0
      ? '<tr><td colspan="7" class="spt-empty-cell">Belum ada data Kas dan Setara Kas.</td></tr>'
      : form.l1.kas.map(function (r, idx) {
        return '<tr><td class="center">' + actBtns("kas", r.id) + '</td><td class="center">' + (idx + 1) + '</td><td>' + esc(r.kode) + '</td>' +
          '<td>' + esc(r.deskripsi) + ' (' + esc(r.institusi || "-") + ')</td><td>' + esc(r.lokasi) + '</td><td class="center">' + esc(r.tahun) + '</td><td class="num">' + esc(formatID(r.saldo)) + '</td></tr>';
      }).join("");

    const brgRows = form.l1.bergerak.length === 0
      ? '<tr><td colspan="8" class="spt-empty-cell">Belum ada data Harta Bergerak.</td></tr>'
      : form.l1.bergerak.map(function (r, idx) {
        return '<tr><td class="center">' + actBtns("bergerak", r.id) + '</td><td class="center">' + (idx + 1) + '</td><td>' + esc(r.kode) + '</td>' +
          '<td>' + esc(r.tipe) + ' - ' + esc(r.merk) + '</td><td>' + esc(r.nopol || "-") + '</td><td class="center">' + esc(r.tahun) + '</td>' +
          '<td class="num">' + esc(formatID(r.biayaPerolehan)) + '</td><td class="num">' + esc(formatID(r.nilaiSaatIni)) + '</td></tr>';
      }).join("");

    const tbRows = form.l1.tidakBergerak.length === 0
      ? '<tr><td colspan="8" class="spt-empty-cell">Belum ada data Harta Tidak Bergerak.</td></tr>'
      : form.l1.tidakBergerak.map(function (r, idx) {
        return '<tr><td class="center">' + actBtns("tidakBergerak", r.id) + '</td><td class="center">' + (idx + 1) + '</td><td>' + esc(r.kode) + '</td>' +
          '<td>' + esc(r.deskripsi) + '</td><td>' + esc(r.lokasi || "-") + '</td><td class="center">' + esc(r.tahun) + '</td>' +
          '<td class="num">' + esc(formatID(r.biayaPerolehan)) + '</td><td class="num">' + esc(formatID(r.nilaiSaatIni)) + '</td></tr>';
      }).join("");

    const bagianA =
      '<div class="spt-sub-block"><div class="spt-sub-head"><h4>1. Kas dan Setara Kas</h4>' +
        (ro ? "" : '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="l1-add" data-type="kas">' + ICONS.plus + '<span>Tambah</span></button>') + '</div>' +
        '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>Kode</th><th>Deskripsi / Bank</th><th>Lokasi</th><th class="center">Tahun</th><th class="num">Saldo (Rp)</th></tr></thead><tbody>' + kasRows + '</tbody>' +
        '<tfoot><tr><td colspan="6" class="num">SUBTOTAL KAS &amp; SETARA KAS</td><td class="num">' + esc(formatID(c.totalKas)) + '</td></tr></tfoot></table></div></div></div>' +
      '<div class="spt-sub-block"><div class="spt-sub-head"><h4>4. Harta Bergerak</h4>' +
        (ro ? "" : '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="l1-add" data-type="bergerak">' + ICONS.plus + '<span>Tambah</span></button>') + '</div>' +
        '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>Kode</th><th>Tipe / Merk</th><th>No. Polisi</th><th class="center">Tahun</th><th class="num">Biaya Perolehan</th><th class="num">Nilai Saat Ini</th></tr></thead><tbody>' + brgRows + '</tbody>' +
        '<tfoot><tr><td colspan="7" class="num">SUBTOTAL HARTA BERGERAK</td><td class="num">' + esc(formatID(c.totalBergerak)) + '</td></tr></tfoot></table></div></div></div>' +
      '<div class="spt-sub-block"><div class="spt-sub-head"><h4>5. Harta Tidak Bergerak (Termasuk Tanah dan/atau Bangunan)</h4>' +
        (ro ? "" : '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="l1-add" data-type="tidakBergerak">' + ICONS.plus + '<span>Tambah</span></button>') + '</div>' +
        '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>Kode</th><th>Deskripsi</th><th>Lokasi</th><th class="center">Tahun</th><th class="num">Biaya Perolehan</th><th class="num">Nilai Saat Ini</th></tr></thead><tbody>' + tbRows + '</tbody>' +
        '<tfoot><tr><td colspan="7" class="num">SUBTOTAL HARTA TIDAK BERGERAK</td><td class="num">' + esc(formatID(c.totalTidakBergerak)) + '</td></tr></tfoot></table></div></div>' +
        '<div class="spt-summary-grid"><div class="spt-sum-box"><span>Total Harta (Tarik ke Induk 14a)</span><strong>' + esc(formatRp(c.totalHarta)) + '</strong></div></div></div>';

    const utgRows = form.l1.utang.length === 0
      ? '<tr><td colspan="7" class="spt-empty-cell">Belum ada data Utang pada akhir tahun pajak.</td></tr>'
      : form.l1.utang.map(function (r, idx) {
        return '<tr><td class="center">' + actBtns("utang", r.id) + '</td><td class="center">' + (idx + 1) + '</td><td>' + esc(r.kode) + '</td>' +
          '<td>' + esc(r.deskripsi) + '</td><td>' + esc(r.namaKreditur) + ' (' + esc(r.negara) + ')</td><td class="center">' + esc(r.tahun) + '</td><td class="num">' + esc(formatID(r.saldo)) + '</td></tr>';
      }).join("");
    const bagianB = '<div class="spt-sub-head"><h4>Daftar Utang</h4>' +
      (ro ? "" : '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="l1-add" data-type="utang">' + ICONS.plus + '<span>Tambah</span></button>') + '</div>' +
      '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>Kode</th><th>Deskripsi</th><th>Pemberi Pinjaman</th><th class="center">Tahun</th><th class="num">Saldo Utang (Rp)</th></tr></thead><tbody>' + utgRows + '</tbody>' +
      '<tfoot><tr><td colspan="6" class="num">JUMLAH BAGIAN B (Ke Induk 14b)</td><td class="num">' + esc(formatID(c.totalUtang)) + '</td></tr></tfoot></table></div></div>';

    const kelRows = form.l1.keluarga.length === 0
      ? '<tr><td colspan="6" class="spt-empty-cell">Tidak ada anggota keluarga tanggungan (status TK/0).</td></tr>'
      : form.l1.keluarga.map(function (r, idx) {
        return '<tr><td class="center">' + actBtns("keluarga", r.id) + '</td><td class="center">' + (idx + 1) + '</td><td>' + esc(r.nama) + '</td>' +
          '<td>' + esc(r.nik) + '</td><td>' + esc(r.tglLahir) + '</td><td>' + esc(r.hubungan) + ' (' + esc(r.pekerjaan) + ')</td></tr>';
      }).join("");
    const bagianC = '<div class="spt-sub-head"><h4>Unit Pajak Keluarga</h4>' +
      (ro ? "" : '<div class="spt-actions-cell">' +
        ((caseObj.prepopulated.l1c || []).length > 0 ? '<button type="button" class="spt-btn spt-btn-gold spt-btn-sm" data-action="pull-l1c">Tarik Data Unit Pajak Keluarga</button>' : "") +
        '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="l1-add" data-type="keluarga">' + ICONS.plus + '<span>Tambah</span></button></div>') + '</div>' +
      '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>Nama</th><th>NIK</th><th>Tgl Lahir</th><th>Hubungan / Pekerjaan</th></tr></thead><tbody>' + kelRows + '</tbody></table></div></div>';

    const pkRows = form.l1.pekerjaan.length === 0
      ? '<tr><td colspan="7" class="spt-empty-cell">Belum ada data penghasilan dari pekerjaan.</td></tr>'
      : form.l1.pekerjaan.map(function (r, idx) {
        return '<tr><td class="center">' + actBtns("pekerjaan", r.id) + '</td><td class="center">' + (idx + 1) + '</td><td>' + esc(r.namaPemberiKerja) + '</td>' +
          '<td>' + esc(r.npwpPemberiKerja) + '</td><td class="num">' + esc(formatID(r.bruto)) + '</td><td class="num">' + esc(formatID(r.pengurang)) + '</td><td class="num">' + esc(formatID(r.neto)) + '</td></tr>';
      }).join("");
    const bagianD = '<div class="spt-sub-head"><h4>Penghasilan Neto Dalam Negeri dari Pekerjaan (BPA1)</h4>' +
      (ro ? "" : '<div class="spt-actions-cell">' +
        ((caseObj.prepopulated.l1d || []).length > 0 ? '<button type="button" class="spt-btn spt-btn-gold spt-btn-sm" data-action="pull-l1d">Tarik Data Pre-populated BPA1</button>' : "") +
        '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="l1-add" data-type="pekerjaan">' + ICONS.plus + '<span>Tambah</span></button></div>') + '</div>' +
      '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>Nama Pemberi Kerja</th><th>NPWP</th><th class="num">Penghasilan Bruto</th><th class="num">Pengurang / Biaya</th><th class="num">Penghasilan Neto</th></tr></thead><tbody>' + pkRows + '</tbody>' +
      '<tfoot><tr><td colspan="6" class="num">JUMLAH BAGIAN D (Ke Induk 1.a)</td><td class="num">' + esc(formatID(c.totalL1d)) + '</td></tr></tfoot></table></div></div>';

    const bpRows = form.l1.buktiPotong.length === 0
      ? '<tr><td colspan="8" class="spt-empty-cell">Belum ada data bukti pemotongan/pemungutan PPh.</td></tr>'
      : form.l1.buktiPotong.map(function (r, idx) {
        return '<tr><td class="center">' + actBtns("buktiPotong", r.id) + '</td><td class="center">' + (idx + 1) + '</td><td>' + esc(r.namaPemotong) + '</td>' +
          '<td>' + esc(r.npwpPemotong) + '</td><td>' + esc(r.nomorBupot) + '</td><td>' + esc(r.jenisPajak) + '</td><td class="num">' + esc(formatID(r.dpp)) + '</td><td class="num">' + esc(formatID(r.pphDipotong)) + '</td></tr>';
      }).join("");
    const bagianE = '<div class="spt-sub-head"><h4>Daftar Bukti Pemotongan/Pemungutan PPh (Non-Final)</h4>' +
      (ro ? "" : '<div class="spt-actions-cell">' +
        ((caseObj.prepopulated.l1e || []).length > 0 ? '<button type="button" class="spt-btn spt-btn-gold spt-btn-sm" data-action="pull-l1e">Tarik Data Pre-populated Bukti Potong</button>' : "") +
        '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="l1-add" data-type="buktiPotong">' + ICONS.plus + '<span>Tambah</span></button></div>') + '</div>' +
      '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>Nama Pemotong</th><th>NPWP</th><th>Nomor Bupot</th><th>Jenis Pajak</th><th class="num">DPP</th><th class="num">PPh Dipotong</th></tr></thead><tbody>' + bpRows + '</tbody>' +
      '<tfoot><tr><td colspan="7" class="num">JUMLAH BAGIAN E (Ke Induk 10a)</td><td class="num">' + esc(formatID(c.totalL1e)) + '</td></tr></tfoot></table></div></div>';

    return accordionHtml("L1A", "A. HARTA PADA AKHIR TAHUN PAJAK", bagianA, false) +
      accordionHtml("L1B", "B. UTANG PADA AKHIR TAHUN PAJAK", bagianB, true) +
      accordionHtml("L1C", "C. DAFTAR ANGGOTA KELUARGA YANG MENJADI TANGGUNGAN", bagianC, true) +
      accordionHtml("L1D", "D. PENGHASILAN NETO DALAM NEGERI DARI PEKERJAAN", bagianD, true) +
      accordionHtml("L1E", "E. DAFTAR BUKTI PEMOTONGAN/PEMUNGUTAN PPh", bagianE, true);
  }

  function renderL2Html(form, ro) {
    const c = form.computed;
    const actBtns = function (type, id, isAuto) {
      if (ro) return "-";
      return '<div class="spt-actions-cell">' +
        '<button type="button" class="spt-btn-icon" data-action="l2-edit" data-type="' + type + '" data-id="' + esc(id) + '" aria-label="Edit baris">' + ICONS.pencil + '</button>' +
        (isAuto ? "" : '<button type="button" class="spt-btn-icon spt-btn-icon-danger" data-action="l2-del" data-type="' + type + '" data-id="' + esc(id) + '" aria-label="Hapus baris">' + ICONS.trash + '</button>') +
      '</div>';
    };

    const finRows = form.l2.finalList.length === 0
      ? '<tr><td colspan="7" class="spt-empty-cell">Belum ada data penghasilan dikenakan PPh Final.</td></tr>'
      : form.l2.finalList.map(function (r, idx) {
        return '<tr><td class="center">' + actBtns("finalList", r.id, r.isAutoUmkm) + '</td><td class="center">' + (idx + 1) + '</td>' +
          '<td>' + esc(r.npwpPemotong) + '</td><td>' + esc(r.namaPemotong) + '</td><td><strong>' + esc(r.kodeObjek) + '</strong></td>' +
          '<td class="num">' + esc(formatID(r.dpp)) + '</td><td class="num">' + esc(formatID(r.pphTerutang)) + '</td></tr>';
      }).join("");
    const bA = '<div class="spt-sub-head"><h4>A. Penghasilan yang Dikenakan Pajak Penghasilan Bersifat Final</h4>' +
      (ro ? "" : '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="l2-add" data-type="finalList">' + ICONS.plus + '<span>Tambah</span></button>') + '</div>' +
      '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>NPWP</th><th>Nama Pemotong / Keterangan</th><th>Kode Objek</th><th class="num">DPP (Rp)</th><th class="num">PPh Terutang (Rp)</th></tr></thead><tbody>' + finRows + '</tbody>' +
      '<tfoot><tr><td colspan="5" class="num">JUMLAH PPh FINAL</td><td class="num">' + esc(formatID(c.totalFinalDpp)) + '</td><td class="num">' + esc(formatID(c.totalFinalPph)) + '</td></tr></tfoot></table></div></div>';

    const nonRows = form.l2.nonObjekList.length === 0
      ? '<tr><td colspan="5" class="spt-empty-cell">Tidak ada penghasilan tidak termasuk objek pajak.</td></tr>'
      : form.l2.nonObjekList.map(function (r, idx) {
        return '<tr><td class="center">' + actBtns("nonObjekList", r.id) + '</td><td class="center">' + (idx + 1) + '</td><td>' + esc(r.sumber) + '</td><td>' + esc(r.uraian) + '</td><td class="num">' + esc(formatID(r.nilai)) + '</td></tr>';
      }).join("");
    const bB = '<div class="spt-sub-head"><h4>B. Penghasilan yang Tidak Termasuk Objek Pajak</h4>' +
      (ro ? "" : '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="l2-add" data-type="nonObjekList">' + ICONS.plus + '<span>Tambah</span></button>') + '</div>' +
      '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>Sumber</th><th>Uraian</th><th class="num">Nilai (Rp)</th></tr></thead><tbody>' + nonRows + '</tbody></table></div></div>';

    const lnRows = form.l2.luarNegeriList.length === 0
      ? '<tr><td colspan="5" class="spt-empty-cell">Tidak ada penghasilan neto luar negeri.</td></tr>'
      : form.l2.luarNegeriList.map(function (r, idx) {
        return '<tr><td class="center">' + actBtns("luarNegeriList", r.id) + '</td><td class="center">' + (idx + 1) + '</td><td>' + esc(r.negara) + '</td><td>' + esc(r.jenis) + '</td><td class="num">' + esc(formatID(r.neto)) + '</td></tr>';
      }).join("");
    const bC = '<div class="spt-sub-head"><h4>C. Penghasilan Neto Luar Negeri</h4>' +
      (ro ? "" : '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="l2-add" data-type="luarNegeriList">' + ICONS.plus + '<span>Tambah</span></button>') + '</div>' +
      '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>Negara</th><th>Jenis Penghasilan</th><th class="num">Penghasilan Neto (Rp)</th></tr></thead><tbody>' + lnRows + '</tbody>' +
      '<tfoot><tr><td colspan="4" class="num">JUMLAH (Ke Induk 1.d)</td><td class="num">' + esc(formatID(c.totalLnNeto)) + '</td></tr></tfoot></table></div></div>';

    return accordionHtml("L2A", "A. PENGHASILAN YANG DIKENAKAN PPh BERSIFAT FINAL", bA, true) +
      accordionHtml("L2B", "B. PENGHASILAN YANG TIDAK TERMASUK OBJEK PAJAK", bB, true) +
      accordionHtml("L2C", "C. PENGHASILAN NETO LUAR NEGERI", bC, true);
  }

  function renderL3bHtml(caseObj, form, ro) {
    const u = form.computed.umkm;
    const tkuRows = (caseObj.profile.tkuList && caseObj.profile.tkuList.length > 0)
      ? caseObj.profile.tkuList.map(function (t, i) {
        return '<tr><td class="center">' + (i + 1) + '</td><td>' + esc(t.id) + '</td><td>' + esc(t.nama) + '</td><td>' + esc(t.alamat) + '</td></tr>';
      }).join("")
      : '<tr><td colspan="4" class="spt-empty-cell">Tidak ada Tempat Kegiatan Usaha terdaftar.</td></tr>';
    const tkuHtml = '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">No</th><th>ID TKU</th><th>Nama TKU</th><th>Alamat</th></tr></thead><tbody>' + tkuRows + '</tbody></table></div></div>';

    // Bagian A: UMKM 12 bulan
    let bA = "";
    if (form.induk.q1b2 === "UMKM") {
      const mHeads = DATA.MONTHS.map(function (m) { return '<th class="num">' + m.slice(0, 3) + '</th>'; }).join("");
      const rowCells = function (vals, cls) {
        return '<tr' + (cls ? ' class="' + cls + '"' : "") + '>' + vals + '</tr>';
      };
      const brutoRow = '<td><strong>Peredaran Bruto</strong></td>' + u.rows.map(function (r) { return '<td class="num">' + esc(formatID(r.bruto)) + '</td>'; }).join("") + '<td class="num"><strong>' + esc(formatID(u.totalBruto)) + '</strong></td>';
      const akumRow = '<td>Akumulasi Peredaran Bruto</td>' + u.rows.map(function (r) { return '<td class="num">' + esc(formatID(r.akumulasi)) + '</td>'; }).join("") + '<td class="num">-</td>';
      const tidakKenaRow = '<td>PB Tidak Kena Pajak (batas Rp500 jt)</td>' + u.rows.map(function (r) { return '<td class="num">' + esc(formatID(r.tidakKenaPajak)) + '</td>'; }).join("") + '<td class="num">' + esc(formatID(u.tidakKenaPajak)) + '</td>';
      const kenaRow = '<td><strong>PB Kena Pajak (&gt; Rp500 jt)</strong></td>' + u.rows.map(function (r) { return '<td class="num">' + esc(formatID(r.kenaPajak)) + '</td>'; }).join("") + '<td class="num"><strong>' + esc(formatID(u.totalKenaPajak)) + '</strong></td>';
      const terutangRow = '<td><strong>PPh Final Terutang (0,5%)</strong></td>' + u.rows.map(function (r) { return '<td class="num">' + esc(formatID(r.terutang)) + '</td>'; }).join("") + '<td class="num"><strong>' + esc(formatID(u.totalTerutang)) + '</strong></td>';
      const disetorRow = '<td>PPh Final Disetor Sendiri (411128-420)</td>' + u.rows.map(function (r) {
        return '<td class="num">' + (ro ? esc(formatID(r.disetor)) : '<input type="text" class="spt-input spt-input-money spt-inline-money" data-money data-umkm-disetor="' + r.monthIndex + '" value="' + esc(formatID(r.disetor)) + '" aria-label="Disetor ' + r.month + '" />') + '</td>';
      }).join("") + '<td class="num"><strong>' + esc(formatID(u.totalDisetor)) + '</strong></td>';
      const dipotongRow = '<td>PPh Final Dipotong Pihak Lain</td>' + u.rows.map(function (r) {
        return '<td class="num">' + (ro ? esc(formatID(r.dipotong)) : '<input type="text" class="spt-input spt-input-money spt-inline-money" data-money data-umkm-dipotong="' + r.monthIndex + '" value="' + esc(formatID(r.dipotong)) + '" aria-label="Dipotong ' + r.month + '" />') + '</td>';
      }).join("") + '<td class="num"><strong>' + esc(formatID(u.totalDipotong)) + '</strong></td>';
      const selisihRow = '<td><strong>Selisih (Terutang - Disetor - Dipotong)</strong></td>' + u.rows.map(function (r) { return '<td class="num">' + esc(formatID(r.selisih)) + '</td>'; }).join("") + '<td class="num"><strong>' + esc(formatID(u.totalSelisih)) + '</strong></td>';

      bA = '<div class="spt-sub-head"><h4>Rekapitulasi 12 Bulan UMKM (PP 23/2018 &amp; PP 55/2022)</h4>' +
        (ro ? "" : '<div class="spt-actions-cell">' +
          '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="edit-umkm-omzet">' + ICONS.pencil + '<span>Edit Omset 12 Bulan</span></button>' +
          ((caseObj.prepopulated.l3b_a_disetor || []).some(function (v) { return v > 0; })
            ? '<button type="button" class="spt-btn spt-btn-gold spt-btn-sm" data-action="pull-umkm-disetor">Tarik Setoran Buku Besar (411128-420)</button>' : "") +
        '</div>') + '</div>' +
        '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table">' +
          '<thead><tr><th>Komponen</th>' + mHeads + '<th class="num">Jumlah</th></tr></thead>' +
          '<tbody>' + rowCells(brutoRow) + rowCells(akumRow) + rowCells(tidakKenaRow) + rowCells(kenaRow, "spt-row-highlight") +
            rowCells(terutangRow, "spt-row-total") + rowCells(disetorRow) + rowCells(dipotongRow) + rowCells(selisihRow) + '</tbody></table></div></div>' +
        '<div class="spt-summary-grid">' +
          '<div class="spt-sum-box"><span>Total Peredaran Bruto</span><strong>' + esc(formatRp(u.totalBruto)) + '</strong></div>' +
          '<div class="spt-sum-box"><span>Bebas Pajak (s.d. Rp500 jt)</span><strong>' + esc(formatRp(u.tidakKenaPajak)) + '</strong></div>' +
          '<div class="spt-sum-box"><span>Kena Pajak (0,5%)</span><strong>' + esc(formatRp(u.totalKenaPajak)) + '</strong></div>' +
          '<div class="spt-sum-box"><span>PPh Final Terutang</span><strong>' + esc(formatRp(u.totalTerutang)) + '</strong></div>' +
          '<div class="spt-sum-box"><span>Selisih Akhir</span><strong>' + esc(formatRp(u.totalSelisih)) + '</strong></div>' +
        '</div>';
    } else {
      bA = '<p style="margin:0;color:var(--text-muted);font-size:0.83rem">Bagian A tidak aktif berdasarkan jawaban Induk 1.b.2.</p>';
    }

    // Bagian C: NPPN
    let bC = "";
    if (form.induk.q1b3 === "NPPN") {
      const mHeads = DATA.MONTHS.map(function (m) { return '<th class="num">' + m.slice(0, 3) + '</th>'; }).join("");
      const nppnRows = form.l3b.nppnList.length === 0
        ? '<tr><td colspan="16" class="spt-empty-cell">Belum ada data omzet NPPN. Klik <strong>+ Tambah</strong> untuk menginput peredaran bruto Jan-Des 2025.</td></tr>'
        : form.l3b.nppnList.map(function (r) {
          const total = (r.monthly || []).reduce(function (s, v) { return s + (Number(v) || 0); }, 0);
          return '<tr><td class="center">' + (ro ? "-" : '<div class="spt-actions-cell">' +
            '<button type="button" class="spt-btn-icon" data-action="nppn-edit" data-id="' + esc(r.id) + '" aria-label="Edit omzet NPPN">' + ICONS.pencil + '</button>' +
            '<button type="button" class="spt-btn-icon spt-btn-icon-danger" data-action="nppn-del" data-id="' + esc(r.id) + '" aria-label="Hapus omzet NPPN">' + ICONS.trash + '</button></div>') + '</td>' +
            '<td>' + esc(r.tku) + '</td><td>' + esc(r.jenisUsaha) + '</td>' +
            (r.monthly || []).map(function (v) { return '<td class="num">' + esc(formatID(v)) + '</td>'; }).join("") +
            '<td class="num"><strong>' + esc(formatID(total)) + '</strong></td></tr>';
        }).join("");
      bC = '<div class="spt-sub-head"><h4>Rekapitulasi Peredaran Bruto Pengguna NPPN</h4>' +
        (ro ? "" : '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="nppn-add">' + ICONS.plus + '<span>Tambah</span></button>') + '</div>' +
        '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table">' +
          '<thead><tr><th class="center">Tindakan</th><th>Nama TKU</th><th>Jenis Usaha/Pekerjaan Bebas</th>' + mHeads + '<th class="num">Jumlah</th></tr></thead>' +
          '<tbody>' + nppnRows + '</tbody>' +
          '<tfoot><tr><td colspan="15" class="num">TOTAL PEREDARAN BRUTO NPPN (Ke L-3A-4)</td><td class="num">' + esc(formatID(form.computed.totalNppnBruto)) + '</td></tr></tfoot></table></div></div>';
    } else {
      bC = '<p style="margin:0;color:var(--text-muted);font-size:0.83rem">Bagian C tidak aktif berdasarkan jawaban Induk 1.b.3.</p>';
    }

    return accordionHtml("L3TKU", "DAFTAR TEMPAT KEGIATAN USAHA (TKU)", tkuHtml, true) +
      accordionHtml("L3BA", "A. REKAPITULASI PEREDARAN BRUTO WP OP PEREDARAN BRUTO TERTENTU (UMKM)", bA, true) +
      accordionHtml("L3BC", "C. REKAPITULASI PEREDARAN BRUTO PENGGUNA NPPN", bC, true);
  }

  function renderL3a4Html(form, ro) {
    const c = form.computed;
    const pRows = form.l3a4.pencatatanList.length === 0
      ? '<tr><td colspan="6" class="spt-empty-cell">Data akan tertarik otomatis setelah mengisi Lampiran L-3B Bagian C.</td></tr>'
      : form.l3a4.pencatatanList.map(function (r, idx) {
        return '<tr><td class="center">' + (ro ? "-" : '<button type="button" class="spt-btn-icon" data-action="l3a4-edit" data-id="' + esc(r.id) + '" aria-label="Edit norma penghasilan neto">' + ICONS.pencil + '</button>') + '</td>' +
          '<td class="center">' + (idx + 1) + '</td><td>' + esc(r.tku) + '</td><td>' + esc(r.jenisUsaha) + '</td>' +
          '<td class="num">' + esc(formatID(r.bruto)) + '</td><td class="center"><strong>' + esc(r.normaPct) + '%</strong></td><td class="num"><strong>' + esc(formatID(r.neto)) + '</strong></td></tr>';
      }).join("");
    const bA = '<p style="margin:0 0 10px;font-size:0.82rem;color:var(--text-muted)">Klik ikon Pensil pada baris usaha untuk menginput persentase Norma (mis. 50% untuk Akuntan di Jakarta sesuai PER-17/PJ/2015).</p>' +
      '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table">' +
        '<thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>Nama TKU</th><th>Jenis Usaha / Pekerjaan Bebas</th><th class="num">Peredaran Bruto (Rp)</th><th class="center">Norma (%)</th><th class="num">Penghasilan Neto (Rp)</th></tr></thead>' +
        '<tbody>' + pRows + '</tbody>' +
        '<tfoot><tr><td colspan="6" class="num">JUMLAH PENGHASILAN NETO (Ke Induk 1.b.5)</td><td class="num">' + esc(formatID(c.totalNppnNeto)) + '</td></tr></tfoot></table></div></div>';

    const dnRows = form.l3a4.dnLainnyaList.length === 0
      ? '<tr><td colspan="4" class="spt-empty-cell">Belum ada penghasilan neto dalam negeri lainnya.</td></tr>'
      : form.l3a4.dnLainnyaList.map(function (r, idx) {
        return '<tr><td class="center">' + (ro ? "-" : '<button type="button" class="spt-btn-icon spt-btn-icon-danger" data-action="l3a4-del-dn" data-id="' + esc(r.id) + '" aria-label="Hapus baris">' + ICONS.trash + '</button>') + '</td>' +
          '<td class="center">' + (idx + 1) + '</td><td>' + esc(r.jenis) + '</td><td class="num">' + esc(formatID(r.neto)) + '</td></tr>';
      }).join("");
    const bB = '<div class="spt-sub-head"><h4>Penghasilan Neto Dalam Negeri Lainnya</h4>' +
      (ro ? "" : '<button type="button" class="spt-btn spt-btn-navy spt-btn-sm" data-action="l3a4-add-dn">' + ICONS.plus + '<span>Tambah</span></button>') + '</div>' +
      '<div class="spt-table-wrap"><div class="table-scroll"><table class="spt-table"><thead><tr><th class="center">Tindakan</th><th class="center">No</th><th>Jenis Penghasilan</th><th class="num">Penghasilan Neto (Rp)</th></tr></thead><tbody>' + dnRows + '</tbody>' +
      '<tfoot><tr><td colspan="3" class="num">JUMLAH (Ke Induk 1.c)</td><td class="num">' + esc(formatID(c.totalDnLain)) + '</td></tr></tfoot></table></div></div>';

    return accordionHtml("L3A4A", "A. PENGHASILAN NETO DALAM NEGERI DARI USAHA/PEKERJAAN BEBAS (PENCATATAN)", bA, true) +
      accordionHtml("L3A4B", "B. PENGHASILAN NETO DALAM NEGERI LAINNYA", bB, true);
  }

  function renderEditorHtml(caseObj, bucket, rec) {
    const form = rec.form;
    recomputeForm(form);
    const ro = bucket.activeRecordMode === "readonly";
    const visTabs = getVisibleTabs(form);
    if (visTabs.indexOf(bucket.activeFormTab) === -1) bucket.activeFormTab = "induk";

    const tabNames = {
      induk: "Induk",
      L1: "L-1",
      L2: "L-2",
      L3B: "L-3B",
      L3A4: "L-3A-4"
    };
    const tabsHtml = visTabs.map(function (t) {
      const act = bucket.activeFormTab === t;
      const badge = (t === "L2" || t === "L3B" || t === "L3A4") ? '<span class="spt-tab-badge">Aktif</span>' : "";
      return '<button type="button" class="spt-form-tab' + (act ? " active" : "") + '" data-action="form-tab" data-tab="' + t + '" aria-selected="' + (act ? "true" : "false") + '">' +
        esc(tabNames[t]) + badge + '</button>';
    }).join("");

    let contentHtml = "";
    if (bucket.activeFormTab === "induk") contentHtml = renderIndukHtml(caseObj, form, ro);
    else if (bucket.activeFormTab === "L1") contentHtml = renderL1Html(caseObj, form, ro);
    else if (bucket.activeFormTab === "L2") contentHtml = renderL2Html(form, ro);
    else if (bucket.activeFormTab === "L3B") contentHtml = renderL3bHtml(caseObj, form, ro);
    else if (bucket.activeFormTab === "L3A4") contentHtml = renderL3a4Html(form, ro);

    const roBanner = ro
      ? '<div class="spt-readonly-banner">Mode Lihat Saja: SPT ini sudah berstatus ' + esc(rec.bpeNumber ? "Dilaporkan (" + rec.bpeNumber + ")" : "Menunggu Pembayaran") + '.</div>'
      : "";

    return '<div class="spt-editor-top">' +
        '<h3 class="spt-editor-title">SPT TAHUNAN PAJAK PENGHASILAN (PPh) WAJIB PAJAK ORANG PRIBADI</h3>' +
        '<button type="button" class="spt-btn spt-btn-sm" data-action="back-to-list">Kembali ke Daftar</button>' +
      '</div>' + roBanner +
      '<div class="spt-form-tabs" role="tablist" aria-label="Formulir dan Lampiran SPT">' + tabsHtml + '</div>' +
      contentHtml;
  }

  function render() {
    if (!rootEl) return;
    const caseObj = getActiveCase();
    const bucket = getBucket();

    let mainHtml = "";
    if (bucket.subView === "wizard") {
      mainHtml = renderWizardHtml(bucket);
    } else if (bucket.subView === "editor") {
      const rec = getActiveRecord();
      if (rec) mainHtml = renderEditorHtml(caseObj, bucket, rec);
      else {
        bucket.subView = "list";
        mainHtml = renderListViewHtml(bucket);
      }
    } else {
      mainHtml = renderListViewHtml(bucket);
    }

    const shellHtml = '<div class="spt-shell">' +
      '<div class="spt-portal-bar">' +
        '<div class="spt-portal-brand">' + ICONS.shield + '<span>Coretax DJP (Simulasi Pelatihan Brevet)</span></div>' +
        '<div class="spt-portal-crumbs"><span>Surat Pemberitahuan (SPT)</span> / <strong>' +
          esc(bucket.portalSection === "konsep" ? "Konsep SPT" : bucket.portalSection === "menunggu" ? "Menunggu Pembayaran" : "SPT Dilaporkan") +
        '</strong></div></div>' +
      '<div class="spt-shell-grid">' + renderSidebarHtml(caseObj, bucket) +
        '<div class="spt-main">' + mainHtml + '</div></div></div>';

    rootEl.innerHTML = renderToolbarHtml(caseObj) +
      '<div class="spt-workspace' + (appState.showSoalDrawer ? " has-drawer" : "") + '">' +
        shellHtml + renderSoalDrawerHtml(caseObj) +
      '</div>';

    bindRenderedEvents();
  }

  // ===== MODALS =====
  function openBpa1Modal(caseObj) {
    const b = caseObj.bpa1Document;
    if (!b) return;
    const html = '<div id="sptPrintArea" class="spt-paper">' +
      '<div class="spt-paper-kop">' +
        '<div class="k-line-1">KEMENTERIAN KEUANGAN REPUBLIK INDONESIA</div>' +
        '<div class="k-line-2">DIREKTORAT JENDERAL PAJAK</div>' +
        '<div class="k-line-3">BUKTI PEMOTONGAN PAJAK PENGHASILAN PASAL 21 BAGI PEGAWAI TETAP (BPA1) - SIMULASI</div>' +
      '</div>' +
      '<div class="spt-bpe-ribbon">FORMULIR BPA1 - ' + esc(b.nomor) + '</div>' +
      '<table class="spt-paper-table">' +
        '<tr><td class="label-cell">Periode Penghasilan</td><td>' + esc(b.periode) + '</td><td class="label-cell">Sifat Pemotongan</td><td>' + esc(b.sifat) + '</td></tr>' +
        '<tr><td class="label-cell">NIK/NPWP Penerima</td><td>' + esc(b.nikPenerima) + '</td><td class="label-cell">Status PTKP</td><td>' + esc(b.ptkpCode) + '</td></tr>' +
        '<tr><td class="label-cell">Nama Penerima</td><td>' + esc(b.namaPenerima) + '</td><td class="label-cell">Kode Objek Pajak</td><td>' + esc(b.kodeObjek) + '</td></tr>' +
        '<tr><td class="label-cell">Nama Pemotong</td><td>' + esc(b.namaPemotong) + '</td><td class="label-cell">NPWP Pemotong</td><td>' + esc(b.npwpPemotong) + '</td></tr>' +
      '</table>' +
      '<table class="spt-paper-table">' +
        '<thead><tr><th>Uraian Penghitungan</th><th class="num">Jumlah (Rp)</th></tr></thead><tbody>' +
          '<tr><td>Penghasilan Bruto Setahun</td><td class="num">' + esc(formatID(b.bruto)) + '</td></tr>' +
          '<tr><td>Pengurang: Biaya Jabatan</td><td class="num">' + esc(formatID(b.biayaJabatan)) + '</td></tr>' +
          '<tr><td><strong>Jumlah Penghasilan Neto (Dipindahkan ke L-1 D &amp; Induk 1.a)</strong></td><td class="num"><strong>' + esc(formatID(b.neto)) + '</strong></td></tr>' +
          '<tr><td>Penghasilan Tidak Kena Pajak (' + esc(b.ptkpCode) + ')</td><td class="num">' + esc(formatID(b.ptkpAmount)) + '</td></tr>' +
          '<tr><td>Penghasilan Kena Pajak (PKP)</td><td class="num">' + esc(formatID(b.pkp)) + '</td></tr>' +
          '<tr><td><strong>PPh Pasal 21 Terutang / Dipotong (Dapat Dikreditkan)</strong></td><td class="num"><strong>' + esc(formatID(b.pph21Dipotong)) + '</strong></td></tr>' +
        '</tbody></table>' +
      '<p style="font-size:0.76rem;color:#475569;margin:0">Dokumen simulasi pendidikan Brevet Pajak berdasarkan kasus resmi SPT Tahunan PPh OP Karyawan (DJP).</p></div>';

    openModal({
      title: "Portal Saya > Dokumen Saya > Bukti Potong BPA1",
      wide: true,
      bodyHtml: html,
      footerHtml: '<button type="button" class="spt-btn" data-m="close">Tutup</button>' +
        '<button type="button" class="spt-btn spt-btn-navy" data-m="print">' + ICONS.printer + '<span>Cetak / Simpan PDF BPA1</span></button>',
      onMount: function (_b, footer) {
        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
        footer.querySelector('[data-m="print"]').addEventListener("click", function () { global.print(); });
      }
    });
  }

  function openEvaluateModal() {
    const caseObj = getActiveCase();
    const bucket = getBucket();
    let rec = getActiveRecord();
    if (!rec && bucket.drafts.length > 0) rec = bucket.drafts[0];
    if (!rec && bucket.reportedSpts.length > 0) rec = bucket.reportedSpts[0];
    if (!rec) {
      showToast("Buat Konsep SPT terlebih dahulu sebelum mengevaluasi jawaban.", "error");
      return;
    }
    const ev = evaluateForm(caseObj, rec.form);
    const itemsHtml = ev.checks.map(function (ch) {
      return '<div class="spt-eval-item ' + (ch.ok ? "ok" : "fail") + '">' +
        '<div class="spt-eval-item-head"><span>' + esc(ch.label) + '</span>' +
          '<span class="' + (ch.ok ? "spt-eval-badge-ok" : "spt-eval-badge-fail") + '">' + (ch.ok ? "Benar" : "Perlu Dicek") + '</span></div>' +
        '<div class="spt-eval-detail">Isian Anda: <strong>' + esc(ch.userVal) + '</strong> | Acuan: <strong>' + esc(ch.expectedVal) + '</strong>' +
          (ch.note ? '<br/>' + esc(ch.note) : "") + '</div></div>';
    }).join("");

    const msg = ev.scorePercent === 100
      ? "Seluruh checkpoint kunci sesuai dengan panduan resmi DJP."
      : "Tinjau kembali item bertanda Perlu Dicek untuk menyempurnakan SPT Anda.";

    openModal({
      title: "Evaluasi Jawaban: " + caseObj.shortTitle,
      wide: true,
      bodyHtml: '<div class="spt-eval-hero"><div class="spt-eval-score">' + ev.scorePercent + '%<small>' + ev.passed + '/' + ev.total + ' Benar</small></div>' +
        '<div><strong>' + esc(caseObj.title) + '</strong><p style="margin:4px 0 0;color:var(--text-muted);font-size:0.84rem">' + esc(msg) + '</p></div></div>' + itemsHtml,
      footerHtml: '<button type="button" class="spt-btn spt-btn-navy" data-m="close">Tutup</button>',
      onMount: function (_b, footer) {
        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
      }
    });
  }

  function openGasSettingsModal() {
    const url = getGasUrl();
    const html = '<p style="margin-top:0">Tempelkan URL <strong>Web App Google Apps Script</strong> untuk menerima rekap JSON &amp; Spreadsheet otomatis ke Google Drive pengajar saat peserta melaporkan SPT.</p>' +
      '<div class="spt-form-field"><label for="gasUrlInput">URL Web App Google Apps Script (berakhir /exec)</label>' +
        '<input id="gasUrlInput" type="url" class="spt-input" value="' + esc(url) + '" placeholder="https://script.google.com/macros/s/....../exec" /></div>' +
      '<div style="margin:10px 0 14px;font-size:0.8rem;color:var(--text-muted)">Status saat ini: <strong>' + (url ? "Terhubung (URL tersimpan)" : "Belum diatur (pengiriman ke Drive dilewati)") + '</strong></div>' +
      '<div class="spt-sub-head"><h4>Kode Google Apps Script (Code.gs) Siap Pakai</h4>' +
        '<button type="button" class="spt-btn spt-btn-gold spt-btn-sm" data-m="copy">Salin Kode</button></div>' +
      '<textarea id="gasCodeBox" class="spt-code-box" readonly aria-label="Template Kode Google Apps Script">' + esc(DATA.GAS_SCRIPT_TEMPLATE) + '</textarea>' +
      '<p style="font-size:0.78rem;color:var(--text-muted);margin:8px 0 0">Panduan Deploy: buka script.google.com &rarr; buat proyek baru &rarr; tempel kode &rarr; Deploy &rarr; New deployment &rarr; Web app &rarr; Execute as: <strong>Me</strong> &rarr; Who has access: <strong>Anyone</strong> &rarr; salin URL <code>/exec</code> ke kolom di atas.</p>';

    openModal({
      title: "Setelan Pengajar (Kirim Hasil ke Google Drive)",
      wide: true,
      bodyHtml: html,
      footerHtml: '<button type="button" class="spt-btn" data-m="close">Batal</button>' +
        '<button type="button" class="spt-btn spt-btn-navy" data-m="save">Simpan URL</button>',
      onMount: function (body, footer) {
        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
        body.querySelector('[data-m="copy"]').addEventListener("click", function () {
          const box = body.querySelector("#gasCodeBox");
          if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
            global.navigator.clipboard.writeText(box.value).then(function () {
              showToast("Kode Apps Script berhasil disalin.", "success");
            }).catch(function () {
              box.select();
              showToast("Blok teks lalu tekan Ctrl+C / Cmd+C untuk menyalin.", "info");
            });
          } else {
            box.select();
            showToast("Blok teks lalu tekan Ctrl+C / Cmd+C untuk menyalin.", "info");
          }
        });
        footer.querySelector('[data-m="save"]').addEventListener("click", function () {
          const val = body.querySelector("#gasUrlInput").value.trim();
          store.setItem(GAS_URL_KEY, val);
          showToast(val ? "URL Google Apps Script disimpan." : "URL dihapus (mode offline lokal).", "success");
          closeModal();
        });
      }
    });
  }

  function openL1ItemModal(type, existingItem) {
    const rec = getActiveRecord();
    if (!rec) return;
    const caseObj = getActiveCase();
    const isEdit = Boolean(existingItem);
    const item = existingItem || {};
    let title = "";
    let bodyHtml = "";

    const optsHtml = function (arr, selected, useVal) {
      return arr.map(function (x) {
        const v = useVal ? x[useVal] : x;
        const lbl = useVal === "code" ? (x.code + " - " + x.label) : x;
        return '<option value="' + esc(v) + '"' + (String(selected) === String(v) ? " selected" : "") + '>' + esc(lbl) + '</option>';
      }).join("");
    };

    if (type === "kas") {
      title = (isEdit ? "Edit" : "Tambah") + " Kas dan Setara Kas";
      bodyHtml = '<div class="spt-form-grid">' +
        '<div class="spt-form-field"><label for="mKode">Kode *</label><select id="mKode" class="spt-select">' + optsHtml(DATA.ASSET_CODES.kas, item.kode || "0102", "code") + '</select></div>' +
        '<div class="spt-form-field"><label for="mAkun">Nomor Akun / Bukti Kepemilikan</label><input id="mAkun" type="text" class="spt-input" value="' + esc(item.nomorAkun || "") + '" placeholder="Mis. 11111111" /></div>' +
        '<div class="spt-form-field"><label for="mAtas">Atas Nama</label><input id="mAtas" type="text" class="spt-input" value="' + esc(item.atasNama || caseObj.profile.nama) + '" /></div>' +
        '<div class="spt-form-field"><label for="mBank">Nama Bank / Institusi *</label><input id="mBank" type="text" class="spt-input" value="' + esc(item.institusi || "") + '" placeholder="Mis. BANK XYZ" /></div>' +
        '<div class="spt-form-field"><label for="mLokasi">Lokasi Harta *</label><select id="mLokasi" class="spt-select">' + optsHtml(DATA.COUNTRIES, item.lokasi || "Indonesia") + '</select></div>' +
        '<div class="spt-form-field"><label for="mTahun">Tahun Perolehan *</label><input id="mTahun" type="text" class="spt-input" value="' + esc(item.tahun || "2025") + '" maxlength="4" /></div>' +
        '<div class="spt-form-field full"><label for="mSaldo">Saldo per 31 Desember 2025 (Rp) *</label><input id="mSaldo" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.saldo || 0)) + '" /></div></div>';
    } else if (type === "bergerak") {
      title = (isEdit ? "Edit" : "Tambah") + " Harta Bergerak";
      bodyHtml = '<div class="spt-form-grid">' +
        '<div class="spt-form-field"><label for="mKode">Kode / Tipe *</label><select id="mKode" class="spt-select">' + optsHtml(DATA.ASSET_CODES.bergerak, item.kode || "0403", "code") + '</select></div>' +
        '<div class="spt-form-field"><label for="mMerk">Merk / Model *</label><input id="mMerk" type="text" class="spt-input" value="' + esc(item.merk || "") + '" placeholder="Mis. Mobil Penumpang" /></div>' +
        '<div class="spt-form-field"><label for="mNopol">Nomor Polisi / Registrasi</label><input id="mNopol" type="text" class="spt-input" value="' + esc(item.nopol || "") + '" placeholder="Mis. B 1234 AAA" /></div>' +
        '<div class="spt-form-field"><label for="mMilik">Kepemilikan *</label><select id="mMilik" class="spt-select">' + optsHtml(DATA.OWNERSHIP_TYPES, item.kepemilikan || "Atas nama sendiri") + '</select></div>' +
        '<div class="spt-form-field"><label for="mTahun">Tahun Perolehan *</label><input id="mTahun" type="text" class="spt-input" value="' + esc(item.tahun || "2025") + '" maxlength="4" /></div>' +
        '<div class="spt-form-field"><label for="mBiaya">Biaya Perolehan (Rp) *</label><input id="mBiaya" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.biayaPerolehan || 0)) + '" /></div>' +
        '<div class="spt-form-field full"><label for="mNilai">Nilai Saat Ini (Rp) *</label><input id="mNilai" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.nilaiSaatIni || 0)) + '" /></div></div>';
    } else if (type === "tidakBergerak") {
      title = (isEdit ? "Edit" : "Tambah") + " Harta Tidak Bergerak";
      bodyHtml = '<div class="spt-form-grid">' +
        '<div class="spt-form-field full"><label for="mKode">Kode / Deskripsi *</label><select id="mKode" class="spt-select">' + optsHtml(DATA.ASSET_CODES.tidakBergerak, item.kode || "0502", "code") + '</select></div>' +
        '<div class="spt-form-field full"><label for="mAlamat">Lokasi Harta / Alamat *</label><input id="mAlamat" type="text" class="spt-input" value="' + esc(item.lokasi || "") + '" placeholder="Mis. Jl. Gatot Subroto Jakarta" /></div>' +
        '<div class="spt-form-field"><label for="mLT">Luas Tanah (m2)</label><input id="mLT" type="number" class="spt-input" value="' + esc(item.luasTanah || 0) + '" /></div>' +
        '<div class="spt-form-field"><label for="mLB">Luas Bangunan (m2)</label><input id="mLB" type="number" class="spt-input" value="' + esc(item.luasBangunan || 0) + '" /></div>' +
        '<div class="spt-form-field"><label for="mSumber">Sumber Kepemilikan</label><select id="mSumber" class="spt-select">' + optsHtml(DATA.SOURCE_TYPES, item.sumberKepemilikan || "Hasil Sendiri") + '</select></div>' +
        '<div class="spt-form-field"><label for="mSert">Nomor Sertifikat</label><input id="mSert" type="text" class="spt-input" value="' + esc(item.nomorSertifikat || "") + '" /></div>' +
        '<div class="spt-form-field"><label for="mTahun">Tahun Perolehan *</label><input id="mTahun" type="text" class="spt-input" value="' + esc(item.tahun || "2015") + '" maxlength="4" /></div>' +
        '<div class="spt-form-field"><label for="mBiaya">Biaya Perolehan (Rp) *</label><input id="mBiaya" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.biayaPerolehan || 0)) + '" /></div>' +
        '<div class="spt-form-field full"><label for="mNilai">Nilai Saat Ini / Nilai Pasar (Rp) *</label><input id="mNilai" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.nilaiSaatIni || 0)) + '" /></div></div>';
    } else if (type === "utang") {
      title = (isEdit ? "Edit" : "Tambah") + " Utang pada Akhir Tahun Pajak";
      bodyHtml = '<div class="spt-form-grid">' +
        '<div class="spt-form-field full"><label for="mKode">Kode Utang *</label><select id="mKode" class="spt-select">' + optsHtml(DATA.DEBT_CODES, item.kode || "101", "code") + '</select></div>' +
        '<div class="spt-form-field"><label for="mKred">Nama Kreditur / Bank *</label><input id="mKred" type="text" class="spt-input" value="' + esc(item.namaKreditur || "") + '" placeholder="Mis. BANK XYZ" /></div>' +
        '<div class="spt-form-field"><label for="mNpwp">NPWP Kreditur</label><input id="mNpwp" type="text" class="spt-input" value="' + esc(item.npwpKreditur || "0000000000000000") + '" /></div>' +
        '<div class="spt-form-field"><label for="mNeg">Negara Kreditur *</label><select id="mNeg" class="spt-select">' + optsHtml(DATA.COUNTRIES, item.negara || "Indonesia") + '</select></div>' +
        '<div class="spt-form-field"><label for="mTahun">Tahun Peminjaman *</label><input id="mTahun" type="text" class="spt-input" value="' + esc(item.tahun || "2025") + '" maxlength="4" /></div>' +
        '<div class="spt-form-field full"><label for="mSaldo">Saldo Utang per 31 Des 2025 (Rp) *</label><input id="mSaldo" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.saldo || 0)) + '" /></div></div>';
    } else if (type === "keluarga") {
      title = (isEdit ? "Edit" : "Tambah") + " Anggota Keluarga";
      bodyHtml = '<div class="spt-form-grid">' +
        '<div class="spt-form-field"><label for="mNama">Nama *</label><input id="mNama" type="text" class="spt-input" value="' + esc(item.nama || "") + '" /></div>' +
        '<div class="spt-form-field"><label for="mNik">NIK *</label><input id="mNik" type="text" class="spt-input" value="' + esc(item.nik || "") + '" /></div>' +
        '<div class="spt-form-field"><label for="mTgl">Tanggal Lahir</label><input id="mTgl" type="date" class="spt-input" value="' + esc(item.tglLahir || "2000-01-01") + '" /></div>' +
        '<div class="spt-form-field"><label for="mHub">Hubungan *</label><select id="mHub" class="spt-select">' + optsHtml(["Istri", "Suami", "Anak Kandung", "Anak Angkat", "Orang Tua", "Lainnya"], item.hubungan || "Istri") + '</select></div>' +
        '<div class="spt-form-field full"><label for="mPek">Pekerjaan</label><input id="mPek" type="text" class="spt-input" value="' + esc(item.pekerjaan || "") + '" /></div></div>';
    } else if (type === "pekerjaan") {
      title = (isEdit ? "Edit" : "Tambah") + " Penghasilan Neto dari Pekerjaan (BPA1)";
      bodyHtml = '<div class="spt-form-grid">' +
        '<div class="spt-form-field"><label for="mNama">Nama Pemberi Kerja *</label><input id="mNama" type="text" class="spt-input" value="' + esc(item.namaPemberiKerja || "") + '" /></div>' +
        '<div class="spt-form-field"><label for="mNpwp">NPWP Pemberi Kerja</label><input id="mNpwp" type="text" class="spt-input" value="' + esc(item.npwpPemberiKerja || "") + '" /></div>' +
        '<div class="spt-form-field"><label for="mBruto">Penghasilan Bruto (Rp) *</label><input id="mBruto" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.bruto || 0)) + '" /></div>' +
        '<div class="spt-form-field"><label for="mKurang">Pengurang / Biaya Jabatan (Rp)</label><input id="mKurang" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.pengurang || 0)) + '" /></div>' +
        '<div class="spt-form-field full"><label for="mNeto">Penghasilan Neto (otomatis)</label><input id="mNeto" type="text" class="spt-input spt-input-money" readonly value="' + esc(formatID((item.bruto || 0) - (item.pengurang || 0))) + '" /></div></div>';
    } else if (type === "buktiPotong") {
      title = (isEdit ? "Edit" : "Tambah") + " Bukti Pemotongan/Pemungutan PPh";
      bodyHtml = '<div class="spt-form-grid">' +
        '<div class="spt-form-field"><label for="mNama">Nama Pemotong *</label><input id="mNama" type="text" class="spt-input" value="' + esc(item.namaPemotong || "") + '" /></div>' +
        '<div class="spt-form-field"><label for="mNpwp">NPWP Pemotong</label><input id="mNpwp" type="text" class="spt-input" value="' + esc(item.npwpPemotong || "") + '" /></div>' +
        '<div class="spt-form-field"><label for="mNo">Nomor Bukti Potong *</label><input id="mNo" type="text" class="spt-input" value="' + esc(item.nomorBupot || "") + '" /></div>' +
        '<div class="spt-form-field"><label for="mJenis">Jenis Pajak</label><select id="mJenis" class="spt-select">' + optsHtml(["PPh Pasal 21", "PPh Pasal 22", "PPh Pasal 23", "PPh Pasal 24"], item.jenisPajak || "PPh Pasal 21") + '</select></div>' +
        '<div class="spt-form-field"><label for="mDpp">DPP (Rp)</label><input id="mDpp" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.dpp || 0)) + '" /></div>' +
        '<div class="spt-form-field"><label for="mPph">PPh Dipotong/Dipungut (Rp) *</label><input id="mPph" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.pphDipotong || 0)) + '" /></div></div>';
    }

    openModal({
      title: title,
      bodyHtml: bodyHtml,
      footerHtml: '<button type="button" class="spt-btn" data-m="close">Tutup</button><button type="button" class="spt-btn spt-btn-navy" data-m="save">Simpan</button>',
      onMount: function (body, footer) {
        bindMoneyInputs(body, function () {
          if (type === "pekerjaan") {
            const b = parseID(body.querySelector("#mBruto").value);
            const k = parseID(body.querySelector("#mKurang").value);
            body.querySelector("#mNeto").value = formatID(Math.max(0, b - k));
          }
        });
        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
        footer.querySelector('[data-m="save"]').addEventListener("click", function () {
          const list = rec.form.l1[type];
          let record = null;
          if (type === "kas") {
            const kode = body.querySelector("#mKode").value;
            const meta = DATA.ASSET_CODES.kas.find(function (x) { return x.code === kode; });
            record = {
              id: item.id || makeId("kas"), kode: kode, deskripsi: meta ? meta.label : "Kas",
              nomorAkun: body.querySelector("#mAkun").value.trim(),
              atasNama: body.querySelector("#mAtas").value.trim() || caseObj.profile.nama,
              institusi: body.querySelector("#mBank").value.trim(),
              lokasi: body.querySelector("#mLokasi").value,
              tahun: body.querySelector("#mTahun").value.trim(),
              saldo: parseID(body.querySelector("#mSaldo").value),
              keterangan: ""
            };
          } else if (type === "bergerak") {
            const kode = body.querySelector("#mKode").value;
            const meta = DATA.ASSET_CODES.bergerak.find(function (x) { return x.code === kode; });
            record = {
              id: item.id || makeId("brg"), kode: kode, tipe: meta ? meta.label : "Kendaraan",
              merk: body.querySelector("#mMerk").value.trim(),
              nopol: body.querySelector("#mNopol").value.trim(),
              kepemilikan: body.querySelector("#mMilik").value,
              npwpPemilik: caseObj.profile.nikNpwp, namaPemilik: caseObj.profile.nama,
              tahun: body.querySelector("#mTahun").value.trim(),
              biayaPerolehan: parseID(body.querySelector("#mBiaya").value),
              nilaiSaatIni: parseID(body.querySelector("#mNilai").value),
              keterangan: ""
            };
          } else if (type === "tidakBergerak") {
            const kode = body.querySelector("#mKode").value;
            const meta = DATA.ASSET_CODES.tidakBergerak.find(function (x) { return x.code === kode; });
            record = {
              id: item.id || makeId("tb"), kode: kode, deskripsi: meta ? meta.label : "Bangunan",
              lokasi: body.querySelector("#mAlamat").value.trim(),
              luasTanah: Number(body.querySelector("#mLT").value) || 0,
              luasBangunan: Number(body.querySelector("#mLB").value) || 0,
              sumberKepemilikan: body.querySelector("#mSumber").value,
              nomorSertifikat: body.querySelector("#mSert").value.trim(),
              tahun: body.querySelector("#mTahun").value.trim(),
              biayaPerolehan: parseID(body.querySelector("#mBiaya").value),
              nilaiSaatIni: parseID(body.querySelector("#mNilai").value),
              keterangan: ""
            };
          } else if (type === "utang") {
            const kode = body.querySelector("#mKode").value;
            const meta = DATA.DEBT_CODES.find(function (x) { return x.code === kode; });
            record = {
              id: item.id || makeId("utg"), kode: kode, deskripsi: meta ? meta.label : "Utang",
              namaKreditur: body.querySelector("#mKred").value.trim(),
              npwpKreditur: body.querySelector("#mNpwp").value.trim(),
              negara: body.querySelector("#mNeg").value,
              tahun: body.querySelector("#mTahun").value.trim(),
              saldo: parseID(body.querySelector("#mSaldo").value),
              keterangan: ""
            };
          } else if (type === "keluarga") {
            record = {
              id: item.id || makeId("kel"),
              nama: body.querySelector("#mNama").value.trim(),
              nik: body.querySelector("#mNik").value.trim(),
              tglLahir: body.querySelector("#mTgl").value,
              hubungan: body.querySelector("#mHub").value,
              pekerjaan: body.querySelector("#mPek").value.trim()
            };
          } else if (type === "pekerjaan") {
            const b = parseID(body.querySelector("#mBruto").value);
            const k = parseID(body.querySelector("#mKurang").value);
            record = {
              id: item.id || makeId("pk"),
              namaPemberiKerja: body.querySelector("#mNama").value.trim(),
              npwpPemberiKerja: body.querySelector("#mNpwp").value.trim(),
              bruto: b, pengurang: k, neto: Math.max(0, b - k)
            };
          } else if (type === "buktiPotong") {
            record = {
              id: item.id || makeId("bp"),
              namaPemotong: body.querySelector("#mNama").value.trim(),
              npwpPemotong: body.querySelector("#mNpwp").value.trim(),
              nomorBupot: body.querySelector("#mNo").value.trim(),
              tanggal: "2025-12-31",
              jenisPajak: body.querySelector("#mJenis").value,
              dpp: parseID(body.querySelector("#mDpp").value),
              pphDipotong: parseID(body.querySelector("#mPph").value)
            };
          }

          if (isEdit) {
            const idx = list.findIndex(function (x) { return x.id === item.id; });
            if (idx !== -1) list[idx] = record;
          } else {
            list.push(record);
          }
          saveState();
          closeModal();
          render();
          showToast("Data berhasil disimpan.", "success");
        });
      }
    });
  }

  function openL2ItemModal(type, existingItem) {
    const rec = getActiveRecord();
    if (!rec) return;
    const isEdit = Boolean(existingItem);
    const item = existingItem || {};
    let title = "";
    let bodyHtml = "";

    if (type === "finalList") {
      title = (isEdit ? "Edit" : "Tambah") + " Penghasilan PPh Final";
      const opts = DATA.FINAL_OBJECT_CODES.map(function (c) {
        return '<option value="' + esc(c.code) + '"' + ((item.kodeObjek || "28-423-99") === c.code ? " selected" : "") + '>' + esc(c.code + " - " + c.label) + '</option>';
      }).join("");
      bodyHtml = '<div class="spt-form-grid">' +
        '<div class="spt-form-field"><label for="mNpwp">NPWP Pemotong</label><input id="mNpwp" type="text" class="spt-input" value="' + esc(item.npwpPemotong || rec.form.identitas.nikNpwp) + '"' + (item.isAutoUmkm ? " readonly" : "") + ' /></div>' +
        '<div class="spt-form-field"><label for="mNama">Nama Pemotong / Keterangan</label><input id="mNama" type="text" class="spt-input" value="' + esc(item.namaPemotong || "") + '"' + (item.isAutoUmkm ? " readonly" : "") + ' /></div>' +
        '<div class="spt-form-field full"><label for="mKode">Kode Objek Pajak *</label><select id="mKode" class="spt-select"' + (item.isAutoUmkm ? " disabled" : "") + '>' + opts + '</select></div>' +
        '<div class="spt-form-field"><label for="mDpp">Dasar Pengenaan Pajak (DPP) (Rp) *</label><input id="mDpp" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.dpp || 0)) + '" /></div>' +
        '<div class="spt-form-field"><label for="mPph">PPh Terutang (Rp) *</label><input id="mPph" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.pphTerutang || 0)) + '"' + (item.isAutoUmkm ? " readonly" : "") + ' /></div></div>';
    } else if (type === "nonObjekList") {
      title = (isEdit ? "Edit" : "Tambah") + " Penghasilan Tidak Termasuk Objek Pajak";
      bodyHtml = '<div class="spt-form-grid">' +
        '<div class="spt-form-field"><label for="mSumber">Sumber *</label><input id="mSumber" type="text" class="spt-input" value="' + esc(item.sumber || "") + '" placeholder="Mis. Warisan / Hibah" /></div>' +
        '<div class="spt-form-field"><label for="mNilai">Nilai (Rp) *</label><input id="mNilai" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.nilai || 0)) + '" /></div>' +
        '<div class="spt-form-field full"><label for="mUraian">Uraian</label><input id="mUraian" type="text" class="spt-input" value="' + esc(item.uraian || "") + '" /></div></div>';
    } else {
      title = (isEdit ? "Edit" : "Tambah") + " Penghasilan Neto Luar Negeri";
      bodyHtml = '<div class="spt-form-grid">' +
        '<div class="spt-form-field"><label for="mNeg">Negara *</label><input id="mNeg" type="text" class="spt-input" value="' + esc(item.negara || "") + '" /></div>' +
        '<div class="spt-form-field"><label for="mJenis">Jenis Penghasilan *</label><input id="mJenis" type="text" class="spt-input" value="' + esc(item.jenis || "") + '" /></div>' +
        '<div class="spt-form-field full"><label for="mNeto">Penghasilan Neto (Rp) *</label><input id="mNeto" type="text" class="spt-input spt-input-money" data-money value="' + esc(formatID(item.neto || 0)) + '" /></div></div>';
    }

    openModal({
      title: title,
      bodyHtml: bodyHtml,
      footerHtml: '<button type="button" class="spt-btn" data-m="close">Tutup</button><button type="button" class="spt-btn spt-btn-navy" data-m="save">Simpan</button>',
      onMount: function (body, footer) {
        bindMoneyInputs(body);
        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
        footer.querySelector('[data-m="save"]').addEventListener("click", function () {
          const list = rec.form.l2[type];
          let record;
          if (type === "finalList") {
            const kode = body.querySelector("#mKode").value;
            const meta = DATA.FINAL_OBJECT_CODES.find(function (x) { return x.code === kode; });
            record = {
              id: item.id || makeId("l2f"),
              isAutoUmkm: Boolean(item.isAutoUmkm),
              npwpPemotong: body.querySelector("#mNpwp").value.trim(),
              namaPemotong: body.querySelector("#mNama").value.trim(),
              kodeObjek: item.isAutoUmkm ? "28-423-99" : kode,
              objek: meta ? meta.label : "",
              dpp: parseID(body.querySelector("#mDpp").value),
              pphTerutang: item.isAutoUmkm ? item.pphTerutang : parseID(body.querySelector("#mPph").value)
            };
          } else if (type === "nonObjekList") {
            record = {
              id: item.id || makeId("l2n"),
              sumber: body.querySelector("#mSumber").value.trim(),
              uraian: body.querySelector("#mUraian").value.trim(),
              nilai: parseID(body.querySelector("#mNilai").value)
            };
          } else {
            record = {
              id: item.id || makeId("l2ln"),
              negara: body.querySelector("#mNeg").value.trim(),
              jenis: body.querySelector("#mJenis").value.trim(),
              neto: parseID(body.querySelector("#mNeto").value)
            };
          }
          if (isEdit) {
            const idx = list.findIndex(function (x) { return x.id === item.id; });
            if (idx !== -1) list[idx] = record;
          } else list.push(record);
          saveState();
          closeModal();
          render();
          showToast("Lampiran L-2 berhasil diperbarui.", "success");
        });
      }
    });
  }

  function openUmkmOmzetModal() {
    const rec = getActiveRecord();
    if (!rec) return;
    const vals = rec.form.l3b.umkmOmzet || [];
    const grid = DATA.MONTHS.map(function (m, i) {
      return '<div class="spt-month-item"><label for="umkmM' + i + '">' + m + '</label>' +
        '<input id="umkmM' + i + '" type="text" class="spt-input spt-input-money" data-money data-m-idx="' + i + '" value="' + esc(formatID(vals[i] || 0)) + '" /></div>';
    }).join("");
    const totalInit = vals.reduce(function (s, v) { return s + (Number(v) || 0); }, 0);

    openModal({
      title: "Edit Omset Kotor Tertentu (12 Bulan - L-3B Bagian A)",
      wide: true,
      bodyHtml: '<div class="spt-month-grid">' + grid + '</div>' +
        '<div class="spt-summary-grid"><div class="spt-sum-box"><span>JUMLAH PEREDARAN BRUTO</span><strong id="umkmModalTotal">' + esc(formatRp(totalInit)) + '</strong></div></div>',
      footerHtml: '<button type="button" class="spt-btn" data-m="close">Tutup</button><button type="button" class="spt-btn spt-btn-navy" data-m="save">Simpan</button>',
      onMount: function (body, footer) {
        const updateTotal = function () {
          let tot = 0;
          body.querySelectorAll("input[data-m-idx]").forEach(function (inp) { tot += parseID(inp.value); });
          body.querySelector("#umkmModalTotal").textContent = formatRp(tot);
        };
        bindMoneyInputs(body, updateTotal);
        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
        footer.querySelector('[data-m="save"]').addEventListener("click", function () {
          const next = [];
          for (let i = 0; i < 12; i++) next.push(parseID(body.querySelector("#umkmM" + i).value));
          rec.form.l3b.umkmOmzet = next;
          saveState();
          closeModal();
          render();
          showToast("Peredaran bruto 12 bulan UMKM disimpan.", "success");
        });
      }
    });
  }

  function openNppnMonthlyModal(existing) {
    const rec = getActiveRecord();
    if (!rec) return;
    const caseObj = getActiveCase();
    const tkuList = caseObj.profile.tkuList.length > 0
      ? caseObj.profile.tkuList
      : [{ id: caseObj.profile.nikNpwp + "000000", nama: caseObj.profile.nikNpwp + " - KANTOR PUSAT" }];
    const item = existing || {
      id: null,
      tku: tkuList[0].nama,
      jenisUsaha: "Akuntan",
      monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    };

    const grid = DATA.MONTHS.map(function (m, i) {
      return '<div class="spt-month-item"><label for="nppnM' + i + '">' + m + '</label>' +
        '<input id="nppnM' + i + '" type="text" class="spt-input spt-input-money" data-money data-m-idx="' + i + '" value="' + esc(formatID(item.monthly[i] || 0)) + '" /></div>';
    }).join("");
    const totalInit = (item.monthly || []).reduce(function (s, v) { return s + (Number(v) || 0); }, 0);

    openModal({
      title: (existing ? "Edit" : "Tambah") + " Peredaran Bruto NPPN (L-3B Bagian C)",
      wide: true,
      bodyHtml: '<div class="spt-form-grid" style="margin-bottom:10px">' +
        '<div class="spt-form-field"><label for="mTku">Nama Tempat Kegiatan Usaha *</label><select id="mTku" class="spt-select">' +
          tkuList.map(function (t) { return '<option value="' + esc(t.nama) + '"' + (item.tku === t.nama ? " selected" : "") + '>' + esc(t.nama) + '</option>'; }).join("") + '</select></div>' +
        '<div class="spt-form-field"><label for="mJenis">Jenis Usaha / Pekerjaan Bebas *</label><input id="mJenis" type="text" class="spt-input" value="' + esc(item.jenisUsaha || "Akuntan") + '" /></div></div>' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">' +
          '<input id="nppnFillAll" type="text" class="spt-input spt-input-money" data-money style="max-width:200px" placeholder="Nominal tiap bulan" aria-label="Nominal sama tiap bulan" />' +
          '<button type="button" class="spt-btn spt-btn-gold spt-btn-sm" data-m="fill-all">Isi Sama Tiap Bulan</button></div>' +
        '<div class="spt-month-grid">' + grid + '</div>' +
        '<div class="spt-summary-grid"><div class="spt-sum-box"><span>JUMLAH SETAHUN</span><strong id="nppnModalTotal">' + esc(formatRp(totalInit)) + '</strong></div></div>',
      footerHtml: '<button type="button" class="spt-btn" data-m="close">Tutup</button><button type="button" class="spt-btn spt-btn-navy" data-m="save">Simpan</button>',
      onMount: function (body, footer) {
        const updateTotal = function () {
          let tot = 0;
          body.querySelectorAll("input[data-m-idx]").forEach(function (inp) { tot += parseID(inp.value); });
          body.querySelector("#nppnModalTotal").textContent = formatRp(tot);
        };
        bindMoneyInputs(body, updateTotal);
        body.querySelector('[data-m="fill-all"]').addEventListener("click", function () {
          const val = parseID(body.querySelector("#nppnFillAll").value);
          body.querySelectorAll("input[data-m-idx]").forEach(function (inp) { inp.value = formatID(val); });
          updateTotal();
        });
        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
        footer.querySelector('[data-m="save"]').addEventListener("click", function () {
          const monthly = [];
          for (let i = 0; i < 12; i++) monthly.push(parseID(body.querySelector("#nppnM" + i).value));
          const record = {
            id: item.id || makeId("nppn"),
            tku: body.querySelector("#mTku").value,
            jenisUsaha: body.querySelector("#mJenis").value.trim() || "Akuntan",
            monthly: monthly
          };
          if (existing) {
            const idx = rec.form.l3b.nppnList.findIndex(function (x) { return x.id === existing.id; });
            if (idx !== -1) rec.form.l3b.nppnList[idx] = record;
          } else rec.form.l3b.nppnList.push(record);
          saveState();
          closeModal();
          render();
          showToast("Omzet 12 bulan NPPN disimpan.", "success");
        });
      }
    });
  }

  function openL3a4NormaModal(row) {
    const rec = getActiveRecord();
    if (!rec || !row) return;
    openModal({
      title: "Edit Penghasilan Neto Berdasarkan Pencatatan (L-3A-4 Bagian A)",
      bodyHtml: '<div class="spt-form-grid">' +
        '<div class="spt-form-field full"><label>Nama Tempat Kegiatan Usaha</label><input type="text" class="spt-input" value="' + esc(row.tku) + '" readonly /></div>' +
        '<div class="spt-form-field full"><label>Jenis Usaha / Pekerjaan Bebas</label><input type="text" class="spt-input" value="' + esc(row.jenisUsaha) + '" readonly /></div>' +
        '<div class="spt-form-field full"><label>Penghasilan Bruto (otomatis dari L-3B)</label><input type="text" class="spt-input spt-input-money" value="' + esc(formatID(row.bruto)) + '" readonly /></div>' +
        '<div class="spt-form-field"><label for="mNorma">Norma (%) *</label><input id="mNorma" type="number" min="0" max="100" step="0.5" class="spt-input spt-input-money" value="' + esc(row.normaPct || 0) + '" /></div>' +
        '<div class="spt-form-field"><label for="mNeto">Penghasilan Neto (otomatis)</label><input id="mNeto" type="text" class="spt-input spt-input-money" value="' + esc(formatID(row.neto)) + '" readonly /></div></div>',
      footerHtml: '<button type="button" class="spt-btn" data-m="close">Tutup</button><button type="button" class="spt-btn spt-btn-navy" data-m="save">Simpan</button>',
      onMount: function (body, footer) {
        const inpNorma = body.querySelector("#mNorma");
        const inpNeto = body.querySelector("#mNeto");
        inpNorma.addEventListener("input", function () {
          const pct = Math.max(0, Math.min(100, Number(inpNorma.value) || 0));
          inpNeto.value = formatID(Math.round(row.bruto * pct / 100));
        });
        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
        footer.querySelector('[data-m="save"]').addEventListener("click", function () {
          const pct = Math.max(0, Math.min(100, Number(inpNorma.value) || 0));
          row.normaPct = pct;
          row.neto = Math.round(row.bruto * pct / 100);
          saveState();
          closeModal();
          render();
          showToast("Tarif norma disimpan. Neto ter-prefill ke Induk 1.b.5.", "success");
        });
      }
    });
  }

  function openPaymentMethodModal(rec) {
    const amt = rec.form.computed.angka11c;
    openModal({
      title: "Pilih Cara Pembayaran",
      bodyHtml: '<p style="margin-top:0">SPT Anda berstatus <strong>Kurang Bayar sebesar ' + esc(formatRp(amt)) + '</strong>. Saldo deposit simulasi Anda mencukupi untuk pelunasan. Silakan pilih metode pembayaran:</p>' +
        '<div class="spt-pay-options">' +
          '<div class="spt-pay-card"><h4>Pemindahbukuan Deposit</h4><p>Pelunasan langsung memakai saldo deposit pajak simulasi, lalu lanjut ke Tanda Tangan Dokumen.</p>' +
            '<button type="button" class="spt-btn spt-btn-navy" data-m="deposit">Pemindahbukuan Deposit</button></div>' +
          '<div class="spt-pay-card"><h4>Buat Kode Billing</h4><p>Menerbitkan Kode Billing simulasi 15 digit dan memindahkan SPT ke menu SPT Menunggu Pembayaran.</p>' +
            '<button type="button" class="spt-btn spt-btn-gold" data-m="billing">Buat Kode Billing</button></div></div>',
      footerHtml: '<button type="button" class="spt-btn" data-m="close">Batal</button>',
      onMount: function (body, footer) {
        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
        body.querySelector('[data-m="deposit"]').addEventListener("click", function () {
          closeModal();
          openSignModal(rec, "Pemindahbukuan Deposit", generateNtpn());
        });
        body.querySelector('[data-m="billing"]').addEventListener("click", function () {
          const bucket = getBucket();
          const code = generateBillingCode();
          bucket.drafts = bucket.drafts.filter(function (d) { return d.id !== rec.id; });
          bucket.waitingPayments.unshift({
            id: rec.id,
            periodeLabel: rec.periodeLabel,
            form: rec.form,
            billingCode: code,
            amount: amt,
            createdAt: new Date().toISOString()
          });
          bucket.activeRecordId = null;
          bucket.subView = "list";
          bucket.portalSection = "menunggu";
          saveState();
          closeModal();
          render();
          showToast("Kode Billing " + code + " berhasil dibuat. Lanjutkan pelunasan di menu SPT Menunggu Pembayaran.", "success");
        });
      }
    });
  }

  function openSignModal(rec, paymentMethod, ntpn, fromWaiting) {
    const part = getParticipant();
    const caseObj = getActiveCase();
    let confirmed = false;

    openModal({
      title: "Tanda Tangan Dokumen",
      bodyHtml: '<div class="spt-form-grid">' +
        '<div class="spt-form-field full"><label>Jenis Penandatanganan</label><input type="text" class="spt-input" value="Tanda Tangan Pembayar Pajak" readonly /></div>' +
        '<div class="spt-form-field"><label for="sigProvider">Penyedia Penandatanganan *</label><select id="sigProvider" class="spt-select"><option value="Kode Otorisasi DJP">Kode Otorisasi DJP</option></select></div>' +
        '<div class="spt-form-field"><label>ID Penandatanganan</label><input type="text" class="spt-input" value="' + esc(caseObj.profile.nikNpwp) + '" readonly /></div>' +
        '<div class="spt-form-field full"><label for="sigPass">Passphrase / Kata Sandi Penandatanganan *</label><input id="sigPass" type="password" class="spt-input" placeholder="Masukkan passphrase simulasi (min. 4 karakter)" /></div>' +
      '</div>' +
      '<hr style="border:none;border-top:1px solid var(--border);margin:14px 0" />' +
      '<p style="margin:0 0 8px;font-size:0.8rem;color:var(--text-muted)"><strong>Identitas Peserta</strong> (dicatat pada BPE &amp; rekap pengajar):</p>' +
      '<div class="spt-form-grid">' +
        '<div class="spt-form-field"><label for="partNama">Nama Peserta *</label><input id="partNama" type="text" class="spt-input" value="' + esc(part.nama) + '" placeholder="Masukkan nama lengkap Anda (wajib)" required /></div>' +
        '<div class="spt-form-field"><label for="partNim">NIM / NIP</label><input id="partNim" type="text" class="spt-input" value="' + esc(part.nim) + '" placeholder="Opsional" /></div>' +
        '<div class="spt-form-field full"><label for="partKelas">Kelas / Angkatan</label><input id="partKelas" type="text" class="spt-input" value="' + esc(part.kelas) + '" placeholder="Mis. Brevet A/B - Kelas Malam" /></div>' +
      '</div>' +
      '<div id="sigStatus" class="spt-readonly-banner" style="margin-top:12px;margin-bottom:0">Klik <strong>Konfirmasi Tanda Tangan</strong> terlebih dahulu sebelum menekan Simpan.</div>',
      footerHtml: '<button type="button" class="spt-btn" data-m="close">Batal</button>' +
        '<button type="button" class="spt-btn spt-btn-gold" data-m="confirm">Konfirmasi Tanda Tangan</button>' +
        '<button type="button" class="spt-btn spt-btn-navy" data-m="submit" disabled>Simpan &amp; Laporkan SPT</button>',
      onMount: function (body, footer) {
        const btnConfirm = footer.querySelector('[data-m="confirm"]');
        const btnSubmit = footer.querySelector('[data-m="submit"]');
        const statusEl = body.querySelector("#sigStatus");

        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
        btnConfirm.addEventListener("click", function () {
          const nama = body.querySelector("#partNama").value.trim();
          if (nama.length < 2) {
            statusEl.textContent = "Nama Peserta wajib diisi (minimal 2 karakter) sebelum menandatangani dan melaporkan SPT.";
            body.querySelector("#partNama").focus();
            return;
          }
          const pass = body.querySelector("#sigPass").value;
          if (!pass || pass.length < 4) {
            statusEl.textContent = "Passphrase simulasi minimal 4 karakter.";
            body.querySelector("#sigPass").focus();
            return;
          }
          confirmed = true;
          btnSubmit.disabled = false;
          statusEl.textContent = "Tanda tangan elektronik terkonfirmasi (Kode Otorisasi DJP). Klik Simpan & Laporkan SPT.";
        });

        btnSubmit.addEventListener("click", function () {
          if (!confirmed) return;
          const nama = body.querySelector("#partNama").value.trim();
          if (nama.length < 2) {
            statusEl.textContent = "Nama Peserta wajib diisi (minimal 2 karakter) sebelum menandatangani dan melaporkan SPT.";
            body.querySelector("#partNama").focus();
            return;
          }
          const pInfo = {
            nama: nama,
            nim: body.querySelector("#partNim").value.trim(),
            kelas: body.querySelector("#partKelas").value.trim()
          };
          saveParticipant(pInfo);

          const bucket = getBucket();
          if (fromWaiting) {
            bucket.waitingPayments = bucket.waitingPayments.filter(function (w) { return w.id !== rec.id; });
          } else {
            bucket.drafts = bucket.drafts.filter(function (d) { return d.id !== rec.id; });
          }

          recomputeForm(rec.form);
          const ev = evaluateForm(caseObj, rec.form);
          const reported = {
            id: rec.id,
            caseId: caseObj.id,
            caseTitle: caseObj.title,
            periodeLabel: rec.periodeLabel,
            bpeNumber: generateBpeNumber(caseObj.profile.kppCode),
            reportedAt: new Date().toISOString(),
            reportedAtLabel: formatDateID(new Date()),
            paymentMethod: paymentMethod || "Nihil",
            ntpn: ntpn || "",
            billingCode: rec.billingCode || "",
            participant: pInfo,
            evaluation: ev,
            form: rec.form,
            driveSync: { state: "idle", message: "" }
          };

          bucket.reportedSpts.unshift(reported);
          bucket.activeRecordId = null;
          bucket.subView = "list";
          bucket.portalSection = "dilaporkan";
          saveState();
          closeModal();
          render();
          openBpeModal(reported, true);
        });
      }
    });
  }

  function sendToGoogleDrive(reported, statusContainer) {
    const gasUrl = getGasUrl();
    if (!gasUrl) {
      if (statusContainer) {
        statusContainer.className = "spt-drive-status hidden";
        statusContainer.innerHTML = "";
      }
      return;
    }

    const c = reported.form.computed;
    const ev = reported.evaluation || null;
    const wrongList = ev && Array.isArray(ev.checks)
      ? ev.checks.filter(function (ch) { return !ch.ok; }).map(function (ch) {
          return ch.label + " (Isian: " + ch.userVal + " | Acuan: " + ch.expectedVal + ")";
        })
      : [];
    const payload = {
      app: "Simulator SPT PPh OP Coretax",
      submittedAt: reported.reportedAt,
      caseId: reported.caseId,
      caseTitle: reported.caseTitle,
      bpeNumber: reported.bpeNumber,
      paymentMethod: reported.paymentMethod,
      ntpn: reported.ntpn,
      participant: reported.participant,
      summary: {
        scorePercent: ev ? ev.scorePercent : null,
        passed: ev ? ev.passed : 0,
        totalChecks: ev ? ev.total : 0,
        wrongItems: wrongList.length > 0 ? wrongList.join("; ") : "Semua Benar",
        neto: c.angka2,
        pkp: c.angka6,
        pphTerutang: c.angka7,
        kreditPajak: c.angka10a,
        kurangLebihBayar: c.angka11c,
        umkmTotalOmzet: c.umkm ? c.umkm.totalBruto : 0,
        umkmPphFinal: c.umkm ? c.umkm.totalTerutang : 0,
        totalHarta: c.totalHarta,
        totalUtang: c.totalUtang
      },
      evaluation: ev,
      detail: reported.form
    };

    if (statusContainer) {
      statusContainer.className = "spt-drive-status";
      statusContainer.innerHTML = '<span>Mengirim rekap dan detail SPT ke Google Drive pengajar...</span>';
    }

    global.fetch(gasUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    }).then(function (resp) {
      return resp.text().then(function (txt) {
        let json = null;
        try { json = JSON.parse(txt); } catch (_e) { json = null; }
        if (!resp.ok || (json && json.ok === false)) {
          throw new Error((json && json.error) || ("HTTP " + resp.status));
        }
        reported.driveSync = { state: "ok", message: "Terkirim ke Google Drive" + (json && json.fileName ? " (" + json.fileName + ")" : "") };
        saveState();
        if (statusContainer) {
          statusContainer.className = "spt-drive-status ok";
          statusContainer.innerHTML = '<span>' + esc(reported.driveSync.message) + '</span>';
        }
      });
    }).catch(function (err) {
      const msg = "Gagal mengirim ke Google Drive: " + (err && err.message ? err.message : "kesalahan jaringan");
      reported.driveSync = { state: "err", message: msg };
      saveState();
      if (statusContainer) {
        statusContainer.className = "spt-drive-status err";
        statusContainer.innerHTML = '<span>' + esc(msg) + '</span><button type="button" class="spt-btn spt-btn-sm" data-m="retry-drive">Kirim Ulang</button>';
        const btn = statusContainer.querySelector('[data-m="retry-drive"]');
        if (btn) btn.addEventListener("click", function () { sendToGoogleDrive(reported, statusContainer); });
      }
    });
  }

  function openBpeModal(reported, triggerUpload) {
    const caseObj = getCaseById(reported.caseId);
    const c = reported.form.computed;
    const pName = (reported.participant && reported.participant.nama) ? reported.participant.nama : "-";
    const pNim = (reported.participant && reported.participant.nim) ? reported.participant.nim : "-";
    const pKelas = (reported.participant && reported.participant.kelas) ? reported.participant.kelas : "-";

    const html = '<div id="sptPrintArea" class="spt-paper">' +
      '<div class="spt-paper-kop">' +
        '<div class="k-line-1">KEMENTERIAN KEUANGAN REPUBLIK INDONESIA</div>' +
        '<div class="k-line-2">DIREKTORAT JENDERAL PAJAK</div>' +
        '<div class="k-line-3">' + esc(caseObj.profile.kpp) + ' &bull; SIMULASI PELATIHAN BREVET PAJAK</div>' +
      '</div>' +
      '<div class="spt-bpe-ribbon">BUKTI PENERIMAAN ELEKTRONIK</div>' +
      '<div class="spt-bpe-meta">Nomor: ' + esc(reported.bpeNumber) + '<br/>Tanggal: ' + esc(reported.reportedAtLabel) + '</div>' +
      '<table class="spt-paper-table">' +
        '<tr><td class="label-cell">NPWP / NIK</td><td>' + esc(caseObj.profile.nikNpwp) + '</td><td class="label-cell">Tanggal Terima SPT</td><td>' + esc(reported.reportedAtLabel) + '</td></tr>' +
        '<tr><td class="label-cell">Nama Wajib Pajak</td><td>' + esc(caseObj.profile.nama) + '</td><td class="label-cell">Tahun Pajak</td><td>2025</td></tr>' +
        '<tr><td class="label-cell">Jenis SPT</td><td>SPT Tahunan PPh OP</td><td class="label-cell">Masa Pajak</td><td>' + esc(reported.periodeLabel) + '</td></tr>' +
        '<tr><td class="label-cell">Status SPT</td><td>' + esc(reported.form.header.status) + '</td><td class="label-cell">Saluran</td><td>Portal Wajib Pajak (Simulasi)</td></tr>' +
        '<tr><td class="label-cell">Pembayaran</td><td>' + esc(reported.paymentMethod) + (reported.ntpn ? " (NTPN: " + esc(reported.ntpn) + ")" : "") + '</td><td class="label-cell">Skor Evaluasi</td><td>' + (reported.evaluation ? esc(reported.evaluation.scorePercent + "% (" + reported.evaluation.passed + "/" + reported.evaluation.total + " Benar)") : "-") + '</td></tr>' +
        '<tr><td class="label-cell">PPh Terutang / Final</td><td>' + esc(caseObj.id === "umkm" ? formatRp(c.umkm.totalTerutang) + " (Final 0,5%)" : formatRp(c.angka7)) + '</td><td class="label-cell">Kurang/Lebih Bayar</td><td>' + esc(formatRp(c.angka11c)) + '</td></tr>' +
        '<tr><td class="label-cell">Peserta Latihan</td><td colspan="3">' + esc(pName + " | NIM/NIP: " + pNim + " | Kelas: " + pKelas) + '</td></tr>' +
      '</table>' +
      '<div class="spt-bpe-foot">' +
        '<div class="spt-qr-wrap">' + generateQrSvg(reported.bpeNumber) + '<span>Verifikasi Simulasi</span></div>' +
        '<p style="flex:1;margin:0;font-size:0.76rem;color:#334155">Bukti Penerimaan Elektronik ini merupakan keluaran simulasi pembelajaran Brevet Pajak dan bukan dokumen resmi Direktorat Jenderal Pajak.</p>' +
      '</div></div>' +
      '<div id="bpeDriveStatus" class="spt-drive-status no-print"></div>';

    openModal({
      title: "Bukti Penerimaan Elektronik (BPE)",
      wide: true,
      bodyHtml: html,
      footerHtml: '<button type="button" class="spt-btn" data-m="close">Tutup</button>' +
        '<button type="button" class="spt-btn spt-btn-navy" data-m="print">' + ICONS.printer + '<span>Cetak / Simpan PDF BPE</span></button>',
      onMount: function (body, footer) {
        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
        footer.querySelector('[data-m="print"]').addEventListener("click", function () { global.print(); });
        const statusEl = body.querySelector("#bpeDriveStatus");
        if (triggerUpload) sendToGoogleDrive(reported, statusEl);
        else if (reported.driveSync && reported.driveSync.message) {
          statusEl.className = "spt-drive-status " + (reported.driveSync.state === "ok" ? "ok" : "err");
          statusEl.textContent = reported.driveSync.message;
        } else if (getGasUrl()) {
          statusEl.innerHTML = '<span>Belum dikirim ke Google Drive.</span><button type="button" class="spt-btn spt-btn-sm" data-m="send-now">Kirim ke Drive</button>';
          statusEl.querySelector('[data-m="send-now"]').addEventListener("click", function () { sendToGoogleDrive(reported, statusEl); });
        } else {
          statusEl.className = "spt-drive-status hidden";
        }
      }
    });
  }

  function openPrintIndukModal(reported) {
    const c = reported.form.computed;
    const f = reported.form;
    const html = '<div id="sptPrintArea" class="spt-paper">' +
      '<div class="spt-paper-kop">' +
        '<div class="k-line-1">SPT TAHUNAN PAJAK PENGHASILAN WAJIB PAJAK ORANG PRIBADI</div>' +
        '<div class="k-line-2">HALAMAN INDUK (RINGKASAN SIMULASI CORETAX)</div>' +
        '<div class="k-line-3">Nomor BPE: ' + esc(reported.bpeNumber) + ' &bull; Masa: ' + esc(reported.periodeLabel) + ' &bull; Status: ' + esc(f.header.status) + '</div>' +
      '</div>' +
      '<table class="spt-paper-table">' +
        '<tr><td class="label-cell">NIK / NPWP</td><td>' + esc(f.identitas.nikNpwp) + '</td><td class="label-cell">Nama WP</td><td>' + esc(f.identitas.nama) + '</td></tr>' +
        '<tr><td class="label-cell">Sumber Penghasilan</td><td>' + esc(f.header.sumberPenghasilan) + '</td><td class="label-cell">Metode</td><td>' + esc(f.header.metode) + '</td></tr>' +
      '</table>' +
      '<table class="spt-paper-table">' +
        '<thead><tr><th>Bagian / Uraian</th><th class="num">Jumlah (Rp)</th></tr></thead><tbody>' +
          '<tr><td>B.1.a Penghasilan Neto DN dari Pekerjaan</td><td class="num">' + esc(formatID(c.angka1a)) + '</td></tr>' +
          '<tr><td>B.1.b.5 Penghasilan Neto Usaha/Pekerjaan Bebas (Non-Final)</td><td class="num">' + esc(formatID(c.angka1b5)) + '</td></tr>' +
          '<tr><td>C.2 Penghasilan Neto Setahun</td><td class="num">' + esc(formatID(c.angka2)) + '</td></tr>' +
          '<tr><td>C.5 PTKP (' + esc(f.induk.ptkp) + ')</td><td class="num">' + esc(formatID(c.ptkpAmount)) + '</td></tr>' +
          '<tr><td>C.6 Penghasilan Kena Pajak (PKP)</td><td class="num">' + esc(formatID(c.angka6)) + '</td></tr>' +
          '<tr><td>C.7 PPh Terutang (Pasal 17)</td><td class="num">' + esc(formatID(c.angka7)) + '</td></tr>' +
          '<tr><td>D.10a Kredit Pajak Dipotong Pihak Lain</td><td class="num">' + esc(formatID(c.angka10a)) + '</td></tr>' +
          '<tr><td><strong>E.11c PPh Kurang/(Lebih) Bayar</strong></td><td class="num"><strong>' + esc(formatID(c.angka11c)) + '</strong></td></tr>' +
          '<tr><td>I.14a Total Harta Akhir Tahun</td><td class="num">' + esc(formatID(c.totalHarta)) + '</td></tr>' +
          '<tr><td>I.14b Total Utang Akhir Tahun</td><td class="num">' + esc(formatID(c.totalUtang)) + '</td></tr>' +
          (f.induk.q1b2 === "UMKM" ? '<tr><td>L-3B.A PPh Final UMKM 0,5% (Omzet ' + esc(formatRp(c.umkm.totalBruto)) + ')</td><td class="num">' + esc(formatID(c.umkm.totalTerutang)) + '</td></tr>' : "") +
        '</tbody></table></div>';

    openModal({
      title: "Pratinjau Cetak Halaman Induk SPT",
      wide: true,
      bodyHtml: html,
      footerHtml: '<button type="button" class="spt-btn" data-m="close">Tutup</button>' +
        '<button type="button" class="spt-btn spt-btn-navy" data-m="print">' + ICONS.printer + '<span>Cetak / Simpan PDF</span></button>',
      onMount: function (_b, footer) {
        footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
        footer.querySelector('[data-m="print"]').addEventListener("click", function () { global.print(); });
      }
    });
  }

  // ===== EVENT BINDING =====
  function handleAction(btn) {
    const act = btn.getAttribute("data-action");
    const caseObj = getActiveCase();
    const bucket = getBucket();

    if (act === "select-case") {
      const nextId = btn.getAttribute("data-case-id");
      if (nextId && appState.cases[nextId]) {
        appState.activeCaseId = nextId;
        saveState();
        render();
      }
    } else if (act === "toggle-soal") {
      appState.showSoalDrawer = !appState.showSoalDrawer;
      saveState();
      render();
    } else if (act === "view-bpa1") {
      openBpa1Modal(caseObj);
    } else if (act === "open-gas-settings") {
      openGasSettingsModal();
    } else if (act === "evaluate-case") {
      openEvaluateModal();
    } else if (act === "reset-case") {
      appState.cases[caseObj.id] = createEmptyCaseBucket();
      saveState();
      render();
      showToast("Formulir " + caseObj.shortTitle + " telah direset.", "info");
    } else if (act === "autofill-case") {
      let rec = bucket.drafts[0];
      if (!rec) {
        rec = {
          id: makeId("draft"),
          periodeLabel: "Januari 2025 - Desember 2025",
          form: createBlankForm(caseObj, "Normal")
        };
        bucket.drafts.unshift(rec);
      }
      const ak = caseObj.answerKey;
      rec.form.header = Object.assign({}, rec.form.header, deepClone(ak.header));
      rec.form.induk = Object.assign({}, rec.form.induk, deepClone(ak.induk), { k_pernyataan: true });
      rec.form.l1 = deepClone(ak.l1);
      rec.form.l2 = deepClone(ak.l2);
      rec.form.l3b = deepClone(ak.l3b);
      rec.form.l3a4 = deepClone(ak.l3a4);
      recomputeForm(rec.form);
      bucket.portalSection = "konsep";
      bucket.subView = "editor";
      bucket.activeRecordId = rec.id;
      bucket.activeRecordMode = "draft";
      bucket.activeFormTab = "induk";
      saveState();
      render();
      showToast("Kunci jawaban " + caseObj.shortTitle + " berhasil diisi otomatis.", "success");
    } else if (act === "portal-nav") {
      bucket.portalSection = btn.getAttribute("data-section");
      bucket.subView = "list";
      bucket.activeRecordId = null;
      saveState();
      render();
    } else if (act === "open-wizard") {
      bucket.subView = "wizard";
      bucket.wizardStep = 1;
      saveState();
      render();
    } else if (act === "wizard-cancel") {
      bucket.subView = "list";
      saveState();
      render();
    } else if (act === "wizard-tax") {
      bucket.wizardData.jenisPajak = btn.getAttribute("data-val");
      render();
    } else if (act === "wizard-next") {
      if (bucket.wizardStep === 2) {
        const sel = rootEl.querySelector("#wizPeriodeSelect");
        if (sel) bucket.wizardData.periodeLabel = sel.value;
      }
      bucket.wizardStep = Math.min(3, bucket.wizardStep + 1);
      saveState();
      render();
    } else if (act === "wizard-prev") {
      bucket.wizardStep = Math.max(1, bucket.wizardStep - 1);
      saveState();
      render();
    } else if (act === "wizard-create") {
      const modSel = rootEl.querySelector("#wizModelSelect");
      if (modSel) bucket.wizardData.model = modSel.value;
      const dup = bucket.drafts.find(function (d) {
        return d.periodeLabel === bucket.wizardData.periodeLabel && d.form.header.status === bucket.wizardData.model;
      });
      if (dup) {
        showToast("Konsep SPT untuk masa dan model yang sama sudah ada pada daftar.", "error");
        return;
      }
      const newDraft = {
        id: makeId("draft"),
        periodeLabel: bucket.wizardData.periodeLabel,
        form: createBlankForm(caseObj, bucket.wizardData.model)
      };
      bucket.drafts.unshift(newDraft);
      bucket.subView = "list";
      bucket.portalSection = "konsep";
      saveState();
      render();
      showToast("Konsep SPT berhasil dibuat. Klik ikon Pensil untuk mulai mengisi.", "success");
    } else if (act === "edit-draft") {
      bucket.activeRecordId = btn.getAttribute("data-id");
      bucket.activeRecordMode = "draft";
      bucket.subView = "editor";
      bucket.activeFormTab = "induk";
      saveState();
      render();
    } else if (act === "delete-draft") {
      const id = btn.getAttribute("data-id");
      bucket.drafts = bucket.drafts.filter(function (d) { return d.id !== id; });
      if (bucket.activeRecordId === id) { bucket.activeRecordId = null; bucket.subView = "list"; }
      saveState();
      render();
      showToast("Konsep SPT dihapus.", "info");
    } else if (act === "view-readonly") {
      bucket.activeRecordId = btn.getAttribute("data-id");
      bucket.activeRecordMode = "readonly";
      bucket.subView = "editor";
      bucket.activeFormTab = "induk";
      saveState();
      render();
    } else if (act === "back-to-list") {
      bucket.subView = "list";
      bucket.activeRecordId = null;
      saveState();
      render();
    } else if (act === "form-tab") {
      bucket.activeFormTab = btn.getAttribute("data-tab");
      saveState();
      render();
    } else if (act === "toggle-acc") {
      const k = btn.getAttribute("data-acc");
      accordionState[k] = !(accordionState[k] !== false);
      render();
    } else if (act === "save-draft") {
      saveState();
      showToast("Konsep SPT tersimpan.", "success");
    } else if (act === "bayar-lapor") {
      const rec = getActiveRecord();
      if (!rec) return;
      if (!rec.form.induk.k_pernyataan) {
        showToast("Centang kotak Pernyataan Kebenaran Data pada Bagian K terlebih dahulu.", "error");
        const chk = rootEl.querySelector("#chkPernyataan");
        if (chk) chk.focus();
        return;
      }
      recomputeForm(rec.form);
      if (rec.form.computed.angka11c > 0) {
        openPaymentMethodModal(rec);
      } else {
        openSignModal(rec, "Nihil", "", false);
      }
    } else if (act === "pay-billing") {
      const id = btn.getAttribute("data-id");
      const w = bucket.waitingPayments.find(function (x) { return x.id === id; });
      if (w) openSignModal(w, "Pembayaran Kode Billing (" + w.billingCode + ")", generateNtpn(), true);
    } else if (act === "view-bpe") {
      const r = bucket.reportedSpts.find(function (x) { return x.id === btn.getAttribute("data-id"); });
      if (r) openBpeModal(r, false);
    } else if (act === "print-induk") {
      const r = bucket.reportedSpts.find(function (x) { return x.id === btn.getAttribute("data-id"); });
      if (r) openPrintIndukModal(r);
    } else if (act === "l1-add") {
      openL1ItemModal(btn.getAttribute("data-type"), null);
    } else if (act === "l1-edit") {
      const rec = getActiveRecord();
      const t = btn.getAttribute("data-type");
      const item = rec && rec.form.l1[t].find(function (x) { return x.id === btn.getAttribute("data-id"); });
      if (item) openL1ItemModal(t, item);
    } else if (act === "l1-del") {
      const rec = getActiveRecord();
      const t = btn.getAttribute("data-type");
      if (rec) {
        rec.form.l1[t] = rec.form.l1[t].filter(function (x) { return x.id !== btn.getAttribute("data-id"); });
        saveState();
        render();
      }
    } else if (act === "pull-l1c") {
      const rec = getActiveRecord();
      if (rec) {
        rec.form.l1.keluarga = deepClone(caseObj.prepopulated.l1c || []);
        saveState();
        render();
        showToast("Data Unit Pajak Keluarga berhasil ditarik.", "success");
      }
    } else if (act === "pull-l1d") {
      const rec = getActiveRecord();
      if (rec) {
        rec.form.l1.pekerjaan = deepClone(caseObj.prepopulated.l1d || []);
        saveState();
        render();
        showToast("Data pre-populated BPA1 berhasil ditarik ke L-1 Bagian D.", "success");
      }
    } else if (act === "pull-l1e") {
      const rec = getActiveRecord();
      if (rec) {
        rec.form.l1.buktiPotong = deepClone(caseObj.prepopulated.l1e || []);
        saveState();
        render();
        showToast("Data pre-populated Bukti Potong berhasil ditarik ke L-1 Bagian E.", "success");
      }
    } else if (act === "l2-add") {
      openL2ItemModal(btn.getAttribute("data-type"), null);
    } else if (act === "l2-edit") {
      const rec = getActiveRecord();
      const t = btn.getAttribute("data-type");
      const item = rec && rec.form.l2[t].find(function (x) { return x.id === btn.getAttribute("data-id"); });
      if (item) openL2ItemModal(t, item);
    } else if (act === "l2-del") {
      const rec = getActiveRecord();
      const t = btn.getAttribute("data-type");
      if (rec) {
        rec.form.l2[t] = rec.form.l2[t].filter(function (x) { return x.id !== btn.getAttribute("data-id"); });
        saveState();
        render();
      }
    } else if (act === "edit-umkm-omzet") {
      openUmkmOmzetModal();
    } else if (act === "pull-umkm-disetor") {
      const rec = getActiveRecord();
      if (rec) {
        rec.form.l3b.umkmDisetor = deepClone(caseObj.prepopulated.l3b_a_disetor || []);
        saveState();
        render();
        showToast("Setoran Buku Besar KAP-KJS 411128-420 berhasil ditarik.", "success");
      }
    } else if (act === "nppn-add") {
      openNppnMonthlyModal(null);
    } else if (act === "nppn-edit") {
      const rec = getActiveRecord();
      const row = rec && rec.form.l3b.nppnList.find(function (x) { return x.id === btn.getAttribute("data-id"); });
      if (row) openNppnMonthlyModal(row);
    } else if (act === "nppn-del") {
      const rec = getActiveRecord();
      if (rec) {
        rec.form.l3b.nppnList = rec.form.l3b.nppnList.filter(function (x) { return x.id !== btn.getAttribute("data-id"); });
        saveState();
        render();
      }
    } else if (act === "l3a4-edit") {
      const rec = getActiveRecord();
      const row = rec && rec.form.l3a4.pencatatanList.find(function (x) { return x.id === btn.getAttribute("data-id"); });
      if (row) openL3a4NormaModal(row);
    } else if (act === "l3a4-add-dn") {
      const rec = getActiveRecord();
      if (!rec) return;
      openModal({
        title: "Tambah Penghasilan Neto DN Lainnya",
        bodyHtml: '<div class="spt-form-grid"><div class="spt-form-field full"><label for="mJenis">Jenis Penghasilan *</label><input id="mJenis" type="text" class="spt-input" /></div>' +
          '<div class="spt-form-field full"><label for="mNeto">Penghasilan Neto (Rp) *</label><input id="mNeto" type="text" class="spt-input spt-input-money" data-money value="0" /></div></div>',
        footerHtml: '<button type="button" class="spt-btn" data-m="close">Tutup</button><button type="button" class="spt-btn spt-btn-navy" data-m="save">Simpan</button>',
        onMount: function (body, footer) {
          bindMoneyInputs(body);
          footer.querySelector('[data-m="close"]').addEventListener("click", closeModal);
          footer.querySelector('[data-m="save"]').addEventListener("click", function () {
            rec.form.l3a4.dnLainnyaList.push({
              id: makeId("dnl"),
              jenis: body.querySelector("#mJenis").value.trim() || "Lainnya",
              neto: parseID(body.querySelector("#mNeto").value)
            });
            saveState();
            closeModal();
            render();
          });
        }
      });
    } else if (act === "l3a4-del-dn") {
      const rec = getActiveRecord();
      if (rec) {
        rec.form.l3a4.dnLainnyaList = rec.form.l3a4.dnLainnyaList.filter(function (x) { return x.id !== btn.getAttribute("data-id"); });
        saveState();
        render();
      }
    }
  }

  function bindRenderedEvents() {
    rootEl.querySelectorAll("[data-action]").forEach(function (node) {
      node.addEventListener("click", function () {
        handleAction(node);
      });
    });

    const rec = getActiveRecord();
    if (!rec || getBucket().activeRecordMode === "readonly") return;
    const f = rec.form;

    rootEl.querySelectorAll("[data-header]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        f.header[sel.getAttribute("data-header")] = sel.value;
        saveState();
        render();
      });
    });

    rootEl.querySelectorAll("[data-idn]").forEach(function (inp) {
      const key = inp.getAttribute("data-idn");
      inp.addEventListener(inp.tagName === "SELECT" ? "change" : "input", function () {
        f.identitas[key] = inp.value;
        if (key === "statusSuamiIstri") {
          if (!inp.value) f.identitas.npwpSuamiIstri = "";
          saveState();
          render();
        } else {
          saveState();
        }
      });
    });

    rootEl.querySelectorAll("[data-induk-radio]").forEach(function (r) {
      r.addEventListener("change", function () {
        if (!r.checked) return;
        f.induk[r.getAttribute("data-induk-radio")] = r.value;
        saveState();
        render();
      });
    });

    rootEl.querySelectorAll("[data-induk-select]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        f.induk[sel.getAttribute("data-induk-select")] = sel.value;
        saveState();
        render();
      });
    });

    rootEl.querySelectorAll("[data-induk-check]").forEach(function (chk) {
      chk.addEventListener("change", function () {
        f.induk[chk.getAttribute("data-induk-check")] = chk.checked;
        saveState();
      });
    });

    rootEl.querySelectorAll("[data-induk-text]").forEach(function (inp) {
      inp.addEventListener("input", function () {
        f.induk[inp.getAttribute("data-induk-text")] = inp.value;
        saveState();
      });
    });

    bindMoneyInputs(rootEl, function (inp, num) {
      const ik = inp.getAttribute("data-induk-money");
      const ud = inp.getAttribute("data-umkm-disetor");
      const up = inp.getAttribute("data-umkm-dipotong");
      if (ik) {
        f.induk[ik] = num;
        saveState();
      } else if (ud !== null) {
        f.l3b.umkmDisetor[Number(ud)] = num;
        saveState();
      } else if (up !== null) {
        f.l3b.umkmDipotong[Number(up)] = num;
        saveState();
      }
    });

    rootEl.querySelectorAll("[data-induk-money], [data-umkm-disetor], [data-umkm-dipotong]").forEach(function (inp) {
      inp.addEventListener("change", function () {
        saveState();
        render();
      });
    });
  }

  function onShow() {
    if (!rootEl) rootEl = doc.getElementById("viewSimulatorSpt");
    render();
  }

  function onHide() {
    closeModal();
  }

  function loadCase(caseId) {
    if (appState.cases[caseId]) {
      appState.activeCaseId = caseId;
      saveState();
      if (rootEl) render();
    }
  }

  global.SimulatorSpt = {
    onShow: onShow,
    onHide: onHide,
    loadCase: loadCase,
    evaluateCurrent: openEvaluateModal
  };
})(window, document);
