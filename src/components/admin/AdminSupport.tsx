import React, { useState, useEffect, useCallback } from 'react';
import {
  MessageSquare,
  Search,
  Send,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertCircle,
  User,
  ShieldCheck,
  Edit3,
  Check,
  Mail
} from 'lucide-react';
import { safeFetchJson } from '../../utils/api';

export interface SupportReply {
  id: string;
  senderRole: 'user' | 'support';
  senderName: string;
  message: string;
  createdAt: number;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  userId?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'answered' | 'closed';
  replies: SupportReply[];
  createdAt: number;
  updatedAt: number;
}

interface AdminSupportProps {
  onCountChange?: (openCount: number) => void;
}

const STATUS_META: Record<SupportTicket['status'], { label: string; dotColor: string; textColor: string }> = {
  open: { label: 'Abierto', dotColor: 'bg-rose-500', textColor: 'text-rose-600 dark:text-rose-400' },
  in_progress: { label: 'En revisión', dotColor: 'bg-amber-500', textColor: 'text-amber-600 dark:text-amber-400' },
  answered: { label: 'Respondido', dotColor: 'bg-emerald-500', textColor: 'text-emerald-600 dark:text-emerald-400' },
  closed: { label: 'Cerrado', dotColor: 'bg-slate-400', textColor: 'text-slate-500 dark:text-slate-400' }
};

