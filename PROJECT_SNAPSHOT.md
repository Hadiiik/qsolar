qsolar/
├── DESIGN_RULES.md                    # v2.2
├── DESIGN_EXCEPTIONS.md               # (جديد — قسم 21)
├── tailwind.config.ts
├── next.config.mjs
├── tsconfig.json
├── package.json
├── public/
│   └── ads/
│       ├── ad-1.jpg
│       ├── ad-2.jpg
│       └── ad-book.jpg
│
├── app/
│   ├── layout.tsx                     # Server — IBM Plex Sans Arabic + dir + format-detection
│   ├── globals.css                    # scrollbar-none, scroll-smooth (محصور)
│   ├── page.tsx                       # الرئيسية / لوحة التحكم
│   │
│   ├── main/
│   │   ├── layout.tsx                 # BottomNav + safe-area
│   │   ├── page.tsx                   # Server wrapper
│   │   ├── HomeClient.tsx             # ✅ الحاوية
│   │   │
│   │   ├── verify/
│   │   │   ├── page.tsx
│   │   │   └── [brand]/page.tsx
│   │   │
│   │   ├── calculator/                # ✅ Hub
│   │   │   ├── page.tsx
│   │   │   ├── CalculatorHub.tsx      # ⚠️ يحتاج إصلاح hydration (localStorage)
│   │   │   ├── designer/page.tsx      # (نُقل من main/designer)
│   │   │   ├── cable-sizer/page.tsx   # (نُقل من main/calculator القديم)
│   │   │   └── battery-charger/page.tsx # (نُقل من main/charger)
│   │   │
│   │   ├── guide/                     # ✅ دليل الأعطال
│   │   │   ├── page.tsx
│   │   │   └── GuideClient.tsx
│   │   │
│   │   └── account/
│   │       └── page.tsx
│   │
│   └── api/
│       └── verify/[brand]/route.ts
│
├── components/
│   ├── layout/
│   │   ├── BottomNav.tsx
│   │   └── BottomNavItem.tsx
│   │
│   ├── common/
│   │   ├── Card.tsx
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Toast.tsx                  # ✅ (قسم 24)
│   │   └── PageHeader.tsx             # ✅ سهم عودة موحّد
│   │
│   ├── verify/
│   │   ├── BrandCard.tsx
│   │   ├── SerialInput.tsx
│   │   └── ResultCard.tsx
│   │
│   ├── calculator/                    # ✅
│   │   ├── HeroTool.tsx               # بلا gradient/رقم/badge
│   │   ├── ToolRow.tsx                # بطاقة شبكة متوازنة
│   │   └── UpcomingRow.tsx            # صف «قريباً» هادئ
│   │
│   ├── designer/
│   │   ├── DesignerClient.tsx
│   │   ├── DeviceStep.tsx
│   │   ├── SettingsStep.tsx
│   │   ├── ComponentsStep.tsx
│   │   └── ResultsStep.tsx
│   │
│   ├── guide/                         # ✅
│   │   ├── BrandSelect.tsx            # + زر "عرض كل الأعطال"
│   │   ├── ErrorSearch.tsx            # suggestions
│   │   ├── ErrorCard.tsx              # details/summary قابلة للطي
│   │   └── NoResults.tsx
│   │
│   └── tools/
│       └── CableVisualizer.tsx
│
└── lib/
    ├── utils.ts
    ├── calculator/
    │   └── tools.ts                   # HERO_TOOL, OTHER_TOOLS, UPCOMING_TOOLS
    ├── guide/
    │   ├── types.ts
    │   ├── data.ts
    │   └── search.ts
    ├── home/
    │   └── ads.ts                     # ADS + "احجز إعلانك"
    ├── designer.ts
    ├── cable-sizer.ts
    ├── battery-charger.ts
    └── verification/
        ├── types.ts
        ├── registry.ts
        └── adapters/
            ├── trina.ts
            ├── aiko.ts
            └── _template.ts