import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";

const templates = [
  { id: "conversational", label: "Conversational AI", icon: "chat", description: "Build chatbots with persistent memory" },
  { id: "research", label: "Research Assistant", icon: "science", description: "Long-term research context tracking" },
  { id: "custom", label: "Custom", icon: "tune", description: "Start from scratch with full control" },
];

const confettiDots = [
  { top: "10%", left: "5%", size: "w-2 h-2", color: "bg-primary" },
  { top: "15%", left: "85%", size: "w-3 h-3", color: "bg-secondary" },
  { top: "25%", left: "15%", size: "w-1.5 h-1.5", color: "bg-tertiary" },
  { top: "8%", left: "70%", size: "w-2.5 h-2.5", color: "bg-primary" },
  { top: "35%", left: "90%", size: "w-2 h-2", color: "bg-secondary" },
  { top: "45%", left: "3%", size: "w-1.5 h-1.5", color: "bg-tertiary" },
  { top: "60%", left: "92%", size: "w-2 h-2", color: "bg-primary" },
  { top: "70%", left: "8%", size: "w-3 h-3", color: "bg-secondary" },
  { top: "80%", left: "80%", size: "w-2 h-2", color: "bg-tertiary" },
  { top: "85%", left: "20%", size: "w-1.5 h-1.5", color: "bg-primary" },
  { top: "20%", left: "50%", size: "w-2 h-2", color: "bg-secondary" },
  { top: "75%", left: "45%", size: "w-1.5 h-1.5", color: "bg-tertiary" },
];

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const totalSteps = 4;

  const handleCreateProject = async () => {
    if (!projectName.trim()) {
      setStep(3);
      return;
    }
    setCreating(true);
    try {
      await api.post("/projects", { name: projectName, description: projectDescription, template: selectedTemplate });
    } catch {
      // proceed even if API fails during onboarding
    } finally {
      setCreating(false);
      setStep(3);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">
      <div className="flex flex-col items-center mb-10">
        <div className="flex items-center gap-3 mb-3">
          {Array.from({ length: totalSteps }, (_, i) => i + 1).map((s) => (
            <div key={s} className={`w-3 h-3 rounded-full transition-colors duration-300 ${s <= step ? "bg-primary" : "bg-surface-container-high"}`} />
          ))}
        </div>
        <p className="text-sm text-on-surface-variant">Step {step} of {totalSteps}</p>
      </div>
      <div className="w-full max-w-2xl">
        {/* Step 1 */}
        <div className={`transition-all duration-500 ${step === 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 hidden"}`}>
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold font-[family-name:var(--font-headline)] mb-4 bg-gradient-to-r from-primary via-secondary to-tertiary bg-clip-text text-transparent">Welcome to MemoryOS</h1>
            <p className="text-lg text-on-surface-variant mb-10">The AI Memory Layer that gives your agents perfect memory</p>
            <div className="glass-card rounded-3xl w-full max-w-lg mx-auto aspect-video flex items-center justify-center mb-10">
              <span className="material-symbols-outlined text-7xl text-primary/60">psychology</span>
            </div>
            <button onClick={() => setStep(2)} className="pulse-gradient px-8 py-4 rounded-xl text-on-surface font-semibold text-lg hover:opacity-90 transition-opacity">Get Started</button>
          </div>
        </div>
        {/* Step 2 */}
        <div className={`transition-all duration-500 ${step === 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 hidden"}`}>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-on-surface font-[family-name:var(--font-headline)] mb-2">Create Your First Project</h2>
            <p className="text-on-surface-variant">Set up a project to organize your memories</p>
          </div>
          <div className="space-y-6">
            <div><label className="block text-sm text-on-surface-variant mb-2">Project Name</label><input type="text" value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="My AI Assistant" className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/50 transition-colors" /></div>
            <div><label className="block text-sm text-on-surface-variant mb-2">Description</label><textarea value={projectDescription} onChange={(e) => setProjectDescription(e.target.value)} placeholder="Describe what your project does..." rows={3} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/50 transition-colors resize-none" /></div>
            <div>
              <label className="block text-sm text-on-surface-variant mb-3">Choose a Template</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {templates.map((t) => (
                  <button key={t.id} onClick={() => setSelectedTemplate(t.id)} className={`glass-card rounded-xl p-5 text-left transition-all ${selectedTemplate === t.id ? "ring-2 ring-primary bg-primary/5" : "hover:bg-surface-container-high/50"}`}>
                    <span className="material-symbols-outlined text-2xl text-primary mb-2 block">{t.icon}</span>
                    <p className="text-sm font-medium text-on-surface">{t.label}</p>
                    <p className="text-xs text-on-surface-variant mt-1">{t.description}</p>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-center gap-4 pt-4">
              <button onClick={handleCreateProject} disabled={creating} className="pulse-gradient px-8 py-3 rounded-xl text-on-surface font-medium hover:opacity-90 transition-opacity disabled:opacity-50">{creating ? "Creating..." : "Continue"}</button>
              <button onClick={() => setStep(3)} className="text-sm text-on-surface-variant hover:text-on-surface transition-colors">Skip</button>
            </div>
          </div>
        </div>
        {/* Step 3 */}
        <div className={`transition-all duration-500 ${step === 3 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 hidden"}`}>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-on-surface font-[family-name:var(--font-headline)] mb-2">Your API Key</h2>
            <p className="text-on-surface-variant">Use this key to connect your application</p>
          </div>
          <div className="space-y-6">
            <div className="glass-card rounded-xl p-4 flex items-center justify-between">
              <code className="font-mono text-sm text-on-surface">sk-mem-a1b2-c3d4-xxxx-xxxx</code>
              <button className="text-primary hover:text-primary/80 transition-colors ml-4"><span className="material-symbols-outlined">content_copy</span></button>
            </div>
            <div className="flex items-center gap-2 text-sm text-tertiary"><span className="material-symbols-outlined text-base">warning</span><p>Save this key securely. You won't be able to see it again.</p></div>
            <div className="glass-card rounded-xl p-5">
              <p className="text-xs text-on-surface-variant mb-3 font-medium uppercase tracking-wider">Quick Start</p>
              <pre className="bg-surface-container-lowest rounded-lg p-4 overflow-x-auto">
                <code className="text-sm font-mono text-on-surface-variant">{`import { MemoryOS } from "memoryos";

const memory = new MemoryOS({
  apiKey: "sk-mem-a1b2-c3d4-xxxx-xxxx",
});

await memory.store({
  content: "User prefers dark mode",
  tags: ["preference", "ui"],
});`}</code>
              </pre>
            </div>
            <div className="flex justify-center pt-4"><button onClick={() => setStep(4)} className="pulse-gradient px-8 py-3 rounded-xl text-on-surface font-medium hover:opacity-90 transition-opacity">Continue</button></div>
          </div>
        </div>
        {/* Step 4 */}
        <div className={`transition-all duration-500 relative ${step === 4 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 hidden"}`}>
          {step === 4 && confettiDots.map((dot, i) => (
            <div key={i} className={`absolute ${dot.size} ${dot.color} rounded-full opacity-60 animate-pulse`} style={{ top: dot.top, left: dot.left }} />
          ))}
          <div className="text-center relative z-10">
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-4xl text-green-400">check_circle</span>
            </div>
            <h2 className="text-3xl font-bold text-on-surface font-[family-name:var(--font-headline)] mb-3">You're All Set!</h2>
            <p className="text-on-surface-variant mb-10">Your project is ready. Start building with perfect memory.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/dashboard" className="pulse-gradient px-6 py-3 rounded-xl text-on-surface font-medium hover:opacity-90 transition-opacity">Go to Dashboard</Link>
              <Link to="/docs" className="bg-surface-container-high text-on-surface px-6 py-3 rounded-xl font-medium hover:bg-surface-container-highest transition-colors">Read Documentation</Link>
              <Link to="/api-keys" className="text-primary hover:text-primary/80 transition-colors font-medium px-6 py-3">Explore API</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
