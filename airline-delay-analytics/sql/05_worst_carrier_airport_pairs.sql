-- Business question: Which specific carrier-airport combinations are worst?
-- (closest proxy to "route" analysis given the dataset has no origin airport)
SELECT
    carrier,
    carrier_name,
    airport,
    airport_name,
    SUM(arr_flights) AS total_flights,
    ROUND(SUM(arr_del15) * 1.0 / SUM(arr_flights), 4) AS weighted_delay_rate,
    ROUND(SUM(arr_cancelled) * 1.0 / SUM(arr_flights), 4) AS cancellation_rate
FROM flights
GROUP BY carrier, carrier_name, airport, airport_name
HAVING SUM(arr_flights) >= 200
ORDER BY weighted_delay_rate DESC
LIMIT 20;
