import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Language, ToolDefinition } from '../types';
import { searchTools } from '../data/tools';
import { Search, X, ArrowRight, ArrowLeft, ShieldCheck, CornerDownLeft } from 'lucide-react';
import { DynamicIcon } from './DynamicIcon';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onSelectTool?: (slug: string) => void;
  onNavigate?: (route: string) => void;
  initialQuery?: string;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  lang,
  onSelectTool,
  onNavigate,
  initialQuery = ''
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<ToolDefinition[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const isEs = lang === 'es';

  const handleOpenTool = useCallback(
    (slug: string) => {
      onClose();
      if (onSelectTool) {
        onSelectTool(slug);
      } else if (onNavigate) {
        onNavigate(`/tool/${slug}`);
      }
    },
    [onClose, onSelectTool, onNavigate]
  );

  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery);
      setActiveIndex(0);
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
  }, [isOpen, initialQuery]);

  useEffect(() => {
    const matched = searchTools(query, lang);
    setResults(matched);
    setActiveIndex(0);
  }, [query, lang]);

  useEffect(() => {
    const el = itemRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
        return;
      }
      if (e.key === 'Enter') {
        const selected = results[activeIndex] || results[0];
        if (selected) {
          e.preventDefault();
          handleOpenTool(selected.slug);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, results, activeIndex, handleOpenTool]);

  if (!isOpen) return null;

  const popularTerms = isEs
    ? ['PDF a Word', 'Citas APA', 'Comprimir PDF', 'Unir PDF', 'JPG a WebP', 'Generar QR', 'Contador', 'JSON']
    : ['PDF to Word', 'APA Citations', 'Compress PDF', 'Merge PDF', 'JPG to WebP', 'QR Code', 'Word Counter', 'JSON'];

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isEs ? 'Buscador de herramientas' : 'Tool search'}
      className="fixed inset-0 z-50 flex items-start justify-center pt-8 sm:pt-20 px-3 sm:px-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in"
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[84vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action & Search Bar */}
        <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white transition-colors shrink-0 cursor-pointer"
            title={isEs ? 'Volver atrás' : 'Go back'}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isEs ? 'Volver' : 'Back'}</span>
          </button>

          <div className="relative flex-1 flex items-center">
            <Search className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEs
                  ? 'Buscar herramienta (ej. PDF a Word, comprimir, QR, citas...)'
                  : 'Search tool (e.g. PDF to Word, compress, QR, citations...)'
              }
              className="w-full bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none text-sm sm:text-base"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label={isEs ? 'Limpiar búsqueda' : 'Clear search'}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEs ? 'Cerrar buscador' : 'Close search'}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Popular Suggestions when query is empty */}
        {query.trim() === '' && (
          <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/40">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              {isEs ? 'Accesos rápidos' : 'Quick searches'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {popularTerms.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setQuery(term);
                    inputRef.current?.focus();
                  }}
                  className="px-2.5 py-1 text-xs font-medium rounded-lg bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results List */}
        <div
          ref={listRef}
          className="overflow-y-auto custom-scrollbar p-2.5 sm:p-3 space-y-1 flex-1"
        >
          {results.length > 0 ? (
            results.map((tool, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={tool.id}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => handleOpenTool(tool.slug)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left transition-all group cursor-pointer border ${
                    isSelected
                      ? 'bg-blue-50/90 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800/70'
                      : 'border-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`p-2.5 rounded-xl shrink-0 transition-transform ${
                        isSelected
                          ? 'bg-blue-600 text-white scale-105'
                          : 'bg-blue-100/80 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      <DynamicIcon name={tool.icon} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4
                          className={`text-sm font-bold truncate ${
                            isSelected
                              ? 'text-blue-700 dark:text-blue-300'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {tool.name[lang] || tool.name.es}
                        </h4>
                        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                          <span>·</span>
                          {tool.processLocally && (
                            <>
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                              <span className="text-emerald-600 dark:text-emerald-400">
                                {isEs ? '100% Local' : '100% Local'}
                              </span>
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {tool.shortDescription[lang] || tool.shortDescription.es}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    {isSelected && (
                      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                        <CornerDownLeft className="w-3.5 h-3.5" />
                        <span>{isEs ? 'Abrir' : 'Open'}</span>
                      </span>
                    )}
                    <ArrowRight
                      className={`w-4 h-4 transition-transform ${
                        isSelected
                          ? 'text-blue-600 dark:text-blue-400 translate-x-0.5'
                          : 'text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400'
                      }`}
                    />
                  </div>
                </button>
              );
            })
          ) : (
            <div className="text-center py-12 px-4 text-slate-400 space-y-2">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {isEs
                  ? `No encontramos herramientas para "${query}".`
                  : `No tools found matching "${query}".`}
              </p>
              <p className="text-xs text-slate-500">
                {isEs
                  ? 'Prueba con términos como "pdf", "word", "citas", "imagen", "qr" o "texto".'
                  : 'Try terms like "pdf", "word", "citations", "image", "qr" or "text".'}
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                {isEs ? 'Ver todas las herramientas' : 'Show all tools'}
              </button>
            </div>
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between gap-2">
          <span className="tabular-nums font-medium">
            {results.length} {isEs ? 'herramientas disponibles' : 'tools available'}
          </span>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline">↑↓ {isEs ? 'Navegar' : 'Navigate'}</span>
            <span>Enter {isEs ? 'para abrir' : 'to open'}</span>
            <button
              type="button"
              onClick={onClose}
              className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-mono cursor-pointer"
            >
              ESC
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
