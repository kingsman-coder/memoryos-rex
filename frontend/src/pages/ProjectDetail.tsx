import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../lib/api";

const projectData = {
  name: "Project Alpha",
  status: "active" as const,
  apiKey: "sk-mem-a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
  stats: [
    { label: "Memories", value: "4,521", icon: "memory", color: "text-primary" },
    { label: "Tokens Saved", value: "1.2B", icon: "compress", color: "text-secondary" },
    { label: "Compression Ratio", value: "89.3%", icon: "speed", color: "text-tertiary" },
    { label: "Avg Retrieval Time", value: "23ms", icon: "timer", color: "text-primary" },
  ],
};

const recentMemories = [
  { content: "User prefers dark mode interfaces and has experience with React, TypeScript, and Node.js. Works at a mid-size SaaS company.", timestamp: "2 minutes ago", tags: ["preference", "technical-profile"] },
  { content: "Last conversation discussed migrating from REST to GraphQL. User was interested in Apollo Client federation approach.", timestamp: "15 minutes ago", tags: ["conversation", "architecture"] },
  { content: "Customer account ID: ENT-4521. Enterprise tier with custom SLA. Primary contact is Sarah from engineering.", timestamp: "1 hour ago", tags: ["account", "enterprise"] },
  { content: "User reported latency issues with memory retrieval on 2024-03-15. Issue was resolved by optimizing vector index.", timestamp: "3 hours ago", tags: ["support", "resolved"] },
  { content: "Project requires HIPAA compliance. All memory storage encrypted at rest with AES-256. Audit logs enabled.", timestamp: "6 hours ago", tags: ["compliance", "security"] },
];

const usageDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const usageValues = [320, 480, 290, 610, 520, 180, 420];

