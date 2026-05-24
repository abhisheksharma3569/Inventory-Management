import { useState, useEffect } from "react";
import api from "@/lib/api";
import {
  ShoppingCart, Package, Factory, AlertTriangle,
  TrendingUp, Truck, ArrowRight
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function StatCard({ icon: Icon, label, value, color, sub, onClick }) {
  return (
    <div
      className="erp-card p-5 cursor-pointer group"
      onClick={onClick}
      data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-neutral-500 mb-2">
            {label}
          </p>
          <p className="text-3xl font-heading font-black tracking-tight">{value}</p>
          {sub && <p className="text-xs text-neutral-500 mt-1">{sub}</p>}
        </div>
        <div className={`p-2 ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/dashboard/stats").then((r) => {
      setStats(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-[#FF5900] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-8" data-testid="dashboard-page">
      <div>
        <h1 className="font-heading text-3xl font-black tracking-tight">Dashboard</h1>
        <p className="text-sm text-neutral-500 mt-1">Production overview and key metrics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={ShoppingCart}
          label="Total Orders"
          value={stats.total_orders}
          color="bg-blue-50 text-blue-600"
          sub={`${stats.pending_orders} pending`}
          onClick={() => navigate("/orders")}
        />
        <StatCard
          icon={Factory}
          label="Active Production"
          value={stats.active_batches}
          color="bg-orange-50 text-[#FF5900]"
          sub={`${stats.in_progress_orders} orders in progress`}
          onClick={() => navigate("/production")}
        />
        <StatCard
          icon={AlertTriangle}
          label="Low Stock Alerts"
          value={stats.low_stock_count}
          color="bg-yellow-50 text-yellow-600"
          sub="Materials below threshold"
          onClick={() => navigate("/materials")}
        />
        <StatCard
          icon={Truck}
          label="Dispatched"
          value={stats.total_dispatches}
          color="bg-green-50 text-green-600"
          sub={`${stats.completed_orders} orders completed`}
          onClick={() => navigate("/dispatch")}
        />
      </div>

      {/* WIP + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* WIP Summary */}
        <div className="erp-card lg:col-span-1">
          <div className="px-5 py-4 border-b border-neutral-200">
            <h3 className="font-heading text-base font-bold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#FF5900]" />
              WIP Summary
            </h3>
          </div>
          <div className="divide-y divide-neutral-200">
            {stats.wip_summary.map((w) => (
              <div
                key={w.process_id}
                className="px-5 py-3 flex items-center justify-between cursor-pointer hover:bg-neutral-50 transition-colors group"
                onClick={() => navigate("/production")}
              >
                <span className="text-sm font-medium group-hover:text-[#FF5900]">{w.process}</span>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-neutral-500">In: <span className="font-mono font-bold text-neutral-800">{w.total_in}</span></span>
                  <span className="text-neutral-500">Out: <span className="font-mono font-bold text-neutral-800">{w.total_out}</span></span>
                  <span className="bg-orange-50 text-[#FF5900] font-mono font-bold px-2 py-0.5 border border-orange-200">
                    WIP {w.wip}
                  </span>
                </div>
              </div>
            ))}
            {stats.wip_summary.length === 0 && (
              <p className="px-5 py-4 text-sm text-neutral-400">No production data yet</p>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="erp-card lg:col-span-2">
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h3 className="font-heading text-base font-bold">Recent Orders</h3>
            <button
              onClick={() => navigate("/orders")}
              className="text-xs text-[#FF5900] font-semibold flex items-center gap-1 hover:underline"
              data-testid="view-all-orders-btn"
            >
              View All <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="erp-table w-full">
              <thead>
                <tr>
                  <th>Order No</th>
                  <th>Design</th>
                  <th>Qty</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_orders.map((o) => (
                  <tr
                    key={o.id}
                    className="cursor-pointer hover:bg-neutral-50 transition-colors"
                    onClick={() => navigate("/orders")}
                  >
                    <td className="font-mono text-xs font-bold">{o.order_no}</td>
                    <td className="font-mono text-xs">{o.design_no || "—"}</td>
                    <td className="font-mono text-xs">{o.total_qty}</td>
                    <td>
                      <span className={`badge-${o.status} px-2 py-0.5 text-xs font-mono font-bold uppercase`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="text-xs text-neutral-500">
                      {o.created_at ? new Date(o.created_at).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
                {stats.recent_orders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center text-neutral-400 py-6">No orders yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
