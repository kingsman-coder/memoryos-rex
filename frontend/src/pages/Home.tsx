import { Link } from "react-router-dom";
import Layout from "../components/Layout";

const features = [
  {
    icon: "neurology",
    iconColor: "text-primary",
    glowColor: "bg-primary/10",
    title: "Memory Persistence",
    description: "Agents retain context across sessions, conversations, and restarts. Never lose critical information again.",
    link: "Explore memories →",
  },
  {
    icon: "compress",
    iconColor: "text-secondary",
    glowColor: "bg-secondary/10",
    title: "Smart Compression",
    description: "90% token reduction with zero information loss. Store more, spend less, move faster.",
    link: "See benchmarks →",
  },
  {
    icon: "search_insights",
    iconColor: "text-primary",
    glowColor: "bg-primary/10",
    title: "Context Retrieval",
    description: "Sub-50ms semantic search across millions of memories. The right context, exactly when needed.",
    link: "Try it live →",
  },
  {
    icon: "hub",
    iconColor: "text-secondary",
    glowColor: "bg-secondary/10",
    title: "Multi-Agent Support",
    description: "Shared memory layers let agent swarms collaborate with full context awareness.",
    link: "Learn more →",
  },
];

const stats = [
  { value: "10B+", color: "text-primary", label: "Tokens Compressed" },
  { value: "50k+", color: "text-secondary", label: "Agents Connected" },
  { value: "99.9%", color: "text-on-surface", label: "Context Accuracy" },
];

const steps = [
  { number: "01", icon: "code", title: "Integrate", description: "Add our SDK with one line of code" },
  { number: "02", icon: "database", title: "Store", description: "Memories are compressed and indexed automatically" },
  { number: "03", icon: "search", title: "Retrieve", description: "Query relevant context in sub-50ms" },
];

const logos = ["CYBERNETICS", "SYNTHOS", "NEURALUX", "AGENTIC", "VOXEL_AI"];

