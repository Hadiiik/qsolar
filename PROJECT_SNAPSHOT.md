qsolar/
├── DESIGN_RULES.md
├── DESIGN_EXCEPTIONS.md          # ← جديد (قسم 21)
├── tailwind.config.ts
├── next.config.mjs
├── tsconfig.json
├── package.json
│
├── app/
│   ├── layout.tsx                # Server — IBM Plex Sans Arabic + dir
│   ├── globals.css
│   ├── page.tsx                  # الرئيسية / لوحة التحكم
│   │
│   ├── main/
│   │   ├── layout.tsx            # BottomNav + safe-area
│   │   ├── page.tsx
│   │   │
│   │   ├── verify/               # التحقق من الضمان
│   │   │   ├── page.tsx
│   │   │   └── [brand]/
│   │   │       └── page.tsx
│   │   │
│   │   ├── calculator/           # ← Hub (البطل + أدوات أخرى + قريباً)
│   │   │   ├── page.tsx
│   │   │   ├── CalculatorHub.tsx
│   │   │   ├── designer/         # ← نُقل من main/designer
│   │   │   │   └── page.tsx
│   │   │   ├── cable-sizer/      # ← نُقل من main/calculator
│   │   │   │   └── page.tsx
│   │   │   └── battery-charger/  # ← نُقل من main/charger
│   │   │       └── page.tsx
│   │   │
│   │   ├── guide/                # دليل الأعطال
│   │   │   ├── page.tsx
│   │   │   └── GuideClient.tsx
│   │   │
│   │   └── account/              # الحساب والإعدادات
│   │       └── page.tsx
│   │
│   └── api/
│       └── verify/
│           └── [brand]/
│               └── route.ts
│
├── components/
│   ├── layout/
│   │   ├── BottomNav.tsx
│   │   └── BottomNavItem.tsx
│   │
│   ├── common/                   # Primitives
│   │   ├── Card.tsx
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Toast.tsx             # ← جديد (قسم 24)
│   │   └── PageHeader.tsx        # ← جديد (سهم عودة + عنوان موحّد)
│   │
│   ├── verify/
│   │   ├── BrandCard.tsx
│   │   ├── SerialInput.tsx
│   │   └── ResultCard.tsx
│   │
│   ├── calculator/               # ← جديد بالكامل
│   │   ├── HeroTool.tsx          # البطل (بلا gradient/رقم/badge)
│   │   ├── ToolRow.tsx           # بطاقة شبكة متوازنة
│   │   └── UpcomingRow.tsx       # صف «قريباً» هادئ
│   │
│   ├── designer/                 # Wizard مصمم النظام
│   │   ├── DesignerClient.tsx
│   │   ├── DeviceStep.tsx
│   │   ├── SettingsStep.tsx
│   │   ├── ComponentsStep.tsx
│   │   └── ResultsStep.tsx
│   │
│   ├── guide/                    # ← جديد بالكامل
│   │   ├── BrandSelect.tsx
│   │   ├── ErrorSearch.tsx
│   │   ├── ErrorCard.tsx         # details/summary قابلة للطي
│   │   └── NoResults.tsx
│   │
│   └── tools/
│       └── CableVisualizer.tsx
│
└── lib/
    ├── utils.ts
    ├── calculator/               # ← جديد
    │   └── tools.ts              # HERO_TOOL, OTHER_TOOLS, UPCOMING_TOOLS
    ├── guide/                    # ← جديد
    │   ├── types.ts
    │   ├── data.ts
    │   └── search.ts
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