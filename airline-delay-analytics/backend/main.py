"""
FastAPI backend for the Airline Delay & Business Analytics dashboard.

Serves cleaned, aggregated flight delay data (US DOT/BTS, 2018-2019) to the
React frontend. Reads from the SQLite database produced by src/cleaning.py.

Run:
    uvicorn main:app --reload --port 8000

Then visit http://localhost:8000/docs for interactive API docs.
"""
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import sqlite3
import pandas as pd
from pathlib import Path
from functools import lru_cache

DB_PATH = Path(__file__).parent.parent / "data" / "processed" / "airline_delays.db"

app = FastAPI(
    title="Airline Delay Analytics API",
    description="Business analytics API over US DOT/BTS carrier-airport-month "
                 "flight delay data (Jan 2018 - Dec 2019).",
    version="1.0.0",
)

# Allow the local React dev server to call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


def get_conn():
    if not DB_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail=f"Database not found at {DB_PATH}. Run src/cleaning.py first.",
        )
    return sqlite3.connect(DB_PATH)


@lru_cache(maxsize=1)
def _load_df() -> pd.DataFrame:
    conn = get_conn()
    df = pd.read_sql("SELECT * FROM flights", conn)
    conn.close()
    return df


@app.get("/")
def root():
    return {
        "service": "Airline Delay Analytics API",
        "endpoints": [
            "/api/kpis", "/api/airports", "/api/carriers", "/api/seasonality",
            "/api/causes", "/api/worst-pairs", "/api/model-comparison",
            "/api/carrier/{code}",
        ],
    }


@app.get("/api/kpis")
def kpis():
    """Headline network-wide KPIs."""
    df = _load_df()
    total_flights = df["arr_flights"].sum()
    total_delayed = df["arr_del15"].sum()
    total_cancelled = df["arr_cancelled"].sum()
    return {
        "total_flights": int(total_flights),
        "on_time_pct": round(100 * (1 - total_delayed / total_flights), 2),
        "cancel_pct": round(100 * total_cancelled / total_flights, 2),
        "avg_delay_min": round(df["arr_delay"].sum() / total_flights, 2),
        "num_carriers": df["carrier"].nunique(),
        "num_airports": df["airport"].nunique(),
        "total_delayed_flights": int(total_delayed),
        "months_covered": df["period"].nunique(),
    }


@app.get("/api/airports")
def worst_airports(min_flights: int = Query(500, ge=0), limit: int = Query(15, le=100)):
    """Airports ranked by volume-weighted delay rate."""
    df = _load_df()
    g = df.groupby(["airport", "airport_name"]).agg(
        total_flights=("arr_flights", "sum"),
        total_delayed=("arr_del15", "sum"),
        avg_delay_minutes=("avg_delay_min_per_flight", "mean"),
    ).reset_index()
    g = g[g["total_flights"] >= min_flights]
    g["delay_rate"] = (g["total_delayed"] / g["total_flights"]).round(4)
    g["avg_delay_minutes"] = g["avg_delay_minutes"].round(2)
    g = g.sort_values("delay_rate", ascending=False).head(limit)
    return g.to_dict("records")


@app.get("/api/carriers")
def carrier_performance(min_flights: int = Query(500, ge=0)):
    """All carriers ranked by volume-weighted delay rate."""
    df = _load_df()
    g = df.groupby(["carrier", "carrier_name"]).agg(
        total_flights=("arr_flights", "sum"),
        total_delayed=("arr_del15", "sum"),
        total_cancelled=("arr_cancelled", "sum"),
        avg_delay_minutes=("avg_delay_min_per_flight", "mean"),
    ).reset_index()
    g = g[g["total_flights"] >= min_flights]
    g["delay_rate"] = (g["total_delayed"] / g["total_flights"]).round(4)
    g["cancel_rate"] = (g["total_cancelled"] / g["total_flights"]).round(4)
    g["avg_delay_minutes"] = g["avg_delay_minutes"].round(2)
    g = g.sort_values("delay_rate", ascending=False)
    return g.to_dict("records")


@app.get("/api/carrier/{code}")
def carrier_detail(code: str):
    """Monthly breakdown for a single carrier (for drill-down views)."""
    df = _load_df()
    sub = df[df["carrier"] == code.upper()]
    if sub.empty:
        raise HTTPException(status_code=404, detail=f"No data for carrier '{code}'")
    monthly = sub.groupby("month").agg(
        total_flights=("arr_flights", "sum"),
        total_delayed=("arr_del15", "sum"),
    ).reset_index()
    monthly["delay_rate"] = (monthly["total_delayed"] / monthly["total_flights"]).round(4)
    return {
        "carrier": code.upper(),
        "carrier_name": sub["carrier_name"].iloc[0],
        "monthly": monthly.to_dict("records"),
    }


@app.get("/api/seasonality")
def seasonality():
    """Delay and cancellation rate by month."""
    df = _load_df()
    g = df.groupby("month").agg(
        total_flights=("arr_flights", "sum"),
        total_delayed=("arr_del15", "sum"),
        total_cancelled=("arr_cancelled", "sum"),
    ).reset_index()
    g["delay_rate"] = (g["total_delayed"] / g["total_flights"]).round(4)
    g["cancel_rate"] = (g["total_cancelled"] / g["total_flights"]).round(4)
    return g.sort_values("month").to_dict("records")


@app.get("/api/causes")
def delay_causes():
    """Share of carrier-airport-months where each cause dominates."""
    df = _load_df()
    total = len(df)
    g = df.groupby("dominant_cause").agg(
        num_rows=("dominant_cause", "size"),
        avg_delay_rate=("delay_rate", "mean"),
    ).reset_index()
    g["pct_of_rows"] = (100 * g["num_rows"] / total).round(1)
    g["avg_delay_rate"] = g["avg_delay_rate"].round(4)
    return g.sort_values("num_rows", ascending=False).to_dict("records")


@app.get("/api/worst-pairs")
def worst_carrier_airport_pairs(min_flights: int = Query(200, ge=0), limit: int = Query(20, le=100)):
    """Worst individual carrier-airport combinations (closest route-level proxy)."""
    df = _load_df()
    g = df.groupby(["carrier", "carrier_name", "airport", "airport_name"]).agg(
        total_flights=("arr_flights", "sum"),
        total_delayed=("arr_del15", "sum"),
        total_cancelled=("arr_cancelled", "sum"),
    ).reset_index()
    g = g[g["total_flights"] >= min_flights]
    g["delay_rate"] = (g["total_delayed"] / g["total_flights"]).round(4)
    g["cancel_rate"] = (g["total_cancelled"] / g["total_flights"]).round(4)
    g = g.sort_values("delay_rate", ascending=False).head(limit)
    return g.to_dict("records")


@app.get("/api/model-comparison")
def model_comparison():
    """Static ML model evaluation results (trained offline, see src/ml_model.py)."""
    return [
        {"model": "Logistic Regression", "accuracy": 0.6119, "precision": 0.6201, "recall": 0.5732, "f1": 0.5957},
        {"model": "Random Forest", "accuracy": 0.6564, "precision": 0.6715, "recall": 0.6093, "f1": 0.6389},
    ]


@app.get("/api/confusion-matrix")
def confusion_matrix():
    """Random Forest confusion matrix on the held-out test set."""
    return {
        "labels": ["Not high-delay", "High-delay"],
        "matrix": [[2898, 1222], [1602, 2498]],
    }
