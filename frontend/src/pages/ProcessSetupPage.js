import { useState, useEffect, useCallback } from "react";
import api, { formatError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import { Plus, Trash2, ArrowUpDown, Settings, Calculator } from "lucide-react";

export default function ProcessSetupPage() {
  const [processes, setProcesses] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [selectedDesign, setSelectedDesign] = useState("");
  const [averages, setAverages] = useState([]);
  const [processDialogOpen, setProcessDialogOpen] = useState(false);
  const [error, setError] = useState("");

  const [processForm, setProcessForm] = useState({ name: "", sequence_order: "" });
  const [avgForm, setAvgForm] = useState({ raw_material_id: "", avg_qty_per_piece: "" });

  const fetchProcesses = useCallback(async () => {
    try {
      const { data } = await api.get("/production/processes");
      setProcesses(data.processes);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { fetchProcesses(); }, [fetchProcesses]);

  useEffect(() => {
    Promise.all([
      api.get("/designs", { params: { limit: 200 } }),
      api.get("/materials", { params: { limit: 200 } }),
    ]).then(([d, m]) => {
      setDesigns(d.data.designs);
      setMaterials(m.data.materials);
    }).catch(() => {});
  }, []);

  const fetchAverages = useCallback(async () => {
    if (!selectedDesign) { setAverages([]); return; }
    try {
      const { data } = await api.get(`/designs/${selectedDesign}`);
      setAverages(data.averages || []);
    } catch { /* ignore */ }
  }, [selectedDesign]);

  useEffect(() => { fetchAverages(); }, [fetchAverages]);

  const handleCreateProcess = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/production/processes", {
        name: processForm.name,
        sequence_order: parseInt(processForm.sequence_order) || processes.length + 1
      });
      setProcessDialogOpen(false);
      setProcessForm({ name: "", sequence_order: "" });
      fetchProcesses();
    } catch (err) {
      setError(formatError(err.response?.data?.detail));
    }
  };

  const handleDeleteProcess = async (id) => {
    if (!window.confirm("Delete this process?")) return;
    await api.delete(`/production/processes/${id}`);
    fetchProcesses();
  };

  const handleAddAverage = async (e) => {
    e.preventDefault();
    if (!selectedDesign) return;
    setError("");
    try {
      await api.post(`/designs/${selectedDesign}/averages`, {
        raw_material_id: avgForm.raw_material_id,
        avg_qty_per_piece: parseFloat(avgForm.avg_qty_per_piece) || 0
      });
      setAvgForm({ raw_material_id: "", avg_qty_per_piece: "" });
      fetchAverages();
    } catch (err) {
      setError(formatError(err.response?.data?.detail));
    }
  };

  const handleDeleteAverage = async (avgId) => {
    if (!selectedDesign) return;
    await api.delete(`/designs/${selectedDesign}/averages/${avgId}`);
    fetchAverages();
  };

  return (
    <div className="space-y-6" data-testid="process-setup-page">
      <div>
        <h1 className="font-heading text-3xl font-black tracking-tight">Process & Averages</h1>
        <p className="text-sm text-neutral-500 mt-1">Configure production processes and material consumption</p>
      </div>

      <Tabs defaultValue="processes">
        <TabsList className="rounded-none">
          <TabsTrigger value="processes" className="rounded-none" data-testid="processes-tab">
            <Settings className="w-3 h-3 mr-1" /> Processes
          </TabsTrigger>
          <TabsTrigger value="averages" className="rounded-none" data-testid="averages-tab">
            <Calculator className="w-3 h-3 mr-1" /> Averages
          </TabsTrigger>
        </TabsList>

        {/* Processes Tab */}
        <TabsContent value="processes" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => { setError(""); setProcessDialogOpen(true); }} className="bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="add-process-btn">
              <Plus className="w-4 h-4 mr-2" /> Add Process
            </Button>
          </div>
          <div className="erp-card overflow-x-auto">
            <table className="erp-table w-full" data-testid="processes-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Process Name</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {processes.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-8 text-neutral-400">No processes defined</td></tr>
                ) : processes.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <span className="inline-flex items-center justify-center w-7 h-7 bg-neutral-100 border border-neutral-200 font-mono text-xs font-bold">
                        {p.sequence_order}
                      </span>
                    </td>
                    <td className="font-medium">{p.name}</td>
                    <td className="text-xs text-neutral-500">{p.created_at ? new Date(p.created_at).toLocaleDateString() : "—"}</td>
                    <td>
                      <button onClick={() => handleDeleteProcess(p.id)} className="p-1.5 hover:bg-red-50" data-testid={`delete-process-${p.name}`}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Process flow visualization */}
          {processes.length > 0 && (
            <div className="erp-card p-5">
              <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-neutral-500 mb-3">Process Flow</h4>
              <div className="flex items-center gap-2 flex-wrap">
                {processes.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-2">
                    <div className="bg-white border border-neutral-200 px-4 py-2 text-sm font-semibold">
                      {p.name}
                    </div>
                    {i < processes.length - 1 && (
                      <ArrowUpDown className="w-4 h-4 text-neutral-300 rotate-90" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* Averages Tab */}
        <TabsContent value="averages" className="space-y-4">
          <div className="erp-card p-5 space-y-4">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2 block">Select Design</Label>
              <Select value={selectedDesign} onValueChange={setSelectedDesign}>
                <SelectTrigger className="max-w-sm rounded-none" data-testid="avg-design-select">
                  <SelectValue placeholder="Choose a design" />
                </SelectTrigger>
                <SelectContent>
                  {designs.map(d => <SelectItem key={d.id} value={d.id}>{d.design_no} — {d.category}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {selectedDesign && (
              <>
                {/* Existing Averages */}
                {averages.length > 0 && (
                  <table className="erp-table w-full">
                    <thead><tr><th>Material</th><th>Avg Qty/Piece</th><th>Unit</th><th></th></tr></thead>
                    <tbody>
                      {averages.map((a) => (
                        <tr key={a.id}>
                          <td className="font-medium text-sm">{a.material_name || a.raw_material_id}</td>
                          <td className="font-mono text-xs font-bold">{a.avg_qty_per_piece}</td>
                          <td className="text-xs">{a.material_unit || "—"}</td>
                          <td>
                            <button onClick={() => handleDeleteAverage(a.id)} className="p-1 hover:bg-red-50">
                              <Trash2 className="w-3 h-3 text-red-500" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* Add Average */}
                {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 border border-red-200">{error}</p>}
                <form onSubmit={handleAddAverage} className="flex gap-2 items-end" data-testid="add-average-form">
                  <div className="flex-1">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Material</Label>
                    <Select value={avgForm.raw_material_id} onValueChange={(v) => setAvgForm({ ...avgForm, raw_material_id: v })}>
                      <SelectTrigger className="rounded-none" data-testid="avg-material-select"><SelectValue placeholder="Select material" /></SelectTrigger>
                      <SelectContent>
                        {materials.map(m => <SelectItem key={m.id} value={m.id}>{m.name} ({m.unit})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-32">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Avg/Piece</Label>
                    <Input type="number" step="0.001" value={avgForm.avg_qty_per_piece} onChange={(e) => setAvgForm({ ...avgForm, avg_qty_per_piece: e.target.value })} required className="rounded-none" data-testid="avg-qty-input" />
                  </div>
                  <Button type="submit" className="bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="submit-average-btn">
                    <Plus className="w-4 h-4" />
                  </Button>
                </form>
              </>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Process Dialog */}
      <Dialog open={processDialogOpen} onOpenChange={setProcessDialogOpen}>
        <DialogContent className="rounded-none max-w-sm">
          <DialogHeader><DialogTitle className="font-heading font-bold">Add Process</DialogTitle></DialogHeader>
          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 border border-red-200">{error}</p>}
          <form onSubmit={handleCreateProcess} className="space-y-4">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Process Name</Label>
              <Input value={processForm.name} onChange={(e) => setProcessForm({ ...processForm, name: e.target.value })} required className="rounded-none" data-testid="process-name-input" />
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Sequence Order</Label>
              <Input type="number" value={processForm.sequence_order} onChange={(e) => setProcessForm({ ...processForm, sequence_order: e.target.value })} required className="rounded-none" data-testid="process-order-input" />
            </div>
            <Button type="submit" className="w-full bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold" data-testid="submit-process-btn">
              Add Process
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
