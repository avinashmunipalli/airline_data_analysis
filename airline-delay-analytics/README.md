# Airline Flight Delay Prediction & Business Analytics

End-to-end analytics project: data cleaning → SQL analysis → EDA →
ML delay prediction → business dashboard → recommendations.
Built on real US DOT/BTS flight delay data (2018–2019, 41K+ records).

## Structure
```
data/raw/           original DOT-sourced CSVs
data/processed/     cleaned CSV, Parquet, JSON sample, SQLite DB
src/cleaning.py      cleaning pipeline
src/validation.py    data quality checks (schema, nulls, ranges, duplicates)
src/tests/            pytest unit tests on cleaning logic
sql/                  5 business-question SQL queries
backend/main.py       FastAPI service (8 endpoints, tested & CORS-configured)
frontend/src/App.jsx  React + Recharts dashboard, fetches live from backend
docs/data_dictionary.md   full column reference + known limitations
docs/business_report.md   findings + recommendations
docs/dashboard.html       standalone static dashboard (no backend needed)
docs/eda_overview.png     4-panel EDA chart
docs/model_comparison.csv logistic regression vs random forest metrics
models/                   saved trained model (joblib)
```

## Run it yourself

### Data pipeline
```bash
pip install pandas numpy matplotlib scikit-learn pytest pyarrow
python3 src/cleaning.py        # clean raw data -> data/processed/
python3 src/validation.py      # run data quality checks
python3 -m pytest src/tests/   # run unit tests
```

### Full-stack dashboard (FastAPI + React)
```bash
# terminal 1 — backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# terminal 2 — frontend
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Both were built and integration-tested during
development (backend endpoints verified with curl, frontend verified with
`npm run build`, CORS verified end-to-end).

### Static version (no backend needed)
Open `docs/dashboard.html` directly in a browser, or `sql/*.sql` against
`data/processed/airline_delays.db`.

## Key results
- 41,177 raw rows → 41,097 cleaned (80 dropped on validation failures)
- 5/5 automated data-quality checks pass
- 5/5 unit tests pass
- Random Forest: 65.6% accuracy, 0.64 F1 predicting high-delay
  carrier-airport-months from pre-outcome features only (no leakage)
- On-time rate 81.3%, avg delay 12.5 min/flight, cancellation rate 1.7%

## Honest scope note
The public DOT dataset used here is aggregated to carrier-airport-month,
not individual flights — so there's no scheduled/actual departure time and
no origin airport (arrivals only). "Route" analysis is done at the
carrier-airport-pair level as the closest available proxy. See
`docs/data_dictionary.md` for the full breakdown of this and other
limitations.
