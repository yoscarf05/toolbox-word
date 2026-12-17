import React, { useState } from 'react';
import { GuideArticle, Language } from '../types';
import pdfImg from '../assets/images/workflow_pdf_documents_1797466142194.jpg';
import citationsImg from '../assets/images/workflow_academic_citations_1797466142048.jpg';
import imageImg from '../assets/images/workflow_image_optimization_1797466142969.jpg';
import qrImg from '../assets/images/workflow_qr_connectivity_1797466142257.jpg';
import textDevImg from '../assets/images/workflow_text_developer_1797466143564.jpg';
import securityImg from '../assets/images/workflow_security_utilities_1797466144234.jpg';
import { BookOpen, ShieldCheck, Layers } from 'lucide-react';

export interface GuideArtworkMeta {
  image: string;
  captionEs: string;
  captionEn: string;
  diagramType: 'document' | 'citation' | 'research' | 'image-ocr' | 'security' | 'productivity';
  accentHex: string;
  badgeLeft: string;
  badgeMid: string;
  badgeRight: string;
}

export function getGuideArtworkMeta(guide: GuideArticle): GuideArtworkMeta {
  const cat = guide.category.toLowerCase();
  const slug = guide.slug.toLowerCase();
  const tool = (guide.relatedToolId || '').toLowerCase();

  if (cat === 'citas' || cat === 'apa' || cat === 'mla' || cat === 'chicago' || cat === 'harvard' || tool.includes('citation')) {
    const standardLabel =
      cat === 'mla'
        ? 'MLA 9'
        : cat === 'chicago'
          ? 'CHICAGO'
          : cat === 'harvard'
            ? 'HARVARD'
            : slug.includes('ieee')
              ? 'IEEE'
              : 'APA 7';

    return {
      image: citationsImg,
      captionEs: `Referencia visual: estructura editorial de fuentes y citas (${standardLabel})`,
      captionEn: `Visual reference: editorial source and citation structure (${standardLabel})`,
      diagramType: 'citation',
      accentHex: '#7c3aed',
      badgeLeft: 'AUTOR / FECHA',
      badgeMid: 'TÍTULO / FUENTE',
      badgeRight: standardLabel
    };
  }

  if (cat === 'investigacion' || cat === 'estudiantes') {
    return {
      image: citationsImg,
      captionEs: 'Referencia visual: organización metodológica de investigación y estudio',
      captionEn: 'Visual reference: academic research and study structure',
      diagramType: 'research',
      accentHex: '#2563eb',
      badgeLeft: 'FUENTES',
      badgeMid: 'ANÁLISIS',
      badgeRight: 'TESIS / INFORME'
    };
  }

  if (cat === 'seguridad' || tool.includes('password')) {
    return {
      image: securityImg,
      captionEs: 'Referencia visual: protección de archivos, cifrado y verificación local',
      captionEn: 'Visual reference: file protection, encryption, and local verification',
      diagramType: 'security',
      accentHex: '#059669',
      badgeLeft: 'ARCHIVO LOCAL',
      badgeMid: 'CIFRADO / 2FA',
      badgeRight: '0 ENVÍOS'
    };
  }

  if (cat === 'ocr' || cat === 'conversion' || tool.includes('image') || tool.includes('webp') || tool.includes('favicon')) {
    if (tool.includes('qr')) {
      return {
        image: qrImg,
        captionEs: 'Referencia visual: generación y optimización de códigos y formatos digitales',
        captionEn: 'Visual reference: digital code and format conversion workflow',
        diagramType: 'image-ocr',
        accentHex: '#4f46e5',
        badgeLeft: 'ORIGEN',
        badgeMid: 'CONVERSIÓN',
        badgeRight: 'SALIDA ÓPTIMA'
      };
    }
    return {
      image: imageImg,
      captionEs: 'Referencia visual: digitalización, resolución DPI y conversión de formatos',
      captionEn: 'Visual reference: digitization, DPI resolution, and format conversion',
      diagramType: 'image-ocr',
      accentHex: '#0284c7',
      badgeLeft: '300 DPI / RAW',
      badgeMid: 'PROCESO LOCAL',
      badgeRight: 'TEXTO / WEBP'
    };
  }

  if (cat === 'productividad' || cat === 'organizacion' || tool.includes('word-counter') || tool.includes('json') || tool.includes('diff')) {
    return {
      image: textDevImg,
      captionEs: 'Referencia visual: organización documental, nomenclatura y flujo de trabajo',
      captionEn: 'Visual reference: document organization, naming, and productivity workflow',
      diagramType: 'productivity',
      accentHex: '#0d9488',
      badgeLeft: 'ARCHIVOS',
      badgeMid: 'ESTRUCTURA',
      badgeRight: 'PRODUCTIVIDAD'
    };
  }

  // Default: PDF & Word document workflows
  const leftLabel = slug.includes('word') && !slug.startsWith('como-convertir-pdf-a-word') ? 'DOCX' : 'PDF';
  const rightLabel = slug.includes('comprimir')
    ? 'PDF LIGERO'
    : slug.includes('unir')
      ? 'PDF ÚNICO'
      : slug.includes('word-a-pdf')
        ? 'PDF VECTOR'
        : 'DOCX EDITABLE';

  return {
    image: pdfImg,
    captionEs: 'Referencia visual: flujo documental limpio entre PDF y Word editable',
    captionEn: 'Visual reference: clean document workflow between PDF and editable Word',
    diagramType: 'document',
    accentHex: '#2563eb',
    badgeLeft: leftLabel,
    badgeMid: 'ESTRUCTURA',
    badgeRight: rightLabel
  };
}

