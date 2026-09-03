-- Business question: Average delay by airline. Which carriers underperform?
SELECT
    carrier,
    carrier_name,
    SUM(arr_flights) AS total_flights,
    ROUND(SUM(arr_del15) * 1.0 / SUM(arr_flights), 4) AS weighted_delay_rate,
    ROUND(SUM(arr_cancelled) * 1.0 / SUM(arr_flights), 4) AS cancellation_rate,
    ROUND(AVG(avg_delay_min_per_flight), 2) AS avg_delay_minutes
FROM flights
GROUP BY carrier, carrier_name
HAVING SUM(arr_flights) >= 500
ORDER BY weighted_delay_rate DESC;
