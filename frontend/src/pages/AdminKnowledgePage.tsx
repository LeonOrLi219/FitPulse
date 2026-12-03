/**
 * Admin Knowledge Base Page — 后台页面 1
 * Issue #11 (李江炜)
 */
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

/* ------------------------------------------------------------------ */
/* Domain types                                                       */
/* ------------------------------------------------------------------ */
type ExerciseModule = "standard_action" | "muscle_activation" | "error_harm";
type Difficulty = "beginner" | "intermediate" | "advanced";

interface Exercise {
  id: string;
  name: string;
  module: ExerciseModule;
  target_muscles: string[];
  difficulty: Difficulty;
  equipment_needed: string[];
  description: string;
  form_cues: string;
  breathing: string;
  common_errors: string;
  image_urls: string[];
  video_url: string;
  tags: string[];
}

interface ExerciseForm {
  name: string;
  module: ExerciseModule;
  target_muscles: string; // 逗号分隔，提交时 split
  difficulty: Difficulty;
  equipment_needed: string[];
  description: string;
  form_cues: string;
  breathing: string;
  common_errors: string;
  video_url: string;
  tags: string;
}

interface Query {
  keyword: string;
  module: ExerciseModule | "all";
  difficulty: Difficulty | "all";
  page: number;
  pageSize: number;
}

const MODULE_LABELS: Record<ExerciseModule, string> = {
  standard_action: "标准动作",
  muscle_activation: "肌肉激活",
  error_harm: "错误危害",
};

const MODULE_STYLES: Record<ExerciseModule, string> = {
  standard_action: "bg-blue-100 text-blue-700",
  muscle_activation: "bg-green-100 text-green-700",
  error_harm: "bg-red-100 text-red-700",
};

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: "初级",
  intermediate: "中级",
  advanced: "高级",
};

const EQUIPMENT_OPTIONS = [
  "dumbbell",
  "barbell",
  "kettlebell",
  "resistance_band",
  "yoga_mat",
  "bench",
  "pull_up_bar",
  "bodyweight",
] as const;

const EQUIPMENT_LABELS: Record<string, string> = {
  dumbbell: "哑铃",
  barbell: "杠铃",
  kettlebell: "壶铃",
  resistance_band: "弹力带",
  yoga_mat: "瑜伽垫",
  bench: "训练凳",
  pull_up_bar: "单杠",
  bodyweight: "徒手",
};

const EMPTY_FORM: ExerciseForm = {
  name: "",
  module: "standard_action",
  target_muscles: "",
  difficulty: "beginner",
  equipment_needed: [],
  description: "",
  form_cues: "",
  breathing: "",
  common_errors: "",
  video_url: "",
  tags: "",
};

/* ------------------------------------------------------------------ */
/* Mock API                                                           */
/* ------------------------------------------------------------------ */
const MOCK_EXERCISES: Exercise[] = [
  {
    id: "ex1",
    name: "哑铃卧推",
    module: "standard_action",
    target_muscles: ["胸大肌", "肱三头肌", "三角肌前束"],
    difficulty: "intermediate",
    equipment_needed: ["dumbbell", "bench"],
    description: "平躺于训练凳，双手持哑铃，将哑铃从胸部上方推起至手臂伸直。",
    form_cues: "肩胛骨后缩下沉；肘部与躯干约 45°；下放至胸部两侧。",
    breathing: "下放吸气，推起呼气。",
    common_errors: "肘部过度外展；腰部过度反弓；推起时耸肩。",
    image_urls: ["https://example.com/img/db-bench-1.jpg"],
    video_url: "https://example.com/videos/dumbbell-bench-press.mp4",
    tags: ["胸", "推", "哑铃"],
  },
  {
    id: "ex2",
    name: "臀桥激活",
    module: "muscle_activation",
    target_muscles: ["臀大肌", "腘绳肌"],
    difficulty: "beginner",
    equipment_needed: ["yoga_mat"],
    description: "仰卧屈膝，脚掌踩地，收紧臀部将髋部抬离地面。",
    form_cues: "脚跟发力；顶端夹紧臀部 1 秒；避免腰部代偿。",
    breathing: "抬起呼气，下放吸气。",
    common_errors: "用腰顶起；膝盖内扣；幅度过大导致腰椎过伸。",
    image_urls: [],
    video_url: "https://example.com/videos/glute-bridge.mp4",
    tags: ["臀", "激活", "热身"],
  },
  {
    id: "ex3",
    name: "深蹲膝盖内扣",
    module: "error_harm",
    target_muscles: ["股四头肌", "臀大肌"],
    difficulty: "beginner",
    equipment_needed: ["bodyweight"],
    description: "深蹲过程中膝盖向内塌陷，长期会导致膝关节内侧韧带受压。",
    form_cues: "膝盖始终对准脚尖方向；可加弹力带提示外展。",
    breathing: "下蹲吸气，起身呼气。",
    common_errors: "臀中肌无力；足弓塌陷；髋外旋不足。",
    image_urls: ["https://example.com/img/knee-valgus.jpg"],
    video_url: "https://example.com/videos/knee-valgus.mp4",
    tags: ["膝", "错误", "深蹲"],
  },
  {
    id: "ex4",
    name: "弹力带划船",
    module: "standard_action",
    target_muscles: ["背阔肌", "斜方肌中束", "肱二头肌"],
    difficulty: "beginner",
    equipment_needed: ["resistance_band"],
    description: "固定弹力带，双手向后拉动，肩胛骨后缩。",
    form_cues: "先启动肩胛骨；肘部贴近身体；避免耸肩。",
    breathing: "拉回呼气，还原吸气。",
    common_errors: "借力摆动躯干；耸肩；肘部过度外展。",
    image_urls: [],
    video_url: "https://example.com/videos/band-row.mp4",
    tags: ["背", "拉", "弹力带"],
  },
  {
    id: "ex5",
    name: "平板支撑塌腰",
    module: "error_harm",
    target_muscles: ["腹直肌", "腹横肌", "竖脊肌"],
    difficulty: "intermediate",
    equipment_needed: ["yoga_mat"],
    description: "平板支撑时腰部下塌，腰椎压力显著增加，易引发下背痛。",
    form_cues: "骨盆后倾；收紧腹部与臀部；保持头-肩-髋-踝一条线。",
    breathing: "保持均匀呼吸，避免憋气。",
    common_errors: "核心未收紧；臀部过高或过低；颈部前伸。",
    image_urls: [],
    video_url: "https://example.com/videos/plank-sagging.mp4",
    tags: ["核心", "错误", "平板支撑"],
  },
];

