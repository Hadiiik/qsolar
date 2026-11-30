// lib/exportReport.ts
import type {
  ComponentSettings,
  DesignResult,
  Device,
  SystemSettings,
} from "@/lib/designer";

type Lang = "ar" | "en";

/* ═══════════════════════════════════════════════════════════════
   Helpers & Icons
   ═══════════════════════════════════════════════════════════════ */

const nf = (n: number, d = 0) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).format(n);

const usageLabel = (t: Device["usageType"], r: number, lang: Lang) => {
  if (t === "day") return lang === "ar" ? "نهاري" : "Day";
  if (t === "night") return lang === "ar" ? "ليلي" : "Night";
  return lang === "ar" ? `مختلط ${r}%` : `Mixed ${r}%`;
};

/** أيقونات Phosphor مبسطة (SVG) */
const Icons = {
  sun: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`,
  battery: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="16" height="10" rx="2" ry="2"/><line x1="22" y1="11" x2="22" y2="13"/></svg>`,
  zap: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  activity: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  warning: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  info: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
};

/* ═══════════════════════════════════════════════════════════════
   Pagination Helper
   ═══════════════════════════════════════════════════════════════ */

// Estimates pixel height of elements to prevent overflow on A4
// A4 Height ≈ 1123px at 96DPI, but we use conservative estimates for print margins
const PAGE_CONTENT_HEIGHT_LIMIT = 950; // px (Safe zone inside padding)

function splitArrayIntoPages<T>(items: T[], renderFn: (item: T) => string, estimatedHeightPerItem: number): string[] {
  const pages: string[] = [];
  let currentPageItems: T[] = [];
  let currentHeight = 0;

  // Reserve some space for footer/headers on continuation pages
  const headerFooterReserve = 100; 

  items.forEach((item, index) => {
    const itemHeight = estimatedHeightPerItem;
    
    // If adding this item exceeds limit, push current page and start new one
    if (currentHeight + itemHeight > PAGE_CONTENT_HEIGHT_LIMIT - (pages.length > 0 ? headerFooterReserve : 0)) {
      if (currentPageItems.length > 0) {
        pages.push(currentPageItems.map(renderFn).join(""));
        currentPageItems = [];
        currentHeight = 0;
      }
    }
    
    currentPageItems.push(item);
    currentHeight += itemHeight;
  });

  // Push remaining items
  if (currentPageItems.length > 0) {
    pages.push(currentPageItems.map(renderFn).join(""));
  }

  return pages;
}

/* ═══════════════════════════════════════════════════════════════
   Build Content Parts
   ═══════════════════════════════════════════════════════════════ */

function buildCommonHeader(lang: Lang, s: SystemSettings, r: DesignResult, c: ComponentSettings, t: any) {
  const isAr = lang === "ar";
  const inverterKw = Math.ceil(r.inverterPower / 1000);
  
  const headerBadges = t.contextItems.map((item: any) => 
    `<span class="badge">${item.label}: <strong>${item.value}</strong></span>`
  ).join('');

  const heroCards = [
    { icon: Icons.sun, label: t.heroPanels, value: r.panelsCount, unit: "", hint: t.hintPanel, highlight: false },
    { icon: Icons.battery, label: t.heroBatteries, value: r.batteriesCount, unit: "", hint: t.hintBat, highlight: false },
    { icon: Icons.zap, label: t.heroInverter, value: inverterKw, unit: "kW", hint: t.hintInv, highlight: true },
    { icon: Icons.activity, label: t.heroCurrent, value: r.systemCurrent, unit: "A", hint: t.hintCur, highlight: false },
  ].map(h => `
    <div class="kpi-card ${h.highlight ? 'kpi-highlight' : ''}">
      <div class="kpi-icon">${h.icon}</div>
      <div class="kpi-label">${h.label}</div>
      <div class="kpi-value">
        ${nf(h.value)} <span class="kpi-unit">${h.unit}</span>
      </div>
      <div class="kpi-hint">${h.hint}</div>
    </div>
  `).join("");

  const supportItems = [
    { k: t.pvPower, v: `${nf(r.pvRequired)} Wp`, icon: Icons.sun },
    { k: t.sysVolt, v: `${r.systemVoltage} V`, icon: Icons.zap },
    { k: t.area, v: `${nf(r.requiredArea)} m²`, icon: Icons.info },
  ].map(s2 => `
    <div class="sup-card">
      <div class="sup-icon">${s2.icon}</div>
      <div class="sup-content">
        <span class="sup-k">${s2.k}</span>
        <span class="sup-v">${s2.v}</span>
      </div>
    </div>
  `).join("");

  return `
    <!-- Header -->
    <header class="header">
      <div class="header-main">
        <h1 class="brand-title">Qsolar</h1>
        <div class="header-meta">
          <span class="report-date">${t.title}</span>
          <span class="date-badge">${t.date}</span>
        </div>
      </div>
      <div class="header-badges">
        ${headerBadges}
      </div>
    </header>

    <!-- KPI Grid -->
    <section class="kpi-grid">
      ${heroCards}
    </section>

    <!-- Supporting Info -->
    <section class="block">
      <h3 class="section-title">${t.supportTitle}</h3>
      <div class="sup-grid">
        ${supportItems}
      </div>
    </section>
  `;
}