export const AdminSupport: React.FC<AdminSupportProps> = ({ onCountChange }) => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState<SupportTicket['status']>('answered');
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [supportName, setSupportName] = useState<string>(() => {
    try {
      return localStorage.getItem('toolbox_support_sender_name') || 'Soporte ToolBox Word';
    } catch {
      return 'Soporte ToolBox Word';
    }
  });
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(supportName);

  const fetchTickets = useCallback(async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('toolbox_token') || '';
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('q', search.trim());

      const res = await safeFetchJson<{ tickets: SupportTicket[]; openCount: number }>(
        `/api/admin/support/tickets?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (res.ok && res.data) {
        const list = res.data.tickets || [];
        setTickets(list);
        if (onCountChange) {
          onCountChange(res.data.openCount ?? 0);
        }
        if (list.length > 0 && (!selectedId || !list.some((t) => t.id === selectedId))) {
          setSelectedId(list[0].id);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, search, selectedId, onCountChange]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleSaveSupportName = () => {
    const cleaned = draftName.trim() || 'Soporte ToolBox Word';
    setSupportName(cleaned);
    setDraftName(cleaned);
    setIsEditingName(false);
    try {
      localStorage.setItem('toolbox_support_sender_name', cleaned);
    } catch {
      // ignore storage failure
    }
  };

  const selectedTicket = tickets.find((t) => t.id === selectedId) || null;

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;

    setIsSending(true);
    setFeedback(null);
    try {
      const token = localStorage.getItem('toolbox_token') || '';
      const res = await safeFetchJson<{ ticket: SupportTicket }>(
        `/api/admin/support/tickets/${selectedTicket.id}/reply`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            message: replyText.trim(),
            supportName,
            status: replyStatus
          })
        }
      );

      if (res.ok && res.data?.ticket) {
        setTickets((prev) => prev.map((t) => (t.id === res.data!.ticket.id ? res.data!.ticket : t)));
        setReplyText('');
        setFeedback({ type: 'ok', text: `Respuesta enviada como "${supportName}".` });
        fetchTickets();
      } else {
        setFeedback({ type: 'err', text: res.message || 'No se pudo enviar la respuesta.' });
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleUpdateStatus = async (ticketId: string, nextStatus: SupportTicket['status']) => {
    const token = localStorage.getItem('toolbox_token') || '';
    const res = await safeFetchJson<{ ticket: SupportTicket }>(
      `/api/admin/support/tickets/${ticketId}/status`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: nextStatus })
      }
    );
    if (res.ok && res.data?.ticket) {
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? res.data!.ticket : t)));
      fetchTickets();
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header & Support Identity Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Bandeja de Mensajes y Soporte</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Gestiona quejas, solicitudes y reportes enviados desde el portal de contacto.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Editable Support Sender Name */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <span className="text-[11px] font-semibold text-slate-500">Remitente:</span>
            {isEditingName ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={draftName}
                  maxLength={80}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSaveSupportName();
                    }
                  }}
                  className="px-2 py-1 text-xs font-bold rounded-lg bg-white dark:bg-slate-900 border border-blue-400 text-slate-900 dark:text-white focus:outline-none w-44"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleSaveSupportName}
                  className="p-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                  title="Guardar nombre"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">{supportName}</span>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(supportName);
                    setIsEditingName(true);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Editar</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={fetchTickets}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código (TW-...), nombre, correo o mensaje..."
            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="py-2 px-3 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none"
        >
          <option value="all">Todos los estados</option>
          <option value="open">Abiertos</option>
          <option value="in_progress">En revisión</option>
          <option value="answered">Respondidos</option>
          <option value="closed">Cerrados</option>
        </select>
      </div>

      {/* Master-Detail Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left List */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[640px]">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 tabular-nums">
              {tickets.length} {tickets.length === 1 ? 'solicitud' : 'solicitudes'}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto custom-scrollbar flex-1">
            {tickets.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2">
                <Mail className="w-8 h-8 mx-auto opacity-40" />
                <p className="text-xs font-medium">No hay mensajes que coincidan con este filtro.</p>
              </div>
            ) : (
              tickets.map((t) => {
                const isSelected = t.id === selectedId;
                const meta = STATUS_META[t.status] || STATUS_META.open;

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(t.id);
                      setFeedback(null);
                    }}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                        {t.ticketCode}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${meta.textColor}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dotColor}`} />
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {t.subject}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {t.name} · {t.email}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-1.5">
                      {t.message}
                    </p>
                    <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400 tabular-nums">
                      <span>{new Date(t.updatedAt).toLocaleString()}</span>
                      <span>{t.replies.length} respuestas</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Detail & Thread */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col max-h-[640px]">
          {!selectedTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-slate-400 space-y-2">
              <MessageSquare className="w-10 h-10 opacity-30" />
              <p className="text-xs font-medium">Selecciona un ticket de la lista para ver los detalles y responder.</p>
            </div>
          ) : (
            <>
              {/* Ticket Header */}
              <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                      {selectedTicket.ticketCode}
                    </span>
                    <span>·</span>
                    <span>{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedTicket.subject}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    De <strong className="text-slate-700 dark:text-slate-200">{selectedTicket.name}</strong> ({selectedTicket.email})
                  </p>
                </div>

                <select
                  value={selectedTicket.status}
                  onChange={(e) => handleUpdateStatus(selectedTicket.id, e.target.value as SupportTicket['status'])}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                >
                  <option value="open">Abierto</option>
                  <option value="in_progress">En revisión</option>
                  <option value="answered">Respondido</option>
                  <option value="closed">Cerrado</option>
                </select>
              </div>

              {/* Conversation Thread */}
              <div className="p-4 sm:p-5 overflow-y-auto custom-scrollbar flex-1 space-y-3 bg-slate-50/40 dark:bg-slate-950/30">
                {/* Original User Message */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {selectedTicket.name}
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {new Date(selectedTicket.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {selectedTicket.message}
                  </p>
                </div>

                {/* Replies */}
                {selectedTicket.replies.map((rep) => {
                  const isSupport = rep.senderRole === 'support';
                  return (
                    <div
                      key={rep.id}
                      className={`p-4 rounded-2xl border space-y-2 ${
                        isSupport
                          ? 'bg-blue-50/80 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/60 ml-4 sm:ml-8'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 mr-4 sm:mr-8'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span
                          className={`inline-flex items-center gap-1.5 font-bold ${
                            isSupport ? 'text-blue-700 dark:text-blue-300' : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {isSupport ? (
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          ) : (
                            <User className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          {rep.senderName}
                        </span>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {new Date(rep.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                        {rep.message}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Reply Composer */}
              <form onSubmit={handleSendReply} className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 bg-white dark:bg-slate-900 rounded-b-2xl">
                {feedback && (
                  <div
                    className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                      feedback.type === 'ok'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {feedback.type === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Escribe tu respuesta oficial como ${supportName}...`}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Estado al responder:</span>
                    <select
                      value={replyStatus}
                      onChange={(e) => setReplyStatus(e.target.value as SupportTicket['status'])}
                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <option value="answered">Respondido</option>
                      <option value="in_progress">En revisión</option>
                      <option value="closed">Cerrado</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={isSending || !replyText.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSending ? 'Enviando...' : `Responder como ${supportName}`}</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
