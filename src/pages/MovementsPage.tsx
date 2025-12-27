import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { movementStatusPill } from "../components/StatusBadge";
import {
  approveMovement,
  completeMovement,
  createMovement,
  dispatchMovement,
  getAssetOptions,
  listMovements,
  rejectMovement,
} from "../lib/movements";
import type { Activity, Movement } from "../lib/types";
import { listActivities } from "../lib/activities";
import { useSessionStore } from "../stores/session";
import { canManageMovements } from "../lib/permissions";

interface MovementForm {
  assetId: number | "";
  toLocation: string;
  reason: string;
  fromLocation: string;
  slaHours: string;
}

type RiskFilter = "all" | "at_risk" | "overdue";

export function MovementsPage() {
  const user = useSessionStore((s) => s.user);
  const [assets, setAssets] = useState<{ id: number; name: string; uid: string; location: string }[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [activityLoading, setActivityLoading] = useState(true);
  const [form, setForm] = useState<MovementForm>({ assetId: "", toLocation: "", reason: "", fromLocation: "", slaHours: "24" });
  const [banner, setBanner] = useState<string | null>(null);
  const [useCustomDestination, setUseCustomDestination] = useState(false);
  const [statusFilter, setStatusFilter] = useState<Movement["status"] | "all">("all");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Movement | null>(null);
  const [toasts, setToasts] = useState<{ id: number; message: string; tone: "ok" | "warn" | "err" }[]>([]);

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelected(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function refresh() {
    setLoading(true);
    setActivityLoading(true);
    const [assetOptions, movementRows, activityRows] = await Promise.all([
      getAssetOptions(),
      listMovements(),
      listActivities(15),
    ]);
    setAssets(assetOptions);
    setMovements(movementRows);
    setActivities(activityRows);
    setLoading(false);
    setActivityLoading(false);
  }

  function pushToast(message: string, tone: "ok" | "warn" | "err" = "ok") {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2600);
  }

  function selectAsset(assetId: number) {
    const asset = assets.find((a) => a.id === assetId);
    setForm((f) => ({ ...f, assetId, fromLocation: asset?.location ?? "" }));
  }

  async function submitRequest(e: FormEvent) {
    e.preventDefault();
    if (!form.assetId || !form.toLocation.trim() || !form.reason.trim()) {
      setBanner("Please fill required fields.");
      return;
    }
    const parsedSla = Number(form.slaHours);
    const slaHours = Number.isFinite(parsedSla) && parsedSla > 0 ? parsedSla : undefined;
    await createMovement({
      asset_id: form.assetId,
      to_location: form.toLocation.trim(),
      from_location: form.fromLocation || null,
      request_reason: form.reason.trim(),
      requested_by: user?.id ?? null,
      sla_hours: slaHours,
    });
    pushToast("Movement request submitted.", "ok");
    setForm({ assetId: "", toLocation: "", reason: "", fromLocation: "", slaHours: "24" });
    await refresh();
  }

  async function doApprove(id: number) {
    await approveMovement(id, user?.id ?? null);
    pushToast("Movement approved.", "ok");
    await refresh();
  }

  async function doReject(id: number) {
    const reason = window.prompt("Rejection reason?") || "";
    if (!reason.trim()) return;
    await rejectMovement(id, user?.id ?? null, reason.trim());
    pushToast("Movement rejected.", "warn");
    await refresh();
  }

  async function doDispatch(id: number) {
    await dispatchMovement(id, user?.id ?? null);
    pushToast("Marked in transit.", "ok");
    await refresh();
  }

  async function doComplete(id: number) {
    await completeMovement(id, user?.id ?? null);
    pushToast("Movement completed and location updated.", "ok");
    await refresh();
  }

  const emptyState = useMemo(() => !loading && movements.length === 0, [loading, movements.length]);
  const destinationOptions = useMemo(
    () => Array.from(new Set(assets.map((a) => a.location).filter((loc) => loc && loc.trim()))),
    [assets],
  );
  const filteredMovements = useMemo(() => {
    const term = search.trim().toLowerCase();
    return movements.filter((m) => {
      const risk = slaRisk(m.request_at, m.sla_deadline_at, m.status);
      if (riskFilter === "overdue" && risk !== "overdue") return false;
      if (riskFilter === "at_risk" && risk !== "at_risk") return false;
      if (statusFilter !== "all" && m.status !== statusFilter) return false;
      if (!term) return true;
      const asset = assets.find((a) => a.id === m.asset_id);
      const hay = [asset?.name ?? "", asset?.uid ?? "", m.to_location ?? "", m.from_location ?? ""]
        .join(" ")
        .toLowerCase();
      return hay.includes(term);
    });
  }, [assets, movements, riskFilter, search, statusFilter]);

  const riskSummary = useMemo(() => {
    let atRisk = 0;
    let overdue = 0;
    movements.forEach((m) => {
      const risk = slaRisk(m.request_at, m.sla_deadline_at, m.status);
      if (risk === "at_risk") atRisk += 1;
      if (risk === "overdue") overdue += 1;
    });
    return { atRisk, overdue };
  }, [movements]);

  useEffect(() => {
    if (riskSummary.overdue > 0) {
      pushToast(`${riskSummary.overdue} movement(s) overdue`, "warn");
    }
  }, [riskSummary.overdue]);

  const canAct = canManageMovements(user?.role);
  const canApprove = canAct;
  const canDispatch = canAct;
  const canComplete = canAct;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-white">Movements</h1>
          <p className="text-sm text-slate-200">Request, approve, and track asset movements.</p>
        </div>
      </div>

      {banner ? <div className="rounded-md border border-amber-300/60 bg-amber-100/20 px-3 py-2 text-sm text-amber-50">{banner}</div> : null}
      <ToastStack toasts={toasts} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <section className="card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">New Movement Request</h2>
                <p className="text-sm text-slate-200">Choose an asset, destination, reason, and SLA target.</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">~30s</span>
            </div>
            <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={submitRequest}>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-100">Asset *</label>
                <Select
                  value={form.assetId ? String(form.assetId) : ""}
                  onChange={(e) => selectAsset(Number(e.target.value))}
                  required
                  className="bg-slate-800/60 text-slate-50"
                >
                  <option value="" disabled>
                    Select asset
                  </option>
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.uid})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-100">Current Location</label>
                <Input value={form.fromLocation} placeholder="From" readOnly className="bg-slate-800/60 text-slate-50" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-100">Destination *</label>
                <Select
                  value={useCustomDestination ? "__custom" : form.toLocation}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "__custom") {
                      setUseCustomDestination(true);
                      setForm((f) => ({ ...f, toLocation: "" }));
                    } else {
                      setUseCustomDestination(false);
                      setForm((f) => ({ ...f, toLocation: val }));
                    }
                  }}
                  required
                  className="bg-slate-800/60 text-slate-50"
                >
                  <option value="" disabled>
                    Select destination
                  </option>
                  {destinationOptions.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                  <option value="__custom">Other (specify)</option>
                </Select>
                {useCustomDestination ? (
                  <Input
                    className="mt-2 bg-slate-800/60 text-slate-50"
                    placeholder="Enter destination"
                    value={form.toLocation}
                    onChange={(e) => setForm((f) => ({ ...f, toLocation: e.target.value }))}
                    required
                  />
                ) : null}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-100">SLA (hours)</label>
                <Input
                  type="number"
                  min={1}
                  max={168}
                  step={0.5}
                  value={form.slaHours}
                  onChange={(e) => setForm((f) => ({ ...f, slaHours: e.target.value }))}
                  placeholder="e.g., 24"
                  className="bg-slate-800/60 text-slate-50"
                />
                <p className="text-[11px] text-slate-400">Leave blank to use default (24h).</p>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-slate-100">Reason *</label>
                <Textarea
                  rows={2}
                  value={form.reason}
                  onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                  required
                  placeholder="Why is this asset moving?"
                  className="bg-slate-800/60 text-slate-50"
                />
              </div>
              <div className="md:col-span-2 flex justify-end gap-3">
                <Button type="submit" variant="outline">
                  Submit Request
                </Button>
              </div>
            </form>
          </section>

          <section className="card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 shadow-xl">
            <div className="flex items-center justify-between px-4 py-3">
              <div>
                <div className="text-sm font-semibold text-slate-100">Movement Queue</div>
                <div className="text-xs text-slate-300">SLA default 24h (override per request); autosave every 5s</div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="rounded-full bg-amber-500/20 px-2 py-1 text-amber-100">At risk: {riskSummary.atRisk}</span>
                <span className="rounded-full bg-rose-500/20 px-2 py-1 text-rose-100">Overdue: {riskSummary.overdue}</span>
                <span>{movements.length} open</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 px-4 pb-3">
              <StatusFilters value={statusFilter} onChange={setStatusFilter} />
              <RiskFilters value={riskFilter} onChange={setRiskFilter} />
              <div className="flex items-center gap-2">
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search asset, UID, destination"
                  className="bg-slate-800/60 text-slate-50 h-9"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-800/70 text-left text-slate-200">
                  <tr>
                    <th className="px-4 py-2 font-medium">Asset</th>
                    <th className="px-4 py-2 font-medium">From</th>
                    <th className="px-4 py-2 font-medium">To</th>
                    <th className="px-4 py-2 font-medium">Status</th>
                    <th className="px-4 py-2 font-medium">Requested</th>
                    <th className="px-4 py-2 font-medium">SLA</th>
                    <th className="px-4 py-2 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [...Array(3)].map((_, idx) => (
                      <tr key={`skeleton-${idx}`} className="border-t border-slate-800/70 animate-pulse">
                        <td className="px-4 py-3">
                          <div className="h-3 w-28 rounded bg-slate-100" />
                          <div className="mt-2 h-2 w-16 rounded bg-slate-100" />
                        </td>
                        <td className="px-4 py-3"><div className="h-3 w-16 rounded bg-slate-100" /></td>
                        <td className="px-4 py-3"><div className="h-3 w-16 rounded bg-slate-100" /></td>
                        <td className="px-4 py-3"><div className="h-3 w-14 rounded bg-slate-100" /></td>
                        <td className="px-4 py-3"><div className="h-3 w-20 rounded bg-slate-100" /></td>
                        <td className="px-4 py-3"><div className="h-2 w-24 rounded bg-slate-100" /></td>
                        <td className="px-4 py-3"><div className="h-8 w-24 rounded bg-slate-100" /></td>
                      </tr>
                    ))
                  ) : (
                    filteredMovements.map((m) => (
                      <tr key={m.id} className="border-t border-slate-800/60 cursor-pointer hover:bg-slate-800/40" onClick={() => setSelected(m)}>
                        <td className="px-4 py-2 text-slate-50 font-medium">
                          {assets.find((a) => a.id === m.asset_id)?.name ?? "Asset"}
                          <div className="text-xs text-slate-500">{assets.find((a) => a.id === m.asset_id)?.uid ?? ""}</div>
                        </td>
                        <td className="px-4 py-2 text-slate-200">{m.from_location ?? "—"}</td>
                        <td className="px-4 py-2 text-slate-200">{m.to_location ?? "—"}</td>
                        <td className="px-4 py-2">{movementStatusPill(m.status)}</td>
                        <td className="px-4 py-2 text-xs text-slate-300">
                          {m.request_at ? new Date(m.request_at).toLocaleString() : "—"}
                        </td>
                        <td className="px-4 py-2 text-xs text-slate-300">
                          <SlaCell requestAt={m.request_at} deadline={m.sla_deadline_at} status={m.status} />
                        </td>
                        <td className="px-4 py-2">
                          <ActionButtons
                            status={m.status}
                            canApprove={canApprove}
                            canDispatch={canDispatch}
                            canComplete={canComplete}
                            onApprove={() => void doApprove(m.id)}
                            onReject={() => void doReject(m.id)}
                            onDispatch={() => void doDispatch(m.id)}
                            onComplete={() => void doComplete(m.id)}
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              {emptyState && !loading ? (
                <div className="p-6 text-center text-sm text-slate-500">No movements yet. Submit a request to begin.</div>
              ) : null}
            </div>
          </section>
        </div>

        <section className="card-glass rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl lg:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Recent Activity</h3>
              <p className="text-xs text-slate-200">Movements and approvals</p>
            </div>
            <span className="text-2xl">📡</span>
          </div>
          <div className="mt-4 space-y-3">
            {activityLoading ? (
              [...Array(4)].map((_, idx) => (
                <div key={`act-skeleton-${idx}`} className="animate-pulse space-y-2">
                  <div className="h-3 w-32 rounded bg-slate-100" />
                  <div className="h-2 w-20 rounded bg-slate-100" />
                </div>
              ))
            ) : activities.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-700 bg-slate-800/50 px-3 py-4 text-xs text-slate-300">
                Activity will appear as movements are processed.
              </div>
            ) : (
              activities.map((act) => (
                <div key={act.id} className="rounded-lg border border-slate-700/60 bg-slate-800/60 px-3 py-2">
                  <div className="text-xs font-semibold text-slate-100">{formatAction(act.action)}</div>
                  <div className="text-[11px] text-slate-400">{new Date(act.created_at).toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
      <MovementDrawer
        movement={selected}
        asset={selected ? assets.find((a) => a.id === selected.asset_id) ?? null : null}
        activities={selected ? activities.filter((a) => a.entity_id === selected.id && a.entity_type === "movement") : []}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

function formatAction(action: string) {
  const map: Record<string, string> = {
    movement_requested: "Movement requested",
    movement_approved: "Movement approved",
    movement_rejected: "Movement rejected",
    movement_in_transit: "Marked in transit",
    movement_completed: "Movement completed",
  };
  return map[action] ?? action;
}

function SlaCell({ requestAt, deadline, status }: { requestAt: string | null; deadline: string | null; status: Movement["status"] }) {
  if (!deadline || !requestAt) return <span>—</span>;
  const { label, pct, breached, atRisk } = slaProgress(requestAt, deadline);
  return (
    <div className="space-y-1 min-w-[120px]">
      <div className="h-2 w-full rounded-full bg-slate-100">
        <div
          className={
            "h-2 rounded-full " +
            (breached ? "bg-rose-500" : status === "completed" ? "bg-green-500" : atRisk ? "bg-amber-500" : "bg-emerald-500")
          }
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="text-[11px] text-slate-300">{label}</div>
    </div>
  );
}

function slaProgress(requestAt: string, deadline: string) {
  const start = new Date(requestAt).getTime();
  const end = new Date(deadline).getTime();
  const now = Date.now();
  const total = end - start;
  const elapsed = now - start;
  const pct = total > 0 ? Math.max(0, Math.min(100, (elapsed / total) * 100)) : 100;
  const remainingMs = end - now;
  const remainingHours = remainingMs / (1000 * 60 * 60);
  const breached = remainingMs <= 0 && pct >= 100;
  const atRisk = !breached && remainingHours <= 4; // threshold for "at risk"
  const label = breached ? "SLA breached" : `${remainingHours.toFixed(1)}h left`;
  return { pct, breached, atRisk, label, remainingHours };
}

function slaRisk(requestAt: string | null, deadline: string | null, status: Movement["status"]): RiskFilter {
  if (!requestAt || !deadline) return "all";
  if (status === "completed") return "all";
  const { breached, atRisk } = slaProgress(requestAt, deadline);
  if (breached) return "overdue";
  if (atRisk) return "at_risk";
  return "all";
}

interface ActionProps {
  status: Movement["status"];
  canApprove: boolean;
  canDispatch: boolean;
  canComplete: boolean;
  onApprove: () => void;
  onReject: () => void;
  onDispatch: () => void;
  onComplete: () => void;
}

function ActionButtons({ status, canApprove, canDispatch, canComplete, onApprove, onReject, onDispatch, onComplete }: ActionProps) {
  if (status === "pending") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={onApprove} disabled={!canApprove}>
          Approve
        </Button>
        <Button size="sm" variant="outline" onClick={onReject} disabled={!canApprove}>
          Reject
        </Button>
      </div>
    );
  }
  if (status === "approved") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={onDispatch} disabled={!canDispatch}>
          Mark Dispatch
        </Button>
      </div>
    );
  }
  if (status === "in_transit") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={onComplete} disabled={!canComplete}>
          Receive
        </Button>
      </div>
    );
  }
  return <span className="text-xs text-slate-500">—</span>;
}

function StatusFilters({ value, onChange }: { value: Movement["status"] | "all"; onChange: (v: Movement["status"] | "all") => void }) {
  const options: Array<{ value: Movement["status"] | "all"; label: string }> = [
    { value: "all", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "in_transit", label: "In transit" },
    { value: "completed", label: "Completed" },
    { value: "rejected", label: "Rejected" },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={
            "rounded-full border px-3 py-1 text-xs font-semibold transition " +
            (value === opt.value
              ? "border-amber-300 bg-amber-200/10 text-amber-100"
              : "border-slate-700 bg-slate-800/60 text-slate-200 hover:border-slate-500")
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function RiskFilters({ value, onChange }: { value: RiskFilter; onChange: (v: RiskFilter) => void }) {
  const options: Array<{ value: RiskFilter; label: string }> = [
    { value: "all", label: "All SLA" },
    { value: "at_risk", label: "At risk (<4h)" },
    { value: "overdue", label: "Overdue" },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={
            "rounded-full border px-3 py-1 text-xs font-semibold transition " +
            (value === opt.value
              ? "border-rose-300 bg-rose-200/10 text-rose-100"
              : "border-slate-700 bg-slate-800/60 text-slate-200 hover:border-slate-500")
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function MovementDrawer({ movement, asset, activities, onClose }: { movement: Movement | null; asset: { id: number; name: string; uid: string; location: string } | null; activities: Activity[]; onClose: () => void }) {
  if (!movement) return null;
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/40">
      <div className="relative w-full max-w-md bg-slate-900/95 text-slate-50 border-l border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <div>
            <div className="text-sm uppercase tracking-[0.16em] text-amber-200">Movement</div>
            <div className="text-lg font-semibold">{asset?.name ?? "Asset"}</div>
            <div className="text-xs text-slate-400">{asset?.uid ?? ""}</div>
          </div>
          <Button size="sm" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="space-y-3 p-4 text-sm">
          <InfoRow label="From" value={movement.from_location ?? "—"} />
          <InfoRow label="To" value={movement.to_location ?? "—"} />
          <InfoRow label="Reason" value={movement.request_reason ?? "—"} />
          <InfoRow label="Status" value={movementStatusPill(movement.status)} inline />
          {movement.rejection_reason ? <InfoRow label="Rejection Reason" value={movement.rejection_reason} /> : null}
          <Timeline movement={movement} />
          <div>
            <div className="text-xs font-semibold text-slate-200">Activity</div>
            <div className="mt-2 space-y-2">
              {activities.length === 0 ? (
                <div className="text-xs text-slate-500">No activity yet.</div>
              ) : (
                activities.map((act) => (
                  <div key={act.id} className="rounded border border-slate-800 bg-slate-800/60 px-3 py-2">
                    <div className="text-xs font-semibold text-slate-100">{formatAction(act.action)}</div>
                    <div className="text-[11px] text-slate-400">{new Date(act.created_at).toLocaleString()}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, inline }: { label: string; value: ReactNode; inline?: boolean }) {
  return (
    <div className={inline ? "flex items-center gap-2" : "space-y-1"}>
      <div className="text-[11px] uppercase tracking-[0.14em] text-slate-400">{label}</div>
      <div className="text-sm text-slate-100">{value}</div>
    </div>
  );
}

function Timeline({ movement }: { movement: Movement }) {
  const steps: Array<{ label: string; at: string | null }> = [
    { label: "Requested", at: movement.request_at },
    { label: "Approved", at: movement.approved_at },
    { label: "Dispatched", at: movement.dispatch_at },
    { label: "Received", at: movement.receipt_at },
  ];
  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold text-slate-200">Timeline</div>
      <div className="space-y-1">
        {steps.map((s) => (
          <div key={s.label} className="flex items-center justify-between text-xs text-slate-300">
            <span>{s.label}</span>
            <span className="text-slate-400">{s.at ? new Date(s.at).toLocaleString() : "—"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ToastStack({ toasts }: { toasts: { id: number; message: string; tone: "ok" | "warn" | "err" }[] }) {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`rounded-md px-3 py-2 text-sm shadow-lg border ${
            t.tone === "ok"
              ? "bg-emerald-500/90 border-emerald-300 text-emerald-50"
              : t.tone === "warn"
                ? "bg-amber-500/90 border-amber-200 text-amber-50"
                : "bg-rose-500/90 border-rose-200 text-rose-50"
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
