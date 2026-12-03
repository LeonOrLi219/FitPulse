/**
 * Admin Dashboard Page — 后台页面 3
 * Issue #11 (李江炜)
 */
import { useCallback, useEffect, useMemo, useState } from "react";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */
type Trend = "up" | "down" | "flat";

interface Stat {
  key: string;
  label: string;
  value: number;
  delta: number; // percent change vs previous period
  trend: Trend;
  color: string;
  href: string;
}

interface SeriesPoint {
  label: string;
  value: number;
}

interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
}

interface Distribution {
  label: string;
  value: number;
  color: string;
}

interface DashboardData {
  stats: Stat[];
  registrations: SeriesPoint[];
  corrections: SeriesPoint[];
  knowledgeDistribution: Distribution[];
  activities: ActivityItem[];
  updatedAt: string;
}

type Range = "7d" | "30d" | "90d";

const RANGE_LABELS: Record<Range, string> = {
  "7d": "7 天",
  "30d": "30 天",
  "90d": "90 天",
};

/* ------------------------------------------------------------------ */
/* Mock data fetcher (replace with real API)                          */
/* ------------------------------------------------------------------ */
async function fetchDashboardData(range: Range): Promise<DashboardData> {
  // TODO(#11): replace with actual API call, e.g.
  // const res = await fetch(`/api/admin/dashboard?range=${range}`);
  // if (!res.ok) throw new Error("Failed to load dashboard");
  // return res.json();

  await new Promise((r) => setTimeout(r, 500));

  const multiplier = range === "7d" ? 1 : range === "30d" ? 3 : 7;

  return {
    stats: [
      {
        key: "users",
        label: "用户总数",
        value: 1284,
        delta: 5.2,
        trend: "up",
        color: "text-blue-500",
        href: "/admin/users",
      },
      {
        key: "active",
        label: "活跃用户",
        value: 342,
        delta: 1.8,
        trend: "up",
        color: "text-green-500",
        href: "/admin/users?filter=active",
      },
      {
        key: "corrections",
        label: "纠错记录",
        value: 89,
        delta: -2.1,
        trend: "down",
        color: "text-brand-500",
        href: "/admin/corrections",
      },
      {
        key: "knowledge",
        label: "知识条目",
        value: 512,
        delta: 0,
        trend: "flat",
        color: "text-purple-500",
        href: "/admin/knowledge",
      },
    ],
    registrations: Array.from({ length: 7 }, (_, i) => ({
      label: `W${i + 1}`,
      value: Math.round((20 + Math.sin(i) * 8 + Math.random() * 10) * multiplier),
    })),
    corrections: Array.from({ length: 7 }, (_, i) => ({
      label: `W${i + 1}`,
      value: Math.round((10 + Math.cos(i) * 4 + Math.random() * 6) * multiplier),
    })),
    knowledgeDistribution: [
      { label: "政策法规", value: 180, color: "bg-blue-500" },
      { label: "业务流程", value: 145, color: "bg-green-500" },
      { label: "常见问题", value: 120, color: "bg-brand-500" },
      { label: "其他", value: 67, color: "bg-purple-500" },
    ],
    activities: [
      {
        id: "a1",
        actor: "张明",
        action: "更新了",
        target: "知识条目 #512",
        time: "2 分钟前",
      },
      {
        id: "a2",
        actor: "李华",
        action: "提交了纠错",
        target: "词条 #231",
        time: "15 分钟前",
      },
      {
        id: "a3",
        actor: "系统",
        action: "自动备份完成，共",
        target: "512 条",
        time: "1 小时前",
      },
      {
        id: "a4",
        actor: "王芳",
        action: "新增用户",
        target: "zhangwei@example.com",
        time: "3 小时前",
      },
    ],
    updatedAt: new Date().toLocaleString("zh-CN"),
  };
}