async function fetchExercises(q: Query): Promise<{ items: Exercise[]; total: number }> {
  // TODO(#11): GET /api/admin/exercises?keyword=&module=&difficulty=&page=&pageSize=
  await new Promise((r) => setTimeout(r, 400));

  const kw = q.keyword.trim().toLowerCase();
  const filtered = MOCK_EXERCISES.filter((e) => {
    if (
      kw &&
      !e.name.toLowerCase().includes(kw) &&
      !e.target_muscles.some((m) => m.toLowerCase().includes(kw)) &&
      !e.tags.some((t) => t.toLowerCase().includes(kw))
    ) {
      return false;
    }
    if (q.module !== "all" && e.module !== q.module) return false;
    if (q.difficulty !== "all" && e.difficulty !== q.difficulty) return false;
    return true;
  });

  const start = (q.page - 1) * q.pageSize;
  return { items: filtered.slice(start, start + q.pageSize), total: filtered.length };
}

async function saveExercise(id: string | null, form: ExerciseForm): Promise<Exercise> {
  // TODO(#11): POST /api/admin/exercises  |  PUT /api/admin/exercises/:id
  await new Promise((r) => setTimeout(r, 400));

  const split = (s: string) =>
    s.split(/[,，]/).map((x) => x.trim()).filter(Boolean);

  const payload: Exercise = {
    id: id ?? `ex${Date.now()}`,
    name: form.name.trim(),
    module: form.module,
    target_muscles: split(form.target_muscles),
    difficulty: form.difficulty,
    equipment_needed: form.equipment_needed,
    description: form.description,
    form_cues: form.form_cues,
    breathing: form.breathing,
    common_errors: form.common_errors,
    image_urls: id ? MOCK_EXERCISES.find((e) => e.id === id)?.image_urls ?? [] : [],
    video_url: form.video_url,
    tags: split(form.tags),
  };
  return payload;
}

async function removeExercise(id: string): Promise<void> {
  // TODO(#11): DELETE /api/admin/exercises/:id
  await new Promise((r) => setTimeout(r, 300));
  void id;
}

