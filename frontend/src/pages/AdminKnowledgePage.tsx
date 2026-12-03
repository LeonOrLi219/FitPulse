/**
 * Admin Knowledge Base Page — 后台页面 1
 * Issue #11 (李江炜)
 */
import { useCallback, useEffect, useMemo, useState } from "react";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */
type Category = "policy" | "workflow" | "faq" | "other";
type Status = "published" | "draft" | "archived";

interface KnowledgeEntry {
  id: string;
  title: string;
  category: Category;
  status: Status;
  author: string;
  updatedAt: string; // ISO
  views: number;
}

interface EntryForm {
  title: string;
  category: Category;
  status: Status;
  content: string;
}

interface Query {
  keyword: string;
  category: Category | "all";
  status: Status | "all";
  page: number;
  pageSize: number;
}

const CATEGORY_LABELS: Record<Category, string> = {
  policy: "政策法规",
  workflow: "业务流程",
  faq: "常见问题",
  other: "其他",
};

const STATUS_LABELS: Record<Status, string> = {
  published: "已发布",
  draft: "草稿",
  archived: "已归档",
};

const STATUS_STYLES: Record<Status, string> = {
  published: "bg-green-100 text-green-700",
  draft: "bg-yellow-100 text-yellow-700",
  archived: "bg-gray-100 text-gray-500",
};

/* ------------------------------------------------------------------ */
/* Mock API (replace with real endpoints)                             */
/* ------------------------------------------------------------------ */
const MOCK_ENTRIES: KnowledgeEntry[] = [
  {
    id: "k1",
    title: "2024 年最新社保缴纳政策解读",
    category: "policy",
    status: "published",
    author: "张明",
    updatedAt: "2024-05-01T10:00:00Z",
    views: 1280,
  },
  {
    id: "k2",
    title: "差旅报销流程 V2",
    category: "workflow",
    status: "published",
    author: "李华",
    updatedAt: "2024-04-22T08:30:00Z",
    views: 940,
  },
  {
    id: "k3",
    title: "如何申请用印？",
    category: "faq",
    status: "draft",
    author: "王芳",
    updatedAt: "2024-04-10T15:20:00Z",
    views: 120,
  },
  {
    id: "k4",
    title: "员工入职材料清单（旧版）",
    category: "workflow",
    status: "archived",
    author: "系统",
    updatedAt: "2023-11-03T09:00:00Z",
    views: 57,
  },
  {
    id: "k5",
    title: "住房公积金提取指引",
    category: "faq",
    status: "published",
    author: "张明",
    updatedAt: "2024-03-15T13:45:00Z",
    views: 2011,
  },
];

async function fetchEntries(q: Query): Promise<{ items: KnowledgeEntry[]; total: number }> {
  // TODO(#11): replace with real API, e.g.
  // const params = new URLSearchParams({ ...q });
  // const res = await fetch(`/api/admin/knowledge?${params}`);
  // if (!res.ok) throw new Error("加载知识库失败");
  // return res.json();

  await new Promise((r) => setTimeout(r, 400));

  const kw = q.keyword.trim().toLowerCase();
  const filtered = MOCK_ENTRIES.filter((e) => {
    if (kw && !e.title.toLowerCase().includes(kw) && !e.author.toLowerCase().includes(kw)) {
      return false;
    }
    if (q.category !== "all" && e.category !== q.category) return false;
    if (q.status !== "all" && e.status !== q.status) return false;
    return true;
  });

  const start = (q.page - 1) * q.pageSize;
  return { items: filtered.slice(start, start + q.pageSize), total: filtered.length };
}

async function saveEntry(id: string | null, form: EntryForm): Promise<KnowledgeEntry> {
  // TODO(#11): POST/PUT to /api/admin/knowledge
  await new Promise((r) => setTimeout(r, 400));
  const now = new Date().toISOString();
  if (id) {
    const old = MOCK_ENTRIES.find((e) => e.id === id);
    if (!old) throw new Error("条目不存在");
    return { ...old, title: form.title, category: form.category, status: form.status, updatedAt: now };
  }
  return {
    id: `k${Date.now()}`,
    title: form.title,
    category: form.category,
    status: form.status,
    author: "当前用户",
    updatedAt: now,
    views: 0,
  };
}

async function removeEntry(id: string): Promise<void> {
  // TODO(#11): DELETE /api/admin/knowledge/:id
  await new Promise((r) => setTimeout(r, 300));
  void id;
}

/* ------------------------------------------------------------------ */
/* Sub-components                                                     */
/* ------------------------------------------------------------------ */
function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${STATUS_STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: 5 }).map((_, i) => (
        <td key={i} className="px-3 py-3">
          <div className="h-3 bg-gray-200 rounded w-full" />
        </td>
      ))}
    </tr>
  );
}

interface EntryModalProps {
  open: boolean;
  initial: KnowledgeEntry | null;
  onClose: () => void;
  onSubmit: (form: EntryForm) => Promise<void>;
}

