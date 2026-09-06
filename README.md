# ✈️ Airline Delay & Business Analytics

An end-to-end analytics project on real US DOT/BTS airline delay data — data cleaning, validation, SQL analysis, exploratory data analysis, machine learning, and an interactive dashboard.

## 📊 Project Overview
This project analyzes 41,177 airline carrier-airport-month records (Jan 2018–Dec 2019, sourced from the US DOT/Bureau of Transportation Statistics) to understand flight delays, cancellations, airline performance, airport performance, seasonal patterns, and delay causes.

**Workflow**: Data Cleaning → Data Validation → SQL Analysis → EDA → Machine Learning → Interactive Dashboard → Business Recommendations

## 🎯 Business Questions
- Which airlines and airports have the highest delay rates?
- Which months/seasons see the most delays?
- What are the major causes of flight delays, and which are controllable?
- Can delay risk be predicted from pre-outcome features?
- Where should operational improvements be prioritized?

## 📈 Key Results
| Metric | Result |
|---|---|
| Raw records | 41,177 |
| Cleaned records | 41,097 |
| On-time rate | 81.3% |
| Average delay | 12.5 minutes |
| Cancellation rate | 1.7% |
| Best ML model | Random Forest — 65.6% accuracy, 0.64 F1 |

## 🔎 Key Insights
- Delay rates peak in June–August, not winter — a summer capacity/staffing pattern, not a weather-only one.
- Late-arriving aircraft (38.9%) and carrier-side issues (36.1%) drive 75% of delay-months — both operationally controllable.
- Newark (EWR) is the only major hub in the 15 worst-performing airports by delay rate.
- Frontier, JetBlue, and ExpressJet post the highest delay rates among high-volume carriers.

## 🛠️ Technology Stack
- **Python** — data cleaning, validation, EDA, machine learning (pandas, numpy, scikit-learn, matplotlib)
- **SQL / SQLite** — business-question queries
- **Pytest** — unit tests on the cleaning pipeline
- **React + Recharts** — interactive dashboard component (embedded data, no backend/API)

> This is a data-analytics portfolio project, not a deployed web application — there is no backend server or API. The dashboard is a self-contained React component with the analysis results embedded directly in it, meant to be viewed/run as a single component (e.g. in a sandbox like CodeSandbox, or dropped into an existing React app).

## 🧹 Data Cleaning & Validation
- Missing-value handling, invalid-value checks (e.g. delayed flights exceeding total flights), duplicate detection
- Automated data-quality checks: schema completeness, null checks on key columns, range checks, duplicate detection, row-count sanity
- 5 pytest unit tests on the cleaning functions
- 41,177 raw rows → 41,097 validated rows (80 dropped on failed checks)

## 🗄️ SQL Business Analysis
Five queries (`sql/`) answering: worst-performing airports, worst-performing carriers, delay seasonality, dominant delay causes, and worst carrier-airport pairs (the closest available proxy to route-level analysis, since this dataset has no origin airport).

## 📊 Exploratory Data Analysis
`docs/eda_overview.png` — delay-rate distribution, monthly trend, top-10 carriers by delay rate, delay-cause breakdown.

## 🤖 Machine Learning
A binary classifier (Logistic Regression baseline, Random Forest as the stronger model) predicts whether a carrier-airport-month falls in the "high delay" half of that month's distribution, using only pre-outcome features (carrier, flight volume, month, season) — no leakage from delay-rate-derived columns.

## 🌐 Interactive Dashboard
A React + Recharts dashboard (`dashboard.jsx`) with five tabs — Overview, Airports, Carriers, Seasonality, Model — each opening with a short business-use-case note, KPI cards, sortable/searchable tables, and charts (line, area, bar, pie, scatter). All data is embedded directly in the component; there's no backend to run.

## 💡 Business Recommendations
- Prioritize turnaround-time and crew-scheduling audits at the worst carrier-airport pairs.
- Investigate summer-specific staffing and gate capacity, since the June–August spike doesn't track with a weather-only explanation.
- Use the delay-risk model as a triage signal for manual review, not an automated decision-maker.
- Estimated impact: bringing the 8 worst carrier-airport pairs to the network average delay rate (~18.6%) would cut delay incidence in that segment by roughly a third.

## 🧪 Testing
```bash
pip install pandas numpy matplotlib scikit-learn pytest pyarrow
python3 -m pytest src/tests/
```

## 🚀 Running the Project
```bash
python3 src/cleaning.py       # clean raw data → data/processed/
python3 src/validation.py     # run data quality checks
python3 -m pytest src/tests/  # run unit tests
```
Then run the SQL queries in `sql/` against `data/processed/airline_delays.db`, and view the dashboard by dropping `dashboard.jsx` into any React project with `recharts` installed.

## 📁 Project Structure
```
airline-delay-analytics/
├── data/
│   ├── raw/           # original DOT-sourced CSVs
│   └── processed/     # cleaned CSV, Parquet, JSON, SQLite DB
├── src/
│   ├── cleaning.py
│   ├── validation.py
│   └── tests/
├── sql/                # 5 business-question queries
├── models/             # trained model (joblib)
├── docs/
│   ├── data_dictionary.md
│   ├── business_report.md
│   └── eda_overview.png
├── dashboard.jsx        # React dashboard component
└── README.md
```

## 📷 Dashboard Preview
_Add a screenshot here:_
```markdown
![Dashboard](assets/dashboard.png)
```

## 👨‍💻 Author
**Avinash Munipalli**
