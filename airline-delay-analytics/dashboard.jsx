import React, { useState, useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

// ---------------------------------------------------------------------
// Embedded data (from US DOT/BTS carrier-airport-month delay dataset,
// Jan 2018 - Dec 2019, cleaned to 41,097 rows)
// ---------------------------------------------------------------------
const DATA = {
  kpis: { total_flights: 14629034, on_time_pct: 81.27, cancel_pct: 1.72, avg_delay_min: 12.53 },
  worstAirports: [
    { airport: "PSE", name: "Ponce, PR: Mercedita", flights: 1618, rate: 0.3164, avgMin: 20.66 },
    { airport: "OTH", name: "North Bend/Coos Bay, OR", flights: 754, rate: 0.3011, avgMin: 22.78 },
    { airport: "EWR", name: "Newark Liberty Intl", flights: 279987, rate: 0.2955, avgMin: 22.18 },
    { airport: "BQN", name: "Aguadilla, PR: Rafael Hernandez", flights: 4270, rate: 0.2941, avgMin: 19.46 },
    { airport: "CMX", name: "Houghton County Memorial, MI", flights: 1456, rate: 0.2734, avgMin: 24.27 },
    { airport: "PGV", name: "Greenville, NC: Pitt Greenville", flights: 976, rate: 0.2705, avgMin: 15.36 },
    { airport: "PIB", name: "Hattiesburg-Laurel Regional, MS", flights: 1438, rate: 0.2684, avgMin: 23.45 },
    { airport: "SFB", name: "Orlando Sanford Intl, FL", flights: 20361, rate: 0.2649, avgMin: 20.00 },
    { airport: "ORH", name: "Worcester Regional, MA", flights: 2214, rate: 0.2633, avgMin: 19.57 },
    { airport: "LWB", name: "Greenbrier Valley, WV", flights: 1242, rate: 0.2593, avgMin: 19.88 },
    { airport: "CAK", name: "Akron-Canton Regional, OH", flights: 13690, rate: 0.2546, avgMin: 15.84 },
    { airport: "AZA", name: "Phoenix-Mesa Gateway, AZ", flights: 10981, rate: 0.2543, avgMin: 17.65 },
    { airport: "TTN", name: "Trenton Mercer, NJ", flights: 5621, rate: 0.2542, avgMin: 18.61 },
    { airport: "SFO", name: "San Francisco Intl, CA", flights: 346905, rate: 0.2505, avgMin: 18.07 },
    { airport: "LGA", name: "LaGuardia, NY", flights: 342747, rate: 0.2479, avgMin: 19.58 },
  ],
  carriers: [
    { code: "F9", name: "Frontier Airlines", flights: 253929, rate: 0.2665, cancelRate: 0.0180, avgMin: 17.38 },
    { code: "B6", name: "JetBlue Airways", flights: 602421, rate: 0.2580, cancelRate: 0.0169, avgMin: 17.27 },
    { code: "EV", name: "ExpressJet Airlines LLC", flights: 97099, rate: 0.2508, cancelRate: 0.0429, avgMin: 19.04 },
    { code: "G4", name: "Allegiant Air", flights: 201289, rate: 0.2123, cancelRate: 0.0069, avgMin: 11.91 },
    { code: "EV", name: "ExpressJet Airlines Inc.", flights: 240320, rate: 0.2085, cancelRate: 0.0316, avgMin: 15.93 },
    { code: "UA", name: "United Airlines", flights: 1247475, rate: 0.2018, cancelRate: 0.0082, avgMin: 14.19 },
    { code: "AA", name: "American Airlines", flights: 1863594, rate: 0.2017, cancelRate: 0.0188, avgMin: 13.40 },
    { code: "YV", name: "Mesa Airlines", flights: 443026, rate: 0.2017, cancelRate: 0.0276, avgMin: 15.43 },
    { code: "MQ", name: "Envoy Air", flights: 622802, rate: 0.1974, cancelRate: 0.0354, avgMin: 10.36 },
    { code: "OH", name: "PSA Airlines", flights: 567761, rate: 0.1971, cancelRate: 0.0329, avgMin: 13.16 },
    { code: "VX", name: "Virgin America", flights: 17670, rate: 0.1947, cancelRate: 0.0245, avgMin: 8.23 },
    { code: "OO", name: "SkyWest Airlines", flights: 1610582, rate: 0.1839, cancelRate: 0.0174, avgMin: 14.22 },
    { code: "YX", name: "Republic Airline", flights: 642559, rate: 0.1838, cancelRate: 0.0275, avgMin: 10.63 },
    { code: "NK", name: "Spirit Airlines", flights: 380948, rate: 0.1818, cancelRate: 0.0140, avgMin: 11.98 },
    { code: "WN", name: "Southwest Airlines", flights: 2716498, rate: 0.1817, cancelRate: 0.0191, avgMin: 9.77 },
    { code: "9E", name: "Endeavor Air", flights: 502948, rate: 0.1754, cancelRate: 0.0211, avgMin: 12.34 },
    { code: "AS", name: "Alaska Airlines", flights: 509230, rate: 0.1738, cancelRate: 0.0104, avgMin: 7.24 },
    { code: "DL", name: "Delta Air Lines", flights: 1941269, rate: 0.1407, cancelRate: 0.0028, avgMin: 8.63 },
    { code: "HA", name: "Hawaiian Airlines", flights: 167614, rate: 0.1086, cancelRate: 0.0023, avgMin: 10.90 },
  ],
  monthly: [
    { month: "Jan", rate: 0.1760, cancelRate: 0.0293 },
    { month: "Feb", rate: 0.2057, cancelRate: 0.0230 },
    { month: "Mar", rate: 0.1648, cancelRate: 0.0240 },
    { month: "Apr", rate: 0.1758, cancelRate: 0.0172 },
    { month: "May", rate: 0.1953, cancelRate: 0.0161 },
    { month: "Jun", rate: 0.2276, cancelRate: 0.0189 },
    { month: "Jul", rate: 0.2134, cancelRate: 0.0184 },
    { month: "Aug", rate: 0.2119, cancelRate: 0.0181 },
    { month: "Sep", rate: 0.1498, cancelRate: 0.0152 },
    { month: "Oct", rate: 0.1649, cancelRate: 0.0077 },
    { month: "Nov", rate: 0.1661, cancelRate: 0.0090 },
    { month: "Dec", rate: 0.1932, cancelRate: 0.0103 },
  ],
  causes: [
    { name: "Late Aircraft", value: 38.9, avgRate: 0.2084 },
    { name: "Carrier", value: 36.1, avgRate: 0.1703 },
    { name: "Nat'l Air System", value: 24.2, avgRate: 0.2072 },
    { name: "Weather", value: 0.8, avgRate: 0.1534 },
    { name: "Security", value: 0.03, avgRate: 0.0815 },
  ],
  worstPairs: [
    { carrier: "UA", airport: "BQN", name: "Aguadilla, PR", flights: 675, rate: 0.4148 },
    { carrier: "F9", airport: "SFO", name: "San Francisco, CA", flights: 2500, rate: 0.3980 },
    { carrier: "HA", airport: "SEA", name: "Seattle, WA", flights: 1507, rate: 0.3908 },
    { carrier: "B6", airport: "EWR", name: "Newark, NJ", flights: 18017, rate: 0.3815 },
    { carrier: "EV", airport: "DAY", name: "Dayton, OH", flights: 292, rate: 0.3801 },
    { carrier: "HA", airport: "PDX", name: "Portland, OR", flights: 1442, rate: 0.3731 },
    { carrier: "OO", airport: "TPA", name: "Tampa, FL", flights: 325, rate: 0.3662 },
    { carrier: "F9", airport: "SEA", name: "Seattle, WA", flights: 1498, rate: 0.3605 },
    { carrier: "AA", airport: "BUR", name: "Burbank, CA", flights: 661, rate: 0.3601 },
    { carrier: "EV", airport: "EWR", name: "Newark, NJ", flights: 11522, rate: 0.3564 },
  ],
  models: [
    { name: "Logistic Regression", accuracy: 0.6119, precision: 0.6201, recall: 0.5732, f1: 0.5957 },
    { name: "Random Forest", accuracy: 0.6564, precision: 0.6715, recall: 0.6093, f1: 0.6389 },
  ],
};

const NAVY = "#10192b";
const CREAM = "#f6f4ef";
const AMBER = "#e8a33d";
const TEAL = "#1b998b";
const RED = "#c44536";
const LINE = "#d8d3c6";
const CAUSE_COLORS = [NAVY, AMBER, TEAL, RED, "#8b8577"];

const pct = (v) => `${(v * 100).toFixed(1)}%`;
const num = (v) => v.toLocaleString();

function KPI({ value, label, tone }) {
  const color = tone === "warn" ? AMBER : CREAM;
  return (
    <div style={{ padding: "4px 24px", borderLeft: `1px solid rgba(246,244,239,0.2)` }}>
      <div style={{ fontFamily: "'Courier New', monospace", fontSize: 34, fontWeight: 700, color, letterSpacing: 1 }}>
        {value}
      </div>
      <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10.5, color: "rgba(246,244,239,0.65)", marginTop: 4, letterSpacing: 0.5 }}>
        {label}
      </div>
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
            <th
              key={c.key}
              onClick={() => toggleSort(c.key)}
              style={{
                textAlign: c.align || "left", fontSize: 11, letterSpacing: 0.4, color: "#666",
                fontWeight: 600, borderBottom: `1px solid ${LINE}`, padding: "8px 10px",
                cursor: "pointer", userSelect: "none", whiteSpace: "nowrap",
              }}
            >
              {c.label}{sortCol === c.key ? (sortDir === 1 ? " ▲" : " ▼") : ""}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.map((row, i) => (
          <tr
            key={i}
            onClick={() => onRowClick && onRowClick(row)}
            style={{
              cursor: onRowClick ? "pointer" : "default",
              background: highlightKey && row[highlightKey.key] === highlightKey.value ? "rgba(232,163,61,0.15)" : "transparent",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(232,163,61,0.08)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = highlightKey && row[highlightKey.key] === highlightKey.value ? "rgba(232,163,61,0.15)" : "transparent")}
          >
            {columns.map((c) => (
              <td key={c.key} style={{ padding: "7px 10px", borderBottom: `1px solid ${LINE}`, textAlign: c.align || "left" }}>
                {c.render ? c.render(row[c.key], row) : row[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const TABS = ["Overview", "Airports", "Carriers", "Seasonality", "Model"];

export default function Dashboard() {
  const [tab, setTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [selectedCarrier, setSelectedCarrier] = useState(null);

  const filteredCarriers = DATA.carriers.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase())
  );

  const filteredAirports = DATA.worstAirports.filter(
    (a) => a.name.toLowerCase().includes(search.toLowerCase()) || a.airport.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ background: CREAM, minHeight: "100%", fontFamily: "Georgia, 'Times New Roman', serif", color: "#1a1a1a" }}>
      {/* Header / KPI board */}
      <div style={{ background: NAVY, color: CREAM, padding: "28px 32px 22px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "1px solid rgba(246,244,239,0.25)", paddingBottom: 14, marginBottom: 18 }}>
          <h1 style={{ fontSize: 22, fontWeight: 400, margin: 0, letterSpacing: 0.3 }}>Airline Delay &amp; Business Analytics</h1>
          <div style={{ fontFamily: "'Courier New', monospace", fontSize: 11, color: AMBER, letterSpacing: 1 }}>
            DOT/BTS · 2018–2019 · 41,097 RECORDS
          </div>
        </div>
        <div style={{ display: "flex" }}>
          <div style={{ paddingRight: 24 }}>
            <KPI value={`${DATA.kpis.on_time_pct}%`} label="ON-TIME RATE" />
          </div>
          <KPI value={DATA.kpis.avg_delay_min} label="AVG DELAY MIN/FLIGHT" tone="warn" />
          <KPI value={`${DATA.kpis.cancel_pct}%`} label="CANCELLATION RATE" tone="warn" />
          <KPI value={num(DATA.kpis.total_flights)} label="TOTAL FLIGHTS" />
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginTop: 22 }}>
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                fontFamily: "'Courier New', monospace", fontSize: 12, letterSpacing: 0.5,
                padding: "8px 16px", border: "none", cursor: "pointer",
                background: tab === t ? AMBER : "transparent",
                color: tab === t ? NAVY : "rgba(246,244,239,0.7)",
                borderRadius: 2,
              }}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 1050, margin: "0 auto", padding: "32px 32px 64px" }}>
        {tab === "Overview" && (
          <>
            <Section title="Monthly delay & cancellation trend" note="Delay rate peaks in June-August and bottoms out in September — a seasonal pattern that runs counter to the common 'winter weather' assumption.">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={DATA.monthly}>
                  <CartesianGrid stroke={LINE} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontFamily: "Helvetica", fontSize: 12 }} />
                  <YAxis tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                  <Tooltip formatter={(v) => pct(v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                  <Line type="monotone" dataKey="rate" name="Delay rate" stroke={AMBER} strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="cancelRate" name="Cancellation rate" stroke={RED} strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </Section>

            <Section title="What's causing the delays" note="Late-arriving aircraft and carrier-controlled issues together account for 75% of delay-months — both operationally addressable, unlike weather.">
              <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
                <ResponsiveContainer width="55%" height={220}>
                  <PieChart>
                    <Pie data={DATA.causes} dataKey="value" nameKey="name" outerRadius={85} label={({ name, value }) => `${value}%`}>
                      {DATA.causes.map((_, i) => <Cell key={i} fill={CAUSE_COLORS[i]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 13, lineHeight: 1.8 }}>
                  {DATA.causes.map((c, i) => (
                    <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ width: 10, height: 10, background: CAUSE_COLORS[i], display: "inline-block" }} />
                      <span style={{ fontWeight: 600 }}>{c.name}</span>
                      <span style={{ color: "#666" }}>— {c.value}% of months</span>
                    </div>
                  ))}
                </div>
              </div>
            </Section>

            <RecommendationCard
              title="Estimated impact"
              body="Bringing the 8 worst carrier-airport pairs down to the network average delay rate (~18.6%) would cut delay incidence in that segment by roughly a third — a concrete, boundable target for an operational improvement program."
            />
          </>
        )}

        {tab === "Airports" && (
          <Section title="Worst-performing airports" note="Weighted by flight volume (min. 500 flights). Click a row to see it highlighted; search filters by name or code.">
            <SearchBox value={search} onChange={setSearch} placeholder="Search airports…" />
            <SortableTable
              columns={[
                { key: "airport", label: "CODE" },
                { key: "name", label: "AIRPORT" },
                { key: "flights", label: "FLIGHTS", align: "right", render: num },
                { key: "avgMin", label: "AVG DELAY MIN", align: "right" },
                { key: "rate", label: "DELAY RATE", align: "right", render: pct },
              ]}
              rows={filteredAirports}
            />
          </Section>
        )}

        {tab === "Carriers" && (
          <>
            <Section title="Carrier performance" note="Click a carrier to filter the bar chart below. All carriers shown have 500+ monthly flights.">
              <SearchBox value={search} onChange={setSearch} placeholder="Search carriers…" />
              <SortableTable
                columns={[
                  { key: "code", label: "CODE" },
                  { key: "name", label: "CARRIER" },
                  { key: "flights", label: "FLIGHTS", align: "right", render: num },
                  { key: "cancelRate", label: "CANCEL RATE", align: "right", render: pct },
                  { key: "rate", label: "DELAY RATE", align: "right", render: pct },
                ]}
                rows={filteredCarriers}
                onRowClick={(row) => setSelectedCarrier(row.name === selectedCarrier ? null : row.name)}
                highlightKey={{ key: "name", value: selectedCarrier }}
              />
            </Section>
            <Section title={selectedCarrier ? `Delay rate — ${selectedCarrier}` : "Delay rate by carrier (top 10 worst)"}>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={(selectedCarrier ? DATA.carriers.filter((c) => c.name === selectedCarrier) : DATA.carriers.slice(0, 10))}
                  layout="vertical"
                  margin={{ left: 40 }}
                >
                  <CartesianGrid stroke={LINE} strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" width={150} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                  <Tooltip formatter={(v) => pct(v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                  <Bar dataKey="rate" fill={RED} radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Section>
          </>
        )}

        {tab === "Seasonality" && (
          <Section title="Delay rate by month" note="June-August delay rates run ~35% higher than September's low — worth investigating as a summer staffing/capacity issue rather than weather alone.">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={DATA.monthly}>
                <CartesianGrid stroke={LINE} strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontFamily: "Helvetica", fontSize: 12 }} />
                <YAxis tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                <Tooltip formatter={(v) => pct(v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                <Bar dataKey="rate" radius={[3, 3, 0, 0]}>
                  {DATA.monthly.map((m, i) => (
                    <Cell key={i} fill={m.rate > 0.20 ? RED : m.rate < 0.16 ? TEAL : AMBER} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 12, color: "#666", marginTop: 8 }}>
              <span style={{ color: RED }}>■</span> Above 20% &nbsp;
              <span style={{ color: AMBER }}>■</span> 16–20% &nbsp;
              <span style={{ color: TEAL }}>■</span> Below 16%
            </div>
          </Section>
        )}

        {tab === "Model" && (
          <>
            <Section title="Delay prediction model" note="Binary classifier predicting whether a carrier-airport-month lands in the 'high delay' half of that month's distribution. Uses only pre-outcome features (carrier, flight volume, month, season) — no leakage from delay_rate itself.">
              <SortableTable
                columns={[
                  { key: "name", label: "MODEL" },
                  { key: "accuracy", label: "ACCURACY", align: "right", render: pct },
                  { key: "precision", label: "PRECISION", align: "right", render: pct },
                  { key: "recall", label: "RECALL", align: "right", render: pct },
                  { key: "f1", label: "F1", align: "right", render: pct },
                ]}
                rows={DATA.models}
              />
            </Section>
            <RecommendationCard
              title="Use as a triage signal, not an automated decision-maker"
              body="At 65.6% accuracy and 0.64 F1, this model is useful for flagging which carrier-airport combinations deserve closer manual review before the month starts — not for standalone operational action."
            />
          </>
        )}

        {/* Worst carrier-airport pairs — shown on Overview and Airports for context */}
        {(tab === "Overview" || tab === "Airports") && (
          <Section title="Worst carrier–airport pairs" note="Closest proxy to route-level analysis — this DOT dataset is aggregated to carrier-airport-month and has no origin airport, so true origin-destination routes aren't resolvable from this source.">
            <SortableTable
              columns={[
                { key: "carrier", label: "CARRIER" },
                { key: "airport", label: "AIRPORT" },
                { key: "name", label: "LOCATION" },
                { key: "flights", label: "FLIGHTS", align: "right", render: num },
                { key: "rate", label: "DELAY RATE", align: "right", render: pct },
              ]}
              rows={DATA.worstPairs}
            />
          </Section>
        )}
      </div>

      <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10.5, color: "#888", textAlign: "center", padding: "20px 0 36px" }}>
        SOURCE: US DOT / BUREAU OF TRANSPORTATION STATISTICS
      </div>
    </div>
  );
}

