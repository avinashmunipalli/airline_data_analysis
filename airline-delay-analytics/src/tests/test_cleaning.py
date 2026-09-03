import sys
import os
import pandas as pd
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from cleaning import (
    parse_date,
    drop_invalid_rows,
    fill_delay_causes,
    add_derived_metrics,
)


@pytest.fixture
def sample_df():
    return pd.DataFrame({
        "date": ["2018-1", "2018-2", "2019-13"],  # last one is an invalid month
        "carrier": ["AA", "DL", None],
        "airport": ["JFK", "ATL", "ORD"],
        "arr_flights": [100, 50, 20],
        "arr_del15": [10, 5, 999],  # last one exceeds arr_flights (invalid)
        "arr_cancelled": [1, 0, 0],
        "arr_diverted": [0, 0, 0],
        "arr_delay": [500, 200, 100],
        "carrier_ct": [5, None, 0],
        "weather_ct": [1, None, 0],
        "nas_ct": [2, None, 0],
        "security_ct": [0, None, 0],
        "late_aircraft_ct": [2, None, 0],
        "carrier_delay": [100, None, 0],
        "weather_delay": [50, None, 0],
        "nas_delay": [50, None, 0],
        "security_delay": [0, None, 0],
        "late_aircraft_delay": [300, None, 0],
    })


def test_parse_date_extracts_year_month(sample_df):
    df = sample_df.iloc[:2].copy()  # skip the invalid-month row for this test
    out = parse_date(df)
    assert out["year"].tolist() == [2018, 2018]
    assert out["month"].tolist() == [1, 2]


def test_drop_invalid_rows_removes_null_carrier_and_impossible_delay(sample_df):
    df = sample_df.copy()
    df["date"] = ["2018-1", "2018-2", "2018-3"]
    out = drop_invalid_rows(df)
    # row 3 (null carrier, arr_del15 > arr_flights) should be dropped
    assert len(out) == 2
    assert out["carrier"].isnull().sum() == 0
    assert (out["arr_del15"] <= out["arr_flights"]).all()


def test_fill_delay_causes_fills_nulls(sample_df):
    out = fill_delay_causes(sample_df)
    assert out["carrier_ct"].isnull().sum() == 0
    assert out.loc[1, "carrier_ct"] == 0


def test_add_derived_metrics_delay_rate_bounds(sample_df):
    df = sample_df.iloc[:2].copy()
    df["date"] = ["2018-1", "2018-2"]
    df = parse_date(df)
    df = fill_delay_causes(df)
    out = add_derived_metrics(df)
    assert (out["delay_rate"] >= 0).all()
    assert (out["delay_rate"] <= 1).all()
    assert "high_delay" in out.columns
    assert set(out["high_delay"].unique()).issubset({0, 1})


def test_add_derived_metrics_dominant_cause_is_valid_category(sample_df):
    df = sample_df.iloc[:2].copy()
    df["date"] = ["2018-1", "2018-2"]
    df = parse_date(df)
    df = fill_delay_causes(df)
    out = add_derived_metrics(df)
    valid = {"carrier", "weather", "nas", "security", "late_aircraft"}
    assert set(out["dominant_cause"].unique()).issubset(valid)
