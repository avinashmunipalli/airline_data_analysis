-- Business question: What time of year has the most delays?
SELECT
    month,
    CASE WHEN is_winter = 1 THEN 'Winter' ELSE 'Other' END AS season_flag,
    SUM(arr_flights) AS total_flights,
    ROUND(SUM(arr_del15) * 1.0 / SUM(arr_flights), 4) AS weighted_delay_rate,
    ROUND(SUM(arr_cancelled) * 1.0 / SUM(arr_flights), 4) AS cancellation_rate
FROM flights
GROUP BY month, season_flag
ORDER BY month;
