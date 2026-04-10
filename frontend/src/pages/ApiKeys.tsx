import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import api from "../lib/api";

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  key?: string;
  createdAt: string;
  lastUsedAt: string | null;
  revoked: boolean;
}

export default function ApiKeys() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyPermissions, setNewKeyPermissions] = useState("Full Access");
  const [newKeyExpiration, setNewKeyExpiration] = useState("Never");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api.get<ApiKey[]>("/api-keys")
      .then(setKeys)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load API keys"))
      .finally(() => setLoading(false));
  }, []);

  const handleCopy = (id: string, key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRevoke = async (id: string) => {
    try { await api.delete(`/api-keys/${id}`); setKeys((prev) => prev.filter((k) => k.id !== id)); } catch (err) { setError(err instanceof Error ? err.message : "Failed to revoke key"); }
    setConfirmRevoke(null);
  };

  const handleCreate = async () => {
    if (!newKeyName.trim()) return;
    setCreating(true);
    try { const newKey = await api.post<ApiKey>("/api-keys", { name: newKeyName }); setKeys((prev) => [newKey, ...prev]); setNewKeyName(""); setShowCreateModal(false); } catch (err) { setError(err instanceof Error ? err.message : "Failed to create key"); } finally { setCreating(false); }
  };

  if (loading) {
    return (<Layout variant="dashboard"><div className="px-6 lg:px-10 py-8 max-w-[1200px] mx-auto"><div className="animate-pulse space-y-6"><div className="h-8 bg-surface-container-high rounded w-48" /><div className="glass-card rounded-2xl h-64" /></div></div></Layout>);
  }

  return (
    <Layout variant="dashboard">
      <div className="px-6 lg:px-10 py-8 max-w-[1200px] mx-auto">
        {error && <div className="bg-error/10 border border-error/30 rounded-xl px-4 py-3 text-error text-sm mb-6">{error}</div>}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold font-[family-name:var(--font-headline)] text-on-surface">API Keys</h1>
          <button onClick={() => setShowCreateModal(true)} className="pulse-gradient text-on-primary-fixed font-semibold px-5 py-2.5 rounded-xl text-sm hover:scale-[1.02] transition-transform inline-flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">add</span>Create New Key
          </button>
        </div>
        <div className="glass-card rounded-2xl p-5 mb-8 border-l-4 border-tertiary">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-tertiary text-xl shrink-0 mt-0.5">warning</span>
            <p className="text-sm text-on-surface-variant leading-relaxed">API keys grant full access to your account. Keep them secure and never share them publicly. If a key is compromised, revoke it immediately and create a new one.</p>
          </div>
        </div>
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[2fr_2fr_1.5fr_1fr] gap-4 px-6 py-3 bg-surface-container-low border-b border-outline-variant/20">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-medium">Name</span>
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-medium">Prefix</span>
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-medium">Created</span>
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-medium text-right">Actions</span>
          </div>
          {keys.length === 0 && <div className="p-8 text-center text-on-surface-variant text-sm">No API keys yet. Create one to get started.</div>}
          {keys.map((apiKey) => (
            <div key={apiKey.id} className="relative md:grid md:grid-cols-[2fr_2fr_1.5fr_1fr] gap-4 px-6 py-4 border-b border-outline-variant/10 items-center hover:bg-surface-container-low/50 transition-colors">
              <div className="flex items-center gap-2 mb-2 md:mb-0">
                <span className="material-symbols-outlined text-on-surface-variant text-lg">key</span>
                <span className="text-sm font-medium text-on-surface">{apiKey.name}</span>
              </div>
              <div className="flex items-center gap-2 mb-2 md:mb-0">
                <code className="text-xs text-on-surface-variant font-mono bg-surface-container-low px-2 py-1 rounded-md truncate">{apiKey.prefix}...</code>
              </div>
              <span className="text-xs text-on-surface-variant hidden md:block">{new Date(apiKey.createdAt).toLocaleDateString()}</span>
              <div className="flex items-center justify-end gap-2">
                {apiKey.key && (
                  <button onClick={() => handleCopy(apiKey.id, apiKey.key!)} className="p-1.5 rounded-lg hover:bg-surface-container-high transition-colors text-on-surface-variant hover:text-on-surface" title="Copy key">
                    <span className="material-symbols-outlined text-lg">{copiedId === apiKey.id ? "check" : "content_copy"}</span>
                  </button>
                )}
                <button onClick={() => setConfirmRevoke(apiKey.id)} className="p-1.5 rounded-lg hover:bg-error/10 transition-colors text-on-surface-variant hover:text-error" title="Delete key">
                  <span className="material-symbols-outlined text-lg">delete</span>
                </button>
              </div>
              {confirmRevoke === apiKey.id && (
                <div className="col-span-full mt-3 flex items-center gap-3 bg-error/5 border border-error/20 rounded-xl px-4 py-3">
                  <span className="material-symbols-outlined text-error text-lg">warning</span>
                  <span className="text-sm text-on-surface flex-1">Delete "{apiKey.name}"? This cannot be undone.</span>
                  <button onClick={() => handleRevoke(apiKey.id)} className="px-3 py-1.5 rounded-lg bg-error/15 text-error text-xs font-medium hover:bg-error/25 transition-colors">Delete</button>
                  <button onClick={() => setConfirmRevoke(null)} className="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface-variant text-xs font-medium hover:text-on-surface transition-colors">Cancel</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
          <div className="relative glass-card rounded-2xl p-8 w-full max-w-md border border-outline-variant/30">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-on-surface font-[family-name:var(--font-headline)]">Create New API Key</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-on-surface-variant hover:text-on-surface transition-colors"><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Key Name</label>
                <input type="text" value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} placeholder="e.g., Production API Key" className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface text-sm placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Permissions</label>
                <select value={newKeyPermissions} onChange={(e) => setNewKeyPermissions(e.target.value)} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface text-sm focus:outline-none focus:border-primary/50 transition-colors appearance-none cursor-pointer"><option>Full Access</option><option>Read Only</option><option>Write Only</option></select>
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Expiration</label>
                <select value={newKeyExpiration} onChange={(e) => setNewKeyExpiration(e.target.value)} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface text-sm focus:outline-none focus:border-primary/50 transition-colors appearance-none cursor-pointer"><option>Never</option><option>30 days</option><option>60 days</option><option>90 days</option><option>1 year</option></select>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-8">
              <button onClick={handleCreate} disabled={!newKeyName.trim() || creating} className="flex-1 pulse-gradient text-on-primary-fixed font-semibold py-3 rounded-xl text-sm hover:scale-[1.01] transition-transform disabled:opacity-50 disabled:hover:scale-100">{creating ? "Creating..." : "Create Key"}</button>
              <button onClick={() => setShowCreateModal(false)} className="flex-1 glass-card py-3 rounded-xl text-sm font-medium text-on-surface-variant hover:text-on-surface hover:border-outline-variant transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
