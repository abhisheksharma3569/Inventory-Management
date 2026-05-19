import { useState, useEffect, useCallback } from "react";
import api, { formatError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";

export default function InventoryPage() {
  const [transactions, setTransactions] = useState([]);
  const [total, setTotal] = useState(0);
  const [materials, setMaterials] = useState([]);
  const [processes, setProcesses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [typeFilter, setTypeFilter] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [issueForm, setIssueForm] = useState({ material_id: "", qty: "", process_id: "", order_id: "", notes: "" });
  const [receiveForm, setReceiveForm] = useState({ material_id: "", qty: "", process_id: "", order_id: "", notes: "" });

  const fetchTxns = useCallback(async () => {
    try {
      const params = {};
      if (typeFilter && typeFilter !== "all") params.type = typeFilter;
      const { data } = await api.get("/inventory", { params });
      setTransactions(data.transactions);
      setTotal(data.total);
    } catch { /* ignore */ }
    setLoading(false);
  }, [typeFilter]);

  useEffect(() => { fetchTxns(); }, [fetchTxns]);

  useEffect(() => {
    Promise.all([
      api.get("/materials", { params: { limit: 200 } }),
      api.get("/production/processes"),
      api.get("/orders", { params: { limit: 200 } }),
    ]).then(([m, p, o]) => {
      setMaterials(m.data.materials);
      setProcesses(p.data.processes);
      setOrders(o.data.orders);
    }).catch(() => {});
  }, []);

  const handleIssue = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/inventory", {
        type: "issue",
        material_id: issueForm.material_id,
        qty: parseFloat(issueForm.qty) || 0,
        process_id: issueForm.process_id,
        order_id: issueForm.order_id,
        notes: issueForm.notes
      });
      setIssueForm({ material_id: "", qty: "", process_id: "", order_id: "", notes: "" });
      fetchTxns();
    } catch (err) {
      setError(formatError(err.response?.data?.detail));
    }
  };

  const handleReceive = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/inventory", {
        type: "receive",
        material_id: receiveForm.material_id,
        qty: parseFloat(receiveForm.qty) || 0,
        process_id: receiveForm.process_id,
        order_id: receiveForm.order_id,
        notes: receiveForm.notes
      });
      setReceiveForm({ material_id: "", qty: "", process_id: "", order_id: "", notes: "" });
      fetchTxns();
    } catch (err) {
      setError(formatError(err.response?.data?.detail));
    }
  };

  const renderForm = (type, formState, setFormState, onSubmit) => (
    <form onSubmit={onSubmit} className="space-y-4" data-testid={`${type}-form`}>
      {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 border border-red-200">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Material</Label>
          <Select value={formState.material_id} onValueChange={(v) => setFormState({ ...formState, material_id: v })}>
            <SelectTrigger className="rounded-none" data-testid={`${type}-material-select`}><SelectValue placeholder="Select material" /></SelectTrigger>
            <SelectContent>
              {materials.map(m => <SelectItem key={m.id} value={m.id}>{m.name} ({m.stock_qty} {m.unit})</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Quantity</Label>
          <Input type="number" step="0.01" value={formState.qty} onChange={(e) => setFormState({ ...formState, qty: e.target.value })} required className="rounded-none" data-testid={`${type}-qty-input`} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Process</Label>
          <Select value={formState.process_id} onValueChange={(v) => setFormState({ ...formState, process_id: v })}>
            <SelectTrigger className="rounded-none"><SelectValue placeholder="Optional" /></SelectTrigger>
            <SelectContent>
              {processes.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Order</Label>
          <Select value={formState.order_id} onValueChange={(v) => setFormState({ ...formState, order_id: v })}>
            <SelectTrigger className="rounded-none"><SelectValue placeholder="Optional" /></SelectTrigger>
            <SelectContent>
              {orders.map(o => <SelectItem key={o.id} value={o.id}>{o.order_no}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Notes</Label>
        <Input value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} className="rounded-none" />
      </div>
      <Button type="submit" className={`w-full rounded-none font-semibold text-white ${type === "issue" ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}`} data-testid={`submit-${type}-btn`}>
        {type === "issue" ? "Issue Material" : "Receive Material"}
      </Button>
    </form>
  );

  return (
    <div className="space-y-6" data-testid="inventory-page">
      <div>
        <h1 className="font-heading text-3xl font-black tracking-tight">Inventory</h1>
        <p className="text-sm text-neutral-500 mt-1">Issue and receive raw materials</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Forms */}
        <div className="lg:col-span-1">
          <Tabs defaultValue="issue">
            <TabsList className="w-full rounded-none">
              <TabsTrigger value="issue" className="flex-1 rounded-none" data-testid="issue-tab">
                <ArrowUpRight className="w-3 h-3 mr-1" /> Issue
              </TabsTrigger>
              <TabsTrigger value="receive" className="flex-1 rounded-none" data-testid="receive-tab">
                <ArrowDownLeft className="w-3 h-3 mr-1" /> Receive
              </TabsTrigger>
            </TabsList>
            <TabsContent value="issue" className="erp-card p-4 mt-0 border-t-0">
              {renderForm("issue", issueForm, setIssueForm, handleIssue)}
            </TabsContent>
            <TabsContent value="receive" className="erp-card p-4 mt-0 border-t-0">
              {renderForm("receive", receiveForm, setReceiveForm, handleReceive)}
            </TabsContent>
          </Tabs>
        </div>

        {/* Transaction Log */}
        <div className="lg:col-span-2 erp-card">
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h3 className="font-heading text-base font-bold">Transaction Log</h3>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32 rounded-none h-8 text-xs" data-testid="txn-type-filter">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="issue">Issues</SelectItem>
                <SelectItem value="receive">Receives</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="overflow-x-auto">
            <table className="erp-table w-full" data-testid="txn-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Material</th>
                  <th>Qty</th>
                  <th>Process</th>
                  <th>Order</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="text-center py-6 text-neutral-400">Loading...</td></tr>
                ) : transactions.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-6 text-neutral-400">No transactions yet</td></tr>
                ) : transactions.map((t) => (
                  <tr key={t.id}>
                    <td>
                      {t.type === "issue" ? (
                        <span className="flex items-center gap-1 text-red-600 text-xs font-bold uppercase">
                          <ArrowUpRight className="w-3 h-3" /> Issue
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-green-600 text-xs font-bold uppercase">
                          <ArrowDownLeft className="w-3 h-3" /> Receive
                        </span>
                      )}
                    </td>
                    <td className="font-medium text-sm">{t.material_name || "—"}</td>
                    <td className="font-mono text-xs font-bold">{t.qty} {t.material_unit || ""}</td>
                    <td className="text-xs">{t.process_name || "—"}</td>
                    <td className="font-mono text-xs">{t.order_no || "—"}</td>
                    <td className="text-xs text-neutral-500">{t.timestamp ? new Date(t.timestamp).toLocaleString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
