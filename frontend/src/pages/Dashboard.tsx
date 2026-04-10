import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../lib/api";

interface OverviewData {
  totalProjects: number;
  totalMemories: number;
  totalApiCalls: number;
  recentUsage: { type: string; count: number; createdAt: string }[];
}

interface UserData { name: string; }

const quickActions = [
  { icon: "add_circle", label: "New Project", color: "text-primary" },
  { icon: "save", label: "Store Memory", color: "text-secondary" },
  { icon: "vpn_key", label: "Generate API Key", color: "text-tertiary" },
  { icon: "analytics", label: "View Analytics", color: "text-primary" },
];

export default function Dashboard() {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const [overviewRes, userRes] = await Promise.all([
          api.get<OverviewData>("/analytics/overview"),
          api.get<UserData>("/auth/me"),
        ]);
        setOverview(overviewRes);
        setUser(userRes);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <Layout variant="dashboard">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-surface-container-high rounded w-48" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => <div key={i} className="glass-card rounded-2xl p-6 h-32" />)}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout variant="dashboard">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-error/10 border border-error/30 rounded-xl px-4 py-3 text-error text-sm">{error}</div>
        </div>
      </Layout>
    );
  }

  const stats = [
    { label: "Total Memories", value: overview?.totalMemories?.toLocaleString() ?? "0", icon: "neurology", color: "text-primary" },
    { label: "API Calls", value: overview?.totalApiCalls?.toLocaleString() ?? "0", icon: "api", color: "text-tertiary" },
    { label: "Active Projects", value: overview?.totalProjects?.toLocaleString() ?? "0", icon: "folder_open", color: "text-primary" },
  ];

  const recentUsage = overview?.recentUsage ?? [];

  return (
    <Layout variant="dashboard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-[family-name:var(--font-headline)]">Dashboard</h1>
          <p className="text-on-surface-variant mt-1">Welcome back, {user?.name ?? "User"}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat) => (
            <div key={stat.label} className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3">
                <span className={`material-symbols-outlined text-2xl ${stat.color}`}>{stat.icon}</span>
              </div>
              <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold mb-1">{stat.label}</p>
              <p className="text-3xl font-bold font-[family-name:var(--font-headline)]">{stat.value}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold font-[family-name:var(--font-headline)]">Recent Activity</h2>
            </div>
            <div className="glass-card rounded-2xl">
              {recentUsage.length === 0 && <div className="p-6 text-center text-on-surface-variant text-sm">No recent activity</div>}
              {recentUsage.slice(0, 5).map((activity, index) => (
                <div key={index} className={`flex items-center gap-4 p-4 ${index < Math.min(recentUsage.length, 5) - 1 ? "border-b border-outline-variant/10" : ""}`}>
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-lg text-primary">memory</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-on-surface truncate">{activity.type} ({activity.count})</p>
                    <p className="text-zinc-500 text-xs mt-0.5">{new Date(activity.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold font-[family-name:var(--font-headline)] mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action) => (
                <div key={action.label} className="glass-card rounded-2xl p-4 text-center hover:bg-surface-container-highest cursor-pointer transition-colors">
                  <span className={`material-symbols-outlined text-3xl ${action.color} mb-2`}>{action.icon}</span>
                  <p className="text-sm font-medium text-on-surface">{action.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
