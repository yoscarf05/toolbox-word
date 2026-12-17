import React from 'react';
import { Language, ToolDefinition } from '../types';
import pdfImg from '../assets/images/workflow_pdf_documents_1797466142194.jpg';
import citationsImg from '../assets/images/workflow_academic_citations_1797466142048.jpg';
import imageImg from '../assets/images/workflow_image_optimization_1797466142969.jpg';
import qrImg from '../assets/images/workflow_qr_connectivity_1797466142257.jpg';
import textDevImg from '../assets/images/workflow_text_developer_1797466143564.jpg';
import securityImg from '../assets/images/workflow_security_utilities_1797466144234.jpg';
import { ShieldCheck, ArrowRight } from 'lucide-react';

interface ToolVisualGuideProps {
  tool: ToolDefinition;
  lang: Language;
}

interface ToolDiagramMeta {
  image: string;
  imageAltEs: string;
  imageAltEn: string;
  inputLabel: string;
  processLabel: string;
  outputLabel: string;
  accentHex: string;
  inputBadge: string;
  outputBadge: string;
}

const TOOL_VISUAL_CONFIG: Record<string, ToolDiagramMeta> = {
  'pdf-to-word': {
    image: pdfImg,
    imageAltEs: 'Referencia visual del flujo PDF a Word editable en navegador',
    imageAltEn: 'Visual reference of browser-based PDF to editable Word workflow',
    inputLabel: 'Documento .PDF',
    processLabel: 'Extracción de estructura y fuentes',
    outputLabel: 'Word editable .DOCX',
    accentHex: '#2563eb',
    inputBadge: 'PDF',
    outputBadge: 'DOCX'
  },
  'word-to-pdf': {
    image: pdfImg,
    imageAltEs: 'Referencia visual del flujo Word a PDF vectorial estándar',
    imageAltEn: 'Visual reference of Word to vector PDF conversion workflow',
    inputLabel: 'Archivo .DOCX',
    processLabel: 'Maquetación vectorial y márgenes',
    outputLabel: 'PDF listo para imprimir',
    accentHex: '#2563eb',
    inputBadge: 'DOCX',
    outputBadge: 'PDF'
  },
  'compress-pdf': {
    image: pdfImg,
    imageAltEs: 'Referencia visual de compresión y optimización de archivos PDF',
    imageAltEn: 'Visual reference of local PDF compression workflow',
    inputLabel: 'PDF pesado (14 MB)',
    processLabel: 'Optimización de flujos e imágenes',
    outputLabel: 'PDF ligero (2.1 MB)',
    accentHex: '#0284c7',
    inputBadge: '14 MB',
    outputBadge: '-85%'
  },
  'merge-pdf': {
    image: pdfImg,
    imageAltEs: 'Referencia visual de combinación ordenada de múltiples archivos PDF',
    imageAltEn: 'Visual reference of merging multiple PDF documents in order',
    inputLabel: 'PDF 1 + PDF 2 + Anexos',
    processLabel: 'Ordenamiento de páginas',
    outputLabel: 'PDF único consolidado',
    accentHex: '#4f46e5',
    inputBadge: '3 PDF',
    outputBadge: '1 PDF'
  },
  'jpg-to-pdf': {
    image: pdfImg,
    imageAltEs: 'Referencia visual de conversión de fotografías JPG a documento PDF',
    imageAltEn: 'Visual reference of JPG images to PDF sheet workflow',
    inputLabel: 'Fotos JPG / PNG',
    processLabel: 'Ajuste de página y márgenes',
    outputLabel: 'Documento PDF multipágina',
    accentHex: '#2563eb',
    inputBadge: 'JPG',
    outputBadge: 'PDF'
  },
  'pdf-to-jpg': {
    image: pdfImg,
    imageAltEs: 'Referencia visual de exportación de páginas PDF a imágenes JPG',
    imageAltEn: 'Visual reference of exporting PDF pages to JPG images',
    inputLabel: 'Páginas PDF',
    processLabel: 'Renderizado de alta nitidez',
    outputLabel: 'Imágenes .JPG individuales',
    accentHex: '#0891b2',
    inputBadge: 'PDF',
    outputBadge: 'JPG'
  },
  'image-to-pdf': {
    image: pdfImg,
    imageAltEs: 'Referencia visual de empaquetado de galería de imágenes en PDF',
    imageAltEn: 'Visual reference of image gallery to PDF workflow',
    inputLabel: 'Galería de imágenes',
    processLabel: 'Alineación A4 / Carta',
    outputLabel: 'Archivo PDF portable',
    accentHex: '#2563eb',
    inputBadge: 'IMG',
    outputBadge: 'PDF'
  },
  'citation-generator': {
    image: citationsImg,
    imageAltEs: 'Referencia visual del generador de citas APA 7, MLA 9, Chicago e IEEE',
    imageAltEn: 'Visual reference of APA 7, MLA 9, Chicago & IEEE citation builder',
    inputLabel: 'DOI, URL, Libro o Video',
    processLabel: 'Reglas APA 7 / MLA 9 / Chicago',
    outputLabel: 'Cita + Bibliografía formateada',
    accentHex: '#7c3aed',
    inputBadge: 'DOI',
    outputBadge: 'APA 7'
  },
  'compress-image': {
    image: imageImg,
    imageAltEs: 'Referencia visual de compresión inteligente de imágenes sin pérdida visible',
    imageAltEn: 'Visual reference of smart visual image compression workflow',
    inputLabel: 'Imagen original (4.8 MB)',
    processLabel: 'Ajuste visual de calidad',
    outputLabel: 'Imagen optimizada (420 KB)',
    accentHex: '#059669',
    inputBadge: '4.8 MB',
    outputBadge: '420 KB'
  },
  'resize-image': {
    image: imageImg,
    imageAltEs: 'Referencia visual de redimensionamiento exacto de imágenes por píxeles',
    imageAltEn: 'Visual reference of exact pixel image resizing workflow',
    inputLabel: '4000 × 3000 px',
    processLabel: 'Escala proporcional exacta',
    outputLabel: '1200 × 900 px web',
    accentHex: '#0d9488',
    inputBadge: '4K',
    outputBadge: '1200px'
  },
  'jpg-to-webp': {
    image: imageImg,
    imageAltEs: 'Referencia visual de conversión JPG a formato web moderno WebP',
    imageAltEn: 'Visual reference of JPG to WebP image conversion',
    inputLabel: 'Fotografía .JPG',
    processLabel: 'Codificación WebP moderna',
    outputLabel: 'Archivo .WebP (-68% peso)',
    accentHex: '#10b981',
    inputBadge: 'JPG',
    outputBadge: 'WebP'
  },
  'png-to-webp': {
    image: imageImg,
    imageAltEs: 'Referencia visual de conversión PNG transparente a WebP optimizado',
    imageAltEn: 'Visual reference of transparent PNG to optimized WebP workflow',
    inputLabel: 'PNG con transparencia',
    processLabel: 'Conversión preservando canal alfa',
    outputLabel: 'WebP transparente ligero',
    accentHex: '#059669',
    inputBadge: 'PNG',
    outputBadge: 'WebP'
  },
  'favicon-generator': {
    image: imageImg,
    imageAltEs: 'Referencia visual de generación de favicons ICO y PNG multi-resolución',
    imageAltEn: 'Visual reference of multi-size ICO and PNG favicon generation',
    inputLabel: 'Logo cuadrado',
    processLabel: 'Muestreo 16px · 32px · 180px',
    outputLabel: 'Paquete .ICO y .PNG',
    accentHex: '#0284c7',
    inputBadge: 'LOGO',
    outputBadge: 'ICO'
  },
  'qr-generator': {
    image: qrImg,
    imageAltEs: 'Referencia visual de generación de códigos QR vectoriales y PNG',
    imageAltEn: 'Visual reference of vector SVG and PNG QR code generation',
    inputLabel: 'Enlace URL o texto',
    processLabel: 'Matriz QR alta corrección',
    outputLabel: 'Código QR PNG / SVG',
    accentHex: '#4f46e5',
    inputBadge: 'URL',
    outputBadge: 'QR'
  },
  'qr-wifi': {
    image: qrImg,
    imageAltEs: 'Referencia visual de generación de código QR para conexión Wi-Fi instantánea',
    imageAltEn: 'Visual reference of instant guest Wi-Fi QR code generator',
    inputLabel: 'Red SSID + Clave WPA',
    processLabel: 'Cifrado estándar WIFI:T:WPA',
    outputLabel: 'Tarjeta QR escaneable',
    accentHex: '#2563eb',
    inputBadge: 'Wi-Fi',
    outputBadge: 'SCAN'
  },
  'word-counter': {
    image: textDevImg,
    imageAltEs: 'Referencia visual de análisis de palabras, caracteres y tiempo de lectura',
    imageAltEn: 'Visual reference of word, character, and reading-time counter',
    inputLabel: 'Texto o borrador',
    processLabel: 'Conteo instantáneo y densidad',
    outputLabel: 'Palabras · Caracteres · Minutos',
    accentHex: '#2563eb',
    inputBadge: 'TXT',
    outputBadge: 'STATS'
  },
  'text-diff': {
    image: textDevImg,
    imageAltEs: 'Referencia visual de comparación línea por línea entre dos textos',
    imageAltEn: 'Visual reference of side-by-side text difference comparison',
    inputLabel: 'Versión A y Versión B',
    processLabel: 'Comparación línea a línea',
    outputLabel: 'Cambios resaltados (+ / -)',
    accentHex: '#0284c7',
    inputBadge: 'V1/V2',
    outputBadge: 'DIFF'
  },
  'json-formatter': {
    image: textDevImg,
    imageAltEs: 'Referencia visual de formateo y validación de estructuras JSON',
    imageAltEn: 'Visual reference of JSON formatting and syntax validation',
    inputLabel: 'JSON minificado o crudo',
    processLabel: 'Validación sintáctica e indentación',
    outputLabel: 'JSON estructurado y limpio',
    accentHex: '#0d9488',
    inputBadge: '{...}',
    outputBadge: 'VALID'
  },
  'base64-converter': {
    image: textDevImg,
    imageAltEs: 'Referencia visual de codificación y decodificación Base64 UTF-8',
    imageAltEn: 'Visual reference of UTF-8 Base64 encoding and decoding',
    inputLabel: 'Texto UTF-8 o Base64',
    processLabel: 'Transformación binaria segura',
    outputLabel: 'Salida Base64 / Texto exacto',
    accentHex: '#4f46e5',
    inputBadge: 'UTF-8',
    outputBadge: 'B64'
  },
  'url-encoder': {
    image: textDevImg,
    imageAltEs: 'Referencia visual de codificación segura de parámetros URL',
    imageAltEn: 'Visual reference of safe URL query parameter encoding',
    inputLabel: 'URL con caracteres especiales',
    processLabel: 'Escape estándar RFC 3986',
    outputLabel: 'Enlace web compatible',
    accentHex: '#2563eb',
    inputBadge: 'RAW',
    outputBadge: '%20'
  },
  'password-generator': {
    image: securityImg,
    imageAltEs: 'Referencia visual de generación criptográfica de contraseñas seguras',
    imageAltEn: 'Visual reference of cryptographic WebCrypto password generation',
    inputLabel: 'Longitud y conjunto de símbolos',
    processLabel: 'Entropía WebCrypto CSPRNG',
    outputLabel: 'Clave de alta seguridad',
    accentHex: '#059669',
    inputBadge: 'RNG',
    outputBadge: '256-BIT'
  },
  'unit-converter': {
    image: securityImg,
    imageAltEs: 'Referencia visual de conversión exacta de unidades de medida',
    imageAltEn: 'Visual reference of precision multi-unit conversion',
    inputLabel: 'Valor y unidad origen',
    processLabel: 'Conversión de precisión exacta',
    outputLabel: 'Equivalencia instantánea',
    accentHex: '#0284c7',
    inputBadge: 'IN',
    outputBadge: 'OUT'
  },
  'date-difference': {
    image: securityImg,
    imageAltEs: 'Referencia visual de cálculo exacto de días y semanas entre dos fechas',
    imageAltEn: 'Visual reference of exact calendar and business day date calculation',
    inputLabel: 'Fecha inicial y final',
    processLabel: 'Cálculo de calendario y días hábiles',
    outputLabel: 'Días · Semanas · Meses exactos',
    accentHex: '#4f46e5',
    inputBadge: 'DATE',
    outputBadge: 'DAYS'
  }
};

