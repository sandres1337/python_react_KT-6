import { useState, type FormEvent } from "react";
import type { Ticket } from "./types";

const STATUS_META: Record<string, { label: string; badge: string }> = {
  open: { label: "Открыта", badge: "bg-emerald-100 text-emerald-700" },
  in_progress: { label: "В работе", badge: "bg-amber-100 text-amber-700" },
  closed: { label: "Закрыта", badge: "bg-slate-200 text-slate-600" },
};

interface Props {
  ticket: Ticket | null;
  senderLabel: string;
  sending: boolean;
  onStatusChange: (id: string, status: string) => Promise<void>;
  onReply: (ticketId: string, text: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TicketPanel({
  ticket,
  senderLabel,
  sending,
  onStatusChange,
  onReply,
  onDelete,
}: Props) {
  const [replyText, setReplyText] = useState("");

  if (!ticket) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 h-64 flex items-center justify-center text-sm text-slate-400">
        Выберите заявку слева или создайте новую
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!ticket || !replyText.trim()) return;
    await onReply(ticket.id, replyText);
    setReplyText("");
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 flex flex-col h-[620px] overflow-hidden">
      <div className="p-5 border-b border-slate-200 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="text-xs font-medium text-blue-600">
              {ticket.category.name} • {ticket.createdAt}
            </span>
            <h2 className="text-lg font-bold text-slate-900">{ticket.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => void onDelete(ticket.id)}
            className="px-2.5 py-1 text-xs bg-red-50 hover:bg-red-100 text-red-600 rounded-lg cursor-pointer"
          >
            Удалить
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-500">Статус:</span>
          {Object.entries(STATUS_META).map(([key, meta]) => (
            <button
              key={key}
              type="button"
              onClick={() => void onStatusChange(ticket.id, key)}
              className={`px-2.5 py-1 text-xs rounded-lg border cursor-pointer ${
                ticket.status === key
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {meta.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50">
        {ticket.messages.map((m) => {
          const isOperator = m.author === "Оператор";
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isOperator ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[80%] px-3.5 py-2.5 rounded-xl text-sm ${
                  isOperator
                    ? "bg-blue-600 text-white"
                    : "bg-white border border-slate-200 text-slate-800"
                }`}
              >
                <div
                  className={`text-[11px] font-semibold mb-0.5 ${
                    isOperator ? "text-blue-100" : "text-slate-500"
                  }`}
                >
                  {m.author} • {m.createdAt}
                </div>
                <div>{m.text}</div>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200 bg-white flex gap-2">
        <input
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder={`Ответить как ${senderLabel}...`}
          className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <button
          type="submit"
          disabled={sending || !replyText.trim()}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          Отправить
        </button>
      </form>
    </div>
  );
}
