import React, { useEffect, useState } from 'react';
import { Language } from '../types';
import { GUIDES } from '../data/guides';
import { TOOLS } from '../data/tools';
import { BannerAd } from './AdComponents';
import { GuideVisualReference, getGuideArtworkMeta } from './GuideVisualReference';
import {
  ArrowLeft,
  Clock,
  Calendar,
  ArrowRight,
  Share2,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  Check
} from 'lucide-react';

interface GuideDetailPageProps {
  guideSlug: string;
  lang: Language;
  onNavigate: (route: string) => void;
}

/**
 * Safely renders inline markdown (**bold**, *italic*, `code`) into React elements
 * without dangerouslySetInnerHTML so asterisks never appear literally.
 */
function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-800 dark:text-slate-200">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-mono text-[0.86em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Line-by-line editorial Markdown parser.
 * Guarantees headings (## / ###) only wrap the heading line itself and
 * paragraphs, ordered lists, and bullet lists always render with clean body prose.
 */
function renderStructuredMarkdown(markdown: string): React.ReactNode[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let keyCounter = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    if (line.startsWith('## ')) {
      nodes.push(
        <h2
          key={`h2-${keyCounter++}`}
          className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white pt-6 pb-2 border-b border-slate-200/80 dark:border-slate-800"
        >
          {renderInlineMarkdown(line.replace(/^##\s+/, ''))}
        </h2>
      );
      i++;
      continue;
    }

    if (line.startsWith('### ')) {
      nodes.push(
        <h3
          key={`h3-${keyCounter++}`}
          className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white pt-4"
        >
          {renderInlineMarkdown(line.replace(/^###\s+/, ''))}
        </h3>
      );
      i++;
      continue;
    }

    if (/^[-•*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-•*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-•*]\s+/, ''));
        i++;
      }
      nodes.push(
        <ul
          key={`ul-${keyCounter++}`}
          className="space-y-2.5 my-3 pl-5 list-disc marker:text-blue-500 text-[15px] sm:text-base font-normal leading-7 text-slate-700 dark:text-slate-300"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      nodes.push(
        <ol
          key={`ol-${keyCounter++}`}
          className="space-y-2.5 my-3 pl-5 list-decimal marker:font-semibold marker:text-blue-600 dark:marker:text-blue-400 text-[15px] sm:text-base font-normal leading-7 text-slate-700 dark:text-slate-300"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('## ') &&
      !lines[i].trim().startsWith('### ') &&
      !/^[-•*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }

    if (paraLines.length > 0) {
      nodes.push(
        <p
          key={`p-${keyCounter++}`}
          className="text-[15px] sm:text-base font-normal leading-7 text-slate-700 dark:text-slate-300"
        >
          {renderInlineMarkdown(paraLines.join(' '))}
        </p>
      );
    }
  }

  return nodes;
}

export const GuideDetailPage: React.FC<GuideDetailPageProps> = ({ guideSlug, lang, onNavigate }) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const guide = GUIDES.find((g) => g.slug === guideSlug) || GUIDES[0];

  useEffect(() => {
    if (guide) {
      const titleText = guide.seoTitle?.[lang] || guide.title[lang] || guide.title.es || 'Guía';
      document.title = `${titleText} | Toolbox Word`;
    }
    return () => {
      document.title = 'Toolbox Word - Herramientas Online Rápidas y Privadas';
    };
  }, [guide, lang]);

  const relatedToolObj = guide?.relatedToolId
    ? TOOLS.find((t) => t.id === guide.relatedToolId || t.slug === guide.relatedToolId)
    : null;

  const relatedGuides = guide
    ? GUIDES.filter((g) => g.slug !== guide.slug && g.category === guide.category)
        .concat(GUIDES.filter((g) => g.slug !== guide.slug && g.category !== guide.category))
        .slice(0, 3)
    : [];

  if (!guide) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {lang === 'es' ? 'Guía no encontrada' : 'Guide not found'}
        </h2>
        <button
          onClick={() => onNavigate('/guides')}
          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs shadow-sm hover:bg-blue-700 transition-colors cursor-pointer"
        >
          {lang === 'es' ? 'Ver catálogo de guías' : 'View all guides'}
        </button>
      </div>
    );
  }

  const guideTitle = guide.title[lang] || guide.title.es || '';
  const guideSummary = guide.summary[lang] || guide.summary.es || '';
  const guideContent = guide.content[lang] || guide.content.es || '';

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs font-medium text-slate-500 overflow-x-auto whitespace-nowrap pb-1">
        <button
          onClick={() => onNavigate('/')}
          className="hover:text-blue-600 transition-colors cursor-pointer"
        >
          {lang === 'es' ? 'Inicio' : 'Home'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <button
          onClick={() => onNavigate('/guides')}
          className="hover:text-blue-600 transition-colors cursor-pointer"
        >
          {lang === 'es' ? 'Guías' : 'Guides'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-slate-800 dark:text-slate-200 font-semibold truncate max-w-xs sm:max-w-md">
          {guideTitle}
        </span>
      </nav>

      {/* Guide Editorial Header */}
      <header className="space-y-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            {guide.category}
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {guide.readTime || '4 min'}
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {guide.publishedAt || '2026'}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
          {guideTitle}
        </h1>

        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal max-w-3xl">
          {guideSummary}
        </p>
      </header>

      {/* Visual Reference Artwork & Topic Diagram */}
      <GuideVisualReference guide={guide} lang={lang} />

      {/* Recommended Official Tool Callout */}
      {relatedToolObj && (
        <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-blue-950/40 border border-blue-200/80 dark:border-blue-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {lang === 'es' ? 'Herramienta oficial recomendada' : 'Official Recommended Tool'}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {relatedToolObj.name[lang] || relatedToolObj.name.es}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-lg leading-relaxed">
              {relatedToolObj.shortDescription[lang] || relatedToolObj.shortDescription.es}
            </p>
          </div>
          <button
            onClick={() => onNavigate(`/tool/${relatedToolObj.slug}`)}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 cursor-pointer shrink-0 transition-colors"
          >
            <span>{lang === 'es' ? 'Usar herramienta gratis' : 'Use tool for free'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Step-by-Step Action Plan */}
      {guide.steps && guide.steps.length > 0 && (
        <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-xs">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{lang === 'es' ? 'Procedimiento resumido paso a paso' : 'Step-by-Step Action Plan'}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
            {guide.steps.map((step, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800 space-y-2"
              >
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-blue-600 text-white text-xs font-bold tabular-nums">
                  {idx + 1}
                </span>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                  {renderInlineMarkdown(step.title)}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  {renderInlineMarkdown(step.desc)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Editorial Body */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/90 p-6 sm:p-9 shadow-xs">
        <div className="max-w-3xl space-y-4">{renderStructuredMarkdown(guideContent)}</div>
      </div>

      {/* Related Guides Section */}
      <div className="pt-8 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {lang === 'es' ? 'Otras guías recomendadas' : 'Other Recommended Guides'}
          </h3>
          <button
            onClick={() => onNavigate('/guides')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>{lang === 'es' ? 'Ver catálogo de guías' : 'View all guides'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {relatedGuides.map((relGuide) => {
            const art = getGuideArtworkMeta(relGuide);
            return (
              <div
                key={relGuide.slug}
                onClick={() => onNavigate(`/guide/${relGuide.slug}`)}
                className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col"
              >
                <div className="h-24 w-full bg-slate-100 dark:bg-slate-950 overflow-hidden relative">
                  <img
                    src={art.image}
                    alt={relGuide.title[lang] || relGuide.title.es}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                </div>
                <div className="p-4 space-y-1.5 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="text-blue-600 dark:text-blue-400">{relGuide.category}</span>
                    <span>·</span>
                    <span>{relGuide.readTime || '4 min'}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
                    {relGuide.title[lang] || relGuide.title.es}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {relGuide.summary[lang] || relGuide.summary.es}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Back & Share Buttons */}
      <div className="pt-4 flex items-center justify-between gap-3">
        <button
          onClick={() => onNavigate('/guides')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'es' ? 'Volver a todas las guías' : 'Back to all guides'}</span>
        </button>

        <button
          onClick={() => {
            if (navigator.share) {
              navigator.share({ title: guideTitle, url: window.location.href }).catch(() => {});
            } else {
              navigator.clipboard.writeText(window.location.href);
              setCopiedLink(true);
              setTimeout(() => setCopiedLink(false), 2500);
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
          <span>
            {copiedLink
              ? lang === 'es'
                ? 'Enlace copiado'
                : 'Link copied'
              : lang === 'es'
                ? 'Compartir'
                : 'Share'}
          </span>
        </button>
      </div>

      <div className="pt-2">
        <BannerAd slotId="guide-bottom-ad" />
      </div>
    </article>
  );
};