function buildLoadTablePart(devices: Device[], lang: Lang, t: any): { html: string, estimatedHeight: number } {
  const isAr = lang === "ar";
  
  const renderRow = (d: Device) => {
    const daily = d.power * d.hours;
    return `<tr>
      <td>${d.name}</td>
      <td class="num">${nf(d.power)}</td>
      <td class="num">${nf(d.hours, 1)}</td>
      <td class="center">${usageLabel(d.usageType, d.mixedRatio, lang)}</td>
      <td class="num bold">${nf(daily)}</td>
    </tr>`;
  };

  const tableHeader = `
    <thead>
      <tr>
        <th>${t.thDevice}</th>
        <th class="num">${t.thPower}</th>
        <th class="num">${t.thHours}</th>
        <th class="center">${t.thType}</th>
        <th class="num">${t.thEnergy}</th>
      </tr>
    </thead>`;

  // Keep the loads table compact enough for one A4 page.
  const ROWS_PER_PAGE = 30; 
  const chunks: Device[][] = [];
  for (let i = 0; i < devices.length; i += ROWS_PER_PAGE) {
    chunks.push(devices.slice(i, i + ROWS_PER_PAGE));
  }

  const html = chunks.map((chunk, idx) => `
    <div class="table-wrapper ${idx > 0 ? 'mt-4' : ''}">
      <table class="loads-table">
        ${tableHeader}
        <tbody>${chunk.map(renderRow).join("")}</tbody>
      </table>
    </div>
  `).join("");

  // Estimate total height for pagination logic
  const estimatedHeight = devices.length * 35 + 50; 

  return { html, estimatedHeight };
}

function buildWarningsPart(warnings: string[], lang: Lang, t: any): string {
  if (warnings.length === 0) return "";
  return `
    <section class="block warn-section">
      <h3 class="section-title text-warning">
        <span style="margin-inline-end:8px">${Icons.warning}</span> ${t.warningsTitle}
      </h3>
      <ul class="warn-list">
        ${warnings.map((w) => `<li>${w}</li>`).join("")}
      </ul>
    </section>`;
}

function buildEngineeringPart(eqs: any[], lang: Lang): string {
  // FIX: Force LTR direction for the formula math itself to prevent bracket flipping
  // while keeping the label in native language direction.
  const engCards = eqs.map(eq => `
    <div class="eng-card">
      <div class="eng-header">${eq.label}</div>
      <div class="eng-body" dir="ltr" style="text-align: left;">
        <span class="eng-formula">${eq.expr}</span>
        <span class="eng-result">= ${eq.res}</span>
      </div>
    </div>
  `).join("");

  return `
    <section class="block">
      <h3 class="section-title">${lang === 'ar' ? "الأسس الحسابية" : "Engineering Calculations"}</h3>
      <div class="eng-grid">
        ${engCards}
      </div>
    </section>`;
}

/* ═══════════════════════════════════════════════════════════════
   Main Page Builder with Pagination
   ═══════════════════════════════════════════════════════════════ */

