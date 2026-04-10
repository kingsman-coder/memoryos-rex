import { useState } from "react";
import Layout from "../components/Layout";

interface SidebarSection { title: string; icon: string; items: string[]; }

const sidebarSections: SidebarSection[] = [
  { title: "Getting Started", icon: "rocket_launch", items: ["Quick Start", "Installation", "Authentication"] },
  { title: "Core Concepts", icon: "hub", items: ["Memory Types", "Compression", "Retrieval"] },
  { title: "API Reference", icon: "api", items: ["Store Memory", "Search Memories", "Get Memory", "Delete Memory", "Compress"] },
  { title: "SDKs", icon: "integration_instructions", items: ["Python", "JavaScript", "Go"] },
  { title: "Guides", icon: "menu_book", items: ["Best Practices", "Migration Guide"] },
];

function CodeBlock({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant/20 rounded-xl p-4 overflow-x-auto my-4">
      <pre className="text-sm font-mono leading-relaxed">{children}</pre>
    </div>
  );
}

function InlineCode({ children }: { children: React.ReactNode }) {
  return <code className="bg-surface-container-lowest border border-outline-variant/20 rounded-md px-1.5 py-0.5 text-sm font-mono text-primary">{children}</code>;
}

export default function Docs() {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({ "Getting Started": true });
  const [activeItem, setActiveItem] = useState("Quick Start");
  const toggleSection = (title: string) => setExpandedSections((prev) => ({ ...prev, [title]: !prev[title] }));

  return (
    <Layout variant="public">
      <div className="flex min-h-[calc(100vh-5rem)]">
        <aside className="hidden md:flex w-64 shrink-0 flex-col bg-surface-container-low border-r border-outline-variant/10 sticky top-20 h-[calc(100vh-5rem)] overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-primary">description</span>
              <span className="text-sm font-bold uppercase tracking-widest text-on-surface-variant">Documentation</span>
            </div>
            <nav className="space-y-1">
              {sidebarSections.map((section) => (
                <div key={section.title}>
                  <button onClick={() => toggleSection(section.title)} className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50 transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-lg">{section.icon}</span>{section.title}
                    </div>
                    <span className={`material-symbols-outlined text-lg transition-transform duration-200 ${expandedSections[section.title] ? "rotate-180" : ""}`}>expand_more</span>
                  </button>
                  {expandedSections[section.title] && (
                    <div className="ml-4 pl-4 border-l border-outline-variant/10 mt-1 mb-2 space-y-0.5">
                      {section.items.map((item) => (
                        <button key={item} onClick={() => setActiveItem(item)} className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${activeItem === item ? "text-primary bg-primary/10 font-medium" : "text-on-surface-variant hover:text-on-surface"}`}>{item}</button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </div>
        </aside>
        <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-12 py-8">
          <div className="max-w-4xl">
            <div className="flex items-center gap-2 text-sm text-on-surface-variant mb-6">
              <span className="hover:text-primary cursor-pointer transition-colors">Docs</span>
              <span className="material-symbols-outlined text-xs !text-[16px]">chevron_right</span>
              <span className="hover:text-primary cursor-pointer transition-colors">Getting Started</span>
              <span className="material-symbols-outlined text-xs !text-[16px]">chevron_right</span>
              <span className="text-on-surface font-medium">Quick Start</span>
            </div>
            <h1 className="text-3xl font-bold font-[family-name:var(--font-headline)] mb-2">Quick Start Guide</h1>
            <p className="text-on-surface-variant text-lg mb-8 leading-relaxed">Get up and running with MemoryOS in under 5 minutes. Store, search, and compress memories with just a few lines of code.</p>
            <hr className="border-outline-variant/10 mb-8" />
            <section>
              <h2 className="text-2xl font-bold font-[family-name:var(--font-headline)] mt-8 mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">download</span>Installation
              </h2>
              <p className="text-on-surface-variant mb-4 leading-relaxed">Install the MemoryOS SDK using your preferred package manager.</p>
              <p className="text-sm font-medium text-on-surface mb-2">Python</p>
              <CodeBlock><span className="text-zinc-500"># Install via pip</span>{"\n"}<span className="text-primary">pip</span><span className="text-on-surface"> install </span><span className="text-tertiary">memoryos</span></CodeBlock>
              <p className="text-sm font-medium text-on-surface mb-2 mt-6">JavaScript / TypeScript</p>
              <CodeBlock><span className="text-zinc-500"># Install via npm</span>{"\n"}<span className="text-primary">npm</span><span className="text-on-surface"> install </span><span className="text-tertiary">@memoryos/sdk</span></CodeBlock>
            </section>
            <section>
              <h2 className="text-2xl font-bold font-[family-name:var(--font-headline)] mt-12 mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">key</span>Authentication
              </h2>
              <p className="text-on-surface-variant mb-4 leading-relaxed">You will need an API key to authenticate requests. Generate one from the <InlineCode>API Keys</InlineCode> section of your dashboard.</p>
              <CodeBlock>
                <span className="text-primary">from</span><span className="text-on-surface"> memoryos </span><span className="text-primary">import</span><span className="text-on-surface"> MemoryClient</span>{"\n\n"}
                <span className="text-zinc-500"># Initialize the client with your API key</span>{"\n"}
                <span className="text-on-surface">client = </span><span className="text-secondary">MemoryClient</span><span className="text-on-surface">(</span>{"\n"}
                <span className="text-on-surface">    api_key=</span><span className="text-tertiary">"sk-mem-xxx"</span>{"\n"}
                <span className="text-on-surface">)</span>
              </CodeBlock>
            </section>
            <section>
              <h2 className="text-2xl font-bold font-[family-name:var(--font-headline)] mt-12 mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">save</span>Store Your First Memory
              </h2>
              <p className="text-on-surface-variant mb-4 leading-relaxed">Storing a memory is as simple as calling <InlineCode>client.store()</InlineCode> with the content you want to persist.</p>
              <CodeBlock>
                <span className="text-zinc-500"># Store a memory with metadata</span>{"\n"}
                <span className="text-on-surface">memory = client.</span><span className="text-secondary">store</span><span className="text-on-surface">(</span>{"\n"}
                <span className="text-on-surface">    content=</span><span className="text-tertiary">"User prefers dark mode"</span><span className="text-on-surface">,</span>{"\n"}
                <span className="text-on-surface">    metadata={"{"}</span><span className="text-tertiary">"type"</span><span className="text-on-surface">: </span><span className="text-tertiary">"preference"</span><span className="text-on-surface">{"}"}</span>{"\n"}
                <span className="text-on-surface">)</span>
              </CodeBlock>
            </section>
            <section>
              <h2 className="text-2xl font-bold font-[family-name:var(--font-headline)] mt-12 mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">search</span>Search Memories
              </h2>
              <p className="text-on-surface-variant mb-4 leading-relaxed">Search across your stored memories using natural language queries.</p>
              <CodeBlock>
                <span className="text-zinc-500"># Search for relevant memories</span>{"\n"}
                <span className="text-on-surface">results = client.</span><span className="text-secondary">search</span><span className="text-on-surface">(</span>{"\n"}
                <span className="text-on-surface">    query=</span><span className="text-tertiary">"user preferences"</span><span className="text-on-surface">,</span>{"\n"}
                <span className="text-on-surface">    top_k=</span><span className="text-primary">5</span>{"\n"}
                <span className="text-on-surface">)</span>{"\n\n"}
                <span className="text-primary">for</span><span className="text-on-surface"> memory </span><span className="text-primary">in</span><span className="text-on-surface"> results:</span>{"\n"}
                <span className="text-on-surface">    </span><span className="text-secondary">print</span><span className="text-on-surface">(memory.content, memory.score)</span>
              </CodeBlock>
            </section>
            <section className="mt-12 mb-16">
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-bold font-[family-name:var(--font-headline)] mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary">arrow_forward</span>Next Steps
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-container-high/50 hover:bg-surface-container-highest transition-colors text-left">
                    <span className="material-symbols-outlined text-primary">hub</span>
                    <div><p className="text-sm font-medium text-on-surface">Core Concepts</p><p className="text-xs text-on-surface-variant">Learn about memory types and compression</p></div>
                  </button>
                  <button className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-container-high/50 hover:bg-surface-container-highest transition-colors text-left">
                    <span className="material-symbols-outlined text-secondary">api</span>
                    <div><p className="text-sm font-medium text-on-surface">API Reference</p><p className="text-xs text-on-surface-variant">Full endpoint documentation</p></div>
                  </button>
                  <button className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-container-high/50 hover:bg-surface-container-highest transition-colors text-left">
                    <span className="material-symbols-outlined text-tertiary">integration_instructions</span>
                    <div><p className="text-sm font-medium text-on-surface">SDK Libraries</p><p className="text-xs text-on-surface-variant">Python, JavaScript, and Go clients</p></div>
                  </button>
                  <button className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-container-high/50 hover:bg-surface-container-highest transition-colors text-left">
                    <span className="material-symbols-outlined text-primary">menu_book</span>
                    <div><p className="text-sm font-medium text-on-surface">Best Practices</p><p className="text-xs text-on-surface-variant">Optimize your memory usage</p></div>
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </Layout>
  );
}