function EntryModal({ open, initial, onClose, onSubmit }: EntryModalProps) {
  const [form, setForm] = useState<EntryForm>({
    title: "",
    category: "faq",
    status: "draft",
    content: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm({
        title: initial?.title ?? "",
        category: initial?.category ?? "faq",
        status: initial?.status ?? "draft",
        content: "",
      });
      setError(null);
    }
  }, [open, initial]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("标题不能为空");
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

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg shadow-xl w-full max-w-md p-4 space-y-3"
      >
        <h2 id="entry-modal-title" className="font-semibold text-gray-800">
          {initial ? "编辑条目" : "新建条目"}
        </h2>

        {error && (
          <p role="alert" className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1">
            {error}
          </p>
        )}

        <label className="block text-xs text-gray-600">
          标题
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="mt-1 w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            placeholder="请输入标题"
            autoFocus
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs text-gray-600">
            分类
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
              className="mt-1 w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            >
              {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-gray-600">
            状态
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
              className="mt-1 w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            >
              {(Object.keys(STATUS_LABELS) as Status[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-xs text-gray-600">
          内容
          <textarea
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            rows={4}
            className="mt-1 w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            placeholder="条目正文（示例占位）"
          />
        </label>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="text-sm px-3 py-1.5 rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={saving}
            className="text-sm px-3 py-1.5 rounded bg-brand-500 text-white hover:bg-brand-600 disabled:opacity-50"
          >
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
export default function AdminKnowledgePage() {
  const [query, setQuery] = useState<Query>({
    keyword: "",
    category: "all",
    status: "all",
    page: 1,
    pageSize: 10,
  });
  const [items, setItems] = useState<KnowledgeEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KnowledgeEntry | null>(null);

  const load = useCallback(async (q: Query) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchEntries(q);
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

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (entry: KnowledgeEntry) => {
    setEditing(entry);
    setModalOpen(true);
  };

  const handleSubmit = async (form: EntryForm) => {
    await saveEntry(editing?.id ?? null, form);
    await load(query);
  };

  const handleDelete = async (entry: KnowledgeEntry) => {
    if (!window.confirm(`确认删除「${entry.title}」？`)) return;
    try {
      await removeEntry(entry.id);
      // 删除后若当前页空了则回退一页
      const nextPage = items.length === 1 && query.page > 1 ? query.page - 1 : query.page;
      setQuery({ ...query, page: nextPage });
    } catch (e) {
      setError(e instanceof Error ? e.message : "删除失败");
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <header className="bg-gray-900 text-white px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <a href="/" className="text-white" aria-label="返回首页">
          &larr;
        </a>
        <h1 className="font-semibold">Knowledge Base</h1>
        <button
          type="button"
          onClick={openCreate}
          className="ml-auto bg-brand-500 hover:bg-brand-600 text-white rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300"
        >
          + Add Entry
        </button>
      </header>

      <div className="p-4 space-y-4">
        {/* Toolbar */}
        <div className="bg-white rounded-lg p-3 shadow-sm flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="kw">搜索</label>
          <input
            id="kw"
            value={query.keyword}
            onChange={(e) => setQuery({ ...query, keyword: e.target.value, page: 1 })}
            placeholder="搜索标题 / 作者…"
            className="flex-1 min-w-[160px] border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
          <label className="sr-only" htmlFor="cat">分类</label>
          <select
            id="cat"
            value={query.category}
            onChange={(e) => setQuery({ ...query, category: e.target.value as Query["category"], page: 1 })}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          >
            <option value="all">全部分类</option>
            {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
              <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="st">状态</label>
          <select
            id="st"
            value={query.status}
            onChange={(e) => setQuery({ ...query, status: e.target.value as Query["status"], page: 1 })}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          >
            <option value="all">全部状态</option>
            {(Object.keys(STATUS_LABELS) as Status[]).map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => load(query)}
            disabled={loading}
            className="text-sm px-3 py-1.5 rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            {loading ? "加载中…" : "刷新"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div role="alert" className="bg-red-50 text-red-700 border border-red-200 rounded px-3 py-2 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={() => load(query)} className="underline">重试</button>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs">
              <tr>
                <th className="text-left px-3 py-2 font-medium">标题</th>
                <th className="text-left px-3 py-2 font-medium">分类</th>
                <th className="text-left px-3 py-2 font-medium">状态</th>
                <th className="text-left px-3 py-2 font-medium">作者</th>
                <th className="text-left px-3 py-2 font-medium">更新时间</th>
                <th className="text-right px-3 py-2 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 py-12">
                    暂无数据
                  </td>
                </tr>
              ) : (
                items.map((e) => (
                  <tr key={e.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-3 py-2 text-gray-800">
                      <button
                        type="button"
                        onClick={() => openEdit(e)}
                        className="text-left hover:text-brand-600 hover:underline"
                      >
                        {e.title}
                      </button>
                    </td>
                    <td className="px-3 py-2 text-gray-600">{CATEGORY_LABELS[e.category]}</td>
                    <td className="px-3 py-2"><StatusBadge status={e.status} /></td>
                    <td className="px-3 py-2 text-gray-600">{e.author}</td>
                    <td className="px-3 py-2 text-gray-500">
                      {new Date(e.updatedAt).toLocaleDateString("zh-CN")}
                    </td>
                    <td className="px-3 py-2 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEdit(e)}
                        className="text-xs text-brand-600 hover:underline"
                      >
                        编辑
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(e)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>共 {total} 条，第 {query.page}/{totalPages} 页</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={query.page <= 1 || loading}
              onClick={() => setQuery({ ...query, page: query.page - 1 })}
              className="px-2 py-1 rounded border border-gray-300 disabled:opacity-40"
            >
              上一页
            </button>
            <button
              type="button"
              disabled={query.page >= totalPages || loading}
              onClick={() => setQuery({ ...query, page: query.page + 1 })}
              className="px-2 py-1 rounded border border-gray-300 disabled:opacity-40"
            >
              下一页
            </button>
          </div>
        </div>
      </div>

      <EntryModal
        open={modalOpen}
        initial={editing}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
