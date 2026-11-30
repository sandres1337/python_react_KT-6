import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  ADD_TICKET_MESSAGE,
  CREATE_TICKET,
  DELETE_TICKET,
  GET_TICKETS,
  UPDATE_TICKET_STATUS,
} from "./graphql";
import { Sidebar } from "./Sidebar";
import { TicketPanel } from "./TicketPanel";

function App() {
  const [role, setRole] = useState<"Клиент" | "Оператор">("Клиент");
  const [authorName, setAuthorName] = useState("Oleg");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);
  const socketRef = useRef<WebSocket | null>(null);

  const { data, loading, refetch } = useQuery(GET_TICKETS, {
    variables: { status: statusFilter },
    fetchPolicy: "network-only",
  });

  const [createTicket, { loading: creating }] = useMutation(CREATE_TICKET);
  const [updateStatus] = useMutation(UPDATE_TICKET_STATUS);
  const [addMessage, { loading: sending }] = useMutation(ADD_TICKET_MESSAGE);
  const [deleteTicket] = useMutation(DELETE_TICKET);

  useEffect(() => {
    const wsUrl = import.meta.env.VITE_WS_URL || "ws://localhost:8000/ws";
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => setWsConnected(true);
    socket.onclose = () => {
      setWsConnected(false);
      if (socketRef.current === socket) socketRef.current = null;
    };
    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(String(event.data));
        if (msg.type === "online") setOnlineCount(msg.count);
        else if (msg.type === "sync") void refetch();
      } catch {
        void refetch();
      }
    };

    return () => {
      if (socketRef.current === socket) socketRef.current = null;
      socket.close();
    };
  }, [refetch]);

  function notifyClients(eventName: string) {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(eventName);
    }
  }

  const tickets = data?.allTickets ?? [];
const activeTicket = tickets.find((t) => t.id === selectedId) ?? tickets[0] ?? null;
  const senderLabel = role === "Оператор" ? "Оператор" : authorName.trim() || "Гость";

  async function handleCreate(title: string, description: string, categoryKey: string) {
    const res = await createTicket({
      variables: { title, description, categoryKey, author: senderLabel },
    });
    if (res.data?.createTicket.id) setSelectedId(res.data.createTicket.id);
    await refetch();
    notifyClients("ticket_created");
  }

  async function handleStatusChange(id: string, newStatus: string) {
    await updateStatus({ variables: { id, status: newStatus } });
    await refetch();
    notifyClients("status_updated");
  }

  async function handleReply(ticketId: string, text: string) {
    await addMessage({ variables: { ticketId, author: senderLabel, text } });
    await refetch();
    notifyClients("message_added");
  }

  async function handleDelete(id: string) {
    await deleteTicket({ variables: { id } });
    if (selectedId === id) setSelectedId(null);
    await refetch();
    notifyClients("ticket_deleted");
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center">
            LS
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Live Support Desk</h1>
            <p className="text-xs text-slate-500">Система заявок техподдержки в реальном времени</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-medium ${
              wsConnected ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
            }`}
          >
            {wsConnected ? `WS Онлайн: ${onlineCount}` : "WS Отключено"}
          </span>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {(["Клиент", "Оператор"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setRole(item)}
                className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  role === item ? "bg-white text-blue-600 shadow-xs" : "text-slate-600"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {role === "Клиент" && (
            <input
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Ваше имя"
              className="px-2.5 py-1 border border-slate-300 rounded-lg text-xs w-28"
            />
          )}
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Sidebar
          tickets={tickets}
          activeId={activeTicket?.id}
          statusFilter={statusFilter}
          loading={loading}
          creating={creating}
          onFilterChange={setStatusFilter}
          onSelect={setSelectedId}
          onCreate={handleCreate}
        />
        <div className="lg:col-span-7">
          <TicketPanel
            ticket={activeTicket}
            senderLabel={senderLabel}
            sending={sending}
            onStatusChange={handleStatusChange}
            onReply={handleReply}
            onDelete={handleDelete}
          />
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-3 px-6 text-center text-xs text-slate-500">
        Live Support Desk • FastAPI + Strawberry GraphQL + WebSocket + React
      </footer>
    </div>
  );
}

export default App;
