-- Business question: What's actually causing delays across the network?
SELECT
    dominant_cause,
    COUNT(*) AS num_carrier_airport_months,
    ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM flights), 1) AS pct_of_rows,
    ROUND(AVG(delay_rate), 4) AS avg_delay_rate_when_dominant
FROM flights
GROUP BY dominant_cause
ORDER BY num_carrier_airport_months DESC;
