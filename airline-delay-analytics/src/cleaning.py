"""
Cleaning functions for the airline delay dataset (DOT/BTS-sourced,
carrier-airport-month granularity).
"""
import pandas as pd
import numpy as np


def load_raw(paths: list[str]) -> pd.DataFrame:
    """Load and concatenate one or more raw delay CSVs."""
    frames = [pd.read_csv(p) for p in paths]
    df = pd.concat(frames, ignore_index=True)
    return df


def parse_date(df: pd.DataFrame) -> pd.DataFrame:
    """Convert the 'YYYY-M' date string into a proper period and derived cols."""
    df = df.copy()
    df["year"] = df["date"].str.split("-").str[0].astype(int)
    df["month"] = df["date"].str.split("-").str[1].astype(int)
    df["period"] = pd.to_datetime(
        df["year"].astype(str) + "-" + df["month"].astype(str) + "-01"
    )
    df["quarter"] = df["period"].dt.quarter
    df["is_winter"] = df["month"].isin([12, 1, 2])
    return df


def drop_invalid_rows(df: pd.DataFrame) -> pd.DataFrame:
    """
    Remove rows that fail basic sanity checks:
    - missing arr_flights or negative counts
    - arr_del15 (delayed flights) greater than arr_flights (impossible)
    - fully null carrier/airport identifiers
    """
    df = df.copy()
    before = len(df)

    df = df.dropna(subset=["carrier", "airport", "arr_flights"])
    numeric_cols = [
        "arr_flights", "arr_del15", "arr_cancelled", "arr_diverted", "arr_delay"
    ]
    for col in numeric_cols:
        df = df[df[col].fillna(0) >= 0]

    df = df[df["arr_del15"].fillna(0) <= df["arr_flights"]]
    df = df[df["arr_flights"] > 0]  # rows with zero flights add no signal

    after = len(df)
    print(f"[drop_invalid_rows] {before} -> {after} rows ({before - after} dropped)")
    return df.reset_index(drop=True)


def fill_delay_causes(df: pd.DataFrame) -> pd.DataFrame:
    """Delay-cause columns are occasionally null when arr_del15 is 0; fill with 0."""
    df = df.copy()
    cause_cols = [
        "carrier_ct", "weather_ct", "nas_ct", "security_ct", "late_aircraft_ct",
        "carrier_delay", "weather_delay", "nas_delay", "security_delay",
        "late_aircraft_delay",
    ]
    for col in cause_cols:
        df[col] = df[col].fillna(0)
    return df


def add_derived_metrics(df: pd.DataFrame) -> pd.DataFrame:
    """Add rate-based metrics used throughout SQL/EDA/ML."""
    df = df.copy()
    df["delay_rate"] = (df["arr_del15"] / df["arr_flights"]).round(4)
    df["cancel_rate"] = (df["arr_cancelled"] / df["arr_flights"]).round(4)
    df["divert_rate"] = (df["arr_diverted"] / df["arr_flights"]).round(4)
    df["avg_delay_min_per_flight"] = (
        df["arr_delay"] / df["arr_flights"]
    ).round(2)

    # Dominant delay cause per row (useful for EDA + reporting)
    cause_cols = ["carrier_ct", "weather_ct", "nas_ct", "security_ct", "late_aircraft_ct"]
    df["dominant_cause"] = df[cause_cols].idxmax(axis=1).str.replace("_ct", "")

    # ML target: "high delay" carrier-airport-month, defined as delay_rate
    # above the overall median for that same period (relative, not absolute,
    # so the definition doesn't drift as the dataset grows)
    median_by_period = df.groupby("period")["delay_rate"].transform("median")
    df["high_delay"] = (df["delay_rate"] > median_by_period).astype(int)

    return df


def clean_pipeline(raw_paths: list[str]) -> pd.DataFrame:
    df = load_raw(raw_paths)
    df = parse_date(df)
    df = drop_invalid_rows(df)
    df = fill_delay_causes(df)
    df = add_derived_metrics(df)
    return df


if __name__ == "__main__":
    df = clean_pipeline(
        ["data/raw/delays_2018.csv", "data/raw/delays_2019.csv"]
    )
    print(df.shape)
    print(df.head())
    df.to_csv("data/processed/flights_clean.csv", index=False)
    df.to_parquet("data/processed/flights_clean.parquet", index=False)
    df.head(500).to_json(
        "data/processed/flights_sample.json", orient="records", indent=2
    )
    print("Saved cleaned data to data/processed/")
