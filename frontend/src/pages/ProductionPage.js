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
import { Plus, ChevronRight } from "lucide-react";

const LANE_COLORS = {
  "Dye": "bg-[#E0F2FE]",
  "Hand": "bg-[#FEF3C7]",
  "Stitching": "bg-[#FCE7F3]",
  "Merge": "bg-[#DCFCE7]",
};

export default function ProductionPage() {
  const [kanban, setKanban] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ order_id: "", process_id: "", qty_in: "", notes: "" });

  const fetchKanban = useCallback(async () => {
    try {
      const { data } = await api.get("/production/kanban");
      setKanban(data.kanban);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchKanban(); }, [fetchKanban]);

  useEffect(() => {
    api.get("/orders", { params: { limit: 200 } }).then(r => setOrders(r.data.orders)).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/production/batches", {
        order_id: form.order_id,
        process_id: form.process_id,
        qty_in: parseInt(form.qty_in) || 0,
        notes: form.notes
      });
      setCreateOpen(false);
      setForm({ order_id: "", process_id: "", qty_in: "", notes: "" });
      fetchKanban();
    } catch (err) {
      setError(formatError(err.response?.data?.detail));
    }
  };

  const updateBatch = async (batchId, updates) => {
    try {
      await api.put(`/production/batches/${batchId}`, updates);
      fetchKanban();
    } catch { /* ignore */ }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-[#FF5900] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="production-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight">Production</h1>
          <p className="text-sm text-neutral-500 mt-1">Kanban board — track WIP across processes</p>
        </div>
        <Button onClick={() => { setError(""); setCreateOpen(true); }} className="bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="create-batch-btn">
          <Plus className="w-4 h-4 mr-2" /> Add Batch
        </Button>
      </div>

      {/* Kanban Board */}
      <div className="erp-card border border-neutral-200 overflow-x-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 min-w-[800px]" data-testid="kanban-board">
          {kanban.map((lane) => (
            <div key={lane.process.id} className="kanban-column">
              <div className={`kanban-header ${LANE_COLORS[lane.process.name] || "bg-neutral-100"} flex items-center justify-between`}>
                <span>{lane.process.name}</span>
                <span className="bg-white/70 px-2 py-0.5 text-[10px] font-mono font-bold border border-neutral-200">
                  WIP {lane.wip}
                </span>
              </div>

              <div className="text-[10px] font-mono px-3 py-1.5 bg-neutral-50 border-b border-neutral-200 flex justify-between text-neutral-500">
                <span>IN: {lane.total_in}</span>
                <span>OUT: {lane.total_out}</span>
              </div>

              <div className="divide-y divide-neutral-100">
                {lane.batches.length === 0 ? (
                  <div className="p-4 text-center text-xs text-neutral-400">No batches</div>
                ) : lane.batches.map((batch) => (
                  <div key={batch.id} className="kanban-ticket" data-testid={`batch-${batch.id}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[11px] font-bold text-[#FF5900]">
                        {batch.order_no || "—"}
                      </span>
                      <span className={`badge-${batch.status} px-1.5 py-0.5 text-[10px] font-mono font-bold uppercase`}>
                        {batch.status}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500 mb-2">
                      {batch.design_no || "—"} | In: <span className="font-mono font-bold">{batch.qty_in}</span> → Out: <span className="font-mono font-bold">{batch.qty_out}</span>
                    </p>
                    {batch.status === "in_progress" && (
                      <div className="flex gap-1.5 mt-2">
                        <Input
                          type="number"
                          placeholder="Qty out"
                          className="h-7 text-xs rounded-none w-20"
                          data-testid={`batch-qty-out-${batch.id}`}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              const val = parseInt(e.target.value);
                              if (val > 0) {
                                updateBatch(batch.id, { qty_out: val });
                                e.target.value = "";
                              }
                            }
                          }}
                        />
                        <Button
                          size="sm"
                          className="h-7 text-[10px] rounded-none bg-green-600 hover:bg-green-700 text-white px-2"
                          onClick={() => updateBatch(batch.id, { status: "completed" })}
                          data-testid={`complete-batch-${batch.id}`}
                        >
                          Complete
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Batch Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="rounded-none max-w-md">
          <DialogHeader><DialogTitle className="font-heading font-bold">Add Production Batch</DialogTitle></DialogHeader>
          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 border border-red-200">{error}</p>}
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Order</Label>
              <Select value={form.order_id} onValueChange={(v) => setForm({ ...form, order_id: v })}>
                <SelectTrigger className="rounded-none" data-testid="batch-order-select"><SelectValue placeholder="Select order" /></SelectTrigger>
                <SelectContent>
                  {orders.map(o => <SelectItem key={o.id} value={o.id}>{o.order_no} — {o.design_no || "N/A"}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Process</Label>
              <Select value={form.process_id} onValueChange={(v) => setForm({ ...form, process_id: v })}>
                <SelectTrigger className="rounded-none" data-testid="batch-process-select"><SelectValue placeholder="Select process" /></SelectTrigger>
                <SelectContent>
                  {kanban.map(k => <SelectItem key={k.process.id} value={k.process.id}>{k.process.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Quantity In</Label>
              <Input type="number" value={form.qty_in} onChange={(e) => setForm({ ...form, qty_in: e.target.value })} required className="rounded-none" data-testid="batch-qty-input" />
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Notes</Label>
              <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="rounded-none" />
            </div>
            <Button type="submit" className="w-full bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="submit-batch-btn">
              Add Batch
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
