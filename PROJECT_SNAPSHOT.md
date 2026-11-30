
markdown
# QSolar Next-Gen — Project Snapshot

> المرجع: DESIGN_RULES.md

---

## هيكل المشروع
qsolar/
├── DESIGN_RULES.md
├── tailwind.config.ts
├── app/
│ ├── layout.tsx
│ ├── globals.css
│ ├── page.tsx
│ ├── main/
│ │ ├── layout.tsx
│ │ ├── page.tsx
│ │ ├── verify/
│ │ │ ├── page.tsx
│ │ │ └── [brand]/page.tsx
│ │ ├── calculator/page.tsx
│ │ ├── guide/page.tsx
│ │ └── account/page.tsx
│ └── api/verify/[brand]/route.ts
├── components/
│ ├── layout/
│ │ ├── BottomNav.tsx
│ │ └── BottomNavItem.tsx
│ └── verify/
│ ├── BrandCard.tsx
│ ├── SerialInput.tsx
│ └── ResultCard.tsx
└── lib/verification/
├── types.ts
├── registry.ts
└── adapters/
├── trina.ts
├── aiko.ts
└── _template.ts