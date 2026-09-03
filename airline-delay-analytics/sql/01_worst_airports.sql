-- Business question: Which airports have the highest delay rates?
-- (weighted by flight volume so small airports with 1-2 flights don't dominate)
SELECT
    airport,
    airport_name,
    SUM(arr_flights) AS total_flights,
    SUM(arr_del15) AS total_delayed,
    ROUND(SUM(arr_del15) * 1.0 / SUM(arr_flights), 4) AS weighted_delay_rate,
    ROUND(AVG(avg_delay_min_per_flight), 2) AS avg_delay_minutes
FROM flights
GROUP BY airport, airport_name
HAVING SUM(arr_flights) >= 500   -- filter out low-volume noise
ORDER BY weighted_delay_rate DESC
LIMIT 15;
