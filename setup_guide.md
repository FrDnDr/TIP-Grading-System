# TIP Grade Calculator — Setup Guide

## ✅ Project Structure (Complete)

```
TIP Grading System/
├── backend/
│   ├── main.py              # FastAPI entry point (port 8000)
│   ├── grading.py           # Pure grading logic functions
│   ├── schemas.py           # Pydantic request/response models
│   └── requirements.txt     # Python deps
├── frontend/
│   ├── .env.local           # API URL config
│   ├── package.json         # Next.js + Tailwind v4
│   ├── tsconfig.json        # TypeScript config
│   ├── postcss.config.mjs   # PostCSS for Tailwind
│   ├── next.config.ts       # Next.js config
│   ├── next-env.d.ts        # Type declarations
│   └── src/
│       ├── app/
│       │   ├── globals.css  # Design system (glassmorphism, tokens)
│       │   ├── layout.tsx   # Root layout + SEO + fonts
│       │   └── page.tsx     # Main calculator page
│       ├── components/
│       │   ├── ScoreInput.tsx    # Score field with raw/% toggle
│       │   └── ResultsPanel.tsx  # Results + collapsible breakdown
│       └── lib/
│           ├── api.ts       # API client
│           └── types.ts     # TypeScript types
└── README.md
```

## 🚀 How to Run

### Step 1 — Start the Backend

```powershell
cd "c:\Users\doryu\Documents\TIP Grading System\backend"
pip install -r requirements.txt
python main.py
```

> [!NOTE]
> The FastAPI server starts at **http://localhost:8000** with auto-reload enabled.
> Interactive API docs available at http://localhost:8000/docs

### Step 2 — Start the Frontend

```powershell
cd "c:\Users\doryu\Documents\TIP Grading System\frontend"
npm install
npm run dev
```

> [!NOTE]
> The Next.js dev server starts at **http://localhost:3000**.
> Both servers must be running simultaneously.

## 🎨 Features

| Feature | Description |
|---------|-------------|
| **Raw / Percentage toggle** | Each field can switch between raw score entry and direct percentage |
| **Triple-period form** | Prelim, Midterm, Final sections with Class Standing + Exam fields |
| **Animated results panel** | Grade cards with color-coded equivalents and descriptive ratings |
| **Computation breakdown** | Collapsible section showing all intermediate values and formulas |
| **Dual validation** | Frontend validates before submit; backend validates independently |
| **Dark glassmorphism UI** | Premium dark theme with gradient borders, glows, and micro-animations |
| **Mobile responsive** | Fully responsive layout that works on all screen sizes |

## 📐 Grading Formulas

| Step | Formula |
|------|---------|
| **PS Conversion** | `PS = (RW / HS) × 50 + 50` |
| **Prelim Grade** | `PG = PCS(0.5) + PE(0.5)` |
| **Midterm Grade** | `MG = [MCS(0.5) + ME(0.5)] × (2/3) + (1/3)(PG)` |
| **Final Grade** | `FG = [FCS(0.5) + FE(0.5)] × (2/3) + (1/3)(MG)` |

## 📊 Grade Equivalent Table

| Percentage | Equivalent | Descriptive Rating |
|:----------:|:----------:|:------------------:|
| 99–100 | 1.00 | Excellent |
| 96–98 | 1.25 | Superior |
| 93–95 | 1.50 | Meritorious |
| 90–92 | 1.75 | Very Good |
| 87–89 | 2.00 | Good |
| 84–86 | 2.25 | Very Satisfactory |
| 81–83 | 2.50 | Satisfactory |
| 78–80 | 2.75 | Fair |
| 75–77 | 3.00 | Passing |
| Below 75 | 5.00 | Failed |
