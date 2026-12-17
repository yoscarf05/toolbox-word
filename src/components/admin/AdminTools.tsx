import React, { useState, useEffect, useCallback } from 'react';
import {
  Wrench,
  Search,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Power,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Bug
} from 'lucide-react';
import { safeFetchJson } from '../../utils/api';

interface ToolErrorDetail {
  id: string;
  errorType: string;
  technicalMessage: string;
  browser: string;
  frequency: number;
  lastSeenAt: number;
  status: string;
}

interface ToolTelemetry {
  slug: string;
  name: string;
  category: string;
  status: 'operational' | 'degraded' | 'failing';
  enabled: boolean;
  totalUses: number;
  successfulUses: number;
  failedUses: number;
  successRate: number;
  avgDurationMs: number;
  lastUsedAt: number | null;
  lastErrorAt?: number | null;
  recentErrors?: ToolErrorDetail[];
}

export const AdminTools: React.FC = () => {
  const [tools, setTools] = useState<ToolTelemetry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<{ type: 'info' | 'err'; text: string } | null>(null);

  const fetchTools = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await safeFetchJson<{ tools: ToolTelemetry[] }>('/api/admin/tools', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('toolbox_token') || ''}`
        }
      });
      if (res.ok && res.data?.tools) {
        const normalized = res.data.tools.map((t: any) => {
          const status = t.status || t.healthStatus || 'operational';
          const successRate = typeof t.successRate === 'number' ? t.successRate : (typeof t.successRatePct === 'number' ? t.successRatePct : 100);
          return {
            ...t,
            category: t.category || t.categoryId || 'general',
            status: status === 'warning' ? 'degraded' : status,
            enabled: typeof t.enabled === 'boolean' ? t.enabled : Boolean(t.active ?? true),
            successfulUses: t.successfulUses ?? t.successCount ?? 0,
            failedUses: t.failedUses ?? t.failureCount ?? 0,
            successRate,
            avgDurationMs: t.avgDurationMs ?? 0,
            recentErrors: Array.isArray(t.recentErrors) ? t.recentErrors : []
          } as ToolTelemetry;
        });
        setTools(normalized);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTools();
  }, [fetchTools]);

  const toggleToolStatus = async (slug: string, currentEnabled: boolean) => {
    setActionMsg(null);
    const res = await safeFetchJson<any>(`/api/admin/tools/${slug}/status`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('toolbox_token') || ''}`
      },
      body: JSON.stringify({ enabled: !currentEnabled, active: !currentEnabled })
    });

    if (res.status === 202 && res.data?.authorizationRequired) {
      setActionMsg({
        type: 'info',
        text: res.data.message || 'Solicitud registrada para aprobación del Super Administrador.'
      });
      return;
    }

    if (!res.ok) {
      setActionMsg({
        type: 'err',
        text: res.message || 'Esta acción requiere reautenticación de seguridad en Autorizaciones Críticas.'
      });
      return;
    }

    setTools((prev) =>
      prev.map((t) => (t.slug === slug ? { ...t, enabled: !currentEnabled } : t))
    );
  };

  const filteredTools = tools.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.slug.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const operationalCount = tools.filter((t) => t.status === 'operational').length;
  const degradedCount = tools.filter((t) => t.status === 'degraded').length;
  const failingCount = tools.filter((t) => t.status === 'failing').length;
  const categories = Array.from(new Set(tools.map((t) => t.category).filter(Boolean))) as string[];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-blue-600" />
            <span>Telemetría y Estado de Herramientas</span>
          </h2>
          <p className="text-xs text-slate-500">
            Monitoreo operativo en tiempo real, tasa de éxito y diagnóstico detallado de errores
          </p>
        </div>

        <button
          onClick={fetchTools}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Actualizar Telemetría</span>
        </button>
      </div>

      {/* Health Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Catálogo Total</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums mt-1">{tools.length}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Operativas</span>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">{operationalCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Advertencia</span>
          <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums mt-1">{degradedCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">Con Fallas</span>
          <p className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 tabular-nums mt-1">{failingCount}</p>
        </div>
      </div>

      {actionMsg && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-semibold border ${
            actionMsg.type === 'err'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              : 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
          }`}
        >
          {actionMsg.text}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar herramienta por nombre o slug..."
            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="py-2 px-3 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 focus:outline-none"
        >
          <option value="all">Cualquier estado</option>
          <option value="operational">Operativa (Sin fallas)</option>
          <option value="degraded">Advertencia (70-89%)</option>
          <option value="failing">Con fallas (&lt;70%)</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="py-2 px-3 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 focus:outline-none"
        >
          <option value="all">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {/* Tools Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Herramienta</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Salud Operativa</th>
                <th className="py-3 px-4 text-center">Tasa Éxito</th>
                <th className="py-3 px-4 text-center">Usos (7d)</th>
                <th className="py-3 px-4 text-center">Duración Media</th>
                <th className="py-3 px-4">Último Uso</th>
                <th className="py-3 px-4 text-right">Diagnóstico / Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTools.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No se encontraron herramientas con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filteredTools.map((t) => {
                  const isExpanded = expandedSlug === t.slug;
                  const errorCount = (t.recentErrors || []).length;
                  const hasIssues = t.status !== 'operational' || errorCount > 0 || t.failedUses > 0;

                  return (
                    <React.Fragment key={t.slug}>
                      <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{t.name}</p>
                            <p className="text-[11px] text-slate-400 font-mono">/tool/{t.slug}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                            {t.category}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {t.status === 'operational' ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              Operativa · Sin fallas
                            </span>
                          ) : t.status === 'degraded' ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                              Advertencia ({errorCount} errores)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-rose-700 dark:text-rose-400">
                              <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                              Con fallas ({t.failedUses})
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center tabular-nums">
                          <span
                            className={`font-bold ${
                              t.successRate >= 90
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : t.successRate >= 70
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {t.successRate}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                          {t.totalUses}
                          <span className="text-[10px] text-slate-400 block font-normal">
                            ({t.successfulUses} ok / {t.failedUses} err)
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                          {t.avgDurationMs > 0 ? `${t.avgDurationMs} ms` : '—'}
                        </td>
                        <td className="py-3 px-4 text-[11px] text-slate-400 tabular-nums">
                          {t.lastUsedAt ? new Date(t.lastUsedAt).toLocaleString() : 'Sin usos recientes'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setExpandedSlug(isExpanded ? null : t.slug)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                                hasIssues
                                  ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                              }`}
                              title="Ver detalle de diagnóstico y errores"
                            >
                              <Bug className="w-3.5 h-3.5" />
                              <span>{hasIssues ? 'Ver falla' : 'Detalle'}</span>
                              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleToolStatus(t.slug, t.enabled)}
                              className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                                t.enabled
                                  ? 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950 text-emerald-600'
                                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-400'
                              }`}
                              title={t.enabled ? 'Deshabilitar en catálogo' : 'Habilitar en catálogo'}
                            >
                              <Power className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-slate-50/70 dark:bg-slate-950/40">
                          <td colSpan={8} className="px-5 py-4">
                            {errorCount === 0 && t.failedUses === 0 ? (
                              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                                <CheckCircle className="w-4 h-4 shrink-0" />
                                <span>
                                  Sin fallas ni excepciones técnicas registradas en los últimos 7 días para {t.name}.
                                </span>
                              </div>
                            ) : (
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                                    <AlertTriangle className="w-4 h-4" />
                                    Diagnóstico de fallas detectadas ({t.name})
                                  </span>
                                  {t.lastErrorAt && (
                                    <span className="text-[11px] text-slate-400 tabular-nums">
                                      Última falla: {new Date(t.lastErrorAt).toLocaleString()}
                                    </span>
                                  )}
                                </div>

                                {(t.recentErrors || []).length > 0 ? (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                    {t.recentErrors!.map((err) => (
                                      <div
                                        key={err.id}
                                        className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/50 space-y-1"
                                      >
                                        <div className="flex items-center justify-between text-[11px]">
                                          <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                                            {err.errorType}
                                          </span>
                                          <span className="text-slate-400 tabular-nums">
                                            {err.frequency} {err.frequency === 1 ? 'ocurrencia' : 'ocurrencias'} ·{' '}
                                            {new Date(err.lastSeenAt).toLocaleString()}
                                          </span>
                                        </div>
                                        <p className="text-xs text-slate-800 dark:text-slate-200 font-medium break-words">
                                          {err.technicalMessage}
                                        </p>
                                        <p className="text-[10px] text-slate-400 truncate">
                                          Entorno: {err.browser}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-xs text-slate-600 dark:text-slate-300">
                                    Se registraron {t.failedUses} ejecuciones fallidas en telemetría reciente sin traza detallada adicional.
                                  </p>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
