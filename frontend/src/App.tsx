import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Pricing from "./pages/Pricing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import MemoryExplorer from "./pages/MemoryExplorer";
import ApiKeys from "./pages/ApiKeys";
import Analytics from "./pages/Analytics";
import Docs from "./pages/Docs";
import Settings from "./pages/Settings";
import Onboarding from "./pages/Onboarding";
import Admin from "./pages/Admin";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/projects/:id" element={<ProjectDetail />} />
      <Route path="/memory-explorer" element={<MemoryExplorer />} />
      <Route path="/api-keys" element={<ApiKeys />} />
      <Route path="/analytics" element={<Analytics />} />
      <Route path="/docs" element={<Docs />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  );
}
