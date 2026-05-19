import { useState, useEffect, useCallback } from "react";
import api, { formatError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Plus, Search, Eye, Trash2, Calculator } from "lucide-react";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [requirementsOpen, setRequirementsOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [requirements, setRequirements] = useState(null);
  const [designs, setDesigns] = useState([]);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    design_id: "", total_qty: "", colors: "", sizes: "", notes: ""
  });

  const fetchOrders = useCallback(async () => {
    try {
      const params = { search };
      if (statusFilter && statusFilter !== "all") params.status = statusFilter;
      const { data } = await api.get("/orders", { params });
      setOrders(data.orders);
      setTotal(data.total);
    } catch { /* ignore */ }
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  useEffect(() => {
    api.get("/designs", { params: { limit: 200 } }).then(r => setDesigns(r.data.designs)).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/orders", {
        design_id: form.design_id,
        total_qty: parseInt(form.total_qty) || 0,
        colors: form.colors ? form.colors.split(",").map(s => s.trim()) : [],
        sizes: form.sizes ? form.sizes.split(",").map(s => s.trim()) : [],
        notes: form.notes
      });
      setCreateOpen(false);
      setForm({ design_id: "", total_qty: "", colors: "", sizes: "", notes: "" });
      fetchOrders();
    } catch (err) {
      setError(formatError(err.response?.data?.detail));
    }
  };

  const viewDetail = async (id) => {
    const { data } = await api.get(`/orders/${id}`);
    setSelectedOrder(data);
    setDetailOpen(true);
  };

  const viewRequirements = async (id) => {
    const { data } = await api.get(`/orders/${id}/requirements`);
    setRequirements(data);
    setRequirementsOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this order?")) return;
    await api.delete(`/orders/${id}`);
    fetchOrders();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/orders/${id}`, { status });
    fetchOrders();
  };

  return (
    <div className="space-y-6" data-testid="orders-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight">Orders</h1>
          <p className="text-sm text-neutral-500 mt-1">{total} orders total</p>
        </div>
        <Button onClick={() => { setError(""); setCreateOpen(true); }} className="bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="create-order-btn">
          <Plus className="w-4 h-4 mr-2" /> New Order
        </Button>
      </div>

      <div className="flex gap-3 items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <Input placeholder="Search orders..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-none" data-testid="order-search-input" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 rounded-none" data-testid="order-status-filter">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="erp-card overflow-x-auto">
        <table className="erp-table w-full" data-testid="orders-table">
          <thead>
            <tr>
              <th>Order No</th>
              <th>Design</th>
              <th>Qty</th>
              <th>Colors</th>
              <th>Status</th>
              <th>Dispatched</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="text-center py-8 text-neutral-400">Loading...</td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-8 text-neutral-400">No orders found</td></tr>
            ) : orders.map((o) => (
              <tr key={o.id}>
                <td className="font-mono text-xs font-bold">{o.order_no}</td>
                <td className="font-mono text-xs">{o.design_no || o.design_category || "—"}</td>
                <td className="font-mono text-xs font-bold">{o.total_qty}</td>
                <td className="text-xs">{Array.isArray(o.colors) ? o.colors.join(", ") : o.colors || "—"}</td>
                <td>
                  <span className={`badge-${o.status} px-2 py-0.5 text-xs font-mono font-bold uppercase`}>
                    {o.status}
                  </span>
                </td>
                <td className="font-mono text-xs">{o.dispatched_qty || 0} / {o.total_qty}</td>
                <td className="text-xs text-neutral-500">{o.created_at ? new Date(o.created_at).toLocaleDateString() : "—"}</td>
                <td>
                  <div className="flex gap-1">
                    <button onClick={() => viewDetail(o.id)} className="p-1.5 hover:bg-neutral-100" data-testid={`view-order-${o.order_no}`}>
                      <Eye className="w-4 h-4 text-neutral-600" />
                    </button>
                    <button onClick={() => viewRequirements(o.id)} className="p-1.5 hover:bg-blue-50" title="Material Requirements" data-testid={`req-order-${o.order_no}`}>
                      <Calculator className="w-4 h-4 text-blue-600" />
                    </button>
                    <button onClick={() => handleDelete(o.id)} className="p-1.5 hover:bg-red-50" data-testid={`delete-order-${o.order_no}`}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="rounded-none max-w-md">
          <DialogHeader><DialogTitle className="font-heading font-bold">Create Order</DialogTitle></DialogHeader>
          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 border border-red-200">{error}</p>}
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Design</Label>
              <Select value={form.design_id} onValueChange={(v) => setForm({ ...form, design_id: v })}>
                <SelectTrigger className="rounded-none" data-testid="order-design-select"><SelectValue placeholder="Select design" /></SelectTrigger>
                <SelectContent>
                  {designs.map(d => <SelectItem key={d.id} value={d.id}>{d.design_no} — {d.category}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Total Quantity</Label>
              <Input type="number" value={form.total_qty} onChange={(e) => setForm({ ...form, total_qty: e.target.value })} required className="rounded-none" data-testid="order-qty-input" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Colors (comma sep)</Label>
                <Input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="Red, Blue" className="rounded-none" />
              </div>
              <div>
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Sizes (comma sep)</Label>
                <Input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} placeholder="S, M, L, XL" className="rounded-none" />
              </div>
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Notes</Label>
              <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="rounded-none" />
            </div>
            <Button type="submit" className="w-full bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="submit-order-btn">
              Create Order
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="rounded-none max-w-lg">
          <DialogHeader><DialogTitle className="font-heading font-bold">Order: {selectedOrder?.order_no}</DialogTitle></DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-neutral-500">Design:</span> <span className="font-mono font-bold">{selectedOrder.design_no}</span></div>
                <div><span className="text-neutral-500">Qty:</span> <span className="font-mono font-bold">{selectedOrder.total_qty}</span></div>
                <div><span className="text-neutral-500">Colors:</span> {Array.isArray(selectedOrder.colors) ? selectedOrder.colors.join(", ") : selectedOrder.colors || "—"}</div>
                <div><span className="text-neutral-500">Sizes:</span> {Array.isArray(selectedOrder.sizes) ? selectedOrder.sizes.join(", ") : selectedOrder.sizes || "—"}</div>
                <div><span className="text-neutral-500">Status:</span> <span className={`badge-${selectedOrder.status} px-2 py-0.5 text-xs font-mono font-bold uppercase`}>{selectedOrder.status}</span></div>
                <div><span className="text-neutral-500">Dispatched:</span> <span className="font-mono">{selectedOrder.dispatched_qty || 0}</span></div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => updateStatus(selectedOrder.id, "in_progress")} className="rounded-none text-xs bg-blue-600 hover:bg-blue-700 text-white">Mark In Progress</Button>
                <Button size="sm" onClick={() => updateStatus(selectedOrder.id, "completed")} className="rounded-none text-xs bg-green-600 hover:bg-green-700 text-white">Mark Completed</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Requirements Dialog */}
      <Dialog open={requirementsOpen} onOpenChange={setRequirementsOpen}>
        <DialogContent className="rounded-none max-w-xl">
          <DialogHeader><DialogTitle className="font-heading font-bold">Material Requirements</DialogTitle></DialogHeader>
          {requirements && (
            <div>
              <p className="text-sm text-neutral-500 mb-3">
                Order: <span className="font-mono font-bold">{requirements.order?.order_no}</span> | Qty: <span className="font-mono font-bold">{requirements.order?.total_qty}</span>
              </p>
              {requirements.requirements.length > 0 ? (
                <table className="erp-table w-full">
                  <thead><tr><th>Material</th><th>Avg/Piece</th><th>Required</th><th>In Stock</th><th>Shortage</th></tr></thead>
                  <tbody>
                    {requirements.requirements.map((r, i) => (
                      <tr key={i}>
                        <td className="font-medium">{r.material_name}</td>
                        <td className="font-mono text-xs">{r.avg_per_piece} {r.unit}</td>
                        <td className="font-mono text-xs font-bold">{r.required_qty}</td>
                        <td className="font-mono text-xs">{r.available_stock}</td>
                        <td className={`font-mono text-xs font-bold ${r.shortage > 0 ? "text-red-600" : "text-green-600"}`}>
                          {r.shortage > 0 ? `-${r.shortage}` : "OK"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-neutral-400">No averages defined for this design. Set up averages first.</p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