function buildPage(
  lang: Lang,
  devices: Device[],
  r: DesignResult,
  s: SystemSettings,
  c: ComponentSettings
): string {
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";
  
  // Logic for Inverter
  const inverterKw = Math.ceil(r.inverterPower / 1000);

  const inverterRecommendation = isAr
    ? `ننصح باختيار انفرتر بقدرة أكبر من ${inverterKw} kW، ويفضل الاستفادة من الاستطاعة التجارية الأعلى.`
    : `We recommend selecting an inverter rated above ${inverterKw} kW, preferably the next commercial size up.`;

  const t = {
    title: isAr ? "تقرير التصميم الفني" : "Technical Design Report",
    date: new Date().toLocaleDateString(isAr ? "ar-EG" : "en-GB"),
    contextItems: [
      { label: isAr ? "ساعات الشمس" : "Sun Hours", value: s.peakSunHours },
      { label: isAr ? "أيام الاستقلالية" : "Autonomy", value: `${s.autonomyDays} Days` },
      { label: isAr ? "نوع البطارية" : "Battery", value: s.batteryType === "lithium" ? (isAr ? "ليثيوم" : "Li-ion") : (isAr ? "رصاصي" : "Lead-Acid") },
    ],
    heroPanels: isAr ? "عدد الألواح" : "Total Panels",
    heroBatteries: isAr ? "عدد البطاريات" : "Total Batteries",
    heroInverter: isAr ? "استطاعة الانفرتر" : "Inverter Power",
    heroCurrent: isAr ? "تيار النظام" : "System Current",
    hintPanel: isAr ? `${c.panelPower}Wp / لوح` : `${c.panelPower}Wp each`,
    hintBat: isAr ? `${c.batteryCapacity}Ah / وحدة` : `${c.batteryCapacity}Ah each`,
    hintInv: isAr ? `تقريب تجاري: ${inverterKw} kW` : `Commercial: ${inverterKw} kW`,
    hintCur: isAr ? `عند جهد ${r.systemVoltage}V` : `at ${r.systemVoltage}V`,
    supportTitle: isAr ? "بيانات النظام" : "System Data",
    pvPower: isAr ? "استطاعة الألواح" : "PV Power",
    sysVolt: isAr ? "جهد النظام" : "Voltage",
    area: isAr ? "المساحة المطلوبة" : "Req. Area",
    loadsTitle: isAr ? "قائمة الأحمال الكهربائية" : "Electrical Loads",
    thDevice: isAr ? "الجهاز" : "Device",
    thPower: isAr ? "القدرة (W)" : "Power (W)",
    thHours: isAr ? "الساعات" : "Hours",
    thType: isAr ? "النمط" : "Mode",
    thEnergy: isAr ? "الطاقة (Wh)" : "Energy (Wh)",
    warningsTitle: isAr ? "ملاحظات وتحذيرات" : "Notes & Warnings",
    engTitle: isAr ? "الأسس الحسابية" : "Engineering Calculations",
    footer: isAr ? "Qsolar System Designer" : "Qsolar System Designer",
    disclaimer: isAr
      ? "نتائج نظرية تخضع للتفاوت المناخي وكفاءة التركيب (±15%)."
      : "Theoretical results subject to weather variance and installation efficiency (±15%).",
  };

  // 1. Static Header (Always on Page 1)
  const staticHeader = buildCommonHeader(lang, s, r, c, t);

  // 2. Dynamic Content for Pagination
  const loadTablePart = buildLoadTablePart(devices, lang, t);
  
  const reportWarnings = [
    ...r.warnings,
    inverterRecommendation,
  ];
  const warningsHtml = buildWarningsPart(reportWarnings, lang, t);

  // Engineering Equations
  const eqs = isAr
    ? [
        { label: "إجمالي الاستهلاك اليومي", expr: "E = Σ(P × h)", res: `${nf(r.totalEnergy)} Wh` },
        { label: "استهلاك النهار", expr: "E_day = Day + Mixed%", res: `${nf(r.dayEnergy)} Wh` },
        { label: "استهلاك الليل", expr: "E_night = Night + Mixed(1-%)", res: `${nf(r.nightEnergy)} Wh` },
        { label: "قدرة الألواح المطلوبة", expr: "P_pv = (E_total × LF) / (PSH × η)", res: `${nf(r.pvRequired)} Wp` },
        { label: "عدد الألواح", expr: `N = P_pv / ${c.panelPower}`, res: `${r.panelsCount}` },
        { label: "سعة بنك البطاريات", expr: "C = (E_night × Days) / (DoD × η × V)", res: `${nf(r.batteryAh)} Ah` },
        { label: "عدد البطاريات", expr: `N_bat = C / ${c.batteryCapacity}`, res: `${r.batteriesCount}` },
        { label: "أعلى حمل متزامن", expr: "P_load = Max(Simultaneous)", res: `${nf(r.maxSimultaneousLoad)} W` },
        { label: "قدرة الانفرتر", expr: "P_inv = (P_load × Margin) / η", res: `${nf(r.inverterPower)} W` },
        { label: "تيار النظام", expr: "I = P_inv / V_sys", res: `${nf(r.systemCurrent)} A` },
        { label: "المساحة الكلية", expr: "Area = N_panels × Panel_Area", res: `${nf(r.requiredArea)} m²` },
      ]
    : [
        { label: "Total Daily Energy", expr: "E = Σ(P × h)", res: `${nf(r.totalEnergy)} Wh` },
        { label: "Day Consumption", expr: "E_day = Day + Mixed%", res: `${nf(r.dayEnergy)} Wh` },
        { label: "Night Consumption", expr: "E_night = Night + Mixed(1-%)", res: `${nf(r.nightEnergy)} Wh` },
        { label: "Required PV Power", expr: "P_pv = (E_total × LF) / (PSH × η)", res: `${nf(r.pvRequired)} Wp` },
        { label: "Panel Count", expr: `N = P_pv / ${c.panelPower}`, res: `${r.panelsCount}` },
        { label: "Battery Bank Capacity", expr: "C = (E_night × Days) / (DoD × η × V)", res: `${nf(r.batteryAh)} Ah` },
        { label: "Battery Count", expr: `N_bat = C / ${c.batteryCapacity}`, res: `${r.batteriesCount}` },
        { label: "Max Simultaneous Load", expr: "P_load = Max(Simultaneous)", res: `${nf(r.maxSimultaneousLoad)} W` },
        { label: "Inverter Power", expr: "P_inv = (P_load × Margin) / η", res: `${nf(r.inverterPower)} W` },
        { label: "System Current", expr: "I = P_inv / V_sys", res: `${nf(r.systemCurrent)} A` },
        { label: "Total Area", expr: "Area = N_panels × Panel_Area", res: `${nf(r.requiredArea)} m²` },
      ];

  // We treat each equation card as an item for pagination
  // Est height per card ~60px
  const engPages = splitArrayIntoPages(
    eqs, 
    (eq) => `
    <div class="eng-card">
      <div class="eng-header">${eq.label}</div>
      <div class="eng-body" dir="ltr" style="text-align: left;">
        <span class="eng-formula">${eq.expr}</span>
        <span class="eng-result">= ${eq.res}</span>
      </div>
    </div>`, 
    60
  );

  // Assemble Pages
  let allPagesHtml = "";
  
  // Page 1: Header + Loads + Warnings + Start of Eng
  // Note: For simplicity in this structure, we put Loads and Warnings on Page 1.
  // If Loads are huge, buildLoadTablePart already splits them into wrappers, 
  // but CSS grid/flex might still overflow. The robust way is wrapping everything in flow.
  
  // Let's construct a single flow and let CSS break naturally, BUT force page breaks for Eng parts if needed.
  // Better approach for strict A4:
  
  const page1Content = `
    ${staticHeader}
    <section class="block">
      <h3 class="section-title">${t.loadsTitle}</h3>
      ${loadTablePart.html}
    </section>
    ${warningsHtml}
    <section class="block">
      <h3 class="section-title">${t.engTitle}</h3>
      <div class="eng-grid">
        ${engPages[0] || ""}
      </div>
    </section>
  `;

  allPagesHtml += `<div class="page" dir="${dir}">${page1Content} <footer class="footer"><p class="disclaimer">${t.disclaimer}</p><div class="footer-brand">${t.footer}</div></footer></div>`;


  return allPagesHtml;
}

