export interface Tool {
  id: string;
  href: string;
  title: string;
  description: string;
  icon: "Ruler" | "BatteryCharging" | "SolarPanel" | "SquaresFour";
  status: "ready" | "upcoming";
}

export const TOOLS: Tool[] = [
  {
    id: "designer",
    href: "/main/calculator/designer",
    title: "مصمم النظام",
    description: "من الأحمال إلى الألواح والبطاريات والعاكس خطوة بخطوة.",
    icon: "SolarPanel",
    status: "ready",
  },
  {
    id: "cable-sizer",
    href: "/main/calculator/cable-sizer",
    title: "حاسبة الكابلات",
    description: "مقطع الكابل المناسب حسب التيار والطول.",
    icon: "Ruler",
    status: "ready",
  },
  {
    id: "battery-charger",
    href: "/main/calculator/battery-charger",
    title: "حاسبة الشحن",
    description: "وقت شحن البطارية حسب السعة والتيار.",
    icon: "BatteryCharging",
    status: "ready",
  },
  {
    id: "roof-layout",
    href: "#",
    title: "تخطيط السطح",
    description: "توزيع الألواح على مساحة السطح.",
    icon: "SquaresFour",
    status: "upcoming",
  },
];

/** الأداة الرئيسية — تظهر مرة واحدة فقط في البطل */
export const HERO_TOOL = TOOLS[0];

/** الأدوات الأخرى — لا تحتوي على البطل مطلقاً */
export const OTHER_TOOLS = TOOLS.filter(
  (t) => t.status === "ready" && t.id !== HERO_TOOL.id
);

export const UPCOMING_TOOLS = TOOLS.filter((t) => t.status === "upcoming");