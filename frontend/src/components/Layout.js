import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard, Palette, Package, ShoppingCart,
  Factory, ArrowLeftRight, Truck, Settings, LogOut,
  Menu, X, ChevronDown, Scissors
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import "@/App.css";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/designs", icon: Palette, label: "Designs" },
  { to: "/materials", icon: Package, label: "Raw Materials" },
  { to: "/process-setup", icon: Settings, label: "Process & Averages" },
  { to: "/orders", icon: ShoppingCart, label: "Orders" },
  { to: "/production", icon: Factory, label: "Production" },
  { to: "/inventory", icon: ArrowLeftRight, label: "Inventory" },
  { to: "/dispatch", icon: Truck, label: "Dispatch" },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const roleLabel = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "";

  return (
    <div className="min-h-screen bg-[#F9F9F8]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`erp-sidebar ${sidebarOpen ? "open" : ""}`}
        data-testid="sidebar-nav"
      >
        <div className="flex items-center gap-2 px-5 py-5 border-b border-neutral-200">
          <Scissors className="w-6 h-6 text-[#FF5900]" />
          <span className="font-heading text-lg font-black tracking-tight">
            GarmentERP
          </span>
        </div>

        <nav className="py-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `erp-sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={() => setSidebarOpen(false)}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <div className="erp-main">
        {/* Header */}
        <header className="erp-header px-6 py-3 flex items-center justify-between">
          <button
            className="md:hidden p-1"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            data-testid="mobile-menu-btn"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="hidden md:block" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-2 text-sm hover:bg-neutral-100 px-3 py-1.5 transition-colors"
                data-testid="user-menu-trigger"
              >
                <div className="w-7 h-7 bg-[#FF5900] text-white flex items-center justify-center text-xs font-bold">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <span className="font-medium">{user?.name}</span>
                <span className="text-xs text-neutral-500 font-mono">{roleLabel}</span>
                <ChevronDown className="w-3 h-3 text-neutral-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-red-600 cursor-pointer"
                data-testid="logout-btn"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Content */}
        <main className="p-6 md:p-8 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