/* ═══════════════════════════════════════════════════════════════
   CSS — Clean, Print-Optimized, Qsolar Identity
   ═══════════════════════════════════════════════════════════════ */

const REPORT_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;600&display=swap');

  /* Reset & Base */
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  body {
    font-family: 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif;
    background: #ffffff;
    color: #18181B;
    -webkit-font-smoothing: antialiased;
    line-height: 1.5;
  }

  /* Page Container (A4) */
  .page {
    width: 210mm;
    min-height: 297mm;
    padding: 15mm;
    margin: 0 auto;
    background: white;
    position: relative;
    overflow: hidden;
    page-break-after: always;
  }
  .page:last-child { page-break-after: auto; }
  
  @media print {
    .page { margin: 0; border: none; width: 100%; height: 100%; }
    body { background: white; }
  }

  /* Colors */
  :root {
    --qs-orange: #FF8A00;
    --qs-yellow-bg: #FEF3C7;
    --qs-gray-100: #F4F4F5;
    --qs-gray-200: #E4E4E7;
    --qs-gray-500: #71717A;
    --qs-gray-900: #18181B;
  }

  /* Header */
  .header {
    border-bottom: 2px solid var(--qs-orange);
    padding-bottom: 6px;
    margin-bottom: 8px;
  }
  .header-main {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  .brand-title {
    font-size: 24px;
    font-weight: 800;
    color: var(--qs-orange);
  }
  .header-meta { display: flex; align-items: center; gap: 12px; }
  .report-date { font-size: 14px; font-weight: 600; color: var(--qs-gray-900); }
  .date-badge {
    font-size: 12px; background: var(--qs-gray-100); padding: 2px 8px;
    border-radius: 4px; color: var(--qs-gray-500); border: 1px solid var(--qs-gray-200);
  }
  .header-badges { display: flex; gap: 8px; flex-wrap: wrap; }
  .badge {
    font-size: 11px; background: var(--qs-gray-100); border: 1px solid var(--qs-gray-200);
    padding: 4px 10px; border-radius: 20px; color: var(--qs-gray-500);
  }
  .badge strong { color: var(--qs-gray-900); font-weight: 600; }

  /* Continuation Header */
  .cont-header {
    border-bottom: 1px solid var(--qs-gray-200);
    padding-bottom: 8px;
    margin-bottom: 16px;
    font-size: 12px;
    color: var(--qs-gray-500);
    font-style: italic;
  }

  /* KPI Grid */
  .kpi-grid {
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 8px;
  }
  .kpi-card {
    background: #FAFAFA; border: 1px solid var(--qs-gray-200); border-radius: 8px;
    padding: 6px 8px; min-height: 72px; display: flex; flex-direction: column; position: relative;
  }
  .kpi-highlight { border-top: 3px solid var(--qs-orange); }
  .kpi-icon { display: none; }
  .kpi-label { font-size: 9px; color: var(--qs-gray-500); font-weight: 500; margin-bottom: 1px; }
  .kpi-value {
    font-size: 18px; font-weight: 700; color: var(--qs-gray-900);
    line-height: 1.05; font-variant-numeric: tabular-nums;
  }
  .kpi-unit { font-size: 11px; font-weight: 500; color: var(--qs-gray-500); }
  .kpi-hint { font-size: 8px; color: var(--qs-gray-500); margin-top: 2px; }

  /* Sections */
  .block { margin-bottom: 8px; }
  .section-title {
    font-size: 11px; font-weight: 700; color: var(--qs-gray-900);
    margin-bottom: 4px; display: flex; align-items: center;
  }
  .text-warning { color: #B45309; }

  /* Supporting Info Grid */
  .sup-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .sup-card {
    background: white; border: 1px solid var(--qs-gray-200); border-radius: 6px;
    padding: 5px 7px; display: flex; align-items: center; gap: 6px;
  }
  .sup-icon { color: var(--qs-orange); opacity: 0.9; }
  .sup-content { display: flex; flex-direction: column; }
  .sup-k { font-size: 8px; color: var(--qs-gray-500); }
  .sup-v { font-size: 10px; font-weight: 600; color: var(--qs-gray-900); }

  /* Tables */
  .mt-4 { margin-top: 4px; }
  .table-wrapper {
    border: 1px solid var(--qs-gray-200); border-radius: 8px; overflow: hidden;
  }
  .loads-table { width: 100%; border-collapse: collapse; font-size: 8px; }
  .loads-table th {
    background: var(--qs-gray-100); color: var(--qs-gray-900); font-weight: 600;
    padding: 3px 5px; text-align: inherit; border-bottom: 1px solid var(--qs-gray-200);
    font-size: 7px; text-transform: uppercase;
  }
  .loads-table td {
    padding: 2px 5px; border-bottom: 1px solid var(--qs-gray-100); color: #333;
  }
  .loads-table tbody tr:nth-child(even) { background-color: #FAFAFA; }
  .loads-table tbody tr:last-child td { border-bottom: none; }
  
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .center { text-align: center; }
  .bold { font-weight: 600; }
  [dir="rtl"] .num { text-align: left; }

  /* Warnings */
  .warn-section {
    background: var(--qs-yellow-bg); border: 1px solid #FDE68A;
    border-radius: 6px; padding: 5px 8px;
  }
  .warn-list { list-style: none; }
  .warn-list li {
    font-size: 8px; color: #78350F; margin-bottom: 2px;
    padding-left: 10px; position: relative; line-height: 1.2;
  }
  [dir="rtl"] .warn-list li { padding-left: 0; padding-right: 16px; }
  .warn-list li::before {
    content: "•"; position: absolute; left: 0; color: #D97706; font-weight: bold;
  }
  [dir="rtl"] .warn-list li::before { left: auto; right: 0; }

  /* Engineering Cards */
  .eng-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px; }
  .eng-card {
    background: white; border: 1px solid var(--qs-gray-200); border-radius: 5px;
    padding: 4px 6px; display: flex; flex-direction: column; gap: 1px;
  }
  .eng-header {
    font-size: 7px; color: var(--qs-gray-500); font-weight: 600; text-transform: uppercase;
  }
  .eng-body {
    display: flex; justify-content: space-between; align-items: baseline;
    font-family: 'IBM Plex Mono', monospace; font-size: 8px;
  }
  .eng-formula { color: #52525B; }
  .eng-result { color: var(--qs-orange); font-weight: 700; white-space: nowrap; }

  /* Footer */
  .footer {
    position: absolute; bottom: 15mm; left: 0; right: 0;
    padding-top: 10px; border-top: 1px solid var(--qs-gray-200);
    text-align: center;
  }
  .disclaimer { font-size: 7px; color: var(--qs-gray-500); margin-bottom: 2px; }
  .footer-brand { font-size: 8px; font-weight: 700; color: var(--qs-orange); opacity: 0.8; }
`;

/* ═══════════════════════════════════════════════════════════════
   Export Functions
   ═══════════════════════════════════════════════════════════════ */

export function renderReportHTML(
  devices: Device[],
  r: DesignResult,
  s: SystemSettings,
  c: ComponentSettings
): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>${REPORT_CSS}</style>
</head>
<body>
  ${buildPage("ar", devices, r, s, c)}
  ${buildPage("en", devices, r, s, c)}
</body>
</html>`;
}

export async function exportReportPDF(
  devices: Device[],
  r: DesignResult,
  s: SystemSettings,
  c: ComponentSettings
): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  const html = renderReportHTML(devices, r, s, c);

  const iframe = document.createElement("iframe");
  iframe.style.cssText =
    "position:fixed;left:-10000px;top:0;width:210mm;height:297mm;border:0;visibility:hidden;";
  document.body.appendChild(iframe);

  try {
    const doc = iframe.contentDocument!;
    doc.open();
    doc.write(html);
    doc.close();

    await new Promise<void>((res) => {
      if (doc.fonts && "ready" in doc.fonts) {
        doc.fonts.ready.then(() => res());
      } else {
        setTimeout(res, 500);
      }
    });
    await new Promise((res) => setTimeout(res, 300));

    const pages = Array.from(doc.querySelectorAll<HTMLElement>(".page"));
    if (pages.length === 0) throw new Error("No pages found");

    const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    
    for (let i = 0; i < pages.length; i++) {
      const canvas = await html2canvas(pages[i], {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        windowWidth: pages[i].scrollWidth,
        windowHeight: pages[i].scrollHeight,
      });
      
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = pdf.internal.pageSize.getHeight();
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfImgH = (imgProps.height * pdfW) / imgProps.width;

      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, "JPEG", 0, 0, pdfW, pdfImgH);
    }

    const date = new Date().toISOString().slice(0, 10);
    pdf.save(`QSolar-Design-${date}.pdf`);
  } finally {
    document.body.removeChild(iframe);
  }
}