# Airline Flight Delay Prediction & Business Analytics
End-to-end analytics project: data cleaning, SQL analysis, EDA, ML delay prediction, a FastAPI backend and a React dashboard.
Built on US DOT/BTS flight delay data (2018-2019, 41K+ records).

**Full project, code and documentation:** [airline-delay-analytics](airline-delay-analytics/)

## Highlights
- Python cleaning pipeline with data-quality checks and pytest unit tests (5/5 pass)
- 5 SQL business-question queries on a SQLite database
- Random Forest model: 65.6% accuracy, 0.64 F1 (no data leakage)
- FastAPI service with 8 REST endpoints
- React + Recharts dashboard that reads live data from the API

## Tech
Python, SQL, scikit-learn, FastAPI, React, pytest
