import { useState } from "react";
import Layout from "../components/Layout";

interface User { name: string; email: string; plan: "Free" | "Pro" | "Enterprise"; status: "Active" | "Suspended" | "Inactive"; joined: string; }

const allUsers: User[] = [
  { name: "Alex Kingston", email: "alex@memoryos.io", plan: "Pro", status: "Active", joined: "Jan 2026" },
  { name: "Sarah Chen", email: "sarah@company.co", plan: "Enterprise", status: "Active", joined: "Nov 2025" },
  { name: "Mike Johnson", email: "mike@startup.io", plan: "Pro", status: "Active", joined: "Feb 2026" },
  { name: "Emma Wilson", email: "emma@research.edu", plan: "Free", status: "Active", joined: "Mar 2026" },
  { name: "James Brown", email: "james@dev.com", plan: "Pro", status: "Suspended", joined: "Dec 2025" },
  { name: "Lisa Park", email: "lisa@agency.co", plan: "Enterprise", status: "Active", joined: "Oct 2025" },
  { name: "David Kim", email: "david@tech.io", plan: "Free", status: "Active", joined: "Mar 2026" },
  { name: "Maria Garcia", email: "maria@ai.co", plan: "Pro", status: "Active", joined: "Jan 2026" },
  { name: "Tom Anderson", email: "tom@lab.org", plan: "Free", status: "Inactive", joined: "Aug 2025" },
  { name: "Nina Patel", email: "nina@corp.com", plan: "Enterprise", status: "Active", joined: "Feb 2026" },
];

function getInitials(name: string) { return name.split(" ").map((n) => n[0]).join("").toUpperCase(); }

function PlanBadge({ plan }: { plan: User["plan"] }) {
  const styles = { Free: "border border-outline-variant/40 text-on-surface-variant", Pro: "bg-primary/20 text-primary", Enterprise: "bg-secondary/20 text-secondary" };
  return <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${styles[plan]}`}>{plan}</span>;
}

function StatusDot({ status }: { status: User["status"] }) {
  const colors = { Active: "bg-green-400", Suspended: "bg-error", Inactive: "bg-on-surface-variant/40" };
  return <div className="flex items-center gap-2"><div className={`w-2 h-2 rounded-full ${colors[status]}`} /><span className="text-sm text-on-surface-variant">{status}</span></div>;
}

export default function Admin() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredUsers = allUsers.filter((user) => {
    const matchesSearch = user.name.toLowerCase().includes(search.toLowerCase()) || user.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "All" || user.plan === roleFilter;
    return matchesSearch && matchesRole;
  });

  const stats = [
    { label: "Total Users", value: "12,847", icon: "group", color: "text-primary" },
    { label: "Active Subscriptions", value: "3,421", icon: "payments", color: "text-secondary" },
    { label: "Revenue (MTD)", value: "$98,420", icon: "attach_money", color: "text-tertiary" },
    { label: "System Health", value: "99.9%", icon: "monitor_heart", color: "text-green-400" },
  ];

  const systemStatus = [
    { service: "API Server", status: "Operational", color: "bg-green-400", textColor: "text-green-400" },
    { service: "Database", status: "Operational", color: "bg-green-400", textColor: "text-green-400" },
    { service: "CDN", status: "Degraded", color: "bg-yellow-400", textColor: "text-yellow-400" },
  ];

  return (
    <Layout variant="dashboard">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold text-on-surface font-[family-name:var(--font-headline)]">Admin Panel</h1>
          <span className="bg-error-container text-on-error-container rounded-full px-3 py-1 text-xs font-bold">Admin</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {stats.map((stat) => (
            <div key={stat.label} className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3"><p className="text-sm text-on-surface-variant">{stat.label}</p><span className={`material-symbols-outlined ${stat.color}`}>{stat.icon}</span></div>
              <p className="text-2xl font-bold text-on-surface">{stat.value}</p>
            </div>
          ))}
        </div>
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-on-surface mb-4">User Management</h2>
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">search</span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users..." className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl pl-10 pr-4 py-3 text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/50 transition-colors" />
            </div>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary/50 transition-colors appearance-none min-w-[140px]"><option>All</option><option>Admin</option><option>Pro</option><option>Free</option><option>Enterprise</option></select>
          </div>
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="border-b border-outline-variant/20"><th className="text-left text-xs text-on-surface-variant font-medium px-6 py-4">User</th><th className="text-left text-xs text-on-surface-variant font-medium px-6 py-4">Email</th><th className="text-left text-xs text-on-surface-variant font-medium px-6 py-4">Plan</th><th className="text-left text-xs text-on-surface-variant font-medium px-6 py-4">Status</th><th className="text-left text-xs text-on-surface-variant font-medium px-6 py-4">Joined</th><th className="text-right text-xs text-on-surface-variant font-medium px-6 py-4">Actions</th></tr></thead>
                <tbody>
                  {filteredUsers.map((user, i) => (
                    <tr key={i} className="border-b border-outline-variant/10 last:border-0 hover:bg-surface-container-high/30 transition-colors">
                      <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-xs font-bold text-on-surface">{getInitials(user.name)}</div><span className="text-sm font-medium text-on-surface">{user.name}</span></div></td>
                      <td className="px-6 py-4 text-sm text-on-surface-variant">{user.email}</td>
                      <td className="px-6 py-4"><PlanBadge plan={user.plan} /></td>
                      <td className="px-6 py-4"><StatusDot status={user.status} /></td>
                      <td className="px-6 py-4 text-sm text-on-surface-variant">{user.joined}</td>
                      <td className="px-6 py-4"><div className="flex items-center justify-end gap-2"><button className="text-xs text-primary hover:text-primary/80 transition-colors px-2 py-1 rounded-lg hover:bg-primary/10">Edit</button><button className="text-xs text-error hover:text-error/80 transition-colors px-2 py-1 rounded-lg hover:bg-error/10">Suspend</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="flex items-center justify-center gap-4 mt-6">
            <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="glass-card px-4 py-2 rounded-xl text-sm text-on-surface-variant hover:text-on-surface transition-colors disabled:opacity-40 disabled:cursor-not-allowed">Previous</button>
            <span className="text-sm text-on-surface-variant">Page {currentPage} of 12</span>
            <button onClick={() => setCurrentPage(Math.min(12, currentPage + 1))} disabled={currentPage === 12} className="glass-card px-4 py-2 rounded-xl text-sm text-on-surface-variant hover:text-on-surface transition-colors disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-on-surface mb-6">System Status</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {systemStatus.map((item) => (
              <div key={item.service} className="flex items-center gap-3 p-4 bg-surface-container-low/50 rounded-xl">
                <div className={`w-3 h-3 rounded-full ${item.color}`} />
                <div><p className="text-sm font-medium text-on-surface">{item.service}</p><p className={`text-xs ${item.textColor}`}>{item.status}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
