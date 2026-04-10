import { useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../lib/api";

type Tab = "profile" | "security" | "billing" | "notifications";

const tabs: { key: Tab; label: string; icon: string }[] = [
  { key: "profile", label: "Profile", icon: "person" },
  { key: "security", label: "Security", icon: "shield" },
  { key: "billing", label: "Billing", icon: "credit_card" },
  { key: "notifications", label: "Notifications", icon: "notifications" },
];

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${enabled ? "bg-primary" : "bg-surface-container-high"}`}>
      <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-on-surface transition-transform duration-200 ${enabled ? "translate-x-6" : "translate-x-0"}`} />
    </button>
  );
}

function ProfileTab() {
  const [name, setName] = useState("Alex Kingston");
  const [email, setEmail] = useState("alex@memoryos.io");
  const [timezone, setTimezone] = useState("UTC-8 Pacific");
  const [language, setLanguage] = useState("English");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/settings/profile", { name, email, timezone, language });
    } catch {
      // error handled silently
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-8">
      <div className="flex flex-col items-center mb-8">
        <div className="w-24 h-24 rounded-full bg-surface-container-high flex items-center justify-center text-2xl font-bold text-on-surface">AK</div>
        <button className="mt-4 text-sm text-primary hover:text-primary/80 transition-colors">Change Avatar</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div><label className="block text-sm text-on-surface-variant mb-2">Full Name</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary/50 transition-colors" /></div>
        <div><label className="block text-sm text-on-surface-variant mb-2">Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary/50 transition-colors" /></div>
        <div><label className="block text-sm text-on-surface-variant mb-2">Timezone</label><select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary/50 transition-colors appearance-none"><option>UTC-8 Pacific</option><option>UTC-7 Mountain</option><option>UTC-6 Central</option><option>UTC-5 Eastern</option><option>UTC+0 GMT</option><option>UTC+1 CET</option></select></div>
        <div><label className="block text-sm text-on-surface-variant mb-2">Language</label><select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary/50 transition-colors appearance-none"><option>English</option><option>Spanish</option><option>French</option><option>German</option><option>Japanese</option></select></div>
      </div>
      <div className="mt-8 flex justify-end"><button onClick={handleSave} disabled={saving} className="pulse-gradient px-6 py-3 rounded-xl text-on-surface font-medium hover:opacity-90 transition-opacity disabled:opacity-50">{saving ? "Saving..." : "Save Changes"}</button></div>
    </div>
  );
}

