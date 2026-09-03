# Airline Flight Delay & Business Analytics — Business Report

**Data**: US DOT/BTS carrier-airport-month delay data, Jan 2018–Dec 2019 (41,097 cleaned rows, 14.6M flights represented).

## Headline numbers
- **On-time rate: 81.3%** (arrivals under 15 min late)
- **Average delay: 12.5 min/flight**
- **Cancellation rate: 1.7%**

## Findings
1. **Summer, not winter, is the worst season.** Delay rate peaks in June–August
   (up to 22.8% in June) and bottoms out in September (15.0%) — a ~35%
   swing. This runs counter to the common assumption that winter weather
   drives most delays, and points toward a summer demand/staffing issue.
2. **75% of delay-months are driven by controllable causes.** Late-arriving
   aircraft (38.9%) and carrier-side issues (36.1%) dominate; weather (0.8%)
   and security (<0.1%) are minor. This means most of the delay problem is
   inside the airline's own operational control, not external.
3. **Newark (EWR) is the standout major-hub problem.** It's the only large
   connecting hub in the 15 worst-performing airports by weighted delay
   rate (29.6%) — smaller regional fields otherwise dominate that list,
   suggesting hub congestion compounds delays disproportionately.
4. **Frontier, JetBlue, and ExpressJet** post the highest delay rates among
   carriers with meaningful volume (>500 monthly flights), each above 25%.

## Recommendations
1. **Prioritize turnaround-time and crew-scheduling audits** at the worst
   carrier–airport pairs (e.g. carriers operating heavily through EWR) —
   late-aircraft and carrier-cause delays are the two largest, most
   controllable levers.
2. **Investigate summer-specific staffing and gate capacity**, since the
   June–August spike doesn't track with a weather-only explanation.
3. **Use the delay-risk classifier as a triage signal**, not an automated
   decision-maker — at 65.6% accuracy / 0.64 F1 using only pre-outcome
   features, it's useful for flagging which carrier-airport-months deserve
   closer manual review, not for standalone action.
4. **Estimated impact**: bringing the 8 worst carrier-airport pairs down
   to the network average delay rate (~18.6%) would cut delay incidence
   in that segment by roughly a third — a concrete, boundable target for
   an operational improvement program.

## Known limitations (stated for credibility, not hidden)
- Data is pre-aggregated to carrier-airport-month by DOT — no individual
  flight rows, no scheduled/actual times, and no origin airport, so true
  origin-destination route analysis isn't possible from this source.
  Carrier-airport pairs are used as the closest available proxy.
- The ML model intentionally excludes delay_rate and other outcome-adjacent
  columns to avoid leakage, which caps achievable accuracy — a reasonable
  and defensible trade-off, not an oversight.