/* ------------------------------------------------------------------ */
/* Sub-components                                                     */
/* ------------------------------------------------------------------ */
function StatCard({ stat, loading }: { stat: Stat; loading: boolean }) {
  const trendIcon = stat.trend === "up" ? "▲" : stat.trend === "down" ? "▼" : "—";
  const trendColor =
    stat.trend === "up"
      ? "text-green-600"
      : stat.trend === "down"
      ? "text-red-600"
      : "text-gray-400";

  return (
    <a
      href={stat.href}
      className="block text-center bg-white rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-400"
      aria-label={`${stat.label}：${stat.value}，较上期${stat.delta}%`}
    >
      {loading ? (
        <div className="animate-pulse">
          <div className="h-6 w-12 mx-auto bg-gray-200 rounded mb-1" />
          <div className="h-3 w-16 mx-auto bg-gray-100 rounded" />
        </div>
      ) : (
        <>
          <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
          <p className="text-xs text-gray-400">{stat.label}</p>
          <p className={`text-[11px] mt-1 ${trendColor}`}>
            {trendIcon} {Math.abs(stat.delta)}%
          </p>
        </>
      )}
    </a>
  );
}

/** 简单条形图（无外部依赖） */
function BarChart({
  title,
  data,
  color = "bg-blue-500",
}: {
  title: string;
  data: SeriesPoint[];
  color?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <section className="bg-white rounded-lg p-4 shadow-sm" aria-label={title}>
      <h2 className="text-sm font-semibold text-gray-700 mb-3">{title}</h2>
      <div className="flex items-end gap-2 h-32" role="img" aria-label={`${title} 柱状图`}>
        {data.map((d) => (
          <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full flex items-end h-full">
              <div
                className={`w-full ${color} rounded-t transition-all duration-500`}
                style={{ height: `${(d.value / max) * 100}%` }}
                title={`${d.label}: ${d.value}`}
              />
            </div>
            <span className="text-[10px] text-gray-400">{d.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/** 折线图（SVG 实现） */
function LineChart({ title, data, color = "#3b82f6" }: { title: string; data: SeriesPoint[]; color?: string }) {
  const width = 240;
  const height = 96;
  const padding = 8;
  const max = Math.max(...data.map((d) => d.value), 1);
  const min = Math.min(...data.map((d) => d.value), 0);
  const span = max - min || 1;

  const points = data.map((d, i) => {
    const x = padding + (i / Math.max(data.length - 1, 1)) * (width - padding * 2);
    const y = height - padding - ((d.value - min) / span) * (height - padding * 2);
    return { x, y, ...d };
  });

  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = `${path} L${points[points.length - 1]?.x ?? 0},${height - padding} L${points[0]?.x ?? 0},${height - padding} Z`;

  return (
    <section className="bg-white rounded-lg p-4 shadow-sm" aria-label={title}>
      <h2 className="text-sm font-semibold text-gray-700 mb-3">{title}</h2>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-24"
        role="img"
        aria-label={`${title} 折线图`}
      >
        <path d={area} fill={color} fillOpacity={0.15} />
        <path d={path} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p) => (
          <circle key={p.label} cx={p.x} cy={p.y} r={2.5} fill={color}>
            <title>{`${p.label}: ${p.value}`}</title>
          </circle>
        ))}
      </svg>
      <div className="flex justify-between mt-1">
        {data.map((d) => (
          <span key={d.label} className="text-[10px] text-gray-400">
            {d.label}
          </span>
        ))}
      </div>
    </section>
  );
}

/** 环形分布（CSS conic-gradient 实现） */
function DonutChart({ title, data }: { title: string; data: Distribution[] }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let acc = 0;
  const stops = data
    .map((d) => {
      const start = (acc / total) * 100;
      acc += d.value;
      const end = (acc / total) * 100;
      const hex = d.color.includes("blue")
        ? "#3b82f6"
        : d.color.includes("green")
        ? "#22c55e"
        : d.color.includes("purple")
        ? "#a855f7"
        : "#6b7280";
      return `${hex} ${start}% ${end}%`;
    })
    .join(", ");

  return (
    <section className="bg-white rounded-lg p-4 shadow-sm" aria-label={title}>
      <h2 className="text-sm font-semibold text-gray-700 mb-3">{title}</h2>
      <div className="flex items-center gap-4">
        <div
          className="w-24 h-24 rounded-full shrink-0"
          style={{ background: `conic-gradient(${stops})` }}
          role="img"
          aria-label={`${title} 环形图，总计 ${total}`}
        >
          <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
            <span className="text-sm font-bold text-gray-700">{total}</span>
          </div>
        </div>
        <ul className="space-y-1 text-xs">
          {data.map((d) => (
            <li key={d.label} className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-sm ${d.color}`} />
              <span className="text-gray-600">{d.label}</span>
              <span className="text-gray-400 ml-auto">{d.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <section className="bg-white rounded-lg p-4 shadow-sm" aria-label="最近动态">
      <h2 className="text-sm font-semibold text-gray-700 mb-3">最近动态</h2>
      <ul className="space-y-3">
        {items.map((it) => (
          <li key={it.id} className="flex items-start gap-2 text-xs">
            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-gray-700">
                <span className="font-medium">{it.actor}</span> {it.action}{" "}
                <span className="font-medium text-blue-600">{it.target}</span>
              </p>
              <p className="text-gray-400">{it.time}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */
export default function AdminDashboardPage() {
  const [range, setRange] = useState<Range>("30d");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (r: Range) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchDashboardData(r);
        setData(res);
      } catch (e) {
        setError(e instanceof Error ? e.message : "未知错误");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void load(range);
  }, [range, load]);

  const totals = useMemo(() => {
    if (!data) return { reg: 0, corr: 0 };
    return {
      reg: data.registrations.reduce((s, p) => s + p.value, 0),
      corr: data.corrections.reduce((s, p) => s + p.value, 0),
    };
  }, [data]);

  return (
    <div className="page-container">
      <header className="bg-gray-900 text-white px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <a href="/" className="text-white" aria-label="返回首页">
          &larr;
        </a>
        <h1 className="font-semibold">系统仪表盘</h1>
        <div className="ml-auto flex items-center gap-2">
          <label className="sr-only" htmlFor="range-select">
            时间范围
          </label>
          <select
            id="range-select"
            value={range}
            onChange={(e) => setRange(e.target.value as Range)}
            className="text-xs text-white bg-gray-800 rounded px-2 py-1 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
            disabled={loading}
          >
            {(Object.keys(RANGE_LABELS) as Range[]).map((r) => (
              <option key={r} value={r}>
                {RANGE_LABELS[r]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => load(range)}
            disabled={loading}
            className="text-xs bg-gray-800 hover:bg-gray-700 rounded px-2 py-1 border border-gray-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-400"
            aria-label="刷新数据"
          >
            {loading ? "加载中…" : "刷新"}
          </button>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {error && (
          <div
            role="alert"
            className="bg-red-50 text-red-700 border border-red-200 rounded-lg px-3 py-2 text-sm flex items-center justify-between"
          >
            <span>加载失败：{error}</span>
            <button
              type="button"
              onClick={() => load(range)}
              className="underline text-red-700"
            >
              重试
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(data?.stats ?? Array.from({ length: 4 })).map((s, i) =>
            s ? (
              <StatCard key={(s as Stat).key} stat={s as Stat} loading={loading} />
            ) : (
              <div
                key={i}
                className="bg-white rounded-lg p-3 shadow-sm animate-pulse h-20"
                aria-hidden
              />
            )
          )}
        </div>

        {/* Charts */}
        {data && !loading ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <BarChart
                title={`新注册用户（${RANGE_LABELS[range]}，共 ${totals.reg}）`}
                data={data.registrations}
                color="bg-blue-500"
              />
              <LineChart
                title={`纠错提交量（${RANGE_LABELS[range]}，共 ${totals.corr}）`}
                data={data.corrections}
                color="#f97316"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <DonutChart title="知识库分类分布" data={data.knowledgeDistribution} />
              <ActivityFeed items={data.activities} />
            </div>
            <p className="text-center text-[11px] text-gray-400">
              最近更新：{data.updatedAt}
            </p>
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-lg p-4 shadow-sm animate-pulse h-40"
                aria-hidden
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
