import React, { useState, useEffect, useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, ComposedChart, PieChart, Pie, Cell,
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";

const API_BASE = "http://localhost:8000";

// ---------------------------------------------------------------------
// Palette — warm fog / charcoal / bronze. Deliberately not the generic
// SaaS navy-and-electric-blue or Anthropic-terracotta defaults.
// ---------------------------------------------------------------------
const FOG = "#EDEAE3";
const CHARCOAL = "#2B2721";
const STONE = "#8A8378";
const BRONZE = "#A97C50";
const SAGE = "#6B7860";
const RUST = "#8B4A3B";
const LINE_C = "#DAD5C9";
const CAUSE_COLORS = [CHARCOAL, BRONZE, SAGE, RUST, STONE];

const pct = (v) => `${(v * 100).toFixed(1)}%`;
const num = (v) => Math.round(v).toLocaleString();
const MONTH_NAMES = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function useApi(path, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`${API_BASE}${path}`)
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
        return r.json();
      })
      .then((d) => setData(d))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, error, loading };
}

function Loading() {
  return <div style={{ fontFamily: "Helvetica, sans-serif", color: STONE, padding: "24px 0" }}>Loading…</div>;
}

function ApiError({ message }) {
  return (
    <div style={{ fontFamily: "Helvetica, sans-serif", fontSize: 13, color: RUST, background: "#F4E9E5", border: `1px solid ${RUST}`, padding: "12px 16px", borderRadius: 2 }}>
      Couldn't reach the API ({message}). Make sure the backend is running:
      <code style={{ display: "block", marginTop: 6, fontFamily: "monospace", background: "white", padding: "6px 8px" }}>
        cd backend &amp;&amp; uvicorn main:app --reload --port 8000
      </code>
    </div>
  );
}

function KPI({ value, label, tone }) {
  const color = tone === "warn" ? RUST : tone === "good" ? SAGE : CHARCOAL;
  return (
    <div style={{ padding: "2px 20px", borderLeft: `1px solid ${LINE_C}` }}>
      <div style={{ fontFamily: "'Courier New', monospace", fontSize: 28, fontWeight: 700, color, letterSpacing: 0.5 }}>
        {value}
      </div>
      <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10, color: STONE, marginTop: 4, letterSpacing: 0.4 }}>
        {label}
      </div>
    </div>
  );
}

function UseCaseBanner({ children }) {
  return (
    <div style={{
      fontFamily: "Helvetica, Arial, sans-serif", fontSize: 13.5, lineHeight: 1.6, color: "#4a453d",
      background: "#F6F3EC", border: `1px solid ${LINE_C}`, borderLeft: `3px solid ${BRONZE}`,
      padding: "12px 18px", marginBottom: 24, maxWidth: "72ch",
    }}>
      <span style={{ fontWeight: 700, color: CHARCOAL }}>Business use case — </span>{children}
    </div>
  );
}