export const ToolVisualGuide: React.FC<ToolVisualGuideProps> = ({ tool, lang }) => {
  const isEs = lang === 'es';
  const meta = TOOL_VISUAL_CONFIG[tool.slug] || {
    image: textDevImg,
    imageAltEs: 'Referencia visual de procesamiento seguro local en navegador',
    imageAltEn: 'Visual reference of safe browser-based processing workflow',
    inputLabel: isEs ? 'Entrada de archivo o datos' : 'Input file or data',
    processLabel: isEs ? 'Procesamiento local en navegador' : 'Local browser processing',
    outputLabel: isEs ? 'Resultado listo para usar' : 'Ready-to-use output',
    accentHex: '#2563eb',
    inputBadge: 'IN',
    outputBadge: 'OUT'
  };

  return (
    <div className="mb-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Legal Generated Workflow Reference Artwork */}
        <div className="lg:col-span-5 relative bg-slate-100 dark:bg-slate-950 min-h-[190px] max-h-[240px] overflow-hidden">
          <img
            src={meta.image}
            alt={isEs ? meta.imageAltEs : meta.imageAltEn}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent flex items-end p-4">
            <div className="text-white space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isEs ? 'Ilustración oficial · Uso 100% privado' : 'Official visual guide · 100% private'}</span>
              </div>
              <p className="text-xs font-bold leading-snug">
                {tool.name[lang] || tool.name.es}
              </p>
            </div>
          </div>
        </div>

        {/* Bespoke Legal SVG Workflow Blueprint */}
        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                {isEs ? 'Esquema visual del flujo' : 'Visual workflow diagram'}
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {isEs ? 'Referencia rápida de entrada y resultado' : 'Quick input-to-output reference'}
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            {/* Input Node */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 space-y-2">
              <svg viewBox="0 0 120 44" className="w-full h-10" aria-hidden="true">
                <rect x="2" y="4" width="36" height="36" rx="8" fill={meta.accentHex} fillOpacity="0.14" />
                <rect x="2" y="4" width="36" height="36" rx="8" stroke={meta.accentHex} strokeWidth="1.5" fill="none" />
                <text x="20" y="25" textAnchor="middle" fill={meta.accentHex} fontSize="10" fontWeight="700" fontFamily="monospace">
                  {meta.inputBadge}
                </text>
                <rect x="46" y="10" width="68" height="6" rx="3" fill="#94a3b8" fillOpacity="0.45" />
                <rect x="46" y="22" width="52" height="5" rx="2.5" fill="#94a3b8" fillOpacity="0.3" />
                <rect x="46" y="31" width="40" height="4" rx="2" fill="#94a3b8" fillOpacity="0.2" />
              </svg>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
                1. {meta.inputLabel}
              </p>
            </div>

            {/* Process Node */}
            <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/50 space-y-2">
              <svg viewBox="0 0 120 44" className="w-full h-10" aria-hidden="true">
                <rect x="8" y="8" width="104" height="28" rx="9" fill={meta.accentHex} fillOpacity="0.12" stroke={meta.accentHex} strokeWidth="1.5" strokeDasharray="4 2" />
                <circle cx="32" cy="22" r="8" fill={meta.accentHex} />
                <path d="M29 22 L31.5 24.5 L35.5 19.5" stroke="#ffffff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="48" y="16" width="52" height="5" rx="2.5" fill={meta.accentHex} fillOpacity="0.7" />
                <rect x="48" y="25" width="38" height="4" rx="2" fill={meta.accentHex} fillOpacity="0.4" />
              </svg>
              <p className="text-xs font-bold text-blue-900 dark:text-blue-200 leading-tight">
                2. {meta.processLabel}
              </p>
            </div>

            {/* Output Node */}
            <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 space-y-2">
              <svg viewBox="0 0 120 44" className="w-full h-10" aria-hidden="true">
                <rect x="2" y="4" width="38" height="36" rx="8" fill="#10b981" fillOpacity="0.16" stroke="#10b981" strokeWidth="1.5" />
                <text x="21" y="25" textAnchor="middle" fill="#059669" fontSize="9.5" fontWeight="800" fontFamily="monospace">
                  {meta.outputBadge}
                </text>
                <rect x="48" y="11" width="66" height="6" rx="3" fill="#10b981" fillOpacity="0.55" />
                <rect x="48" y="22" width="48" height="5" rx="2.5" fill="#10b981" fillOpacity="0.35" />
                <path d="M52 34 L62 34" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200 leading-tight flex items-center gap-1">
                <span>3. {meta.outputLabel}</span>
                <ArrowRight className="w-3 h-3 shrink-0" />
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
