# Airline Delay Analytics — Backend

FastAPI service over the cleaned US DOT/BTS flight delay dataset.

## Setup
```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Requires `../data/processed/airline_delays.db` to exist — run
`python3 ../src/cleaning.py` first if it doesn't (see the top-level README).

Visit http://localhost:8000/docs for interactive Swagger API docs.

## Endpoints
| Endpoint | Description |
|---|---|
| `GET /api/kpis` | Headline network KPIs |
| `GET /api/airports?min_flights=500&limit=15` | Worst airports by weighted delay rate |
| `GET /api/carriers?min_flights=500` | All carriers ranked by delay rate |
| `GET /api/carrier/{code}` | Monthly delay trend for one carrier |
| `GET /api/seasonality` | Delay/cancel rate by month |
| `GET /api/causes` | Dominant delay cause breakdown |
| `GET /api/worst-pairs?min_flights=200&limit=20` | Worst carrier-airport pairs |
| `GET /api/model-comparison` | ML model evaluation metrics |
| `GET /api/confusion-matrix` | Random Forest confusion matrix |

All endpoints verified working against the real cleaned dataset
(41,097 rows) during development — see the top-level project README for
sample output.
