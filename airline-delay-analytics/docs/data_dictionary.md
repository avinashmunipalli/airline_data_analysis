# Data Dictionary — Airline Delay Analytics

**Source**: US DOT / Bureau of Transportation Statistics, Air Travel Consumer Report
data (carrier-airport-month granularity), Jan 2018 – Dec 2019.
**Grain**: one row = one carrier's arrivals at one airport in one month.
**Row count (cleaned)**: 41,097 (from 41,177 raw; 80 rows dropped in cleaning — see below).

| Column | Type | Description |
|---|---|---|
| date | string | Raw year-month, e.g. "2018-1" |
| carrier / carrier_name | string | 2-char carrier code / full airline name |
| airport / airport_name | string | 3-char arrival airport code / full name |
| arr_flights | float | Total arriving flights for this carrier-airport-month |
| arr_del15 | float | Flights arriving 15+ min late |
| carrier_ct / weather_ct / nas_ct / security_ct / late_aircraft_ct | float | Flights delayed, broken out by cause (prorated, may not sum to arr_del15) |
| arr_cancelled / arr_diverted | float | Cancelled / diverted flight counts |
| arr_delay | float | Total delay minutes across all flights |
| carrier_delay ... late_aircraft_delay | float | Delay minutes broken out by cause |
| year / month / period / quarter | derived | Parsed from `date` |
| is_winter | derived (bool) | month in {12, 1, 2} |
| delay_rate | derived | arr_del15 / arr_flights, range [0, 1] |
| cancel_rate | derived | arr_cancelled / arr_flights |
| divert_rate | derived | arr_diverted / arr_flights |
| avg_delay_min_per_flight | derived | arr_delay / arr_flights |
| dominant_cause | derived (categorical) | Which of the 5 cause columns is largest for that row |
| high_delay | derived (0/1) | 1 if delay_rate exceeds the median delay_rate across all rows in the same month — the ML classification target |

## Known limitations
- **No individual flight-level rows** — data is pre-aggregated by DOT to
  carrier-airport-month, so there's no scheduled/actual departure time,
  no origin airport (arrivals only), and no true "route" (origin-destination
  pair) analysis. Business questions are answered at the airport/carrier/
  time-period level instead of the individual-flight level.
- `high_delay` is a **relative** target (above/below the same month's median),
  not an absolute delay-rate threshold, so its meaning doesn't drift as new
  months are added.

## Cleaning rules applied (see `src/cleaning.py`, `src/validation.py`)
- Dropped rows with null carrier/airport/arr_flights, negative counts, or
  arr_del15 > arr_flights (80 rows removed, ~0.2% of raw data).
- Delay-cause columns filled with 0 where null (occurs when arr_del15 = 0).
- Post-cleaning validated: schema completeness, no nulls in key columns,
  value ranges, no duplicate carrier-airport-month rows, minimum row count.
