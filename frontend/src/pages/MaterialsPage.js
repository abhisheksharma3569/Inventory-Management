import { useState, useEffect, useCallback } from "react";
import api, { formatError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog";
import { Plus, Search, Pencil, Trash2, AlertTriangle } from "lucide-react";

export default function MaterialsPage() {
  const [materials, setMaterials] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "", category: "", supplier: "", unit: "meters", stock_qty: "", rate: ""
  });

  const fetchMaterials = useCallback(async () => {
    try {
      const { data } = await api.get("/materials", { params: { search } });
      setMaterials(data.materials);
      setTotal(data.total);
    } catch { /* ignore */ }
    setLoading(false);
  }, [search]);

  useEffect(() => { fetchMaterials(); }, [fetchMaterials]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", category: "", supplier: "", unit: "meters", stock_qty: "", rate: "" });
    setError("");
    setDialogOpen(true);
  };

  const openEdit = (m) => {
    setEditing(m);
    setForm({
      name: m.name, category: m.category || "", supplier: m.supplier || "",
      unit: m.unit || "meters", stock_qty: String(m.stock_qty || 0), rate: String(m.rate || 0)
    });
    setError("");
    setDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      stock_qty: parseFloat(form.stock_qty) || 0,
      rate: parseFloat(form.rate) || 0
    };
    try {
      if (editing) {
        await api.put(`/materials/${editing.id}`, payload);
      } else {
        await api.post("/materials", payload);
      }
      setDialogOpen(false);
      fetchMaterials();
    } catch (err) {
      setError(formatError(err.response?.data?.detail));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this material?")) return;
    await api.delete(`/materials/${id}`);
    fetchMaterials();
  };

  return (
    <div className="space-y-6" data-testid="materials-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight">Raw Materials</h1>
          <p className="text-sm text-neutral-500 mt-1">{total} materials in stock</p>
        </div>
        <Button onClick={openCreate} className="bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="create-material-btn">
          <Plus className="w-4 h-4 mr-2" /> Add Material
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
        <Input placeholder="Search materials..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-none" data-testid="material-search-input" />
      </div>

      <div className="erp-card overflow-x-auto">
        <table className="erp-table w-full" data-testid="materials-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Supplier</th>
              <th>Unit</th>
              <th>Stock</th>
              <th>Rate</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="text-center py-8 text-neutral-400">Loading...</td></tr>
            ) : materials.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-neutral-400">No materials found</td></tr>
            ) : materials.map((m) => (
              <tr key={m.id}>
                <td className="font-medium">{m.name}</td>
                <td>{m.category || "—"}</td>
                <td>{m.supplier || "—"}</td>
                <td className="font-mono text-xs">{m.unit}</td>
                <td>
                  <span className={`font-mono text-xs font-bold ${m.stock_qty <= 10 ? "text-red-600" : ""}`}>
                    {m.stock_qty}
                    {m.stock_qty <= 10 && <AlertTriangle className="w-3 h-3 inline ml-1 text-red-500" />}
                  </span>
                </td>
                <td className="font-mono text-xs">{m.rate}</td>
                <td>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(m)} className="p-1.5 hover:bg-neutral-100" data-testid={`edit-material-${m.name}`}>
                      <Pencil className="w-4 h-4 text-neutral-600" />
                    </button>
                    <button onClick={() => handleDelete(m.id)} className="p-1.5 hover:bg-red-50" data-testid={`delete-material-${m.name}`}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-none max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold">{editing ? "Edit Material" : "Add Material"}</DialogTitle>
          </DialogHeader>
          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 border border-red-200">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="rounded-none" data-testid="material-name-input" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Category</Label>
                <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-none" />
              </div>
              <div>
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Supplier</Label>
                <Input value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} className="rounded-none" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Unit</Label>
                <Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="rounded-none" />
              </div>
              <div>
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Stock Qty</Label>
                <Input type="number" step="0.01" value={form.stock_qty} onChange={(e) => setForm({ ...form, stock_qty: e.target.value })} className="rounded-none" data-testid="material-stock-input" />
              </div>
              <div>
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Rate</Label>
                <Input type="number" step="0.01" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} className="rounded-none" data-testid="material-rate-input" />
              </div>
            </div>
            <Button type="submit" className="w-full bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="submit-material-btn">
              {editing ? "Update Material" : "Add Material"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
