import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { mbtiData } from "./data/mbti-data";
import { MBTIRecord, MetricKey, SortDir, ViewMetric } from "./lib/types";
import { cn } from "./lib/utils";

type Filters = {
  ie: "all" | "I" | "E";
  ns: "all" | "N" | "S";
  tf: "all" | "T" | "F";
  jp: "all" | "J" | "P";
  temperament: "all" | "NT" | "NF" | "SJ" | "SP";
};

const metricToColumn: Record<ViewMetric, MetricKey> = {
  population: "popularity_pct",
  career: "career_success_score",
  relationships: "relationship_satisfaction_score",
};

const confidenceLabel = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
};

const traitColors: Record<string, string> = {
  I: "chip-i",
  E: "chip-e",
  N: "chip-n",
  S: "chip-s",
  T: "chip-t",
  F: "chip-f",
  J: "chip-j",
  P: "chip-p",
};

const parseSearch = (): {
  filters: Filters;
  sortKey: MetricKey;
  sortDir: SortDir;
  viewMetric: ViewMetric;
  selectedType: string;
  pins: string[];
} => {
  const query = new URLSearchParams(window.location.search);
  const getIn = <T extends string>(value: string | null, accepted: T[], fallback: T): T =>
    value && accepted.includes(value as T) ? (value as T) : fallback;

  return {
    filters: {
      ie: getIn(query.get("ie"), ["all", "I", "E"], "all"),
      ns: getIn(query.get("ns"), ["all", "N", "S"], "all"),
      tf: getIn(query.get("tf"), ["all", "T", "F"], "all"),
      jp: getIn(query.get("jp"), ["all", "J", "P"], "all"),
      temperament: getIn(query.get("temperament"), ["all", "NT", "NF", "SJ", "SP"], "all"),
    },
    sortKey: getIn(
      query.get("sort"),
      ["popularity_pct", "career_success_score", "relationship_satisfaction_score"],
      "popularity_pct",
    ),
    sortDir: getIn(query.get("dir"), ["asc", "desc"], "desc"),
    viewMetric: getIn(query.get("view"), ["population", "career", "relationships"], "population"),
    selectedType: getIn(
      query.get("selected"),
      mbtiData.map((item) => item.type),
      "INFJ",
    ),
    pins: (query.get("pins") ?? "")
      .split(",")
      .filter(Boolean)
      .filter((value, index, arr) => arr.indexOf(value) === index)
      .slice(0, 4),
  };
};

