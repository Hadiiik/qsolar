export type UsageType = "day" | "night" | "mixed";
export type BatteryType = "lithium" | "lead";

export interface Device {
  id: string;
  name: string;
  power: number;
  hours: number;
  usageType: UsageType;
  mixedRatio: number;
}

export interface SystemSettings {
  peakSunHours: number;
  autonomyDays: number;
  batteryType: BatteryType;
  inverterMargin: number;
  chargerEfficiency: number;
  inverterEfficiency: number;
  batteryEfficiency: number;
  lossFactor: number;
}

export interface ComponentSettings {
  panelPower: number;
  panelVoltage: number;
  panelArea: number;
  batteryCapacity: number;
  batteryVoltage: number;
  systemVoltage: number | null;
}

export interface EnergyBreakdown {
  totalEnergy: number;
  dayEnergy: number;
  nightEnergy: number;
}

export interface DesignResult extends EnergyBreakdown {
  pvRequired: number;
  panelsCount: number;
  batteryAh: number;
  batteriesCount: number;
  systemVoltage: number;
  inverterPower: number;
  maxSimultaneousLoad: number;
  requiredArea: number;
  systemCurrent: number;
  cableSection: string;
  dod: number;
  warnings: string[];
}

export interface DevicePreset {
  name: string;
  nameEn: string;
  power: number;
  defaultHours: number;
}

export const DEFAULT_SYSTEM: SystemSettings = {
  peakSunHours: 5, autonomyDays: 2, batteryType: "lithium",
  inverterMargin: 0.2, chargerEfficiency: 0.97, inverterEfficiency: 0.92,
  batteryEfficiency: 0.85, lossFactor: 1.25,
};

export const DEFAULT_COMPONENTS: ComponentSettings = {
  panelPower: 550, panelVoltage: 24, panelArea: 2.2,
  batteryCapacity: 200, batteryVoltage: 12, systemVoltage: null,
};

export const DEVICE_PRESETS: DevicePreset[] = [
  { name: "ثلاجة", nameEn: "Refrigerator", power: 150, defaultHours: 24 },
  { name: "مكيف 1 طن", nameEn: "AC 1 Ton", power: 900, defaultHours: 4 },
  { name: "مكيف 1.5 طن", nameEn: "AC 1.5 Ton", power: 1300, defaultHours: 4 },
  { name: "غسالة", nameEn: "Washer", power: 500, defaultHours: 1 },
  { name: "ميكروويف", nameEn: "Microwave", power: 1000, defaultHours: 1 },
  { name: "غلاية", nameEn: "Kettle", power: 1500, defaultHours: 0.5 },
  { name: "تلفزيون", nameEn: "TV", power: 100, defaultHours: 5 },
  { name: "حاسوب", nameEn: "Laptop", power: 65, defaultHours: 6 },
  { name: "لمبة LED", nameEn: "LED Light", power: 10, defaultHours: 6 },
  { name: "مضخة ماء", nameEn: "Water Pump", power: 750, defaultHours: 0.5 },
  { name: "مروحة", nameEn: "Fan", power: 75, defaultHours: 8 },
  { 
    name: "فرن كهربائي صغير", 
    nameEn: "Electric Oven (Toaster)", 
    power: 1200, 
    defaultHours: 1 
  },
  { name: "راوتر", nameEn: "Router", power: 15, defaultHours: 24 },
];

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function calculateEnergy(devices: Device[]): EnergyBreakdown {
  let totalEnergy = 0, dayEnergy = 0, nightEnergy = 0;
  for (const d of devices) {
    const daily = d.power * d.hours;
    totalEnergy += daily;
    if (d.usageType === "day") dayEnergy += daily;
    else if (d.usageType === "night") nightEnergy += daily;
    else {
      const r = d.mixedRatio / 100;
      dayEnergy += daily * r;
      nightEnergy += daily * (1 - r);
    }
  }
  return { totalEnergy, dayEnergy, nightEnergy };
}

