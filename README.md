# TIP Grade Calculator

A comprehensive grade calculator web application for the Filipino university (TIP) grading system, built with **Next.js** (frontend) and **FastAPI** (backend).

## Project Structure

```
/backend
  main.py          → FastAPI entry point
  grading.py       → Pure grading logic functions
  schemas.py       → Pydantic request/response models
  requirements.txt → Python dependencies

/frontend
  src/
    app/
      globals.css  → Global styles & design tokens
      layout.tsx   → Root layout with fonts & SEO
      page.tsx     → Main grade calculator page
    components/
      ScoreInput.tsx   → Score input with raw/percentage toggle
      ResultsPanel.tsx → Results display & computation breakdown
    lib/
      api.ts       → API client helper
      types.ts     → TypeScript type definitions
```

## Quick Start

### 1. Backend (Python/FastAPI)

```bash
cd backend
pip install -r requirements.txt
python main.py
```

The API will be available at **http://localhost:8000**.
Docs at http://localhost:8000/docs (Swagger UI).

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

The app will be available at **http://localhost:3000**.

## Grading Formulas

| Formula | Equation |
|---------|----------|
| **Percentage Score** | `PS = (RW / HS) × 50 + 50` |
| **Prelim Grade** | `PG = PCS(0.5) + PE(0.5)` |
| **Midterm Grade** | `MG = [MCS(0.5) + ME(0.5)] × (2/3) + (1/3)(PG)` |
| **Final Grade** | `FG = [FCS(0.5) + FE(0.5)] × (2/3) + (1/3)(MG)` |

## API Endpoint

**POST** `/api/calculate`

See http://localhost:8000/docs for full schema details.
