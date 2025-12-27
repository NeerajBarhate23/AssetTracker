import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { createAsset, deleteAsset, listAssets, updateAsset } from "../lib/assets";
import type { Asset, AssetCategory, AssetStatus, AssetFile, Criticality } from "../lib/types";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { categoryPill, criticalityPill, statusPill } from "../components/StatusBadge";
import { generateQrDataUrl } from "../lib/qr";
import { useSessionStore } from "../stores/session";
import { addAssetFile, deleteAssetFile as deleteFile, listAssetFiles, updateAssetFile } from "../lib/assetFiles";
import { canManageAssets } from "../lib/permissions";

interface FormState {
  name: string;
  category: AssetCategory;
  status: AssetStatus;
  location: string;
  criticality: Criticality;
  owner_department: string;
  make: string;
  model: string;
  serial_number: string;
  purchase_date: string;
  warranty_expiry: string;
  last_maintenance_date: string;
  next_maintenance_date: string;
  assigned_to: string;
  specifications: string;
  notes: string;
}

const defaults: FormState = {
  name: "",
  category: "tool-room-spm",
  status: "active",
  location: "",
  criticality: "medium",
  owner_department: "",
  make: "",
  model: "",
  serial_number: "",
  purchase_date: "",
  warranty_expiry: "",
  last_maintenance_date: "",
  next_maintenance_date: "",
  assigned_to: "",
  specifications: "",
  notes: "",
};