function maxSimultaneousLoad(devices: Device[]): number {
  let sum = 0;
  
  for (const d of devices) {
    let factor = 0;
    
    // 1. الأجهزة الليلية: تزامن عالي (إضاءة، تلفاز، ثلاجة ليلاً)
    if (d.usageType === "night") {
      factor = 0.8; 
    } 
    // 2. الأجهزة المختلطة: هنا نرفع النسبة لأن المكيف يدخل ضمنها
    else if (d.usageType === "mixed") {
      // بدلاً من المتوسط البسيط، نفترض أن الجزء النهاري من المختلط له تزامن أعلى قليلاً
      // لأن المختلط غالباً يحتوي على ثلاجات ومكيفات
      factor = 0.6; 
    } 
    // 3. الأجهزة النهارية الصرفة: تزامن منخفض (غسالة، مكواة، أدوات مطبخ)
    else {
      factor = 0.5;
    }

    sum += d.power * factor;
  }

  // قاعدة السلامة: لا يقل الحمل المتزامن عن 20% من الإجمالي أو مجموع الأحمال الكبيرة
  const totalPower = devices.reduce((s, d) => s + d.power, 0);
  
  // تحسين: نأخذ القيمة الأكبر بين المجموع المحسوب و 40% من الإجمالي (لضمان وجود هامش للأحمال المستمرة)
  return Math.max(sum, totalPower * 0.4);
}
export function estimatePVPower(devices: Device[], system: SystemSettings): number {
  const { totalEnergy } = calculateEnergy(devices);
  if (totalEnergy === 0) return 0;
  return (totalEnergy * system.lossFactor) / (system.peakSunHours * system.chargerEfficiency);
}

export const recommendSystemVoltage = (pv: number): number => (pv < 1500 ? 12 : pv < 4000 ? 24 : 48);
export const recommendPanelPower = (pv: number): number => (pv < 1000 ? 400 : pv < 3000 ? 550 : pv < 6000 ? 600 : 670);

export function calculateDesign(
  devices: Device[],
  system: SystemSettings,
  components: ComponentSettings
): DesignResult | null {
  if (devices.length === 0) return null;
  const energy = calculateEnergy(devices);
  const dod = system.batteryType === "lithium" ? 0.8 : 0.5;
  const pvRequired = (energy.totalEnergy * system.lossFactor) / (system.peakSunHours * system.chargerEfficiency);
  const systemVoltage = components.systemVoltage ?? recommendSystemVoltage(estimatePVPower(devices, system));
  const batteryAh = (energy.nightEnergy * system.autonomyDays) / (dod * system.batteryEfficiency) / systemVoltage;
  const maxSim = maxSimultaneousLoad(devices);
  const inverterPower = (maxSim * (1 + system.inverterMargin)) / system.inverterEfficiency;
  const panelsCount = Math.ceil(pvRequired / components.panelPower);
  const batteriesCount = Math.ceil(batteryAh / components.batteryCapacity);
  const requiredArea = panelsCount * components.panelArea;
  const systemCurrent = inverterPower / systemVoltage;
  const cableSection =
    systemCurrent > 100 ? "35 mm²" :
    systemCurrent > 60 ? "16 mm²" :
    systemCurrent > 30 ? "10 mm²" :
    systemCurrent > 20 ? "6 mm²" :
    systemCurrent > 10 ? "4 mm²" : "2.5 mm²";

  const warnings: string[] = [];
  if (pvRequired > 10000) warnings.push("استطاعة ألواح عالية جداً، يفضل نظام 48V");
  if (batteryAh > 2000) warnings.push("سعة بطاريات كبيرة، تأكد من مساحة التخزين");
  if (inverterPower > 5000) warnings.push("استطاعة انفرتر عالية، تأكد من التبريد");
  if (requiredArea > 50) warnings.push(`المساحة المطلوبة ${Math.round(requiredArea)} م² كبيرة`);

  return {
    totalEnergy: Math.round(energy.totalEnergy),
    dayEnergy: Math.round(energy.dayEnergy),
    nightEnergy: Math.round(energy.nightEnergy),
    pvRequired: Math.round(pvRequired),
    panelsCount,
    batteryAh: Math.round(batteryAh),
    batteriesCount,
    systemVoltage,
    inverterPower: Math.round(inverterPower),
    maxSimultaneousLoad: Math.round(maxSim),
    requiredArea: Math.round(requiredArea),
    systemCurrent: Math.round(systemCurrent),
    cableSection,
    dod: Math.round(dod * 100),
    warnings,
  };
}
export const CUSTOM_PRESETS_KEY = "qsolar.designer.presets.v1";

export interface CustomPreset {
  id: string;
  name: string;
  power: number;
  defaultHours: number;
}

export function loadCustomPresets(): CustomPreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomPresets(presets: CustomPreset[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(presets.slice(0, 30)));
  } catch {
    /* ignore */
  }
}

/** يدمج presets المخصصة مع preset الافتراضية (بدون تكرار بالاسم) */
export function mergePresets(customs: CustomPreset[]): DevicePreset[] {
  const names = new Set(DEVICE_PRESETS.map((p) => p.name));
  const extras: DevicePreset[] = customs
    .filter((c) => !names.has(c.name))
    .map((c) => ({
      name: c.name,
      nameEn: c.name,
      power: c.power,
      defaultHours: c.defaultHours,
    }));
  return [...DEVICE_PRESETS, ...extras];
}