interface GuideVisualReferenceProps {
  guide: GuideArticle;
  lang: Language;
}

export const GuideVisualReference: React.FC<GuideVisualReferenceProps> = ({ guide, lang }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const isEs = lang === 'es';
  const meta = getGuideArtworkMeta(guide);
  const guideTitle = guide.title[lang] || guide.title.es || '';

  return (
    <figure className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
      <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
        {/* Contextual Legal Artwork */}
        <div className="md:col-span-5 relative bg-slate-100 dark:bg-slate-950 min-h-[200px] max-h-[260px] overflow-hidden">
          {!imgFailed ? (
            <img
              src={meta.image}
              alt={isEs ? meta.captionEs : meta.captionEn}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-800 via-blue-950 to-indigo-950 flex items-center justify-center p-6">
              <BookOpen className="w-10 h-10 text-blue-300 opacity-75" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex items-end p-4">
            <div className="text-white space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                <span>{isEs ? 'Figura de referencia' : 'Reference figure'}</span>
              </div>
              <p className="text-xs font-bold leading-snug line-clamp-2">{guideTitle}</p>
            </div>
          </div>
        </div>

        {/* Topic-Matched Schematic Diagram */}
        <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4 bg-slate-50/50 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>{isEs ? 'Esquema conceptual del tema' : 'Topic conceptual blueprint'}</span>
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {isEs ? meta.captionEs : meta.captionEn}
              </h3>
            </div>
          </div>

          {/* Crisp Adaptive SVG Schematic */}
          <div className="rounded-xl bg-slate-100/80 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3.5">
            {meta.diagramType === 'citation' ? (
              <svg viewBox="0 0 460 112" className="w-full h-auto" role="img" aria-label={meta.captionEs}>
                <rect x="6" y="8" width="448" height="96" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />
                <text x="22" y="30" className="fill-slate-500 dark:fill-slate-400" fontSize="10" fontWeight="700" fontFamily="monospace">
                  1. {meta.badgeLeft}   ·   2. {meta.badgeMid}   ·   3. {meta.badgeRight}
                </text>
                <rect x="22" y="42" width="120" height="22" rx="5" fill={meta.accentHex} fillOpacity="0.16" stroke={meta.accentHex} strokeWidth="1" />
                <text x="82" y="57" textAnchor="middle" fill={meta.accentHex} fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
                  Apellido, N. (2025)
                </text>
                <rect x="150" y="42" width="152" height="22" rx="5" fill="#3b82f6" fillOpacity="0.14" stroke="#3b82f6" strokeWidth="1" />
                <text x="226" y="57" textAnchor="middle" className="fill-blue-700 dark:fill-blue-300" fontSize="10.5" fontWeight="600" fontStyle="italic" fontFamily="sans-serif">
                  Título de la obra o artículo.
                </text>
                <rect x="310" y="42" width="128" height="22" rx="5" fill="#10b981" fillOpacity="0.14" stroke="#10b981" strokeWidth="1" />
                <text x="374" y="57" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300" fontSize="10" fontWeight="700" fontFamily="monospace">
                  https://doi.org/...
                </text>
                <line x1="22" y1="80" x2="438" y2="80" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="1" strokeDasharray="3 3" />
                <text x="22" y="94" className="fill-slate-600 dark:fill-slate-400" fontSize="9.5" fontFamily="sans-serif">
                  {isEs ? 'Formato validado con sangría francesa y enlaces DOI activos' : 'Validated hanging-indent reference with active DOI links'}
                </text>
              </svg>
            ) : meta.diagramType === 'security' ? (
              <svg viewBox="0 0 460 112" className="w-full h-auto" role="img" aria-label={meta.captionEs}>
                <rect x="8" y="16" width="126" height="80" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
                <text x="71" y="48" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="11" fontWeight="700" fontFamily="sans-serif">
                  {meta.badgeLeft}
                </text>
                <text x="71" y="68" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize="9.5" fontFamily="monospace">
                  PDF / TXT / KEY
                </text>
                <path d="M140 56 L166 56" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
                <rect x="172" y="16" width="126" height="80" rx="10" className="fill-emerald-50 dark:fill-emerald-950/60" stroke="#10b981" strokeWidth="1.4" />
                <circle cx="235" cy="44" r="11" fill="#059669" />
                <path d="M230 44 L233.5 47.5 L240 40.5" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" />
                <text x="235" y="72" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
                  {meta.badgeMid}
                </text>
                <path d="M304 56 L330 56" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
                <rect x="336" y="16" width="116" height="80" rx="10" className="fill-blue-50 dark:fill-blue-950/60" stroke="#3b82f6" strokeWidth="1.2" />
                <text x="394" y="48" textAnchor="middle" className="fill-blue-900 dark:fill-blue-100" fontSize="11" fontWeight="700" fontFamily="sans-serif">
                  {meta.badgeRight}
                </text>
                <text x="394" y="68" textAnchor="middle" className="fill-blue-600 dark:fill-blue-300" fontSize="9.5" fontFamily="sans-serif">
                  {isEs ? '100% Privado' : '100% Private'}
                </text>
              </svg>
            ) : (
              <svg viewBox="0 0 460 112" className="w-full h-auto" role="img" aria-label={meta.captionEs}>
                <rect x="8" y="16" width="128" height="80" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
                <rect x="22" y="28" width="52" height="18" rx="4" fill={meta.accentHex} fillOpacity="0.16" />
                <text x="48" y="40" textAnchor="middle" fill={meta.accentHex} fontSize="9.5" fontWeight="800" fontFamily="monospace">
                  {meta.badgeLeft}
                </text>
                <rect x="22" y="54" width="96" height="6" rx="3" fill="#94a3b8" fillOpacity="0.45" />
                <rect x="22" y="66" width="76" height="6" rx="3" fill="#94a3b8" fillOpacity="0.3" />
                <rect x="22" y="78" width="58" height="5" rx="2.5" fill="#94a3b8" fillOpacity="0.2" />

                <path d="M142 56 L166 56" stroke={meta.accentHex} strokeWidth="2" strokeLinecap="round" />

                <rect x="172" y="16" width="122" height="80" rx="10" className="fill-blue-50/90 dark:fill-blue-950/40" stroke={meta.accentHex} strokeWidth="1.4" strokeDasharray="4 2" />
                <circle cx="233" cy="44" r="10" fill={meta.accentHex} />
                <path d="M229 44 L232 47 L237 41" stroke="#ffffff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                <text x="233" y="72" textAnchor="middle" className="fill-blue-900 dark:fill-blue-200" fontSize="10" fontWeight="700" fontFamily="monospace">
                  {meta.badgeMid}
                </text>

                <path d="M300 56 L324 56" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />

                <rect x="330" y="16" width="122" height="80" rx="10" className="fill-emerald-50/90 dark:fill-emerald-950/40" stroke="#10b981" strokeWidth="1.3" />
                <rect x="344" y="28" width="94" height="18" rx="4" fill="#10b981" fillOpacity="0.2" />
                <text x="391" y="40" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300" fontSize="9.5" fontWeight="800" fontFamily="monospace">
                  {meta.badgeRight}
                </text>
                <rect x="344" y="54" width="90" height="6" rx="3" fill="#10b981" fillOpacity="0.45" />
                <rect x="344" y="66" width="70" height="6" rx="3" fill="#10b981" fillOpacity="0.3" />
                <rect x="344" y="78" width="52" height="5" rx="2.5" fill="#10b981" fillOpacity="0.2" />
              </svg>
            )}
          </div>

          <figcaption className="text-xs text-slate-500 dark:text-slate-400">
            {isEs
              ? 'Ilustración y esquema guía integrados para entender el flujo antes de aplicar los pasos.'
              : 'Embedded reference artwork and workflow blueprint to clarify the guide before applying each step.'}
          </figcaption>
        </div>
      </div>
    </figure>
  );
};
