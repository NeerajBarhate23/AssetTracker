import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { createAsset, deleteAsset, listAssets, updateAsset } from "../lib/assets";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { categoryPill, criticalityPill, statusPill } from "../components/StatusBadge";
import { generateQrDataUrl } from "../lib/qr";
import { useSessionStore } from "../stores/session";
import { addAssetFile, deleteAssetFile as deleteFile, listAssetFiles, updateAssetFile } from "../lib/assetFiles";
import { canManageAssets } from "../lib/permissions";
const defaults = {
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
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(defaults);
    const [qrPreview, setQrPreview] = useState(null);
    const [qrTitle, setQrTitle] = useState("");
    const user = useSessionStore((state) => state.user);
    const canManage = canManageAssets(user?.role);
    const formDisabled = !canManage;
    const [editingId, setEditingId] = useState(null);
    const [filesModalAsset, setFilesModalAsset] = useState(null);
    const [files, setFiles] = useState([]);
    const [filesLoading, setFilesLoading] = useState(false);
    const [filesError, setFilesError] = useState(null);
    useEffect(() => {
        void refresh();
    }, []);
    async function refresh() {
        setLoading(true);
        const data = await listAssets();
        setAssets(data);
        setLoading(false);
    }
    async function loadFiles(assetId) {
        setFilesLoading(true);
        setFilesError(null);
        try {
            const rows = await listAssetFiles(assetId);
            setFiles(rows);
        }
        catch (err) {
            console.error(err);
            setFilesError("Failed to load files");
        }
        finally {
            setFilesLoading(false);
        }
    }
    async function onSubmit(e) {
        e.preventDefault();
        if (!canManage)
            return;
        if (!form.name.trim())
            return;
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
        }
        else {
            await createAsset(payload);
        }
        setForm(defaults);
        setEditingId(null);
        await refresh();
    }
    function startEdit(asset) {
        if (!canManage)
            return;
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
        if (!canManage)
            return;
        setEditingId(null);
        setForm(defaults);
    }
    async function openFiles(asset) {
        setFilesModalAsset(asset);
        await loadFiles(asset.id);
    }
    function closeFiles() {
        setFilesModalAsset(null);
        setFiles([]);
        setFilesError(null);
    }
    async function handleUpload(file) {
        if (!filesModalAsset)
            return;
        if (!canManage) {
            alert("You do not have permission to upload files.");
            return;
        }
        if (!validateFile(file))
            return;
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
    async function handleReplace(target, file) {
        if (!filesModalAsset)
            return;
        if (!canManage) {
            alert("You do not have permission to replace files.");
            return;
        }
        if (!validateFile(file))
            return;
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
    async function handleDeleteFile(id) {
        if (!filesModalAsset)
            return;
        if (!canManage) {
            alert("You do not have permission to delete files.");
            return;
        }
        if (!confirm("Delete this file?"))
            return;
        await deleteFile(id);
        await loadFiles(filesModalAsset.id);
    }
    function validateFile(file) {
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
    function viewFile(file) {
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
    async function onDelete(id) {
        if (!confirm("Delete this asset?"))
            return;
        await deleteAsset(id);
        await refresh();
    }
    async function showQr(asset) {
        const dataUrl = await generateQrDataUrl(`${window.location.origin}/assets/${asset.asset_uid}`);
        setQrPreview(dataUrl);
        setQrTitle(`${asset.asset_uid} — ${asset.name}`);
    }
    function downloadQr() {
        if (!qrPreview || !qrTitle)
            return;
        const link = document.createElement("a");
        const filename = `${qrTitle.replace(/\s+/g, "_")}.png`;
        link.href = qrPreview;
        link.download = filename;
        link.click();
    }
    async function fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(",")[1] ?? "");
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(file);
        });
    }
    const emptyState = useMemo(() => !loading && assets.length === 0, [assets.length, loading]);
    return (_jsxs("div", { className: "space-y-6 text-slate-100", children: [_jsx("section", { className: "hero-img h-36 p-4 flex items-end", style: { backgroundImage: "url('https://images.unsplash.com/photo-1581092804185-99fcedf26c7b?auto=format&fit=crop&w=1400&q=80')" }, children: _jsxs("div", { className: "hero-content", children: [_jsx("div", { className: "text-xs uppercase tracking-[0.16em] text-amber-200", children: "Asset registry" }), _jsx("h1", { className: "text-xl font-semibold text-white", children: "Register and track equipment" }), _jsx("p", { className: "text-sm text-slate-200", children: "Local-first, offline-safe records with QR labels." })] }) }), !canManage ? (_jsx("div", { className: "rounded-lg border border-amber-500/40 bg-amber-50/10 px-4 py-3 text-sm text-amber-100", children: "Read-only: your role cannot create, edit, delete, or upload asset files." })) : null, _jsx("section", { className: "card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl", children: _jsxs("form", { className: "grid gap-4 md:grid-cols-2 lg:grid-cols-3", onSubmit: onSubmit, children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Asset Name" }), _jsx(Input, { value: form.name, onChange: (e) => setForm({ ...form, name: e.target.value }), required: true, disabled: formDisabled, className: "bg-slate-800/60 text-slate-50" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Category" }), _jsxs(Select, { value: form.category, onChange: (e) => setForm({ ...form, category: e.target.value }), className: "bg-slate-800/60 text-slate-50", disabled: formDisabled, children: [_jsx("option", { value: "tool-room-spm", children: "Tool Room SPM" }), _jsx("option", { value: "cnc", children: "CNC" }), _jsx("option", { value: "workstation", children: "Workstation" }), _jsx("option", { value: "material-handling", children: "Material Handling" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Status" }), _jsxs(Select, { value: form.status, onChange: (e) => setForm({ ...form, status: e.target.value }), className: "bg-slate-800/60 text-slate-50", disabled: formDisabled, children: [_jsx("option", { value: "active", children: "Active" }), _jsx("option", { value: "maintenance", children: "Maintenance" }), _jsx("option", { value: "inactive", children: "Inactive" }), _jsx("option", { value: "retired", children: "Retired" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Location" }), _jsx(Input, { value: form.location, onChange: (e) => setForm({ ...form, location: e.target.value }), disabled: formDisabled, className: "bg-slate-800/60 text-slate-50" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Criticality" }), _jsxs(Select, { value: form.criticality, onChange: (e) => setForm({ ...form, criticality: e.target.value }), className: "bg-slate-800/60 text-slate-50", disabled: formDisabled, children: [_jsx("option", { value: "high", children: "High" }), _jsx("option", { value: "medium", children: "Medium" }), _jsx("option", { value: "low", children: "Low" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Owner Department" }), _jsx(Input, { value: form.owner_department, onChange: (e) => setForm({ ...form, owner_department: e.target.value }), placeholder: "e.g., Tool Room", className: "bg-slate-800/60 text-slate-50", disabled: formDisabled })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Make" }), _jsx(Input, { value: form.make, onChange: (e) => setForm({ ...form, make: e.target.value }), placeholder: "Brand", className: "bg-slate-800/60 text-slate-50", disabled: formDisabled })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Model" }), _jsx(Input, { value: form.model, onChange: (e) => setForm({ ...form, model: e.target.value }), placeholder: "Model", className: "bg-slate-800/60 text-slate-50", disabled: formDisabled })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Serial Number" }), _jsx(Input, { value: form.serial_number, onChange: (e) => setForm({ ...form, serial_number: e.target.value }), placeholder: "Serial", className: "bg-slate-800/60 text-slate-50", disabled: formDisabled })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Purchase Date" }), _jsx(Input, { type: "date", value: form.purchase_date, onChange: (e) => setForm({ ...form, purchase_date: e.target.value }), className: "bg-slate-800/60 text-slate-50", disabled: formDisabled })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Warranty Expiry" }), _jsx(Input, { type: "date", value: form.warranty_expiry, onChange: (e) => setForm({ ...form, warranty_expiry: e.target.value }), className: "bg-slate-800/60 text-slate-50", disabled: formDisabled })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Last Maintenance" }), _jsx(Input, { type: "date", value: form.last_maintenance_date, onChange: (e) => setForm({ ...form, last_maintenance_date: e.target.value }), className: "bg-slate-800/60 text-slate-50", disabled: formDisabled })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Next Maintenance" }), _jsx(Input, { type: "date", value: form.next_maintenance_date, onChange: (e) => setForm({ ...form, next_maintenance_date: e.target.value }), className: "bg-slate-800/60 text-slate-50", disabled: formDisabled })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Assigned To (user ID)" }), _jsx(Input, { type: "number", value: form.assigned_to, onChange: (e) => setForm({ ...form, assigned_to: e.target.value }), placeholder: "Optional numeric user id", className: "bg-slate-800/60 text-slate-50", disabled: formDisabled })] }), _jsxs("div", { className: "md:col-span-2 lg:col-span-3", children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Specifications" }), _jsx(Textarea, { rows: 2, value: form.specifications, onChange: (e) => setForm({ ...form, specifications: e.target.value }), placeholder: "Key specs, capacity, power, etc.", className: "bg-slate-800/60 text-slate-50", disabled: formDisabled })] }), _jsxs("div", { className: "md:col-span-2 lg:col-span-3", children: [_jsx("label", { className: "text-sm font-medium text-slate-100", children: "Notes" }), _jsx(Textarea, { rows: 2, value: form.notes, onChange: (e) => setForm({ ...form, notes: e.target.value }), placeholder: "Optional notes or specifications", className: "bg-slate-800/60 text-slate-50", disabled: formDisabled })] }), _jsxs("div", { className: "md:col-span-2 lg:col-span-3 flex justify-end gap-3", children: [editingId ? (_jsx(Button, { type: "button", variant: "ghost", onClick: cancelEdit, children: "Cancel edit" })) : null, _jsx(Button, { type: "submit", variant: "outline", disabled: formDisabled, children: editingId ? "Save changes" : "Save and Create Asset" })] })] }) }), _jsxs("section", { className: "card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 shadow-xl", children: [_jsxs("div", { className: "flex items-center justify-between px-4 py-3", children: [_jsx("div", { className: "text-sm font-semibold text-slate-100", children: "Asset List" }), _jsx("div", { className: "text-xs text-slate-400", children: "Autosaves to IndexedDB every 5s" })] }), _jsxs("div", { className: "overflow-x-auto", children: [_jsxs("table", { className: "min-w-full text-sm", children: [_jsx("thead", { className: "bg-slate-800/60 text-left text-slate-200", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-2 font-medium", children: "Name" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "UID" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Category" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Status" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Criticality" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Location" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Updated" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Actions" })] }) }), _jsx("tbody", { children: assets.map((asset) => (_jsxs("tr", { className: "border-t border-slate-800/70", children: [_jsx("td", { className: "px-4 py-2 font-medium text-slate-50", children: asset.name }), _jsx("td", { className: "px-4 py-2 text-slate-200", children: asset.asset_uid }), _jsx("td", { className: "px-4 py-2", children: categoryPill(asset.category) }), _jsx("td", { className: "px-4 py-2", children: statusPill(asset.status) }), _jsx("td", { className: "px-4 py-2", children: criticalityPill(asset.criticality) }), _jsx("td", { className: "px-4 py-2 text-slate-200", children: asset.location }), _jsx("td", { className: "px-4 py-2 text-slate-400 text-xs", children: new Date(asset.updated_at).toLocaleString() }), _jsxs("td", { className: "px-4 py-2 space-x-2 text-xs", children: [canManage ? (_jsx(Button, { size: "sm", variant: "outline", onClick: () => startEdit(asset), children: "Edit" })) : null, _jsx(Button, { size: "sm", variant: "outline", onClick: () => openFiles(asset), children: "Files" }), _jsx(Button, { size: "sm", variant: "outline", onClick: () => void showQr(asset), children: "QR" }), canManage ? (_jsx(Button, { size: "sm", variant: "ghost", onClick: () => void onDelete(asset.id), children: "Delete" })) : null] })] }, asset.id))) })] }), emptyState ? (_jsx("div", { className: "p-6 text-center text-sm text-slate-500", children: "No assets yet. Add one to get started." })) : null, loading ? (_jsx("div", { className: "p-6 text-center text-sm text-slate-500", children: "Loading assets\u2026" })) : null] })] }), qrPreview ? (_jsx("div", { className: "fixed inset-0 z-50 grid place-items-center bg-black/30 p-4", role: "dialog", "aria-modal": true, children: _jsxs("div", { className: "w-full max-w-md rounded-xl bg-white p-4 shadow-xl", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("div", { className: "text-sm font-semibold text-slate-900", children: qrTitle }), _jsx("div", { className: "text-xs text-slate-500", children: "Scan to open asset detail" })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { size: "sm", variant: "solid", onClick: downloadQr, children: "Download" }), _jsx(Button, { size: "sm", variant: "outline", className: "border-slate-300 text-slate-700 hover:bg-slate-100", onClick: () => setQrPreview(null), children: "Close" })] })] }), _jsx("div", { className: "mt-4 grid place-items-center", children: _jsx("img", { src: qrPreview, alt: "QR code", className: "h-48 w-48" }) })] }) })) : null, filesModalAsset ? (_jsx("div", { className: "fixed inset-0 z-50 grid place-items-center bg-black/50 p-4", role: "dialog", "aria-modal": true, children: _jsxs("div", { className: "w-full max-w-3xl rounded-xl border border-slate-700 bg-slate-900 p-5 text-slate-50 shadow-2xl", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("div", { className: "text-xs uppercase tracking-[0.16em] text-amber-200", children: "Files" }), _jsx("div", { className: "text-lg font-semibold", children: filesModalAsset.name }), _jsx("div", { className: "text-xs text-slate-400", children: filesModalAsset.asset_uid })] }), _jsx(Button, { size: "sm", variant: "outline", onClick: closeFiles, children: "Close" })] }), _jsxs("div", { className: "mt-4 space-y-3", children: [_jsx("div", { className: "rounded-lg border border-dashed border-slate-700 bg-slate-800/60 p-4", children: _jsxs("div", { className: "flex flex-col gap-3 md:flex-row md:items-center md:justify-between", children: [_jsxs("div", { children: [_jsx("div", { className: "text-sm font-semibold text-slate-100", children: "Upload file" }), _jsx("div", { className: "text-xs text-slate-400", children: "PDF, PNG, JPG up to 5MB" })] }), _jsx(Input, { type: "file", accept: "application/pdf,image/png,image/jpeg", className: "bg-slate-800/60 text-slate-50", disabled: !canManage, onChange: async (e) => {
                                                    const file = e.target.files?.[0];
                                                    e.target.value = "";
                                                    if (file)
                                                        await handleUpload(file);
                                                } })] }) }), filesError ? _jsx("div", { className: "text-xs text-rose-300", children: filesError }) : null, filesLoading ? (_jsx("div", { className: "text-sm text-slate-300", children: "Loading files\u2026" })) : files.length === 0 ? (_jsx("div", { className: "rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-4 text-sm text-slate-300", children: "No files yet. Upload a manual or image." })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full text-sm", children: [_jsx("thead", { className: "bg-slate-800/60 text-left text-slate-200", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 font-medium", children: "Name" }), _jsx("th", { className: "px-3 py-2 font-medium", children: "Type" }), _jsx("th", { className: "px-3 py-2 font-medium", children: "Size" }), _jsx("th", { className: "px-3 py-2 font-medium", children: "Uploaded" }), _jsx("th", { className: "px-3 py-2 font-medium", children: "Actions" })] }) }), _jsx("tbody", { children: files.map((file) => (_jsxs("tr", { className: "border-t border-slate-800/70", children: [_jsx("td", { className: "px-3 py-2 text-slate-50", children: file.filename }), _jsx("td", { className: "px-3 py-2 text-slate-200", children: file.mime_type }), _jsxs("td", { className: "px-3 py-2 text-slate-200", children: [(file.file_size / 1024).toFixed(1), " KB"] }), _jsx("td", { className: "px-3 py-2 text-xs text-slate-400", children: new Date(file.uploaded_at).toLocaleString() }), _jsxs("td", { className: "px-3 py-2 space-x-2 text-xs", children: [_jsx(Button, { size: "sm", variant: "outline", onClick: () => viewFile(file), children: "View/Download" }), _jsx("input", { id: `replace-${file.id}`, type: "file", accept: "application/pdf,image/png,image/jpeg", className: "hidden", disabled: !canManage, onChange: async (e) => {
                                                                        const nextFile = e.target.files?.[0];
                                                                        e.target.value = "";
                                                                        if (nextFile)
                                                                            await handleReplace(file, nextFile);
                                                                    } }), _jsx(Button, { type: "button", size: "sm", variant: "outline", disabled: !canManage, onClick: () => document.getElementById(`replace-${file.id}`)?.click(), children: "Replace" }), _jsx(Button, { size: "sm", variant: "ghost", disabled: !canManage, onClick: () => void handleDeleteFile(file.id), children: "Delete" })] })] }, file.id))) })] }) }))] })] }) })) : null] }));
}
