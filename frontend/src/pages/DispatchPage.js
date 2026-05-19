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
import { Plus, Truck, CheckCircle } from "lucide-react";

export default function DispatchPage() {
  const [dispatches, setDispatches] = useState([]);
  const [total, setTotal] = useState(0);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ order_id: "", dispatched_qty: "", notes: "" });

  const fetchDispatches = useCallback(async () => {
    try {
      const { data } = await api.get("/dispatches");
      setDispatches(data.dispatches);
      setTotal(data.total);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchDispatches(); }, [fetchDispatches]);

  useEffect(() => {
    api.get("/orders", { params: { limit: 200 } }).then(r => setOrders(r.data.orders)).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/dispatches", {
        order_id: form.order_id,
        dispatched_qty: parseInt(form.dispatched_qty) || 0,
        notes: form.notes
      });
      setCreateOpen(false);
      setForm({ order_id: "", dispatched_qty: "", notes: "" });
      fetchDispatches();
      // Refresh orders
      api.get("/orders", { params: { limit: 200 } }).then(r => setOrders(r.data.orders)).catch(() => {});
    } catch (err) {
      setError(formatError(err.response?.data?.detail));
    }
  };

  const getSelectedOrder = () => orders.find(o => o.id === form.order_id);
  const selectedOrder = getSelectedOrder();

  return (
    <div className="space-y-6" data-testid="dispatch-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight">Dispatch</h1>
          <p className="text-sm text-neutral-500 mt-1">{total} dispatch records</p>
        </div>
        <Button onClick={() => { setError(""); setCreateOpen(true); }} className="bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="create-dispatch-btn">
          <Plus className="w-4 h-4 mr-2" /> New Dispatch
        </Button>
      </div>

      <div className="erp-card overflow-x-auto">
        <table className="erp-table w-full" data-testid="dispatch-table">
          <thead>
            <tr>
              <th>Order No</th>
              <th>Design</th>
              <th>Dispatched</th>
              <th>Total Qty</th>
              <th>Progress</th>
              <th>Notes</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="text-center py-8 text-neutral-400">Loading...</td></tr>
            ) : dispatches.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-neutral-400">No dispatches yet</td></tr>
            ) : dispatches.map((d) => {
              const pct = d.total_qty > 0 ? Math.round((d.dispatched_qty / d.total_qty) * 100) : 0;
              return (
                <tr key={d.id}>
                  <td className="font-mono text-xs font-bold">{d.order_no || "—"}</td>
                  <td className="font-mono text-xs">{d.design_no || "—"}</td>
                  <td className="font-mono text-xs font-bold">{d.dispatched_qty}</td>
                  <td className="font-mono text-xs">{d.total_qty || "—"}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-neutral-200">
                        <div className="h-full bg-[#FF5900]" style={{ width: `${Math.min(pct, 100)}%` }} />
                      </div>
                      <span className="font-mono text-[10px] font-bold">{pct}%</span>
                      {pct >= 100 && <CheckCircle className="w-3 h-3 text-green-600" />}
                    </div>
                  </td>
                  <td className="text-xs text-neutral-500 max-w-[150px] truncate">{d.notes || "—"}</td>
                  <td className="text-xs text-neutral-500">{d.date ? new Date(d.date).toLocaleDateString() : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="rounded-none max-w-md">
          <DialogHeader><DialogTitle className="font-heading font-bold">Create Dispatch</DialogTitle></DialogHeader>
          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 border border-red-200">{error}</p>}
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Order</Label>
              <Select value={form.order_id} onValueChange={(v) => setForm({ ...form, order_id: v })}>
                <SelectTrigger className="rounded-none" data-testid="dispatch-order-select"><SelectValue placeholder="Select order" /></SelectTrigger>
                <SelectContent>
                  {orders.filter(o => o.status !== "cancelled").map(o => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.order_no} — {o.design_no || "N/A"} ({(o.dispatched_qty || 0)}/{o.total_qty})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedOrder && (
              <div className="bg-neutral-50 border border-neutral-200 p-3 text-xs space-y-1">
                <p>Order: <span className="font-mono font-bold">{selectedOrder.order_no}</span></p>
                <p>Total Qty: <span className="font-mono font-bold">{selectedOrder.total_qty}</span></p>
                <p>Already Dispatched: <span className="font-mono font-bold">{selectedOrder.dispatched_qty || 0}</span></p>
                <p>Remaining: <span className="font-mono font-bold text-[#FF5900]">{selectedOrder.total_qty - (selectedOrder.dispatched_qty || 0)}</span></p>
              </div>
            )}
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Dispatch Quantity</Label>
              <Input type="number" value={form.dispatched_qty} onChange={(e) => setForm({ ...form, dispatched_qty: e.target.value })} required className="rounded-none" data-testid="dispatch-qty-input" />
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Notes</Label>
              <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="rounded-none" />
            </div>
            <Button type="submit" className="w-full bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="submit-dispatch-btn">
              <Truck className="w-4 h-4 mr-2" /> Dispatch
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