/* ------------------------------------------------------------------ */
/* Sub-components                                                     */
/* ------------------------------------------------------------------ */
function Badge({ label, className }: { label: string; className: string }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${className}`}>
      {label}
    </span>
  );
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <td key={i} className="px-3 py-3">
          <div className="h-3 bg-gray-200 rounded w-full" />
        </td>
      ))}
    </tr>
  );
}

interface ExerciseModalProps {
  open: boolean;
  initial: Exercise | null;
  onClose: () => void;
  onSubmit: (form: ExerciseForm) => Promise<void>;
}

function ExerciseModal({ open, initial, onClose, onSubmit }: ExerciseModalProps) {
  const [form, setForm] = useState<ExerciseForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm(
      initial
        ? {
            name: initial.name,
            module: initial.module,
            target_muscles: initial.target_muscles.join("，"),
            difficulty: initial.difficulty,
            equipment_needed: [...initial.equipment_needed],
            description: initial.description,
            form_cues: initial.form_cues,
            breathing: initial.breathing,
            common_errors: initial.common_errors,
            video_url: initial.video_url,
            tags: initial.tags.join("，"),
          }
        : EMPTY_FORM
    );
    setError(null);
  }, [open, initial]);

  if (!open) return null;

  const toggleEquipment = (key: string) => {
    setForm((f) => ({
      ...f,
      equipment_needed: f.equipment_needed.includes(key)
        ? f.equipment_needed.filter((k) => k !== key)
        : [...f.equipment_needed, key],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("动作名称不能为空");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const field =
    "mt-1 w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-xl w-full max-w-lg p-4 space-y-3 my-8">
        <h2 id="exercise-modal-title" className="font-semibold text-gray-800">
          {initial ? "编辑动作" : "新建动作"}
        </h2>

        {error && (
          <p role="alert" className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1">
            {error}
          </p>
        )}

        <label className="block text-xs text-gray-600">
          动作名称
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} placeholder="如：哑铃卧推" autoFocus />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs text-gray-600">
            模块
            <select value={form.module} onChange={(e) => setForm({ ...form, module: e.target.value as ExerciseModule })} className={field}>
              {(Object.keys(MODULE_LABELS) as ExerciseModule[]).map((m) => (
                <option key={m} value={m}>{MODULE_LABELS[m]}</option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-gray-600">
            难度
            <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })} className={field}>
              {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((d) => (
                <option key={d} value={d}>{DIFFICULTY_LABELS[d]}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-xs text-gray-600">
          目标肌群（逗号分隔）
          <input value={form.target_muscles} onChange={(e) => setForm({ ...form, target_muscles: e.target.value })} className={field} placeholder="胸大肌，肱三头肌" />
        </label>

        <fieldset className="text-xs text-gray-600">
          <legend className="mb-1">所需器材</legend>
          <div className="flex flex-wrap gap-2">
            {EQUIPMENT_OPTIONS.map((k) => (
              <label key={k} className="inline-flex items-center gap-1 bg-gray-50 border border-gray-200 rounded px-2 py-1 cursor-pointer">
                <input type="checkbox" checked={form.equipment_needed.includes(k)} onChange={() => toggleEquipment(k)} />
                {EQUIPMENT_LABELS[k]}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block text-xs text-gray-600">
          动作描述
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className={field} />
        </label>
        <label className="block text-xs text-gray-600">
          动作要点
          <textarea value={form.form_cues} onChange={(e) => setForm({ ...form, form_cues: e.target.value })} rows={2} className={field} />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs text-gray-600">
            呼吸节奏
            <input value={form.breathing} onChange={(e) => setForm({ ...form, breathing: e.target.value })} className={field} />
          </label>
          <label className="block text-xs text-gray-600">
            标签（逗号分隔）
            <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className={field} placeholder="胸，推，哑铃" />
          </label>
        </div>
        <label className="block text-xs text-gray-600">
          常见错误
          <textarea value={form.common_errors} onChange={(e) => setForm({ ...form, common_errors: e.target.value })} rows={2} className={field} />
        </label>
        <label className="block text-xs text-gray-600">
          示范视频 URL
          <input value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} className={field} placeholder="https://…" />
        </label>

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} disabled={saving} className="text-sm px-3 py-1.5 rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50">
            取消
          </button>
          <button type="submit" disabled={saving} className="text-sm px-3 py-1.5 rounded bg-brand-500 text-white hover:bg-brand-600 disabled:opacity-50">
            {saving ? "保存中…" : "保存"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */
export default function AdminExercisesPage() {
  const [query, setQuery] = useState<Query>({
    keyword: "",
    module: "all",
    difficulty: "all",
    page: 1,
    pageSize: 10,
  });
  const [items, setItems] = useState<Exercise[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Exercise | null>(null);

  const load = useCallback(async (q: Query) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchExercises(q);
      setItems(res.items);
      setTotal(res.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "未知错误");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(query);
  }, [query, load]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(total / query.pageSize)),
    [total, query.pageSize]
  );

  const handleSubmit = async (form: ExerciseForm) => {
    await saveExercise(editing?.id ?? null, form);
    await load(query);
  };

  const handleDelete = async (ex: Exercise) => {
    if (!window.confirm(`确认删除动作「${ex.name}」？`)) return;
    try {
      await removeExercise(ex.id);
      const nextPage = items.length === 1 && query.page > 1 ? query.page - 1 : query.page;
      setQuery({ ...query, page: nextPage });
    } catch (e) {
      setError(e instanceof Error ? e.message : "删除失败");
    }
  };

  return (
    <div className="page-container">
      <header className="bg-gray-900 text-white px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <a href="/" className="text-white" aria-label="返回首页">&larr;</a>
        <h1 className="font-semibold">Exercise Library</h1>
        <button
          type="button"
          onClick={() => { setEditing(null); setModalOpen(true); }}
          className="ml-auto bg-brand-500 hover:bg-brand-600 text-white rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300"
        >
          + Add Entry
        </button>
      </header>

      <div className="p-4 space-y-4">
        <div className="bg-white rounded-lg p-3 shadow-sm flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="kw">搜索动作</label>
          <input
            id="kw"
            value={query.keyword}
            onChange={(e) => setQuery({ ...query, keyword: e.target.value, page: 1 })}
            placeholder="搜索名称 / 肌群 / 标签…"
            className="flex-1 min-w-[160px] border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
          <label className="sr-only" htmlFor="module">模块</label>
          <select
            id="module"
            value={query.module}
            onChange={(e) => setQuery({ ...query, module: e.target.value as Query["module"], page: 1 })}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          >
            <option value="all">全部模块</option>
            {(Object.keys(MODULE_LABELS) as ExerciseModule[]).map((m) => (
              <option key={m} value={m}>{MODULE_LABELS[m]}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="difficulty">难度</label>
          <select
            id="difficulty"
            value={query.difficulty}
            onChange={(e) => setQuery({ ...query, difficulty: e.target.value as Query["difficulty"], page: 1 })}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          >
            <option value="all">全部难度</option>
            {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((d) => (
              <option key={d} value={d}>{DIFFICULTY_LABELS[d]}</option>
            ))}
          </select>
          <button type="button" onClick={() => load(query)} disabled={loading} className="text-sm px-3 py-1.5 rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50">
            {loading ? "加载中…" : "刷新"}
          </button>
        </div>

        {error && (
          <div role="alert" className="bg-red-50 text-red-700 border border-red-200 rounded px-3 py-2 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={() => load(query)} className="underline">重试</button>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead className="bg-gray-50 text-gray-500 text-xs">
              <tr>
                <th className="text-left px-3 py-2 font-medium">动作</th>
                <th className="text-left px-3 py-2 font-medium">模块</th>
                <th className="text-left px-3 py-2 font-medium">目标肌群</th>
                <th className="text-left px-3 py-2 font-medium">难度</th>
                <th className="text-left px-3 py-2 font-medium">器材</th>
                <th className="text-right px-3 py-2 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 py-12">暂无匹配动作</td>
                </tr>
              ) : (
                items.map((e) => (
                  <tr key={e.id} className="border-t border-gray-100 hover:bg-gray-50 align-top">
                    <td className="px-3 py-2">
                      <button type="button" onClick={() => { setEditing(e); setModalOpen(true); }} className="text-left text-gray-800 hover:text-brand-600 hover:underline">
                        {e.name}
                      </button>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {e.tags.map((t) => (
                          <span key={t} className="text-[10px] bg-gray-100 text-gray-500 rounded px-1.5 py-0.5">{t}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <Badge label={MODULE_LABELS[e.module]} className={MODULE_STYLES[e.module]} />
                    </td>
                    <td className="px-3 py-2 text-gray-600">{e.target_muscles.join("、") || "—"}</td>
                    <td className="px-3 py-2 text-gray-600">{DIFFICULTY_LABELS[e.difficulty]}</td>
                    <td className="px-3 py-2 text-gray-500">
                      {e.equipment_needed.map((k) => EQUIPMENT_LABELS[k] ?? k).join("、") || "徒手"}
                    </td>
                    <td className="px-3 py-2 text-right space-x-2 whitespace-nowrap">
                      <button type="button" onClick={() => { setEditing(e); setModalOpen(true); }} className="text-xs text-brand-600 hover:underline">编辑</button>
                      <button type="button" onClick={() => handleDelete(e)} className="text-xs text-red-600 hover:underline">删除</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>共 {total} 条，第 {query.page}/{totalPages} 页</span>
          <div className="flex gap-2">
            <button type="button" disabled={query.page <= 1 || loading} onClick={() => setQuery({ ...query, page: query.page - 1 })} className="px-2 py-1 rounded border border-gray-300 disabled:opacity-40">上一页</button>
            <button type="button" disabled={query.page >= totalPages || loading} onClick={() => setQuery({ ...query, page: query.page + 1 })} className="px-2 py-1 rounded border border-gray-300 disabled:opacity-40">下一页</button>
          </div>
        </div>
      </div>

      <ExerciseModal open={modalOpen} initial={editing} onClose={() => setModalOpen(false)} onSubmit={handleSubmit} />
    </div>
  );
}