const App = () => {
  const initial = parseSearch();
  const [filters, setFilters] = useState<Filters>(initial.filters);
  const [sortKey, setSortKey] = useState<MetricKey>(initial.sortKey);
  const [sortDir, setSortDir] = useState<SortDir>(initial.sortDir);
  const [viewMetric, setViewMetric] = useState<ViewMetric>(initial.viewMetric);
  const [selectedType, setSelectedType] = useState<string>(initial.selectedType);
  const [pins, setPins] = useState<string[]>(initial.pins);

  const filtered = useMemo(() => {
    return mbtiData.filter((item) => {
      if (filters.ie !== "all" && item.dichotomy.ie !== filters.ie) return false;
      if (filters.ns !== "all" && item.dichotomy.ns !== filters.ns) return false;
      if (filters.tf !== "all" && item.dichotomy.tf !== filters.tf) return false;
      if (filters.jp !== "all" && item.dichotomy.jp !== filters.jp) return false;
      if (filters.temperament !== "all" && item.temperament !== filters.temperament) return false;
      return true;
    });
  }, [filters]);

  const sorted = useMemo(() => {
    const clone = [...filtered];
    clone.sort((a, b) => {
      const left = a[sortKey];
      const right = b[sortKey];
      return sortDir === "asc" ? left - right : right - left;
    });
    return clone;
  }, [filtered, sortDir, sortKey]);

  const selected = useMemo(
    () => mbtiData.find((item) => item.type === selectedType) ?? mbtiData[0],
    [selectedType],
  );

  const compareRows = useMemo(() => {
    return pins
      .map((code) => mbtiData.find((item) => item.type === code))
      .filter(Boolean) as MBTIRecord[];
  }, [pins]);

  const persistToUrl = (
    nextFilters = filters,
    nextSort = sortKey,
    nextDir = sortDir,
    nextView = viewMetric,
    nextSelected = selectedType,
    nextPins = pins,
  ) => {
    const params = new URLSearchParams();
    params.set("ie", nextFilters.ie);
    params.set("ns", nextFilters.ns);
    params.set("tf", nextFilters.tf);
    params.set("jp", nextFilters.jp);
    params.set("temperament", nextFilters.temperament);
    params.set("sort", nextSort);
    params.set("dir", nextDir);
    params.set("view", nextView);
    params.set("selected", nextSelected);
    if (nextPins.length > 0) {
      params.set("pins", nextPins.join(","));
    }
    window.history.replaceState({}, "", `?${params.toString()}`);
  };

  const onSort = (column: MetricKey) => {
    const nextDir = sortKey === column && sortDir === "desc" ? "asc" : "desc";
    setSortKey(column);
    setSortDir(nextDir);
    persistToUrl(filters, column, nextDir, viewMetric, selectedType, pins);
  };

  const onTogglePin = (type: string) => {
    const exists = pins.includes(type);
    const nextPins = exists ? pins.filter((code) => code !== type) : [...pins, type].slice(0, 4);
    setPins(nextPins);
    persistToUrl(filters, sortKey, sortDir, viewMetric, selectedType, nextPins);
  };

  const onSelectType = (type: string) => {
    setSelectedType(type);
    persistToUrl(filters, sortKey, sortDir, viewMetric, type, pins);
  };

  const onMetricChange = (nextView: ViewMetric) => {
    const nextSort = metricToColumn[nextView];
    setViewMetric(nextView);
    setSortKey(nextSort);
    setSortDir("desc");
    persistToUrl(filters, nextSort, "desc", nextView, selectedType, pins);
  };

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    const nextFilters = { ...filters, [key]: value };
    setFilters(nextFilters);
    persistToUrl(nextFilters, sortKey, sortDir, viewMetric, selectedType, pins);
  };

  const splitCounts = {
    I: sorted.filter((r) => r.dichotomy.ie === "I").length,
    E: sorted.filter((r) => r.dichotomy.ie === "E").length,
  };

  return (
    <div className="page">
      <header className="top">
        <h1>MBTI Type Comparison Dashboard</h1>
        <p>
          Population is shown as sample distribution estimates. Career and relationship metrics are
          indicative survey/study composites with confidence labels.
        </p>
      </header>

      <section className="controls card">
        <div className="metric-toggle">
          {(["population", "career", "relationships"] as ViewMetric[]).map((metric) => (
            <button
              key={metric}
              onClick={() => onMetricChange(metric)}
              className={cn("btn", viewMetric === metric && "btn-active")}
            >
              {metric === "population"
                ? "Population"
                : metric === "career"
                  ? "Career"
                  : "Relationships"}
            </button>
          ))}
        </div>
        <div className="split-note">
          Introvert / Extrovert split in current result: <strong>I {splitCounts.I}</strong> /{" "}
          <strong>E {splitCounts.E}</strong>
        </div>
      </section>

      <section className="layout">
        <aside className="filters card">
          <h3>Filter Rail</h3>
          <FilterGroup
            title="Introvert / Extrovert"
            value={filters.ie}
            options={["all", "I", "E"]}
            onChange={(value) => updateFilter("ie", value as Filters["ie"])}
          />
          <FilterGroup
            title="Sensing / Intuition"
            value={filters.ns}
            options={["all", "S", "N"]}
            onChange={(value) => updateFilter("ns", value as Filters["ns"])}
          />
          <FilterGroup
            title="Thinking / Feeling"
            value={filters.tf}
            options={["all", "T", "F"]}
            onChange={(value) => updateFilter("tf", value as Filters["tf"])}
          />
          <FilterGroup
            title="Judging / Perceiving"
            value={filters.jp}
            options={["all", "J", "P"]}
            onChange={(value) => updateFilter("jp", value as Filters["jp"])}
          />
          <FilterGroup
            title="Temperament"
            value={filters.temperament}
            options={["all", "NT", "NF", "SJ", "SP"]}
            onChange={(value) => updateFilter("temperament", value as Filters["temperament"])}
          />
        </aside>

        <main className="main">
          <section className="card">
            <h3>Ranking Table</h3>
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th onClick={() => onSort("popularity_pct")} className="sortable">
                    Popularity %
                  </th>
                  <th onClick={() => onSort("career_success_score")} className="sortable">
                    Career Score
                  </th>
                  <th onClick={() => onSort("relationship_satisfaction_score")} className="sortable">
                    Relationship Score
                  </th>
                  <th>Confidence</th>
                  <th>Compare</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((row) => (
                  <tr
                    key={row.type}
                    onClick={() => onSelectType(row.type)}
                    className={cn(selected.type === row.type && "row-selected")}
                    title={row.source_note}
                  >
                    <td>
                      <div className="type-cell">
                        <strong>{row.type}</strong>
                        <div className="chips">
                          {row.type.split("").map((char) => (
                            <button
                              key={`${row.type}-${char}`}
                              className={cn("chip", traitColors[char])}
                              onClick={(event) => {
                                event.stopPropagation();
                                if (char === "I" || char === "E") updateFilter("ie", char);
                                if (char === "N" || char === "S") updateFilter("ns", char);
                                if (char === "T" || char === "F") updateFilter("tf", char);
                                if (char === "J" || char === "P") updateFilter("jp", char);
                              }}
                              title={`Filter by ${char}`}
                            >
                              {char}
                            </button>
                          ))}
                          <span className="badge">{row.temperament}</span>
                        </div>
                      </div>
                    </td>
                    <td>{row.popularity_pct.toFixed(1)}</td>
                    <td>{row.career_success_score}</td>
                    <td>{row.relationship_satisfaction_score}</td>
                    <td>
                      <span className={cn("confidence", row.confidence)}>{confidenceLabel[row.confidence]}</span>
                    </td>
                    <td>
                      <button
                        className={cn("btn", pins.includes(row.type) && "btn-active")}
                        onClick={(event) => {
                          event.stopPropagation();
                          onTogglePin(row.type);
                        }}
                        title="Pin type for side-by-side comparison"
                      >
                        {pins.includes(row.type) ? "Pinned" : "Pin"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="grid-2">
            <article className="card">
              <h3>Type Detail</h3>
              <p className="muted">
                Selected: <strong>{selected.type}</strong>
              </p>
              <div className="chips">
                <span className={cn("chip", traitColors[selected.dichotomy.ie])}>{selected.dichotomy.ie}</span>
                <span className={cn("chip", traitColors[selected.dichotomy.ns])}>{selected.dichotomy.ns}</span>
                <span className={cn("chip", traitColors[selected.dichotomy.tf])}>{selected.dichotomy.tf}</span>
                <span className={cn("chip", traitColors[selected.dichotomy.jp])}>{selected.dichotomy.jp}</span>
                <span className="badge">{selected.temperament}</span>
              </div>
              <div className="evidence-grid">
                <EvidenceCard
                  title="Population estimate"
                  value={`${selected.popularity_pct.toFixed(1)}%`}
                  tooltip="Population survey sample distribution. Not a universal constant."
                />
                <EvidenceCard
                  title="Career alignment score"
                  value={`${selected.career_success_score}/100`}
                  tooltip="Career self-report aggregate and domain-specific outcome proxies."
                />
                <EvidenceCard
                  title="Relationship score"
                  value={`${selected.relationship_satisfaction_score}/100`}
                  tooltip="Relationship study/survey composites. Temperament evidence is stronger than type-level evidence."
                />
                <EvidenceCard
                  title="Source note"
                  value={selected.source_note}
                  tooltip="Metric interpretation and study quality context."
                />
              </div>
            </article>

            <article className="card">
              <h3>Comparison Mode (max 4)</h3>
              {compareRows.length === 0 ? (
                <p className="muted">Pin up to 4 types from the table to compare side-by-side.</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={compareRows}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="type" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="career_success_score" name="Career Score" fill="#8884d8" />
                    <Bar
                      dataKey="relationship_satisfaction_score"
                      name="Relationship Score"
                      fill="#82ca9d"
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </article>
          </section>
        </main>
      </section>
    </div>
  );
};

const FilterGroup = ({
  title,
  value,
  options,
  onChange,
}: {
  title: string;
  value: string;
  options: string[];
  onChange: (next: string) => void;
}) => (
  <div className="filter-group">
    <h4>{title}</h4>
    <div className="chips">
      {options.map((option) => (
        <button
          key={option}
          onClick={() => onChange(option)}
          className={cn("btn", value === option && "btn-active")}
        >
          {option === "all" ? "All" : option}
        </button>
      ))}
    </div>
  </div>
);

const EvidenceCard = ({ title, value, tooltip }: { title: string; value: string; tooltip: string }) => (
  <div className="evidence-card" title={tooltip}>
    <div className="muted">{title}</div>
    <div>{value}</div>
  </div>
);

export default App;