export default function Home() {
  return (
    <Layout>
      {/* HERO */}
      <section className="relative min-h-[921px] flex flex-col items-center justify-center text-center px-6 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_50%,_rgba(173,198,255,0.08)_0%,_transparent_50%)]" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 blur-[120px] rounded-full" />

        <div className="glass-card rounded-full px-5 py-2 mb-8 flex items-center gap-3 text-sm text-on-surface-variant">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
          </span>
          Now available: Synaptic v2.0
        </div>

        <h1 className="text-6xl md:text-8xl font-bold font-[family-name:var(--font-headline)] tracking-tighter leading-[0.95] mb-6">
          Give Your AI a<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Perfect Memory</span>
        </h1>

        <p className="text-xl md:text-2xl text-on-surface-variant max-w-2xl mx-auto font-light leading-relaxed mb-10">
          The AI Memory Layer + Smart Compressing: Persistent context, 90% token reduction, and multi-agent synergy.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-16">
          <Link to="/register" className="pulse-gradient text-on-primary-fixed font-bold px-8 py-4 rounded-2xl text-base font-[family-name:var(--font-headline)] hover:scale-[1.02] transition-transform">
            Get Started for Free
          </Link>
          <Link to="/docs" className="glass-card px-8 py-4 rounded-2xl text-base font-bold text-on-surface flex items-center gap-2 hover:bg-surface-container-highest transition-colors">
            View Documentation
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </Link>
        </div>

        <div className="glass-card rounded-2xl max-w-4xl w-full overflow-hidden">
          <div className="relative aspect-video bg-surface-container-lowest flex items-center justify-center">
            <span className="text-on-surface-variant text-sm tracking-wide">Neural Network Visualization</span>
            <button className="absolute inset-0 m-auto w-16 h-16 bg-primary/20 backdrop-blur-md rounded-full border border-primary/40 flex items-center justify-center hover:bg-primary/30 transition-colors">
              <span className="material-symbols-outlined text-primary text-3xl">play_arrow</span>
            </button>
          </div>
        </div>
      </section>

      {/* LOGO CLOUD */}
      <section className="py-24 border-t border-outline-variant/10">
        <div className="max-w-7xl mx-auto px-8">
          <p className="text-sm font-bold tracking-[0.2em] text-zinc-500 uppercase text-center mb-12">Trusted by AI Teams Everywhere</p>
          <div className="flex flex-wrap justify-center items-center gap-16 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
            {logos.map((logo) => (
              <span key={logo} className="text-2xl font-bold tracking-widest text-on-surface font-[family-name:var(--font-headline)]">{logo}</span>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-32 bg-gradient-to-b from-surface to-surface-container-low">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold font-[family-name:var(--font-headline)] tracking-tighter mb-4">Cognitive Architecture</h2>
            <p className="text-on-surface-variant text-lg max-w-2xl mx-auto leading-relaxed">Designed for the next generation of autonomous agents. A memory layer that thinks, compresses, and retrieves.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="glass-card rounded-3xl p-8 relative overflow-hidden group hover:bg-surface-container-highest transition-colors duration-300">
                <div className={`absolute -right-8 -top-8 w-24 h-24 ${feature.glowColor} blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                <span className={`material-symbols-outlined text-4xl ${feature.iconColor} mb-6 block`}>{feature.icon}</span>
                <h3 className="text-xl font-bold font-[family-name:var(--font-headline)] mb-3">{feature.title}</h3>
                <p className="text-on-surface-variant text-sm leading-relaxed mb-6">{feature.description}</p>
                <span className={`text-sm font-bold ${feature.iconColor} cursor-pointer`}>{feature.link}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div className={`text-6xl font-bold font-[family-name:var(--font-headline)] tracking-tighter ${stat.color} mb-2`}>{stat.value}</div>
                <div className="text-zinc-500 font-bold uppercase tracking-widest text-xs">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold font-[family-name:var(--font-headline)] tracking-tighter mb-4">Three Steps to Memory</h2>
            <p className="text-on-surface-variant text-lg max-w-xl mx-auto leading-relaxed">Get up and running in minutes, not months.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step) => (
              <div key={step.number} className="glass-card rounded-3xl p-8 text-center relative group hover:bg-surface-container-highest transition-colors duration-300">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary text-sm font-bold font-[family-name:var(--font-headline)] mb-6">{step.number}</div>
                <span className="material-symbols-outlined text-4xl text-on-surface mb-4 block">{step.icon}</span>
                <h3 className="text-xl font-bold font-[family-name:var(--font-headline)] mb-3">{step.title}</h3>
                <p className="text-on-surface-variant text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CODE EXAMPLE */}
      <section className="py-32 bg-gradient-to-b from-surface-container-low to-surface">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold font-[family-name:var(--font-headline)] tracking-tighter mb-4">Integrate in Minutes</h2>
            <p className="text-on-surface-variant text-lg max-w-xl mx-auto leading-relaxed">A few lines of Python is all you need.</p>
          </div>
          <div className="max-w-3xl mx-auto bg-surface-container-lowest rounded-2xl p-8 border border-outline-variant/20 overflow-x-auto">
            <pre className="font-mono text-sm leading-relaxed">
              <code>
                <span className="text-primary">from</span>{" "}
                <span className="text-on-surface">memoryos</span>{" "}
                <span className="text-primary">import</span>{" "}
                <span className="text-on-surface">MemoryClient</span>
                {"\n\n"}
                <span className="text-on-surface">client</span>{" "}
                <span className="text-zinc-500">=</span>{" "}
                <span className="text-on-surface">MemoryClient</span>
                <span className="text-zinc-500">(</span>
                <span className="text-on-surface">api_key</span>
                <span className="text-zinc-500">=</span>
                <span className="text-tertiary">"sk-mem-xxx"</span>
                <span className="text-zinc-500">)</span>
                {"\n\n"}
                <span className="text-zinc-500"># Store a memory</span>{"\n"}
                <span className="text-on-surface">client</span>
                <span className="text-zinc-500">.</span>
                <span className="text-on-surface">store</span>
                <span className="text-zinc-500">(</span>{"\n"}
                {"    "}<span className="text-on-surface">content</span>
                <span className="text-zinc-500">=</span>
                <span className="text-tertiary">"User prefers dark mode"</span>
                <span className="text-zinc-500">,</span>{"\n"}
                {"    "}<span className="text-on-surface">metadata</span>
                <span className="text-zinc-500">=</span>
                <span className="text-zinc-500">{"{"}</span>
                <span className="text-tertiary">"type"</span>
                <span className="text-zinc-500">: </span>
                <span className="text-tertiary">"preference"</span>
                <span className="text-zinc-500">{"}"}</span>{"\n"}
                <span className="text-zinc-500">)</span>
              </code>
            </pre>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 blur-[120px] rounded-full" />
        <div className="relative max-w-4xl mx-auto px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold font-[family-name:var(--font-headline)] tracking-tighter mb-6">
            Ready to Give Your AI<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Perfect Memory?</span>
          </h2>
          <p className="text-on-surface-variant text-lg max-w-xl mx-auto leading-relaxed mb-10">Start free, scale as you grow. No credit card required.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="pulse-gradient text-on-primary-fixed font-bold px-8 py-4 rounded-2xl text-base font-[family-name:var(--font-headline)] hover:scale-[1.02] transition-transform">Get Started for Free</Link>
            <Link to="#" className="glass-card px-8 py-4 rounded-2xl text-base font-bold text-on-surface flex items-center gap-2 hover:bg-surface-container-highest transition-colors">Talk to Sales</Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