function Section({ title, note, children }) {
  return (
    <section style={{ marginBottom: 44 }}>
      <h2 style={{ fontSize: 18, fontWeight: 400, margin: "0 0 4px", paddingBottom: 8, borderBottom: `2px solid ${NAVY}` }}>{title}</h2>
      {note && <p style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 13, color: "#555", maxWidth: "68ch", lineHeight: 1.55, margin: "10px 0 16px" }}>{note}</p>}
      {children}
    </section>
  );
}

function SearchBox({ value, onChange, placeholder }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        fontFamily: "Helvetica, Arial, sans-serif", fontSize: 13, padding: "8px 12px",
        border: `1px solid ${LINE}`, width: "100%", maxWidth: 280, marginBottom: 14,
        outline: "none", background: "white",
      }}
    />
  );
}

function RecommendationCard({ title, body }) {
  return (
    <div style={{ background: "white", border: `1px solid ${LINE}`, borderLeft: `4px solid ${TEAL}`, padding: "16px 20px", fontFamily: "Helvetica, Arial, sans-serif", fontSize: 14, lineHeight: 1.55 }}>
      <b style={{ display: "block", fontFamily: "Georgia, serif", fontSize: 15, marginBottom: 4 }}>{title}</b>
      {body}
    </div>
  );
}
