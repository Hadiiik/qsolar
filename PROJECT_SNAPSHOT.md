qsolar/
├── DESIGN_RULES.md                    # v2.2
├── DESIGN_EXCEPTIONS.md               # (جديد — قسم 21)
├── tailwind.config.ts
├── next.config.mjs
├── tsconfig.json
├── package.json
├── .env.local                         # (جديد) مفتاح Jinko العام
│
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
│   │   ├── layout.tsx                 # BottomNav + safe-area + (معدل: إضافة BottomBounce)
│   │   ├── page.tsx                   # Server wrapper
│   │   ├── HomeClient.tsx             # ✅ الحاوية (تتضمن الآن HistorySummary)
│   │   │
│   │   ├── verify/
│   │   │   ├── page.tsx
│   │   │   └── [brand]/page.tsx       # (معدل: إضافة قائمة الدول ودمج الرقم مع الدولة)
│   │   │
│   │   ├── calculator/                # ✅ Hub
│   │   │   ├── page.tsx
│   │   │   ├── CalculatorHub.tsx      # ⚠️ يحتاج إصلاح hydration (localStorage)
│   │   │   ├── designer/page.tsx      # (نُقل من main/designer)
│   │   │   ├── cable-sizer/page.tsx   # (معدل: إضافة الحفظ في IndexedDB)
│   │   │   └── battery-charger/page.tsx # (معدل: إضافة الحفظ في IndexedDB)
│   │   │
│   │   ├── guide/                     # ✅ دليل الأعطال
│   │   │   ├── page.tsx
│   │   │   └── GuideClient.tsx
│   │   │
│   │   ├── history/                   # (جديد) صفحة عرض السجل الكامل
│   │   │   └── page.tsx
│   │   │
│   │   └── account/
│   │       └── page.tsx
│   │
│   └── api/
│       └── verify/[brand]/route.ts    # (معدل: استقبال النص المدموج SN, Country)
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
│   │   ├── ResultCard.tsx
│   │   ├── CountrySelect.tsx          # (جديد) قائمة منسدلة مخصصة للبحث عن الدول
│   │   └── HistorySummary.tsx         # (جديد) مكون ملخص السجل للصفحة الرئيسية
│   │
│   ├── ui/                            # (جديد) مكونات واجهة المستخدم العامة
│   │   ├── PullToRefresh.tsx
│   │   └── BottomBounce.tsx           # (جديد) تأثير الارتداد المطاطي السفلي (iOS)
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
│   │   ├── ComponentsStep.tsx         # (معدل: إضافة الحفظ في IndexedDB)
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
    ├── db.ts                          # (جديد) إعداد IndexedDB (idb) للتحقق والتصميم والشحن والكابلات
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
            ├── jinko.ts               # (جديد) معالج جينكو مع تشفير Web Crypto
            └── _template.ts