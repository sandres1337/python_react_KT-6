import { useState, type FormEvent } from "react";
import type { Ticket } from "./types";

const BADGES: Record<string, { label: string; cls: string }> = {
  open: { label: "Открыта", cls: "bg-emerald-100 text-emerald-700" },
  in_progress: { label: "В работе", cls: "bg-amber-100 text-amber-700" },
  closed: { label: "Закрыта", cls: "bg-slate-200 text-slate-600" },
};

interface Props {
  tickets: Ticket[];
  activeId?: string;
  statusFilter: string;
  loading: boolean;
  creating: boolean;
  onFilterChange: (status: string) => void;
  onSelect: (id: string) => void;
  onCreate: (title: string, description: string, categoryKey: string) => Promise<void>;
}

export function Sidebar(props: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryKey, setCategoryKey] = useState("tech");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    await props.onCreate(title, description, categoryKey);
    setTitle("");
    setDescription("");
  }

  return (
    <div className="lg:col-span-5 space-y-5">
      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <h2 className="font-semibold text-base">Новая заявка</h2>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Тема обращения"
          required
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <select
          value={categoryKey}
          onChange={(e) => setCategoryKey(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="tech">Категория: Тех. сбой</option>
          <option value="billing">Категория: Оплата</option>
          <option value="account">Категория: Аккаунт</option>
        </select>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Опишите проблему..."
          rows={2}
          required
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <button
          type="submit"
          disabled={props.creating}
          className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          {props.creating ? "Создание..." : "Создать заявку"}
        </button>
      </form>

      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold text-base">Очередь заявок</h2>
          <div className="flex gap-1 text-xs">
            {[
              { key: "all", label: "Все" },
              { key: "open", label: "Открытые" },
              { key: "in_progress", label: "В работе" },
              { key: "closed", label: "Закрытые" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => props.onFilterChange(tab.key)}
                className={`px-2 py-1 rounded-md cursor-pointer ${
                  props.statusFilter === tab.key ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {props.loading && <p className="text-sm text-slate-500">Загрузка...</p>}
        {!props.loading && props.tickets.length === 0 && (
          <p className="text-sm text-slate-400 py-4 text-center">Заявок пока нет.</p>
        )}

        <div className="space-y-2">
          {props.tickets.map((t) => {
            const st = BADGES[t.status] || BADGES.open;
            const active = props.activeId === t.id;
            return (
              <div
                key={t.id}
                onClick={() => props.onSelect(t.id)}
                className={`p-3 rounded-lg border cursor-pointer ${
                  active ? "border-blue-500 bg-blue-50/40" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium text-sm text-slate-800">{t.title}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full ${st.cls}`}>{st.label}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {t.category.name} • {t.author} • Сообщ.: {t.messages.length}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
