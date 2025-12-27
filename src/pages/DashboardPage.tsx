import { useEffect, useMemo, useState } from "react";
import { listAssets } from "../lib/assets";
import { listMovements } from "../lib/movements";
import type { Asset, Movement } from "../lib/types";

export function DashboardPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      const [a, m] = await Promise.all([listAssets(), listMovements()]);
      setAssets(a);
      setMovements(m);
      setLoading(false);
    })();
  }, []);

  const stats = useMemo(() => computeStats(assets, movements), [assets, movements]);
  const upcomingMaint = useMemo(() => upcomingMaintenance(assets), [assets]);

  return (
    <div className="space-y-4">
      <section
        className="hero-img h-40 p-4 flex items-end"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1581092804185-99fcedf26c7b?auto=format&fit=crop&w=1400&q=80')" }}
      >
        <div className="hero-content">
          <div className="text-xs uppercase tracking-[0.16em] text-amber-200">Factory control</div>
          <h1 className="text-2xl font-semibold text-white">Asset intelligence at a glance</h1>
          <p className="text-sm text-slate-200">Movements, SLA risk, and approvals in one view.</p>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card title="Active assets" metric={loading ? "…" : String(stats.activeAssets)} helper="Status = active" accent="from-amber-500/90 to-amber-600/80" />
        <Card
          title="SLA hit rate"
          metric={loading ? "…" : `${stats.slaHitRate}%`}
          helper="Completed within SLA"
          accent="from-emerald-500/90 to-emerald-600/80"
        />
        <Card
          title="Average cycle time"
          metric={loading ? "…" : stats.avgCycleTime}
          helper="Request → receipt"
          accent="from-sky-500/90 to-sky-600/80"
        />
        <Card
          title="At risk / overdue"
          metric={loading ? "…" : `${stats.atRisk} / ${stats.overdue}`}
          helper="SLA risk for open"
          accent="from-rose-500/90 to-rose-600/80"
        />
        <Card
          title="Open movements"
          metric={loading ? "…" : String(stats.openMovements)}
          helper="Pending/approved/in transit"
          accent="from-indigo-500/90 to-indigo-600/80"
        />
      </div>

      <section className="rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 shadow-xl card-glass">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-white">Upcoming maintenance</div>
            <div className="text-xs text-slate-300">Next 14 days</div>
          </div>
          <div className="text-xs text-slate-400">{upcomingMaint.length} scheduled</div>
        </div>
        {upcomingMaint.length === 0 ? (
          <div className="mt-4 text-sm text-slate-400">No upcoming maintenance in the next 14 days.</div>
        ) : (
          <div className="mt-4 space-y-2">
            {upcomingMaint.map((a) => (
              <div key={a.id} className="rounded-lg border border-slate-800 bg-slate-800/60 px-3 py-2 text-sm text-slate-100">
                <div className="font-semibold">{a.name}</div>
                <div className="text-xs text-slate-300">
                  Next maintenance: {formatDate(a.next_maintenance_date)} • Location: {a.location}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

interface CardProps {
  title: string;
  metric: string;
  helper?: string;
  accent?: string;
}

function Card({ title, metric, helper, accent }: CardProps) {
  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4 shadow-lg card-glass">
      <div className={`inline-flex items-center rounded-full bg-gradient-to-r ${accent ?? "from-slate-600 to-slate-700"} px-3 py-1 text-xs font-semibold text-white`}>{title}</div>
      <div className="mt-3 text-3xl font-semibold text-white">{metric}</div>
      {helper ? <div className="mt-1 text-xs text-slate-200">{helper}</div> : null}
    </div>
  );
}

function computeStats(assets: Asset[], movements: Movement[]) {
  const now = Date.now();
  const activeAssets = assets.filter((a) => a.status === "active").length;
  const openMovements = movements.filter((m) => m.status !== "completed" && m.status !== "rejected").length;

  let atRisk = 0;
  let overdue = 0;
  let hits = 0;
  let completed = 0;
  const cycleTimes: number[] = [];

  movements.forEach((m) => {
    if (m.status !== "completed" && m.request_at && m.sla_deadline_at) {
      const deadline = new Date(m.sla_deadline_at).getTime();
      const remainingHours = (deadline - now) / (1000 * 60 * 60);
      if (remainingHours <= 0) overdue += 1;
      else if (remainingHours <= 4) atRisk += 1;
    }
    if (m.status === "completed" && m.request_at && m.sla_deadline_at && m.receipt_at) {
      completed += 1;
      const receipt = new Date(m.receipt_at).getTime();
      const request = new Date(m.request_at).getTime();
      const deadline = new Date(m.sla_deadline_at).getTime();
      if (receipt <= deadline) hits += 1;
      const hours = (receipt - request) / (1000 * 60 * 60);
      if (Number.isFinite(hours)) cycleTimes.push(hours);
    }
  });

  const slaHitRate = completed > 0 ? Math.round((hits / completed) * 100) : 100;
  const avgCycleRounded = cycleTimes.length > 0 ? `${(cycleTimes.reduce((a, b) => a + b, 0) / cycleTimes.length).toFixed(1)}h` : "--";

  return {
    activeAssets,
    openMovements,
    atRisk,
    overdue,
    slaHitRate,
    avgCycleTime: avgCycleRounded,
  };
}

function upcomingMaintenance(assets: Asset[]) {
  const now = Date.now();
  const cutoff = now + 14 * 24 * 60 * 60 * 1000;
  return assets
    .filter((a) => a.next_maintenance_date)
    .filter((a) => {
      const d = new Date(a.next_maintenance_date as string).getTime();
      return d >= now && d <= cutoff;
    })
    .sort((a, b) => new Date(a.next_maintenance_date as string).getTime() - new Date(b.next_maintenance_date as string).getTime())
    .slice(0, 10);
}

function formatDate(value: string | null) {
  if (!value) return "";
  return new Date(value).toLocaleDateString();
}
