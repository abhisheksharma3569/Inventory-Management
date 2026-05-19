import { useState, useEffect, useCallback } from "react";
import api, { formatError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Plus, Search, Trash2, Eye } from "lucide-react";

export default function DesignsPage() {
  const [designs, setDesigns] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedDesign, setSelectedDesign] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [error, setError] = useState("");

  // Form state
  const [form, setForm] = useState({
    design_no: "", category: "", hsn_code: "", supplier: "", image_url: ""
  });

  // Component form
  const [compForm, setCompForm] = useState({
    raw_material_id: "", color: "", qty_per_piece: ""
  });

  const fetchDesigns = useCallback(async () => {
    try {
      const { data } = await api.get("/designs", { params: { search } });
      setDesigns(data.designs);
      setTotal(data.total);
    } catch { /* ignore */ }
    setLoading(false);
  }, [search]);

  const fetchMaterials = useCallback(async () => {
    try {
      const { data } = await api.get("/materials", { params: { limit: 200 } });
      setMaterials(data.materials);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { fetchDesigns(); }, [fetchDesigns]);
  useEffect(() => { fetchMaterials(); }, [fetchMaterials]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/designs", form);
      setCreateOpen(false);
      setForm({ design_no: "", category: "", hsn_code: "", supplier: "", image_url: "" });
      fetchDesigns();
    } catch (err) {
      setError(formatError(err.response?.data?.detail));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this design?")) return;
    await api.delete(`/designs/${id}`);
    fetchDesigns();
  };

  const viewDetail = async (id) => {
    const { data } = await api.get(`/designs/${id}`);
    setSelectedDesign(data);
    setDetailOpen(true);
  };

  const addComponent = async (e) => {
    e.preventDefault();
    if (!selectedDesign) return;
    try {
      await api.post(`/designs/${selectedDesign.id}/components`, {
        ...compForm,
        qty_per_piece: parseFloat(compForm.qty_per_piece) || 0
      });
      const { data } = await api.get(`/designs/${selectedDesign.id}`);
      setSelectedDesign(data);
      setCompForm({ raw_material_id: "", color: "", qty_per_piece: "" });
    } catch (err) {
      setError(formatError(err.response?.data?.detail));
    }
  };

  const removeComponent = async (compId) => {
    if (!selectedDesign) return;
    await api.delete(`/designs/${selectedDesign.id}/components/${compId}`);
    const { data } = await api.get(`/designs/${selectedDesign.id}`);
    setSelectedDesign(data);
  };

  return (
    <div className="space-y-6" data-testid="designs-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight">Designs</h1>
          <p className="text-sm text-neutral-500 mt-1">{total} designs total</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="create-design-btn">
              <Plus className="w-4 h-4 mr-2" /> New Design
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-none max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading font-bold">Create Design</DialogTitle>
            </DialogHeader>
            {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 border border-red-200">{error}</p>}
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Design No</Label>
                <Input value={form.design_no} onChange={(e) => setForm({ ...form, design_no: e.target.value })} required className="rounded-none" data-testid="design-no-input" />
              </div>
              <div>
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Category</Label>
                <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required className="rounded-none" data-testid="design-category-input" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">HSN Code</Label>
                  <Input value={form.hsn_code} onChange={(e) => setForm({ ...form, hsn_code: e.target.value })} className="rounded-none" />
                </div>
                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Supplier</Label>
                  <Input value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} className="rounded-none" />
                </div>
              </div>
              <div>
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Image URL</Label>
                <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." className="rounded-none" />
              </div>
              <Button type="submit" className="w-full bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="submit-design-btn">
                Create Design
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
        <Input
          placeholder="Search designs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 rounded-none"
          data-testid="design-search-input"
        />
      </div>

      {/* Table */}
      <div className="erp-card overflow-x-auto">
        <table className="erp-table w-full" data-testid="designs-table">
          <thead>
            <tr>
              <th>Design No</th>
              <th>Category</th>
              <th>HSN Code</th>
              <th>Supplier</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-8 text-neutral-400">Loading...</td></tr>
            ) : designs.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 text-neutral-400">No designs found</td></tr>
            ) : designs.map((d) => (
              <tr key={d.id}>
                <td className="font-mono text-xs font-bold">{d.design_no}</td>
                <td>{d.category}</td>
                <td className="font-mono text-xs">{d.hsn_code || "—"}</td>
                <td>{d.supplier || "—"}</td>
                <td className="text-xs text-neutral-500">{d.created_at ? new Date(d.created_at).toLocaleDateString() : "—"}</td>
                <td>
                  <div className="flex gap-1">
                    <button onClick={() => viewDetail(d.id)} className="p-1.5 hover:bg-neutral-100 transition-colors" data-testid={`view-design-${d.design_no}`}>
                      <Eye className="w-4 h-4 text-neutral-600" />
                    </button>
                    <button onClick={() => handleDelete(d.id)} className="p-1.5 hover:bg-red-50 transition-colors" data-testid={`delete-design-${d.design_no}`}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="rounded-none max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold">
              Design: {selectedDesign?.design_no}
            </DialogTitle>
          </DialogHeader>
          {selectedDesign && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-neutral-500">Category:</span> <span className="font-medium">{selectedDesign.category}</span></div>
                <div><span className="text-neutral-500">HSN:</span> <span className="font-mono">{selectedDesign.hsn_code || "—"}</span></div>
                <div><span className="text-neutral-500">Supplier:</span> <span className="font-medium">{selectedDesign.supplier || "—"}</span></div>
              </div>

              {selectedDesign.image_url && (
                <img src={selectedDesign.image_url} alt="Design" className="w-full max-h-48 object-contain border border-neutral-200" />
              )}

              {/* Components */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-neutral-500 mb-3">Components</h4>
                {selectedDesign.components?.length > 0 ? (
                  <table className="erp-table w-full">
                    <thead><tr><th>Material</th><th>Color</th><th>Qty/Piece</th><th></th></tr></thead>
                    <tbody>
                      {selectedDesign.components.map((c) => (
                        <tr key={c.id}>
                          <td className="text-sm">{c.material_name || c.raw_material_id}</td>
                          <td className="text-sm">{c.color || "—"}</td>
                          <td className="font-mono text-xs">{c.qty_per_piece} {c.material_unit || ""}</td>
                          <td>
                            <button onClick={() => removeComponent(c.id)} className="p-1 hover:bg-red-50">
                              <Trash2 className="w-3 h-3 text-red-500" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p className="text-sm text-neutral-400">No components added</p>}

                {/* Add Component */}
                <form onSubmit={addComponent} className="flex gap-2 mt-3 items-end">
                  <div className="flex-1">
                    <Select value={compForm.raw_material_id} onValueChange={(v) => setCompForm({ ...compForm, raw_material_id: v })}>
                      <SelectTrigger className="rounded-none text-sm h-9"><SelectValue placeholder="Material" /></SelectTrigger>
                      <SelectContent>
                        {materials.map((m) => (
                          <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Input placeholder="Color" value={compForm.color} onChange={(e) => setCompForm({ ...compForm, color: e.target.value })} className="w-24 rounded-none h-9 text-sm" />
                  <Input type="number" step="0.01" placeholder="Qty" value={compForm.qty_per_piece} onChange={(e) => setCompForm({ ...compForm, qty_per_piece: e.target.value })} className="w-20 rounded-none h-9 text-sm" />
                  <Button type="submit" size="sm" className="bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] h-9" data-testid="add-component-btn">
                    <Plus className="w-3 h-3" />
                  </Button>
                </form>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
