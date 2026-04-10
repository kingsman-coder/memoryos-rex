import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../lib/api";

interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  _count?: { memories: number };
  updatedAt: string;
}

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "ACTIVE" | "PAUSED">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<{ data: Project[] }>("/projects")
      .then((res) => setProjects(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load projects"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = projects.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || (p.description || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || p.status === filter;
    return matchSearch && matchFilter;
  });

  if (loading) {
    return (
      <Layout variant="dashboard">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-surface-container-high rounded w-48" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => <div key={i} className="glass-card rounded-2xl p-6 h-48" />)}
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

  return (
    <Layout variant="dashboard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <h1 className="text-3xl font-bold font-[family-name:var(--font-headline)]">Projects</h1>
          <button className="pulse-gradient text-on-primary font-semibold px-6 py-2.5 rounded-xl text-sm hover:opacity-90 transition-opacity">
            <span className="flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">add</span>
              Create New Project
            </span>
          </button>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-xl">search</span>
            <input type="text" placeholder="Search projects..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-surface-container border border-outline-variant/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-on-surface placeholder:text-zinc-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition" />
          </div>
          <select value={filter} onChange={(e) => setFilter(e.target.value as "all" | "ACTIVE" | "PAUSED")} className="bg-surface-container border border-outline-variant/20 rounded-xl px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition appearance-none cursor-pointer min-w-[140px]">
            <option value="all">All</option>
            <option value="ACTIVE">Active</option>
            <option value="PAUSED">Paused</option>
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <Link key={project.id} to={`/projects/${project.id}`} className="glass-card rounded-2xl p-6 hover:bg-surface-container-highest transition-colors group block">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-bold font-[family-name:var(--font-headline)] group-hover:text-primary transition-colors">{project.name}</h3>
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ml-2 ${project.status === "ACTIVE" ? "bg-green-500/10 text-green-400" : "bg-zinc-500/10 text-zinc-400"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${project.status === "ACTIVE" ? "bg-green-400" : "bg-zinc-400"}`} />
                  {project.status === "ACTIVE" ? "Active" : "Paused"}
                </span>
              </div>
              <p className="text-on-surface-variant text-sm line-clamp-2 mb-4">{project.description}</p>
              <div className="flex items-center gap-4 text-xs text-zinc-500">
                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">memory</span>{project._count?.memories ?? 0} memories</span>
                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">schedule</span>{new Date(project.updatedAt).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <span className="material-symbols-outlined text-5xl text-zinc-600 mb-4">folder_off</span>
            <p className="text-zinc-500 text-lg">No projects found</p>
            <p className="text-zinc-600 text-sm mt-1">Try adjusting your search or filter</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