function SortableTable({ columns, rows, onRowClick, highlightKey }) {
  const [sortCol, setSortCol] = useState(columns[columns.length - 1].key);
  const [sortDir, setSortDir] = useState(-1);

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sortCol], bv = b[sortCol];
      if (typeof av === "string") return sortDir * av.localeCompare(bv);
      return sortDir * (av - bv);
    });
    return copy;
  }, [rows, sortCol, sortDir]);

  const toggleSort = (key) => {
    if (key === sortCol) setSortDir(-sortDir);
    else { setSortCol(key); setSortDir(-1); }
  };

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Helvetica, Arial, sans-serif", fontSize: 13 }}>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} onClick={() => toggleSort(c.key)} style={{
              textAlign: c.align || "left", fontSize: 11, letterSpacing: 0.4, color: STONE,
              fontWeight: 600, borderBottom: `1px solid ${LINE_C}`, padding: "8px 10px",
              cursor: "pointer", userSelect: "none", whiteSpace: "nowrap",
            }}>
              {c.label}{sortCol === c.key ? (sortDir === 1 ? " ▲" : " ▼") : ""}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.map((row, i) => (
          <tr key={i} onClick={() => onRowClick && onRowClick(row)} style={{
            cursor: onRowClick ? "pointer" : "default",
            background: highlightKey && row[highlightKey.key] === highlightKey.value ? "rgba(169,124,80,0.15)" : "transparent",
          }}>
            {columns.map((c) => (
              <td key={c.key} style={{ padding: "7px 10px", borderBottom: `1px solid ${LINE_C}`, textAlign: c.align || "left" }}>
                {c.render ? c.render(row[c.key], row) : row[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Section({ title, note, children }) {
  return (
    <section style={{ marginBottom: 44 }}>
      <h2 style={{ fontSize: 18, fontWeight: 400, margin: "0 0 4px", paddingBottom: 8, borderBottom: `2px solid ${CHARCOAL}`, fontFamily: "Georgia, serif" }}>{title}</h2>
      {note && <p style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 13, color: "#5c574d", maxWidth: "68ch", lineHeight: 1.55, margin: "10px 0 16px" }}>{note}</p>}
      {children}
    </section>
  );
}

const TABS = ["Overview", "Airports", "Carriers", "Seasonality", "Model"];

export default function App() {
  const [tab, setTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [selectedCarrier, setSelectedCarrier] = useState(null);

  const kpis = useApi("/api/kpis");
  const airports = useApi("/api/airports?limit=15");
  const carriers = useApi("/api/carriers");
  const seasonality = useApi("/api/seasonality");
  const causes = useApi("/api/causes");
  const worstPairs = useApi("/api/worst-pairs");
  const models = useApi("/api/model-comparison");
  const confusion = useApi("/api/confusion-matrix");
  const carrierDetail = useApi(selectedCarrier ? `/api/carrier/${selectedCarrier}` : null, [selectedCarrier]);

  return (
    <div style={{ background: FOG, minHeight: "100vh", fontFamily: "Georgia, 'Times New Roman', serif", color: "#1e1b16" }}>
      {/* Header */}
      <div style={{ background: CHARCOAL, color: FOG, padding: "26px 32px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `1px solid rgba(237,234,227,0.2)`, paddingBottom: 14, marginBottom: 16 }}>
          <h1 style={{ fontSize: 21, fontWeight: 400, margin: 0 }}>Airline Delay &amp; Business Analytics</h1>
          <div style={{ fontFamily: "'Courier New', monospace", fontSize: 11, color: BRONZE, letterSpacing: 1 }}>
            LIVE · FASTAPI BACKEND
          </div>
        </div>

        {kpis.loading && <Loading />}
        {kpis.error && <ApiError message={kpis.error} />}
        {kpis.data && (
          <div style={{ display: "flex", flexWrap: "wrap", rowGap: 12 }}>
            <KPI value={`${kpis.data.on_time_pct}%`} label="ON-TIME RATE" tone="good" />
            <KPI value={kpis.data.avg_delay_min} label="AVG DELAY MIN" tone="warn" />
            <KPI value={`${kpis.data.cancel_pct}%`} label="CANCEL RATE" tone="warn" />
            <KPI value={num(kpis.data.total_flights)} label="TOTAL FLIGHTS" />
            <KPI value={kpis.data.num_carriers} label="CARRIERS" />
            <KPI value={kpis.data.num_airports} label="AIRPORTS" />
            <KPI value={num(kpis.data.total_delayed_flights)} label="DELAYED FLIGHTS" tone="warn" />
            <KPI value={kpis.data.months_covered} label="MONTHS OF DATA" />
          </div>
        )}

        <div style={{ display: "flex", gap: 4, marginTop: 20 }}>
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              fontFamily: "'Courier New', monospace", fontSize: 12, letterSpacing: 0.5,
              padding: "8px 16px", border: "none", cursor: "pointer",
              background: tab === t ? BRONZE : "transparent",
              color: tab === t ? CHARCOAL : "rgba(237,234,227,0.7)",
            }}>
              {t.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 32px 64px" }}>
        {tab === "Overview" && (
          <>
            <UseCaseBanner>
              this is the view a network operations lead opens each morning — one glance answers
              "is the network healthy today, and where should attention go first?" The KPI strip above
              gives the headline numbers; the charts below explain what's driving them.
            </UseCaseBanner>

            <Section title="Monthly delay & cancellation trend" note="Delay rate peaks in June-August and bottoms out in September — worth investigating as a summer staffing/capacity pattern rather than weather alone.">
              {seasonality.loading && <Loading />}
              {seasonality.error && <ApiError message={seasonality.error} />}
              {seasonality.data && (
                <ResponsiveContainer width="100%" height={260}>
                  <ComposedChart data={seasonality.data.map((d) => ({ ...d, monthName: MONTH_NAMES[d.month] }))}>
                    <CartesianGrid stroke={LINE_C} strokeDasharray="3 3" />
                    <XAxis dataKey="monthName" tick={{ fontFamily: "Helvetica", fontSize: 12 }} />
                    <YAxis tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                    <Tooltip formatter={(v) => pct(v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                    <Bar dataKey="delay_rate" name="Delay rate" fill={BRONZE} radius={[3, 3, 0, 0]} />
                    <Line type="monotone" dataKey="cancel_rate" name="Cancellation rate" stroke={RUST} strokeWidth={2.5} dot={{ r: 3 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </Section>

            <Section title="What's causing the delays" note="Late-arriving aircraft and carrier-controlled issues together account for 75% of delay-months — both operationally addressable, unlike weather.">
              {causes.loading && <Loading />}
              {causes.error && <ApiError message={causes.error} />}
              {causes.data && (
                <div style={{ display: "flex", gap: 32, alignItems: "center", flexWrap: "wrap" }}>
                  <ResponsiveContainer width="50%" height={220} minWidth={260}>
                    <PieChart>
                      <Pie data={causes.data} dataKey="pct_of_rows" nameKey="dominant_cause" outerRadius={85} label={(e) => `${e.pct_of_rows}%`}>
                        {causes.data.map((_, i) => <Cell key={i} fill={CAUSE_COLORS[i % CAUSE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 13, lineHeight: 1.8 }}>
                    {causes.data.map((c, i) => (
                      <div key={c.dominant_cause} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ width: 10, height: 10, background: CAUSE_COLORS[i % CAUSE_COLORS.length], display: "inline-block" }} />
                        <span style={{ fontWeight: 600, textTransform: "capitalize" }}>{c.dominant_cause.replace("_", " ")}</span>
                        <span style={{ color: STONE }}>— {c.pct_of_rows}% of months, {pct(c.avg_delay_rate)} avg rate</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Section>
          </>
        )}

        {tab === "Airports" && (
          <>
            <UseCaseBanner>
              airport-level delay rates tell an ops or partnerships team where infrastructure or
              ground-handling investment would pay off — and which airports are worth escalating
              to airport authorities versus simply routing around.
            </UseCaseBanner>

            <Section title="Worst-performing airports" note="Bubble size = average delay minutes. Larger, higher bubbles are the highest-volume, most-delayed airports — the ones worth acting on first.">
              {airports.loading && <Loading />}
              {airports.error && <ApiError message={airports.error} />}
              {airports.data && (
                <ResponsiveContainer width="100%" height={280}>
                  <ScatterChart margin={{ left: 10, right: 20, top: 10, bottom: 10 }}>
                    <CartesianGrid stroke={LINE_C} strokeDasharray="3 3" />
                    <XAxis type="number" dataKey="total_flights" name="Flights" tickFormatter={num} tick={{ fontFamily: "Helvetica", fontSize: 11 }} label={{ value: "Total flights", position: "insideBottom", offset: -5, fontFamily: "Helvetica", fontSize: 12 }} />
                    <YAxis type="number" dataKey="delay_rate" name="Delay rate" tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                    <ZAxis type="number" dataKey="avg_delay_minutes" range={[60, 400]} name="Avg delay (min)" />
                    <Tooltip formatter={(v, n) => (n === "Delay rate" ? pct(v) : v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} cursor={{ strokeDasharray: "3 3" }} />
                    <Scatter data={airports.data} fill={BRONZE} fillOpacity={0.75} />
                  </ScatterChart>
                </ResponsiveContainer>
              )}
            </Section>

            <Section title="Worst airports — detail">
              {airports.data && (
                <SortableTable
                  columns={[
                    { key: "airport", label: "CODE" },
                    { key: "airport_name", label: "AIRPORT" },
                    { key: "total_flights", label: "FLIGHTS", align: "right", render: num },
                    { key: "avg_delay_minutes", label: "AVG DELAY MIN", align: "right" },
                    { key: "delay_rate", label: "DELAY RATE", align: "right", render: pct },
                  ]}
                  rows={airports.data}
                />
              )}
            </Section>

            <Section title="Worst carrier–airport pairs" note="Closest available proxy to route-level analysis — this DOT dataset has no origin airport, so true origin-destination routes aren't resolvable from this source.">
              {worstPairs.loading && <Loading />}
              {worstPairs.data && (
                <SortableTable
                  columns={[
                    { key: "carrier", label: "CARRIER" },
                    { key: "airport", label: "AIRPORT" },
                    { key: "airport_name", label: "LOCATION" },
                    { key: "total_flights", label: "FLIGHTS", align: "right", render: num },
                    { key: "delay_rate", label: "DELAY RATE", align: "right", render: pct },
                  ]}
                  rows={worstPairs.data}
                />
              )}
            </Section>
          </>
        )}

        {tab === "Carriers" && (
          <>
            <UseCaseBanner>
              this is the carrier-scorecard view a commercial or partnerships team would use in a
              quarterly review — who's underperforming on reliability, and where does a cancellation
              problem (not just delay) need separate attention?
            </UseCaseBanner>

            <Section title="Cancellation rate vs. delay rate by carrier" note="Carriers in the upper-right have both problems at once — the highest-priority conversations. Click a point or table row to drill into its monthly trend.">
              {carriers.loading && <Loading />}
              {carriers.data && (
                <ResponsiveContainer width="100%" height={280}>
                  <ScatterChart margin={{ left: 10, right: 20, top: 10, bottom: 10 }}>
                    <CartesianGrid stroke={LINE_C} strokeDasharray="3 3" />
                    <XAxis type="number" dataKey="delay_rate" name="Delay rate" tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} label={{ value: "Delay rate", position: "insideBottom", offset: -5, fontFamily: "Helvetica", fontSize: 12 }} />
                    <YAxis type="number" dataKey="cancel_rate" name="Cancel rate" tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                    <ZAxis type="number" dataKey="total_flights" range={[60, 500]} name="Flights" />
                    <Tooltip formatter={(v, n) => (n === "Delay rate" || n === "Cancel rate" ? pct(v) : num(v))} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} cursor={{ strokeDasharray: "3 3" }} />
                    <Scatter
                      data={carriers.data}
                      fill={SAGE}
                      fillOpacity={0.75}
                      onClick={(d) => setSelectedCarrier(d.carrier === selectedCarrier ? null : d.carrier)}
                      cursor="pointer"
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              )}
            </Section>

            {selectedCarrier && (
              <Section title={`Monthly delay trend — ${selectedCarrier}`}>
                {carrierDetail.loading && <Loading />}
                {carrierDetail.data && (
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={carrierDetail.data.monthly.map((d) => ({ ...d, monthName: MONTH_NAMES[d.month] }))}>
                      <CartesianGrid stroke={LINE_C} strokeDasharray="3 3" />
                      <XAxis dataKey="monthName" tick={{ fontFamily: "Helvetica", fontSize: 12 }} />
                      <YAxis tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                      <Tooltip formatter={(v) => pct(v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                      <Line type="monotone" dataKey="delay_rate" stroke={BRONZE} strokeWidth={2.5} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </Section>
            )}

            <Section title="Carrier scorecard" note="Click a row to drill into its monthly trend above.">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search carriers…"
                style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 13, padding: "8px 12px", border: `1px solid ${LINE_C}`, width: "100%", maxWidth: 280, marginBottom: 14, outline: "none", background: "white" }}
              />
              {carriers.data && (
                <SortableTable
                  columns={[
                    { key: "carrier", label: "CODE" },
                    { key: "carrier_name", label: "CARRIER" },
                    { key: "total_flights", label: "FLIGHTS", align: "right", render: num },
                    { key: "cancel_rate", label: "CANCEL RATE", align: "right", render: pct },
                    { key: "delay_rate", label: "DELAY RATE", align: "right", render: pct },
                  ]}
                  rows={carriers.data.filter((c) => c.carrier_name.toLowerCase().includes(search.toLowerCase()) || c.carrier.toLowerCase().includes(search.toLowerCase()))}
                  onRowClick={(row) => setSelectedCarrier(row.carrier === selectedCarrier ? null : row.carrier)}
                  highlightKey={{ key: "carrier", value: selectedCarrier }}
                />
              )}
            </Section>
          </>
        )}

        {tab === "Seasonality" && (
          <>
            <UseCaseBanner>
              this view feeds staffing and schedule-padding decisions — knowing months ahead of
              time that June-August is structurally worse lets an ops team pad schedules or add
              crew before the season starts, not react after delays spike.
            </UseCaseBanner>

            <Section title="Delay rate by month">
              {seasonality.data && (
                <>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={seasonality.data.map((d) => ({ ...d, monthName: MONTH_NAMES[d.month] }))}>
                      <CartesianGrid stroke={LINE_C} strokeDasharray="3 3" />
                      <XAxis dataKey="monthName" tick={{ fontFamily: "Helvetica", fontSize: 12 }} />
                      <YAxis tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                      <Tooltip formatter={(v) => pct(v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                      <Bar dataKey="delay_rate" radius={[3, 3, 0, 0]}>
                        {seasonality.data.map((m, i) => (
                          <Cell key={i} fill={m.delay_rate > 0.20 ? RUST : m.delay_rate < 0.16 ? SAGE : BRONZE} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <div style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 12, color: STONE, marginTop: 8 }}>
                    <span style={{ color: RUST }}>■</span> Above 20% &nbsp;
                    <span style={{ color: BRONZE }}>■</span> 16–20% &nbsp;
                    <span style={{ color: SAGE }}>■</span> Below 16%
                  </div>
                </>
              )}
            </Section>
          </>
        )}

        {tab === "Model" && (
          <>
            <UseCaseBanner>
              a predictive early-warning signal — not for automating decisions, but for triaging
              which carrier-airport combinations deserve manual review before the month starts,
              so limited ops attention goes where it's statistically most likely to be needed.
            </UseCaseBanner>

            <Section title="Model comparison" note="Binary classifier predicting whether a carrier-airport-month lands in the 'high delay' half of that month's distribution, using only pre-outcome features (carrier, flight volume, month, season) — no leakage from delay_rate itself.">
              {models.data && (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={models.data} margin={{ left: 10 }}>
                    <CartesianGrid stroke={LINE_C} strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontFamily: "Helvetica", fontSize: 12 }} />
                    <YAxis tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                    <Tooltip formatter={(v) => pct(v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                    <Bar dataKey="accuracy" fill={CHARCOAL} name="Accuracy" />
                    <Bar dataKey="precision" fill={BRONZE} name="Precision" />
                    <Bar dataKey="recall" fill={SAGE} name="Recall" />
                    <Bar dataKey="f1" fill={RUST} name="F1" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Section>

            <Section title="Random Forest confusion matrix" note="Rows = actual, columns = predicted, on the held-out test set.">
              {confusion.data && (
                <div style={{ display: "inline-grid", gridTemplateColumns: "140px 140px 140px", gap: 2, fontFamily: "'Courier New', monospace", fontSize: 13 }}>
                  <div />
                  <div style={{ textAlign: "center", fontSize: 11, color: STONE, padding: 6 }}>PRED: {confusion.data.labels[0]}</div>
                  <div style={{ textAlign: "center", fontSize: 11, color: STONE, padding: 6 }}>PRED: {confusion.data.labels[1]}</div>

                  <div style={{ fontSize: 11, color: STONE, padding: 6 }}>ACTUAL: {confusion.data.labels[0]}</div>
                  <div style={{ background: SAGE, color: "white", textAlign: "center", padding: "18px 6px", fontWeight: 700 }}>{confusion.data.matrix[0][0]}</div>
                  <div style={{ background: "#E4D9CE", textAlign: "center", padding: "18px 6px", fontWeight: 700 }}>{confusion.data.matrix[0][1]}</div>

                  <div style={{ fontSize: 11, color: STONE, padding: 6 }}>ACTUAL: {confusion.data.labels[1]}</div>
                  <div style={{ background: "#E4D9CE", textAlign: "center", padding: "18px 6px", fontWeight: 700 }}>{confusion.data.matrix[1][0]}</div>
                  <div style={{ background: SAGE, color: "white", textAlign: "center", padding: "18px 6px", fontWeight: 700 }}>{confusion.data.matrix[1][1]}</div>
                </div>
              )}
            </Section>
          </>
        )}
      </div>

      <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10.5, color: STONE, textAlign: "center", padding: "20px 0 36px" }}>
        SOURCE: US DOT / BUREAU OF TRANSPORTATION STATISTICS · SERVED VIA FASTAPI
      </div>
    </div>
  );
}