export function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<FormState>(defaults);
  const [qrPreview, setQrPreview] = useState<string | null>(null);
  const [qrTitle, setQrTitle] = useState<string>("");
  const user = useSessionStore((state) => state.user);
  const canManage = canManageAssets(user?.role);
  const formDisabled = !canManage;
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filesModalAsset, setFilesModalAsset] = useState<Asset | null>(null);
  const [files, setFiles] = useState<AssetFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [filesError, setFilesError] = useState<string | null>(null);

  useEffect(() => {
    void refresh();
  }, []);

  async function refresh() {
    setLoading(true);
    const data = await listAssets();
    setAssets(data);
    setLoading(false);
  }

  async function loadFiles(assetId: number) {
    setFilesLoading(true);
    setFilesError(null);
    try {
      const rows = await listAssetFiles(assetId);
      setFiles(rows);
    } catch (err) {
      console.error(err);
      setFilesError("Failed to load files");
    } finally {
      setFilesLoading(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canManage) return;
    if (!form.name.trim()) return;
    const assignedTo = form.assigned_to.trim() ? Number(form.assigned_to) : null;
    const safeAssignedTo = Number.isNaN(assignedTo) ? null : assignedTo;
    const payload = {
      name: form.name.trim(),
      category: form.category,
      status: form.status,
      location: form.location.trim() || "Unknown",
      criticality: form.criticality,
      owner_department: form.owner_department.trim() || null,
      make: form.make.trim() || null,
      model: form.model.trim() || null,
      serial_number: form.serial_number.trim() || null,
      purchase_date: form.purchase_date || null,
      warranty_expiry: form.warranty_expiry || null,
      last_maintenance_date: form.last_maintenance_date || null,
      next_maintenance_date: form.next_maintenance_date || null,
      assigned_to: safeAssignedTo,
      specifications: form.specifications.trim() || null,
      notes: form.notes.trim() || null,
      created_by: user?.id ?? null,
    };
    if (editingId) {
      await updateAsset(editingId, payload);
    } else {
      await createAsset(payload);
    }
    setForm(defaults);
    setEditingId(null);
    await refresh();
  }

  function startEdit(asset: Asset) {
    if (!canManage) return;
    setEditingId(asset.id);
    setForm({
      name: asset.name,
      category: asset.category,
      status: asset.status,
      location: asset.location,
      criticality: asset.criticality,
      owner_department: asset.owner_department ?? "",
      make: asset.make ?? "",
      model: asset.model ?? "",
      serial_number: asset.serial_number ?? "",
      purchase_date: asset.purchase_date ?? "",
      warranty_expiry: asset.warranty_expiry ?? "",
      last_maintenance_date: asset.last_maintenance_date ?? "",
      next_maintenance_date: asset.next_maintenance_date ?? "",
      assigned_to: asset.assigned_to != null ? String(asset.assigned_to) : "",
      specifications: asset.specifications ?? "",
      notes: asset.notes ?? "",
    });
  }

  function cancelEdit() {
    if (!canManage) return;
    setEditingId(null);
    setForm(defaults);
  }

  async function openFiles(asset: Asset) {
    setFilesModalAsset(asset);
    await loadFiles(asset.id);
  }

  function closeFiles() {
    setFilesModalAsset(null);
    setFiles([]);
    setFilesError(null);
  }

  async function handleUpload(file: File) {
    if (!filesModalAsset) return;
    if (!canManage) {
      alert("You do not have permission to upload files.");
      return;
    }
    if (!validateFile(file)) return;
    const b64 = await fileToBase64(file);
    await addAssetFile(filesModalAsset.id, {
      filename: file.name,
      file_data_base64: b64,
      file_size: file.size,
      mime_type: file.type,
      uploaded_by: user?.id ?? null,
    });
    await loadFiles(filesModalAsset.id);
  }

  async function handleReplace(target: AssetFile, file: File) {
    if (!filesModalAsset) return;
    if (!canManage) {
      alert("You do not have permission to replace files.");
      return;
    }
    if (!validateFile(file)) return;
    const b64 = await fileToBase64(file);
    await updateAssetFile(target.id, {
      filename: file.name,
      file_data_base64: b64,
      file_size: file.size,
      mime_type: file.type,
      uploaded_by: user?.id ?? null,
    });
    await loadFiles(filesModalAsset.id);
  }

  async function handleDeleteFile(id: number) {
    if (!filesModalAsset) return;
    if (!canManage) {
      alert("You do not have permission to delete files.");
      return;
    }
    if (!confirm("Delete this file?")) return;
    await deleteFile(id);
    await loadFiles(filesModalAsset.id);
  }

  function validateFile(file: File): boolean {
    const allowed = ["application/pdf", "image/png", "image/jpeg"];
    const max = 5 * 1024 * 1024;
    if (!allowed.includes(file.type)) {
      alert("Only PDF, PNG, JPG allowed.");
      return false;
    }
    if (file.size > max) {
      alert("File must be <= 5MB.");
      return false;
    }
    return true;
  }

  function viewFile(file: AssetFile) {
    const bytes = atob(file.file_data_base64);
    const arr = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i += 1) {
      arr[i] = bytes.charCodeAt(i);
    }
    const blob = new Blob([arr], { type: file.mime_type });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  async function onDelete(id: number) {
    if (!confirm("Delete this asset?")) return;
    await deleteAsset(id);
    await refresh();
  }

  async function showQr(asset: Asset) {
    const dataUrl = await generateQrDataUrl(`${window.location.origin}/assets/${asset.asset_uid}`);
    setQrPreview(dataUrl);
    setQrTitle(`${asset.asset_uid} — ${asset.name}`);
  }

  function downloadQr() {
    if (!qrPreview || !qrTitle) return;
    const link = document.createElement("a");
    const filename = `${qrTitle.replace(/\s+/g, "_")}.png`;
    link.href = qrPreview;
    link.download = filename;
    link.click();
  }

  async function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(",")[1] ?? "");
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  const emptyState = useMemo(() => !loading && assets.length === 0, [assets.length, loading]);

  return (
    <div className="space-y-6 text-slate-100">
      <section
        className="hero-img h-36 p-4 flex items-end"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1581092804185-99fcedf26c7b?auto=format&fit=crop&w=1400&q=80')" }}
      >
        <div className="hero-content">
          <div className="text-xs uppercase tracking-[0.16em] text-amber-200">Asset registry</div>
          <h1 className="text-xl font-semibold text-white">Register and track equipment</h1>
          <p className="text-sm text-slate-200">Local-first, offline-safe records with QR labels.</p>
        </div>
      </section>

      {!canManage ? (
        <div className="rounded-lg border border-amber-500/40 bg-amber-50/10 px-4 py-3 text-sm text-amber-100">
          Read-only: your role cannot create, edit, delete, or upload asset files.
        </div>
      ) : null}

      <section className="card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl">
        <form className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" onSubmit={onSubmit}>
          <div>
            <label className="text-sm font-medium text-slate-100">Asset Name</label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              disabled={formDisabled}
              className="bg-slate-800/60 text-slate-50"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Category</label>
            <Select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as AssetCategory })}
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            >
              <option value="tool-room-spm">Tool Room SPM</option>
              <option value="cnc">CNC</option>
              <option value="workstation">Workstation</option>
              <option value="material-handling">Material Handling</option>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Status</label>
            <Select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as AssetStatus })}
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            >
              <option value="active">Active</option>
              <option value="maintenance">Maintenance</option>
              <option value="inactive">Inactive</option>
              <option value="retired">Retired</option>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Location</label>
            <Input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              disabled={formDisabled}
              className="bg-slate-800/60 text-slate-50"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Criticality</label>
            <Select
              value={form.criticality}
              onChange={(e) => setForm({ ...form, criticality: e.target.value as Criticality })}
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Owner Department</label>
            <Input
              value={form.owner_department}
              onChange={(e) => setForm({ ...form, owner_department: e.target.value })}
              placeholder="e.g., Tool Room"
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Make</label>
            <Input
              value={form.make}
              onChange={(e) => setForm({ ...form, make: e.target.value })}
              placeholder="Brand"
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Model</label>
            <Input
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              placeholder="Model"
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Serial Number</label>
            <Input
              value={form.serial_number}
              onChange={(e) => setForm({ ...form, serial_number: e.target.value })}
              placeholder="Serial"
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Purchase Date</label>
            <Input
              type="date"
              value={form.purchase_date}
              onChange={(e) => setForm({ ...form, purchase_date: e.target.value })}
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Warranty Expiry</label>
            <Input
              type="date"
              value={form.warranty_expiry}
              onChange={(e) => setForm({ ...form, warranty_expiry: e.target.value })}
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Last Maintenance</label>
            <Input
              type="date"
              value={form.last_maintenance_date}
              onChange={(e) => setForm({ ...form, last_maintenance_date: e.target.value })}
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Next Maintenance</label>
            <Input
              type="date"
              value={form.next_maintenance_date}
              onChange={(e) => setForm({ ...form, next_maintenance_date: e.target.value })}
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-100">Assigned To (user ID)</label>
            <Input
              type="number"
              value={form.assigned_to}
              onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
              placeholder="Optional numeric user id"
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            />
          </div>
          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-sm font-medium text-slate-100">Specifications</label>
            <Textarea
              rows={2}
              value={form.specifications}
              onChange={(e) => setForm({ ...form, specifications: e.target.value })}
              placeholder="Key specs, capacity, power, etc."
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            />
          </div>
          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-sm font-medium text-slate-100">Notes</label>
            <Textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional notes or specifications"
              className="bg-slate-800/60 text-slate-50"
              disabled={formDisabled}
            />
          </div>
          <div className="md:col-span-2 lg:col-span-3 flex justify-end gap-3">
            {editingId ? (
              <Button type="button" variant="ghost" onClick={cancelEdit}>
                Cancel edit
              </Button>
            ) : null}
            <Button type="submit" variant="outline" disabled={formDisabled}>
              {editingId ? "Save changes" : "Save and Create Asset"}
            </Button>
          </div>
        </form>
      </section>

      <section className="card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 shadow-xl">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="text-sm font-semibold text-slate-100">Asset List</div>
          <div className="text-xs text-slate-400">Autosaves to IndexedDB every 5s</div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-800/60 text-left text-slate-200">
              <tr>
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">UID</th>
                <th className="px-4 py-2 font-medium">Category</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Criticality</th>
                <th className="px-4 py-2 font-medium">Location</th>
                <th className="px-4 py-2 font-medium">Updated</th>
                <th className="px-4 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((asset) => (
                <tr key={asset.id} className="border-t border-slate-800/70">
                  <td className="px-4 py-2 font-medium text-slate-50">{asset.name}</td>
                  <td className="px-4 py-2 text-slate-200">{asset.asset_uid}</td>
                  <td className="px-4 py-2">{categoryPill(asset.category)}</td>
                  <td className="px-4 py-2">{statusPill(asset.status)}</td>
                  <td className="px-4 py-2">{criticalityPill(asset.criticality)}</td>
                  <td className="px-4 py-2 text-slate-200">{asset.location}</td>
                  <td className="px-4 py-2 text-slate-400 text-xs">
                    {new Date(asset.updated_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-2 space-x-2 text-xs">
                    {canManage ? (
                      <Button size="sm" variant="outline" onClick={() => startEdit(asset)}>
                        Edit
                      </Button>
                    ) : null}
                    <Button size="sm" variant="outline" onClick={() => openFiles(asset)}>
                      Files
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => void showQr(asset)}>
                      QR
                    </Button>
                    {canManage ? (
                      <Button size="sm" variant="ghost" onClick={() => void onDelete(asset.id)}>
                        Delete
                      </Button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {emptyState ? (
            <div className="p-6 text-center text-sm text-slate-500">No assets yet. Add one to get started.</div>
          ) : null}
          {loading ? (
            <div className="p-6 text-center text-sm text-slate-500">Loading assets…</div>
          ) : null}
        </div>
      </section>

      {qrPreview ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4" role="dialog" aria-modal>
          <div className="w-full max-w-md rounded-xl bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">{qrTitle}</div>
                <div className="text-xs text-slate-500">Scan to open asset detail</div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="solid" onClick={downloadQr}>
                  Download
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-slate-300 text-slate-700 hover:bg-slate-100"
                  onClick={() => setQrPreview(null)}
                >
                  Close
                </Button>
              </div>
            </div>
            <div className="mt-4 grid place-items-center">
              <img src={qrPreview} alt="QR code" className="h-48 w-48" />
            </div>
          </div>
        </div>
      ) : null}

      {filesModalAsset ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal>
          <div className="w-full max-w-3xl rounded-xl border border-slate-700 bg-slate-900 p-5 text-slate-50 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-amber-200">Files</div>
                <div className="text-lg font-semibold">{filesModalAsset.name}</div>
                <div className="text-xs text-slate-400">{filesModalAsset.asset_uid}</div>
              </div>
              <Button size="sm" variant="outline" onClick={closeFiles}>
                Close
              </Button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-dashed border-slate-700 bg-slate-800/60 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-100">Upload file</div>
                    <div className="text-xs text-slate-400">PDF, PNG, JPG up to 5MB</div>
                  </div>
                  <Input
                    type="file"
                    accept="application/pdf,image/png,image/jpeg"
                    className="bg-slate-800/60 text-slate-50"
                    disabled={!canManage}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) await handleUpload(file);
                    }}
                  />
                </div>
              </div>

              {filesError ? <div className="text-xs text-rose-300">{filesError}</div> : null}

              {filesLoading ? (
                <div className="text-sm text-slate-300">Loading files…</div>
              ) : files.length === 0 ? (
                <div className="rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-4 text-sm text-slate-300">
                  No files yet. Upload a manual or image.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-800/60 text-left text-slate-200">
                      <tr>
                        <th className="px-3 py-2 font-medium">Name</th>
                        <th className="px-3 py-2 font-medium">Type</th>
                        <th className="px-3 py-2 font-medium">Size</th>
                        <th className="px-3 py-2 font-medium">Uploaded</th>
                        <th className="px-3 py-2 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {files.map((file) => (
                        <tr key={file.id} className="border-t border-slate-800/70">
                          <td className="px-3 py-2 text-slate-50">{file.filename}</td>
                          <td className="px-3 py-2 text-slate-200">{file.mime_type}</td>
                          <td className="px-3 py-2 text-slate-200">{(file.file_size / 1024).toFixed(1)} KB</td>
                          <td className="px-3 py-2 text-xs text-slate-400">{new Date(file.uploaded_at).toLocaleString()}</td>
                          <td className="px-3 py-2 space-x-2 text-xs">
                            <Button size="sm" variant="outline" onClick={() => viewFile(file)}>
                              View/Download
                            </Button>
                            <input
                              id={`replace-${file.id}`}
                              type="file"
                              accept="application/pdf,image/png,image/jpeg"
                              className="hidden"
                              disabled={!canManage}
                              onChange={async (e) => {
                                const nextFile = e.target.files?.[0];
                                e.target.value = "";
                                if (nextFile) await handleReplace(file, nextFile);
                              }}
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={!canManage}
                              onClick={() => document.getElementById(`replace-${file.id}`)?.click()}
                            >
                              Replace
                            </Button>
                            <Button size="sm" variant="ghost" disabled={!canManage} onClick={() => void handleDeleteFile(file.id)}>
                              Delete
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
