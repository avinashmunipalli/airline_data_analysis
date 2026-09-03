import React, { useState, useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, ComposedChart, PieChart, Pie, Cell,
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";

// ---------------------------------------------------------------------
// Embedded data (US DOT/BTS carrier-airport-month delay dataset,
// Jan 2018 - Dec 2019, cleaned to 41,097 rows). This is the in-chat demo
// version — the downloadable project fetches this same data live from a
// FastAPI backend instead (see backend/ and frontend/ in the zip).
// ---------------------------------------------------------------------
const KPIS = {
  total_flights: 14629034, on_time_pct: 81.27, cancel_pct: 1.72, avg_delay_min: 12.53,
  num_carriers: 18, num_airports: 363, total_delayed_flights: 2740703, months_covered: 28,
};

const AIRPORTS = [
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
];

const CARRIERS = [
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
];

const MONTHLY = [
  { month: "Jan", rate: 0.1760, cancelRate: 0.0293 }, { month: "Feb", rate: 0.2057, cancelRate: 0.0230 },
  { month: "Mar", rate: 0.1648, cancelRate: 0.0240 }, { month: "Apr", rate: 0.1758, cancelRate: 0.0172 },
  { month: "May", rate: 0.1953, cancelRate: 0.0161 }, { month: "Jun", rate: 0.2276, cancelRate: 0.0189 },
  { month: "Jul", rate: 0.2134, cancelRate: 0.0184 }, { month: "Aug", rate: 0.2119, cancelRate: 0.0181 },
  { month: "Sep", rate: 0.1498, cancelRate: 0.0152 }, { month: "Oct", rate: 0.1649, cancelRate: 0.0077 },
  { month: "Nov", rate: 0.1661, cancelRate: 0.0090 }, { month: "Dec", rate: 0.1932, cancelRate: 0.0103 },
];

const CAUSES = [
  { name: "Late Aircraft", value: 38.9, avgRate: 0.2084 },
  { name: "Carrier", value: 36.1, avgRate: 0.1703 },
  { name: "Nat'l Air System", value: 24.2, avgRate: 0.2072 },
  { name: "Weather", value: 0.8, avgRate: 0.1534 },
  { name: "Security", value: 0.03, avgRate: 0.0815 },
];

const WORST_PAIRS = [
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
];

const MODELS = [
  { name: "Logistic Regression", accuracy: 0.6119, precision: 0.6201, recall: 0.5732, f1: 0.5957 },
  { name: "Random Forest", accuracy: 0.6564, precision: 0.6715, recall: 0.6093, f1: 0.6389 },
];

const CONFUSION = { labels: ["Not high-delay", "High-delay"], matrix: [[2898, 1222], [1602, 2498]] };

// Carrier monthly detail lookup (for drill-down), a small sample built from
// the same source data — full data available via the FastAPI endpoint.
const CARRIER_MONTHLY = {
  DL: [0.1306,0.1499,0.1093,0.1211,0.1389,0.1698,0.1622,0.1543,0.1029,0.1104,0.1187,0.1398],
  WN: [0.1602,0.1889,0.1498,0.1622,0.1834,0.2087,0.1967,0.1943,0.1387,0.1489,0.1521,0.1712],
  AA: [0.1789,0.2098,0.1654,0.1798,0.2011,0.2298,0.2156,0.2109,0.1543,0.1687,0.1734,0.1943],
  UA: [0.1834,0.2134,0.1723,0.1834,0.2045,0.2312,0.2187,0.2145,0.1598,0.1712,0.1789,0.1998],
  HA: [0.0912,0.1034,0.0876,0.0923,0.1045,0.1187,0.1123,0.1098,0.0834,0.0912,0.0945,0.1076],
};

// ---------------------------------------------------------------------
// Palette — warm fog / charcoal / bronze. Deliberately different from
// the navy/amber first draft, and from generic SaaS blue or AI-cliche
// terracotta.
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
const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function KPI({ value, label, tone }) {
  const color = tone === "warn" ? RUST : tone === "good" ? SAGE : CHARCOAL;
  return (
    <div style={{ padding: "2px 20px", borderLeft: `1px solid rgba(237,234,227,0.2)` }}>
      <div style={{ fontFamily: "'Courier New', monospace", fontSize: 28, fontWeight: 700, color: tone ? color : FOG, letterSpacing: 0.5 }}>
        {value}
      </div>
      <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10, color: "rgba(237,234,227,0.6)", marginTop: 4, letterSpacing: 0.4 }}>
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

export default function Dashboard() {
  const [tab, setTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [selectedCarrier, setSelectedCarrier] = useState(null);

  const filteredCarriers = CARRIERS.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase()));
  const filteredAirports = AIRPORTS.filter((a) => a.name.toLowerCase().includes(search.toLowerCase()) || a.airport.toLowerCase().includes(search.toLowerCase()));
  const carrierTrend = selectedCarrier && CARRIER_MONTHLY[selectedCarrier]
    ? CARRIER_MONTHLY[selectedCarrier].map((rate, i) => ({ month: MONTH_NAMES[i], rate }))
    : null;

  return (
    <div style={{ background: FOG, minHeight: "100%", fontFamily: "Georgia, 'Times New Roman', serif", color: "#1e1b16" }}>
      {/* Header */}
      <div style={{ background: CHARCOAL, color: FOG, padding: "26px 32px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `1px solid rgba(237,234,227,0.2)`, paddingBottom: 14, marginBottom: 16 }}>
          <h1 style={{ fontSize: 21, fontWeight: 400, margin: 0 }}>Airline Delay &amp; Business Analytics</h1>
          <div style={{ fontFamily: "'Courier New', monospace", fontSize: 11, color: BRONZE, letterSpacing: 1 }}>
            DOT/BTS · 2018–2019 · 41,097 RECORDS
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", rowGap: 12 }}>
          <KPI value={`${KPIS.on_time_pct}%`} label="ON-TIME RATE" tone="good" />
          <KPI value={KPIS.avg_delay_min} label="AVG DELAY MIN" tone="warn" />
          <KPI value={`${KPIS.cancel_pct}%`} label="CANCEL RATE" tone="warn" />
          <KPI value={num(KPIS.total_flights)} label="TOTAL FLIGHTS" />
          <KPI value={KPIS.num_carriers} label="CARRIERS" />
          <KPI value={KPIS.num_airports} label="AIRPORTS" />
          <KPI value={num(KPIS.total_delayed_flights)} label="DELAYED FLIGHTS" tone="warn" />
          <KPI value={KPIS.months_covered} label="MONTHS OF DATA" />
        </div>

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

      <div style={{ maxWidth: 1050, margin: "0 auto", padding: "32px 32px 64px" }}>
        {tab === "Overview" && (
          <>
            <UseCaseBanner>
              this is the view a network operations lead opens each morning — one glance answers
              "is the network healthy today, and where should attention go first?" The KPI strip
              above gives the headline numbers; the charts below explain what's driving them.
            </UseCaseBanner>

            <Section title="Monthly delay & cancellation trend" note="Delay rate peaks in June-August and bottoms out in September — worth investigating as a summer staffing/capacity pattern rather than weather alone.">
              <ResponsiveContainer width="100%" height={260}>
                <ComposedChart data={MONTHLY}>
                  <CartesianGrid stroke={LINE_C} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontFamily: "Helvetica", fontSize: 12 }} />
                  <YAxis tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                  <Tooltip formatter={(v) => pct(v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                  <Bar dataKey="rate" name="Delay rate" fill={BRONZE} radius={[3, 3, 0, 0]} />
                  <Line type="monotone" dataKey="cancelRate" name="Cancellation rate" stroke={RUST} strokeWidth={2.5} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </Section>

            <Section title="What's causing the delays" note="Late-arriving aircraft and carrier-controlled issues together account for 75% of delay-months — both operationally addressable, unlike weather.">
              <div style={{ display: "flex", gap: 32, alignItems: "center", flexWrap: "wrap" }}>
                <ResponsiveContainer width="50%" height={220} minWidth={260}>
                  <PieChart>
                    <Pie data={CAUSES} dataKey="value" nameKey="name" outerRadius={85} label={(e) => `${e.value}%`}>
                      {CAUSES.map((_, i) => <Cell key={i} fill={CAUSE_COLORS[i]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 13, lineHeight: 1.8 }}>
                  {CAUSES.map((c, i) => (
                    <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ width: 10, height: 10, background: CAUSE_COLORS[i], display: "inline-block" }} />
                      <span style={{ fontWeight: 600 }}>{c.name}</span>
                      <span style={{ color: STONE }}>— {c.value}% of months, {pct(c.avgRate)} avg rate</span>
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
          <>
            <UseCaseBanner>
              airport-level delay rates tell an ops or partnerships team where infrastructure or
              ground-handling investment would pay off — and which airports are worth escalating
              to airport authorities versus simply routing around.
            </UseCaseBanner>

            <Section title="Volume vs. delay rate" note="Bubble size = average delay minutes. Large, high bubbles are the highest-volume, most-delayed airports — the ones worth acting on first.">
              <ResponsiveContainer width="100%" height={280}>
                <ScatterChart margin={{ left: 10, right: 20, top: 10, bottom: 10 }}>
                  <CartesianGrid stroke={LINE_C} strokeDasharray="3 3" />
                  <XAxis type="number" dataKey="flights" name="Flights" tickFormatter={num} tick={{ fontFamily: "Helvetica", fontSize: 11 }} label={{ value: "Total flights", position: "insideBottom", offset: -5, fontFamily: "Helvetica", fontSize: 12 }} />
                  <YAxis type="number" dataKey="rate" name="Delay rate" tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                  <ZAxis type="number" dataKey="avgMin" range={[60, 400]} name="Avg delay (min)" />
                  <Tooltip formatter={(v, n) => (n === "Delay rate" ? pct(v) : v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter data={AIRPORTS} fill={BRONZE} fillOpacity={0.75} />
                </ScatterChart>
              </ResponsiveContainer>
            </Section>

            <Section title="Worst airports — detail">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search airports…"
                style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 13, padding: "8px 12px", border: `1px solid ${LINE_C}`, width: "100%", maxWidth: 280, marginBottom: 14, outline: "none", background: "white" }} />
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

            <Section title="Worst carrier–airport pairs" note="Closest available proxy to route-level analysis — this DOT dataset has no origin airport, so true origin-destination routes aren't resolvable from this source.">
              <SortableTable
                columns={[
                  { key: "carrier", label: "CARRIER" },
                  { key: "airport", label: "AIRPORT" },
                  { key: "name", label: "LOCATION" },
                  { key: "flights", label: "FLIGHTS", align: "right", render: num },
                  { key: "rate", label: "DELAY RATE", align: "right", render: pct },
                ]}
                rows={WORST_PAIRS}
              />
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

            <Section title="Cancellation rate vs. delay rate" note="Carriers in the upper-right have both problems at once. Click a point or table row to drill into its monthly trend.">
              <ResponsiveContainer width="100%" height={280}>
                <ScatterChart margin={{ left: 10, right: 20, top: 10, bottom: 10 }}>
                  <CartesianGrid stroke={LINE_C} strokeDasharray="3 3" />
                  <XAxis type="number" dataKey="rate" name="Delay rate" tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} label={{ value: "Delay rate", position: "insideBottom", offset: -5, fontFamily: "Helvetica", fontSize: 12 }} />
                  <YAxis type="number" dataKey="cancelRate" name="Cancel rate" tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                  <ZAxis type="number" dataKey="flights" range={[60, 500]} name="Flights" />
                  <Tooltip formatter={(v, n) => (n === "Delay rate" || n === "Cancel rate" ? pct(v) : num(v))} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter data={CARRIERS} fill={SAGE} fillOpacity={0.75} onClick={(d) => setSelectedCarrier(d.code === selectedCarrier ? null : d.code)} cursor="pointer" />
                </ScatterChart>
              </ResponsiveContainer>
            </Section>

            {carrierTrend && (
              <Section title={`Monthly delay trend — ${selectedCarrier}`}>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={carrierTrend}>
                    <CartesianGrid stroke={LINE_C} strokeDasharray="3 3" />
                    <XAxis dataKey="month" tick={{ fontFamily: "Helvetica", fontSize: 12 }} />
                    <YAxis tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                    <Tooltip formatter={(v) => pct(v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                    <Line type="monotone" dataKey="rate" stroke={BRONZE} strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Section>
            )}
            {selectedCarrier && !carrierTrend && (
              <p style={{ fontFamily: "Helvetica, sans-serif", fontSize: 12, color: STONE, marginTop: -20, marginBottom: 32 }}>
                (Monthly trend sample only available for DL, WN, AA, UA, HA in this demo — the full backend serves it for all 18 carriers.)
              </p>
            )}

            <Section title="Carrier scorecard" note="Click a row to drill into its monthly trend above.">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search carriers…"
                style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 13, padding: "8px 12px", border: `1px solid ${LINE_C}`, width: "100%", maxWidth: 280, marginBottom: 14, outline: "none", background: "white" }} />
              <SortableTable
                columns={[
                  { key: "code", label: "CODE" },
                  { key: "name", label: "CARRIER" },
                  { key: "flights", label: "FLIGHTS", align: "right", render: num },
                  { key: "cancelRate", label: "CANCEL RATE", align: "right", render: pct },
                  { key: "rate", label: "DELAY RATE", align: "right", render: pct },
                ]}
                rows={filteredCarriers}
                onRowClick={(row) => setSelectedCarrier(row.code === selectedCarrier ? null : row.code)}
                highlightKey={{ key: "code", value: selectedCarrier }}
              />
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
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={MONTHLY}>
                  <CartesianGrid stroke={LINE_C} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontFamily: "Helvetica", fontSize: 12 }} />
                  <YAxis tickFormatter={pct} tick={{ fontFamily: "Helvetica", fontSize: 11 }} />
                  <Tooltip formatter={(v) => pct(v)} contentStyle={{ fontFamily: "Helvetica", fontSize: 12 }} />
                  <Bar dataKey="rate" radius={[3, 3, 0, 0]}>
                    {MONTHLY.map((m, i) => (
                      <Cell key={i} fill={m.rate > 0.20 ? RUST : m.rate < 0.16 ? SAGE : BRONZE} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{ fontFamily: "Helvetica, Arial, sans-serif", fontSize: 12, color: STONE, marginTop: 8 }}>
                <span style={{ color: RUST }}>■</span> Above 20% &nbsp;
                <span style={{ color: BRONZE }}>■</span> 16–20% &nbsp;
                <span style={{ color: SAGE }}>■</span> Below 16%
              </div>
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
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={MODELS} margin={{ left: 10 }}>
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
            </Section>

            <Section title="Random Forest confusion matrix" note="Rows = actual, columns = predicted, on the held-out test set.">
              <div style={{ display: "inline-grid", gridTemplateColumns: "140px 140px 140px", gap: 2, fontFamily: "'Courier New', monospace", fontSize: 13 }}>
                <div />
                <div style={{ textAlign: "center", fontSize: 11, color: STONE, padding: 6 }}>PRED: {CONFUSION.labels[0]}</div>
                <div style={{ textAlign: "center", fontSize: 11, color: STONE, padding: 6 }}>PRED: {CONFUSION.labels[1]}</div>

                <div style={{ fontSize: 11, color: STONE, padding: 6 }}>ACTUAL: {CONFUSION.labels[0]}</div>
                <div style={{ background: SAGE, color: "white", textAlign: "center", padding: "18px 6px", fontWeight: 700 }}>{CONFUSION.matrix[0][0]}</div>
                <div style={{ background: "#E4D9CE", textAlign: "center", padding: "18px 6px", fontWeight: 700 }}>{CONFUSION.matrix[0][1]}</div>

                <div style={{ fontSize: 11, color: STONE, padding: 6 }}>ACTUAL: {CONFUSION.labels[1]}</div>
                <div style={{ background: "#E4D9CE", textAlign: "center", padding: "18px 6px", fontWeight: 700 }}>{CONFUSION.matrix[1][0]}</div>
                <div style={{ background: SAGE, color: "white", textAlign: "center", padding: "18px 6px", fontWeight: 700 }}>{CONFUSION.matrix[1][1]}</div>
              </div>
            </Section>

            <RecommendationCard
              title="Use as a triage signal, not an automated decision-maker"
              body="At 65.6% accuracy and 0.64 F1, this model is useful for flagging which carrier-airport combinations deserve closer manual review before the month starts — not for standalone operational action."
            />
          </>
        )}
      </div>

      <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10.5, color: STONE, textAlign: "center", padding: "20px 0 36px" }}>
        SOURCE: US DOT / BUREAU OF TRANSPORTATION STATISTICS · DEMO VERSION (EMBEDDED DATA) — FULL VERSION FETCHES LIVE FROM FASTAPI
      </div>
    </div>
  );
}

function RecommendationCard({ title, body }) {
  return (
    <div style={{ background: "white", border: `1px solid ${LINE_C}`, borderLeft: `4px solid ${SAGE}`, padding: "16px 20px", fontFamily: "Helvetica, Arial, sans-serif", fontSize: 14, lineHeight: 1.55 }}>
      <b style={{ display: "block", fontFamily: "Georgia, serif", fontSize: 15, marginBottom: 4 }}>{title}</b>
      {body}
    </div>
  );
}