export default function ProjectDetail() {
  const [activeTab, setActiveTab] = useState<"overview" | "memories" | "settings">("overview");
  const [keyVisible, setKeyVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const maskedKey = `sk-mem-${"x".repeat(8)}...${"x".repeat(8)}`;
  const maxUsage = Math.max(...usageValues);

  useEffect(() => {
    api.get<typeof projectData>("/projects/current").catch(() => {});
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(projectData.apiKey).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = () => {
    api.post("/projects/current/api-key/regenerate", {}).catch(() => {});
  };

  const handleSaveSettings = () => {
    api.put("/projects/current", { name: projectData.name }).catch(() => {});
  };

  const handleArchive = () => {
    api.post("/projects/current/archive", {}).catch(() => {});
  };

  const tabs = [
    { key: "overview" as const, label: "Overview" },
    { key: "memories" as const, label: "Memories" },
    { key: "settings" as const, label: "Settings" },
  ];

  return (
    <Layout variant="dashboard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/projects" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-primary transition-colors mb-6">
          <span className="material-symbols-outlined text-lg">arrow_back</span>Back to Projects
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold font-[family-name:var(--font-headline)]">{projectData.name}</h1>
            <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${projectData.status === "active" ? "bg-green-500/10 text-green-400" : "bg-zinc-500/10 text-zinc-400"}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${projectData.status === "active" ? "bg-green-400" : "bg-zinc-400"}`} />
              {projectData.status === "active" ? "Active" : "Archived"}
            </span>
          </div>
          <button className="flex items-center gap-2 text-sm text-zinc-400 hover:text-on-surface transition-colors glass-card rounded-xl px-4 py-2">
            <span className="material-symbols-outlined text-lg">settings</span>Settings
          </button>
        </div>
        <div className="glass-card rounded-2xl p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold mb-2">API Key</p>
              <code className="text-sm font-mono text-on-surface bg-surface-container-low px-3 py-1.5 rounded-lg">{keyVisible ? projectData.apiKey : maskedKey}</code>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setKeyVisible(!keyVisible)} className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-on-surface transition-colors bg-surface-container rounded-lg px-3 py-2">
                <span className="material-symbols-outlined text-sm">{keyVisible ? "visibility_off" : "visibility"}</span>{keyVisible ? "Hide" : "Reveal"}
              </button>
              <button onClick={handleCopy} className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-on-surface transition-colors bg-surface-container rounded-lg px-3 py-2">
                <span className="material-symbols-outlined text-sm">{copied ? "check" : "content_copy"}</span>{copied ? "Copied" : "Copy"}
              </button>
              <button onClick={handleRegenerate} className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-on-surface transition-colors bg-surface-container rounded-lg px-3 py-2">
                <span className="material-symbols-outlined text-sm">autorenew</span>Regenerate
              </button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {projectData.stats.map((stat) => (
            <div key={stat.label} className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className={`material-symbols-outlined text-xl ${stat.color}`}>{stat.icon}</span>
                <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold">{stat.label}</p>
              </div>
              <p className="text-2xl font-bold font-[family-name:var(--font-headline)]">{stat.value}</p>
            </div>
          ))}
        </div>
        <div className="border-b border-outline-variant/20 mb-8">
          <div className="flex gap-6">
            {tabs.map((tab) => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`pb-3 text-sm font-medium transition-colors relative ${activeTab === tab.key ? "text-primary" : "text-zinc-500 hover:text-on-surface"}`}>
                {tab.label}
                {activeTab === tab.key && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />}
              </button>
            ))}
          </div>
        </div>
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h2 className="text-lg font-bold font-[family-name:var(--font-headline)] mb-4">Recent Memories</h2>
              <div className="glass-card rounded-2xl">
                {recentMemories.map((memory, index) => (
                  <div key={index} className={`p-4 ${index < recentMemories.length - 1 ? "border-b border-outline-variant/10" : ""}`}>
                    <p className="text-sm text-on-surface line-clamp-2 mb-2">{memory.content}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {memory.tags.map((tag) => (
                          <span key={tag} className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">{tag}</span>
                        ))}
                      </div>
                      <span className="text-xs text-zinc-500">{memory.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-lg font-bold font-[family-name:var(--font-headline)] mb-4">Usage Graph</h2>
              <div className="glass-card rounded-2xl p-6">
                <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold mb-6">API Calls — Last 7 Days</p>
                <div className="flex items-end justify-between gap-3 h-48">
                  {usageDays.map((day, index) => (
                    <div key={day} className="flex flex-col items-center gap-2 flex-1">
                      <span className="text-xs text-zinc-500 font-medium">{usageValues[index]}</span>
                      <div className="w-full rounded-lg bg-primary/20 relative overflow-hidden min-h-[8px]" style={{ height: `${(usageValues[index] / maxUsage) * 100}%` }}>
                        <div className="absolute inset-0 bg-gradient-to-t from-primary/40 to-primary/10" />
                      </div>
                      <span className="text-xs text-zinc-600">{day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === "memories" && (
          <div className="glass-card rounded-2xl">
            {recentMemories.map((memory, index) => (
              <div key={index} className={`p-5 ${index < recentMemories.length - 1 ? "border-b border-outline-variant/10" : ""}`}>
                <p className="text-sm text-on-surface mb-3">{memory.content}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {memory.tags.map((tag) => (
                      <span key={tag} className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">{tag}</span>
                    ))}
                  </div>
                  <span className="text-xs text-zinc-500">{memory.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        {activeTab === "settings" && (
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-lg font-bold font-[family-name:var(--font-headline)] mb-6">Project Settings</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-xs uppercase tracking-widest text-zinc-500 font-bold mb-2">Project Name</label>
                <input type="text" defaultValue={projectData.name} className="w-full max-w-md bg-surface-container border border-outline-variant/20 rounded-xl px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-zinc-500 font-bold mb-2">Description</label>
                <textarea defaultValue="Conversational AI assistant with persistent memory for enterprise customer interactions and support workflows." rows={3} className="w-full max-w-md bg-surface-container border border-outline-variant/20 rounded-xl px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition resize-none" />
              </div>
              <div className="flex items-center justify-between max-w-md">
                <div>
                  <p className="text-sm font-medium text-on-surface">Archive Project</p>
                  <p className="text-xs text-zinc-500 mt-0.5">Disable all API access and archive memories</p>
                </div>
                <button onClick={handleArchive} className="text-xs font-medium text-error bg-error/10 hover:bg-error/20 px-4 py-2 rounded-lg transition-colors">Archive</button>
              </div>
              <div className="pt-4 border-t border-outline-variant/10 max-w-md">
                <button onClick={handleSaveSettings} className="pulse-gradient text-on-primary font-semibold px-6 py-2.5 rounded-xl text-sm hover:opacity-90 transition-opacity">Save Changes</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
