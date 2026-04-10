import Navbar from "./Navbar";
import DashboardNavbar from "./DashboardNavbar";
import Footer from "./Footer";

interface LayoutProps {
  children: React.ReactNode;
  variant?: "public" | "dashboard";
}

export default function Layout({ children, variant = "public" }: LayoutProps) {
  if (variant === "dashboard") {
    return (
      <div className="min-h-screen flex flex-col">
        <DashboardNavbar />
        <main className="flex-1 pt-20">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20">{children}</main>
      <Footer />
    </div>
  );
}
