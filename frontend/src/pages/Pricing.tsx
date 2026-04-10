import { useState } from "react";
import Layout from "../components/Layout";
import { Link } from "react-router-dom";

const tiers = [
  {
    name: "Free", price: "$0", period: "/mo", description: "Perfect for getting started",
    features: ["1M tokens/month", "1 project", "100 memories", "Community support", "Basic analytics"],
    cta: "Get Started", ctaStyle: "glass-card", highlighted: false,
  },
  {
    name: "Pro", price: "$29", period: "/mo", description: "For teams shipping fast",
    features: ["50M tokens/month", "10 projects", "Unlimited memories", "Priority support", "Advanced analytics", "Smart compression", "API access"],
    cta: "Upgrade to Pro", ctaStyle: "pulse-gradient", highlighted: true,
  },
  {
    name: "Enterprise", price: "Custom", period: "", description: "For organizations at scale",
    features: ["Unlimited tokens", "Unlimited projects", "Unlimited memories", "Dedicated support", "Custom SLAs", "On-premise option", "SSO & SAML"],
    cta: "Contact Sales", ctaStyle: "glass-card", highlighted: false,
  },
];

const faqs = [
  { question: "Can I switch plans at any time?", answer: "Yes, you can upgrade or downgrade your plan at any time. When upgrading, you'll be charged the prorated difference. When downgrading, the remaining balance will be credited to your account." },
  { question: "What happens when I exceed my token limits?", answer: "On the Free plan, requests will be rate-limited once you hit your monthly cap. On Pro, you can purchase additional token packs at a discounted rate. Enterprise plans include custom overage agreements." },
  { question: "Do you offer a free trial of Pro?", answer: "Yes! Every new account gets a 14-day Pro trial with full access to all features. No credit card required to start." },
  { question: "How does the smart compression work?", answer: "Our smart compression engine analyzes your context windows and intelligently compresses memories, reducing token usage by up to 90% while preserving semantic accuracy. This is available on Pro and Enterprise plans." },
  { question: "Is there a discount for annual billing?", answer: "Yes, annual billing saves you 20%. The Pro plan drops to $23/mo when billed annually. Contact us for Enterprise annual pricing." },
];

export default function Pricing() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const toggleFaq = (index: number) => setOpenFaq(openFaq === index ? null : index);

  return (
    <Layout>
      <section className="relative py-24 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[128px] pointer-events-none" />
        <div className="absolute top-40 right-0 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="relative text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-4xl md:text-5xl font-bold font-[family-name:var(--font-headline)] text-on-surface mb-4">Simple, Transparent Pricing</h1>
          <p className="text-lg text-on-surface-variant">Start free, scale as you grow</p>
        </div>
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {tiers.map((tier) => (
            <div key={tier.name} className={`glass-card rounded-3xl p-8 flex flex-col ${tier.highlighted ? "border-primary/30 relative" : ""}`}>
              {tier.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="pulse-gradient text-on-primary-fixed rounded-full px-3 py-1 text-xs font-bold">Most Popular</span>
                </div>
              )}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-on-surface font-[family-name:var(--font-headline)] mb-2">{tier.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-on-surface font-[family-name:var(--font-headline)]">{tier.price}</span>
                  {tier.period && <span className="text-on-surface-variant text-sm">{tier.period}</span>}
                </div>
                <p className="text-sm text-on-surface-variant mt-2">{tier.description}</p>
              </div>
              <ul className="flex-1 space-y-4 mb-8">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary text-lg">check_circle</span>
                    <span className="text-on-surface-variant text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link to={tier.name === "Enterprise" ? "/contact" : "/register"} className={`w-full py-3 rounded-xl text-center font-semibold text-sm transition-all hover:scale-[1.02] block ${tier.ctaStyle === "pulse-gradient" ? "pulse-gradient text-on-primary-fixed" : "glass-card text-on-surface hover:border-primary/30"}`}>
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="relative py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold font-[family-name:var(--font-headline)] text-on-surface text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="glass-card rounded-2xl overflow-hidden">
                <button onClick={() => toggleFaq(index)} className="w-full flex items-center justify-between px-6 py-5 text-left">
                  <span className="text-on-surface font-medium text-sm pr-4">{faq.question}</span>
                  <span className={`material-symbols-outlined text-on-surface-variant transition-transform duration-300 shrink-0 ${openFaq === index ? "rotate-180" : ""}`}>expand_more</span>
                </button>
                <div className={`grid transition-all duration-300 ease-in-out ${openFaq === index ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <p className="px-6 pb-5 text-on-surface-variant text-sm leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
