import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import api from "../lib/api";

interface OverviewData {
  totalProjects: number;
  totalMemories: number;
  totalApiCalls: number;
  recentUsage: { type: string; count: number; createdAt: string }[];
}

interface UsageSummary { type: string; _sum: { count: number }; }

const dateRanges = ["7D", "30D", "90D", "1Y"] as const;
type DateRange = (typeof dateRanges)[number];

export default function Analytics() {
  const [activeRange, setActiveRange] = useState<DateRange>("7D");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [summary, setSummary] = useState<UsageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const [overviewRes, summaryRes] = await Promise.all([
          api.get<OverviewData>("/analytics/overview"),
          api.get<UsageSummary[]>("/analytics/usage/summary"),
        ]);
        setOverview(overviewRes);
        setSummary(summaryRes);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load analytics");
      } finally { setLoading(false); }
    }
    fetchData();
  }, []);

  if (loading) {
    return (<Layout variant="dashboard"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"><div className="animate-pulse space-y-6"><div className="h-8 bg-surface-container-high rounded w-64" /><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{[1, 2, 3].map((i) => <div key={i} className="glass-card rounded-2xl p-6 h-32" />)}</div></div></div></Layout>);
  }

  if (error) {
    return (<Layout variant="dashboard"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"><div className="bg-error/10 border border-error/30 rounded-xl px-4 py-3 text-error text-sm">{error}</div></div></Layout>);
  }

  const stats = [
    { label: "Total API Calls", value: overview?.totalApiCalls?.toLocaleString() ?? "0", icon: "api", color: "text-primary" },
    { label: "Total Memories", value: overview?.totalMemories?.toLocaleString() ?? "0", icon: "neurology", color: "text-secondary" },
    { label: "Active Projects", value: overview?.totalProjects?.toLocaleString() ?? "0", icon: "folder_open", color: "text-tertiary" },
  ];

  const totalUsage = summary.reduce((acc, s) => acc + (s._sum?.count ?? 0), 0);
  const colors = ["bg-primary", "bg-secondary", "bg-tertiary", "bg-primary"];

  return (
    <Layout variant="dashboard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold font-[family-name:var(--font-headline)]">Analytics &amp; Usage</h1>
            <p className="text-on-surface-variant mt-1">Monitor your API performance and resource consumption</p>
          </div>
          <div className="flex items-center gap-1 bg-surface-container rounded-xl p-1">
            {dateRanges.map((range) => (
              <button key={range} onClick={() => setActiveRange(range)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeRange === range ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"}`}>{range}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat) => (
            <div key={stat.label} className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3"><span className={`material-symbols-outlined text-2xl ${stat.color}`}>{stat.icon}</span></div>
              <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold mb-1">{stat.label}</p>
              <p className="text-3xl font-bold font-[family-name:var(--font-headline)]">{stat.value}</p>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <h2 className="text-xl font-bold font-[family-name:var(--font-headline)] mb-4">Usage by Type</h2>
          <div className="glass-card rounded-2xl p-6">
            <div className="space-y-5">
              {summary.map((s, i) => {
                const count = s._sum?.count ?? 0;
                const percent = totalUsage > 0 ? Math.round((count / totalUsage) * 100) : 0;
                return (
                  <div key={s.type}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm text-on-surface font-medium">{s.type}</span>
                      <span className="text-sm text-on-surface-variant font-medium">{count.toLocaleString()} ({percent}%)</span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden">
                      <div className={`h-full ${colors[i % colors.length]} rounded-full transition-all duration-700`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
              {summary.length === 0 && <p className="text-center text-on-surface-variant text-sm py-4">No usage data yet</p>}
            </div>
          </div>
        </div>
        <div className="mt-8">
          <h2 className="text-xl font-bold font-[family-name:var(--font-headline)] mb-4">Recent Activity</h2>
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-outline-variant/10">
                    <th className="text-left text-xs uppercase tracking-widest text-zinc-500 font-bold px-6 py-4">Type</th>
                    <th className="text-right text-xs uppercase tracking-widest text-zinc-500 font-bold px-6 py-4">Count</th>
                    <th className="text-right text-xs uppercase tracking-widest text-zinc-500 font-bold px-6 py-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview?.recentUsage ?? []).slice(0, 10).map((row, index) => (
                    <tr key={index} className="hover:bg-surface-container-high/50 transition-colors border-b border-outline-variant/10 last:border-0">
                      <td className="px-6 py-4 text-sm text-on-surface font-medium">{row.type}</td>
                      <td className="text-right px-6 py-4 text-sm text-on-surface tabular-nums">{row.count}</td>
                      <td className="text-right px-6 py-4 text-sm text-on-surface-variant tabular-nums">{new Date(row.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