function SecurityTab() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const sessions = [
    { device: "Chrome", os: "Mac", time: "Current session", current: true },
    { device: "Firefox", os: "Windows", time: "2 days ago", current: false },
    { device: "Mobile", os: "iOS", time: "5 days ago", current: false },
  ];
  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-8">
        <h3 className="text-lg font-semibold text-on-surface mb-6">Change Password</h3>
        <div className="space-y-4 max-w-md">
          <div><label className="block text-sm text-on-surface-variant mb-2">Current Password</label><input type="password" placeholder="Enter current password" className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/50 transition-colors" /></div>
          <div><label className="block text-sm text-on-surface-variant mb-2">New Password</label><input type="password" placeholder="Enter new password" className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/50 transition-colors" /></div>
          <div><label className="block text-sm text-on-surface-variant mb-2">Confirm New Password</label><input type="password" placeholder="Confirm new password" className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/50 transition-colors" /></div>
          <ul className="text-xs text-on-surface-variant space-y-1 mt-2"><li>At least 8 characters</li><li>One uppercase and one lowercase letter</li><li>One number and one special character</li></ul>
          <button onClick={() => api.put("/settings/password", {}).catch(() => {})} className="mt-4 bg-primary/20 text-primary px-6 py-3 rounded-xl font-medium hover:bg-primary/30 transition-colors">Update Password</button>
        </div>
      </div>
      <div className="glass-card rounded-2xl p-8">
        <h3 className="text-lg font-semibold text-on-surface mb-4">Two-Factor Authentication</h3>
        <div className="flex items-center justify-between">
          <div><p className="text-on-surface-variant text-sm">Two-factor authentication is currently <span className={twoFactorEnabled ? "text-green-400" : "text-error"}>{twoFactorEnabled ? "enabled" : "disabled"}</span></p></div>
          <Toggle enabled={twoFactorEnabled} onToggle={() => setTwoFactorEnabled(!twoFactorEnabled)} />
        </div>
      </div>
      <div className="glass-card rounded-2xl p-8">
        <h3 className="text-lg font-semibold text-on-surface mb-6">Active Sessions</h3>
        <div className="space-y-4">
          {sessions.map((session, i) => (
            <div key={i} className="flex items-center justify-between py-3 border-b border-outline-variant/10 last:border-0">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">{session.device === "Mobile" ? "smartphone" : "laptop_mac"}</span>
                <div>
                  <p className="text-on-surface text-sm font-medium">{session.device} / {session.os}{session.current && <span className="ml-2 text-xs text-primary">(Current)</span>}</p>
                  <p className="text-xs text-on-surface-variant">{session.time}</p>
                </div>
              </div>
              {!session.current && <button onClick={() => api.delete(`/settings/sessions/${i}`).catch(() => {})} className="text-sm text-error hover:text-error/80 transition-colors">Revoke</button>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BillingTab() {
  const invoices = [
    { date: "Mar 1, 2026", description: "Pro Plan — Monthly", amount: "$29.00", status: "Paid" },
    { date: "Feb 1, 2026", description: "Pro Plan — Monthly", amount: "$29.00", status: "Paid" },
    { date: "Jan 1, 2026", description: "Pro Plan — Monthly", amount: "$29.00", status: "Paid" },
    { date: "Dec 1, 2025", description: "Pro Plan — Monthly", amount: "$29.00", status: "Paid" },
  ];
  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-8">
        <h3 className="text-lg font-semibold text-on-surface mb-4">Current Plan</h3>
        <div className="flex items-center justify-between">
          <div><p className="text-xl font-bold text-on-surface">Pro Plan — <span className="text-primary">$29/month</span></p><p className="text-sm text-on-surface-variant mt-1">Unlimited memories, priority support, advanced analytics</p></div>
          <button className="bg-primary/20 text-primary px-5 py-2.5 rounded-xl font-medium hover:bg-primary/30 transition-colors">Change Plan</button>
        </div>
      </div>
      <div className="glass-card rounded-2xl p-8">
        <h3 className="text-lg font-semibold text-on-surface mb-4">Payment Method</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3"><span className="material-symbols-outlined text-on-surface-variant">credit_card</span><div><p className="text-on-surface text-sm font-medium">Visa ending in 4242</p><p className="text-xs text-on-surface-variant">Expires 12/27</p></div></div>
          <button className="text-sm text-primary hover:text-primary/80 transition-colors">Update</button>
        </div>
      </div>
      <div className="glass-card rounded-2xl p-8">
        <h3 className="text-lg font-semibold text-on-surface mb-6">Billing History</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-outline-variant/20"><th className="text-left text-xs text-on-surface-variant font-medium pb-3">Date</th><th className="text-left text-xs text-on-surface-variant font-medium pb-3">Description</th><th className="text-left text-xs text-on-surface-variant font-medium pb-3">Amount</th><th className="text-left text-xs text-on-surface-variant font-medium pb-3">Status</th><th className="text-right text-xs text-on-surface-variant font-medium pb-3">Invoice</th></tr></thead>
            <tbody>
              {invoices.map((invoice, i) => (
                <tr key={i} className="border-b border-outline-variant/10 last:border-0">
                  <td className="py-3 text-sm text-on-surface">{invoice.date}</td>
                  <td className="py-3 text-sm text-on-surface">{invoice.description}</td>
                  <td className="py-3 text-sm text-on-surface">{invoice.amount}</td>
                  <td className="py-3"><span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">{invoice.status}</span></td>
                  <td className="py-3 text-right"><button className="text-xs text-primary hover:text-primary/80 transition-colors"><span className="material-symbols-outlined text-base">download</span></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function NotificationsTab() {
  const [notifications, setNotifications] = useState({ usageAlerts: true, weeklyReports: true, securityAlerts: true, productUpdates: false });
  const toggleNotification = (key: keyof typeof notifications) => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    api.put("/settings/notifications", updated).catch(() => {});
  };
  const notificationItems: { key: keyof typeof notifications; label: string; description: string }[] = [
    { key: "usageAlerts", label: "Usage Alerts", description: "Get notified when you approach usage limits" },
    { key: "weeklyReports", label: "Weekly Reports", description: "Receive a weekly summary of your memory usage" },
    { key: "securityAlerts", label: "Security Alerts", description: "Important security notifications and login alerts" },
    { key: "productUpdates", label: "Product Updates", description: "New features, improvements, and changelog updates" },
  ];
  return (
    <div className="glass-card rounded-2xl p-8">
      <h3 className="text-lg font-semibold text-on-surface mb-2">Email Notifications</h3>
      <p className="text-sm text-on-surface-variant mb-6">Manage which email notifications you receive</p>
      <div className="space-y-1">
        {notificationItems.map((item) => (
          <div key={item.key} className="flex items-center justify-between py-4 border-b border-outline-variant/10 last:border-0">
            <div><p className="text-on-surface text-sm font-medium">{item.label}</p><p className="text-xs text-on-surface-variant mt-0.5">{item.description}</p></div>
            <Toggle enabled={notifications[item.key]} onToggle={() => toggleNotification(item.key)} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  return (
    <Layout variant="dashboard">
      <div className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-on-surface font-[family-name:var(--font-headline)] mb-8">Account Settings</h1>
        <div className="flex gap-6 border-b border-outline-variant/20 mb-8">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`flex items-center gap-2 pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === tab.key ? "text-primary border-primary" : "text-on-surface-variant border-transparent hover:text-on-surface"}`}>
              <span className="material-symbols-outlined text-lg">{tab.icon}</span>{tab.label}
            </button>
          ))}
        </div>
        {activeTab === "profile" && <ProfileTab />}
        {activeTab === "security" && <SecurityTab />}
        {activeTab === "billing" && <BillingTab />}
        {activeTab === "notifications" && <NotificationsTab />}
      </div>
    </Layout>
  );
}
