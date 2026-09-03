"""
Data quality / validation checks run against the cleaned dataset.
Mirrors the kind of checks a data-quality role (e.g. JPMC Data Management)
would expect: schema, nulls, ranges, referential sanity.
"""
import pandas as pd

EXPECTED_COLUMNS = {
    "date", "carrier", "carrier_name", "airport", "airport_name",
    "arr_flights", "arr_del15", "carrier_ct", "weather_ct", "nas_ct",
    "security_ct", "late_aircraft_ct", "arr_cancelled", "arr_diverted",
    "arr_delay", "carrier_delay", "weather_delay", "nas_delay",
    "security_delay", "late_aircraft_delay", "year", "month", "period",
    "quarter", "is_winter", "delay_rate", "cancel_rate", "divert_rate",
    "avg_delay_min_per_flight", "dominant_cause", "high_delay",
}


class ValidationError(Exception):
    pass


def check_schema(df: pd.DataFrame) -> None:
    missing = EXPECTED_COLUMNS - set(df.columns)
    if missing:
        raise ValidationError(f"Missing expected columns: {missing}")


def check_no_nulls_in_keys(df: pd.DataFrame) -> None:
    key_cols = ["carrier", "airport", "period", "arr_flights"]
    nulls = df[key_cols].isnull().sum()
    bad = nulls[nulls > 0]
    if not bad.empty:
        raise ValidationError(f"Null values found in key columns:\n{bad}")


def check_ranges(df: pd.DataFrame) -> None:
    if (df["arr_flights"] <= 0).any():
        raise ValidationError("Found rows with arr_flights <= 0")
    if (df["delay_rate"] < 0).any() or (df["delay_rate"] > 1.0001).any():
        raise ValidationError("delay_rate outside [0,1] range")
    if (df["arr_del15"] > df["arr_flights"]).any():
        raise ValidationError("arr_del15 exceeds arr_flights in some rows")
    if not df["year"].between(2000, 2035).all():
        raise ValidationError("year column outside sane bounds")
    if not df["month"].between(1, 12).all():
        raise ValidationError("month column outside 1-12")


def check_no_duplicates(df: pd.DataFrame) -> None:
    dupes = df.duplicated(subset=["date", "carrier", "airport"]).sum()
    if dupes > 0:
        raise ValidationError(f"Found {dupes} duplicate carrier-airport-month rows")


def check_row_count_reasonable(df: pd.DataFrame, min_rows: int = 1000) -> None:
    if len(df) < min_rows:
        raise ValidationError(f"Row count {len(df)} looks too low (< {min_rows})")


def run_all_checks(df: pd.DataFrame) -> None:
    checks = [
        check_schema,
        check_no_nulls_in_keys,
        check_ranges,
        check_no_duplicates,
        check_row_count_reasonable,
    ]
    for check in checks:
        check(df)
        print(f"[OK] {check.__name__}")
    print(f"\nAll validation checks passed on {len(df):,} rows.")


if __name__ == "__main__":
    df = pd.read_csv("data/processed/flights_clean.csv", parse_dates=["period"])
    run_all_checks(df)
