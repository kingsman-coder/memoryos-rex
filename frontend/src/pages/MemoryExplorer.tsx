import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import api from "../lib/api";

type MemoryType = "TEXT" | "CONVERSATION" | "DOCUMENT" | "CODE" | "IMAGE" | "EMBEDDING";

interface Memory {
  id: string;
  type: MemoryType;
  content: string;
  tags: string[];
  compressed: boolean;
  compressedContent: string | null;
  createdAt: string;
  project?: { name: string };
}

const memoryTypes: MemoryType[] = ["TEXT", "CONVERSATION", "DOCUMENT", "CODE", "IMAGE", "EMBEDDING"];

const typeBadgeStyles: Record<string, string> = {
  TEXT: "bg-primary/15 text-primary",
  CONVERSATION: "bg-secondary/15 text-secondary",
  DOCUMENT: "bg-tertiary/15 text-tertiary",
  CODE: "bg-primary/15 text-primary-fixed-dim",
  IMAGE: "bg-surface-container-highest text-on-surface-variant",
  EMBEDDING: "bg-surface-container-highest text-on-surface-variant",
};

const typeIcons: Record<string, string> = {
  TEXT: "description",
  CONVERSATION: "chat",
  DOCUMENT: "article",
  CODE: "code",
  IMAGE: "image",
  EMBEDDING: "hub",
};

export default function MemoryExplorer() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<MemoryType[]>([]);
  const [sortBy, setSortBy] = useState("Relevance");
  const [expandedMemory, setExpandedMemory] = useState<string | null>(null);

  useEffect(() => {
    api.get<{ data: Memory[] }>("/memories")
      .then((res) => setMemories(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load memories"))
      .finally(() => setLoading(false));
  }, []);

  const toggleType = (type: MemoryType) => {
    setSelectedTypes((prev) => prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]);
  };

  const clearFilters = () => { setSelectedTypes([]); setSearchQuery(""); };

  const filteredMemories = memories.filter((memory) => {
    if (selectedTypes.length > 0 && !selectedTypes.includes(memory.type)) return false;
    if (searchQuery && !memory.content.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const hasActiveFilters = selectedTypes.length > 0 || searchQuery.length > 0;

  if (loading) {
    return (
      <Layout variant="dashboard">
        <div className="px-6 lg:px-10 py-8 max-w-[1600px] mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-surface-container-high rounded w-64" />
            <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="glass-card rounded-2xl h-32" />)}</div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout variant="dashboard">
        <div className="px-6 lg:px-10 py-8 max-w-[1600px] mx-auto">
          <div className="bg-error/10 border border-error/30 rounded-xl px-4 py-3 text-error text-sm">{error}</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout variant="dashboard">
      <div className="px-6 lg:px-10 py-8 max-w-[1600px] mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-[family-name:var(--font-headline)] text-on-surface mb-6">Memory Explorer</h1>
          <div className="relative max-w-2xl">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl">search</span>
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search memories by content, project, or keywords..." className="w-full bg-surface-container border border-outline-variant/30 rounded-2xl pl-12 pr-4 py-4 text-on-surface text-sm placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-colors" />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60 hover:text-on-surface-variant transition-colors">
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            )}
          </div>
        </div>
        <div className="flex gap-6">
          <aside className="w-72 shrink-0 hidden lg:block">
            <div className="glass-card rounded-2xl p-4 sticky top-24 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-on-surface uppercase tracking-wider">Filters</h2>
                <span className="material-symbols-outlined text-on-surface-variant text-lg">filter_list</span>
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-3 uppercase tracking-wider">Memory Type</label>
                <div className="space-y-2">
                  {memoryTypes.map((type) => (
                    <label key={type} onClick={() => toggleType(type)} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-4 h-4 rounded border transition-colors flex items-center justify-center ${selectedTypes.includes(type) ? "bg-primary border-primary" : "border-outline-variant/50 group-hover:border-outline"}`}>
                        {selectedTypes.includes(type) && <span className="material-symbols-outlined text-on-primary text-xs font-bold">check</span>}
                      </div>
                      <span className="text-sm text-on-surface-variant group-hover:text-on-surface transition-colors">{type}</span>
                    </label>
                  ))}
                </div>
              </div>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="w-full py-2 rounded-xl text-sm font-medium text-on-surface-variant border border-outline-variant/30 hover:border-outline-variant hover:text-on-surface transition-colors">Clear Filters</button>
              )}
            </div>
          </aside>
          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-5">
              <p className="text-sm text-on-surface-variant">Showing <span className="text-on-surface font-semibold">{filteredMemories.length}</span> {filteredMemories.length === 1 ? "memory" : "memories"}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-on-surface-variant">Sort by:</span>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-surface-container-low border border-outline-variant/30 rounded-lg px-3 py-1.5 text-on-surface text-xs focus:outline-none focus:border-primary/50 transition-colors appearance-none cursor-pointer">
                  <option>Relevance</option><option>Newest</option><option>Oldest</option>
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-4">
              {filteredMemories.map((memory) => (
                <div key={memory.id} className="glass-card rounded-2xl p-6 hover:border-primary/20 transition-colors">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${typeBadgeStyles[memory.type] || "bg-surface-container-highest text-on-surface-variant"}`}>
                      <span className="material-symbols-outlined text-sm">{typeIcons[memory.type] || "memory"}</span>{memory.type}
                    </div>
                    <span className="text-xs text-on-surface-variant/50 ml-auto">{new Date(memory.createdAt).toLocaleString()}</span>
                  </div>
                  <p className={`text-sm text-on-surface leading-relaxed mb-4 ${expandedMemory === memory.id ? "" : "line-clamp-3"}`}>{memory.content}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-wrap">
                      {(memory.tags || []).map((tag) => (
                        <span key={tag} className="bg-surface-container-high px-2 py-1 rounded-md text-xs text-on-surface-variant">{tag}</span>
                      ))}
                      {memory.compressed && <span className="text-xs text-on-surface-variant/50 ml-2">compressed</span>}
                    </div>
                    <button onClick={() => setExpandedMemory(expandedMemory === memory.id ? null : memory.id)} className="text-on-surface-variant hover:text-on-surface transition-colors">
                      <span className={`material-symbols-outlined text-lg transition-transform duration-200 ${expandedMemory === memory.id ? "rotate-180" : ""}`}>expand_more</span>
                    </button>
                  </div>
                </div>
              ))}
              {filteredMemories.length === 0 && (
                <div className="glass-card rounded-2xl p-12 text-center">
                  <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-3 block">search_off</span>
                  <p className="text-on-surface-variant text-sm">No memories match your current filters.</p>
                  <button onClick={clearFilters} className="text-primary text-sm mt-2 hover:underline">Clear all filters</button>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </Layout>
  );
}
