import React, { useState, useEffect, useCallback } from 'react';
import { Language } from '../types';
import { getTranslation } from '../i18n';
import { useAuth } from '../context/AuthContext';
import { safeFetchJson } from '../utils/api';
import { 
  ShieldCheck, 
  FileText, 
  Mail, 
  Send, 
  CheckCircle, 
  AlertCircle, 
  Lock, 
  Search,
  Copy,
  Check,
  MessageSquare,
  User,
  Clock
} from 'lucide-react';

interface LegalProps {
  lang: Language;
  onNavigate: (route: string) => void;
}

export const PrivacyPage: React.FC<LegalProps> = ({ lang, onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
          <Lock className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {getTranslation(lang, 'privacy')}
          </h1>
          <p className="text-xs text-slate-500 mt-1">Última actualización: Marzo de 2026</p>
        </div>
      </div>

      <div className="prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 text-sm leading-relaxed space-y-6">
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
          <h3 className="font-bold text-base mb-1">
            {lang === 'es' ? 'Principio Fundamental: Procesamiento en el Cliente' : 'Core Principle: Client-Side Processing'}
          </h3>
          <p className="text-xs leading-relaxed">
            {lang === 'es'
              ? 'En ToolBox World priorizamos la privacidad absoluta. Las herramientas de PDF, optimización de imágenes, códigos QR, textos y conversiones se ejecutan directamente en tu navegador web. Tus archivos nunca se envían a nuestros servidores.'
              : 'At ToolBox World we prioritize total privacy. PDF processing, image optimization, QR generation, text analysis, and conversions run directly in your browser. Your files are never transmitted to our servers.'}
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">1. Datos que no recopilamos</h2>
          <p>
            No solicitamos registro obligatorio para utilizar nuestras herramientas. No almacenamos copias de tus documentos PDF, imágenes o contraseñas generadas.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">2. Publicidad y Google AdSense</h2>
          <p>
            Para mantener esta plataforma abierta y gratuita para todo el mundo, utilizamos servicios publicitarios de terceros, incluyendo Google AdSense. Estos proveedores pueden usar cookies para mostrar anuncios basados en visitas anteriores a este o a otros sitios web. Los usuarios pueden inhabilitar la publicidad personalizada a través de la Configuración de anuncios de Google o mediante nuestro panel de cookies.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">3. Cookies técnicas y analítica anónima</h2>
          <p>
            Utilizamos almacenamiento local (LocalStorage) exclusivamente para recordar tus preferencias de interfaz: selección de idioma (español, inglés, etc.) y modo de color (claro u oscuro).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">4. Ejercicio de derechos RGPD / CCPA</h2>
          <p>
            Cualquier consulta sobre la gestión de datos puede ser dirigida a través de nuestro formulario de contacto oficial.
          </p>
        </section>
      </div>
    </div>
  );
};

export const TermsPage: React.FC<LegalProps> = ({ lang }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {getTranslation(lang, 'terms')}
          </h1>
          <p className="text-xs text-slate-500 mt-1">Vigentes a partir de Marzo de 2026</p>
        </div>
      </div>

      <div className="prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 text-sm leading-relaxed space-y-6">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">1. Aceptación de los términos</h2>
          <p>
            Al acceder y utilizar ToolBox World, el usuario acepta de forma plena y sin reservas los presentes Términos y Condiciones de Uso. Si no está de acuerdo con alguno de ellos, debe abstenerse de utilizar el servicio.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">2. Uso legítimo</h2>
          <p>
            El usuario se compromete a no utilizar las herramientas digitales provistas para actividades ilícitas, fraudulentas, difamatorias o que atenten contra los derechos de propiedad intelectual de terceros.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">3. Exclusión de garantías</h2>
          <p>
            ToolBox World proporciona sus herramientas "tal cual" y "según disponibilidad". Aunque nos esforzamos por garantizar la máxima precisión y rendimiento, no nos hacemos responsables de posibles pérdidas de datos o incompatibilidades resultantes del uso de las utilidades.
          </p>
        </section>
      </div>
    </div>
  );
};

export const CookiesPage: React.FC<LegalProps> = ({ lang }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-4">
        {getTranslation(lang, 'cookies')}
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
        En ToolBox World somos transparentes sobre el uso de tecnologías de rastreo y almacenamiento web.
      </p>

      <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h3 className="font-bold text-base mb-1">Cookies técnicas necesarias</h3>
          <p className="text-xs text-slate-500">
            Imprescindibles para recordar si elegiste tema oscuro/claro y tu idioma preferido. No pueden ser desactivadas.
          </p>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h3 className="font-bold text-base mb-1">Cookies publicitarias (Google AdSense)</h3>
          <p className="text-xs text-slate-500">
            Utilizadas por Google para servir anuncios relevantes y limitar la frecuencia de repetición. Puedes gestionarlas con el botón inferior.
          </p>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem('toolbox_cookie_consent');
            window.location.reload();
          }}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm cursor-pointer"
        >
          {lang === 'es' ? 'Restablecer preferencias de cookies' : 'Reset cookie preferences'}
        </button>
      </div>
    </div>
  );
};

export const AboutPage: React.FC<LegalProps> = ({ lang }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-3">
          {getTranslation(lang, 'about')}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          {lang === 'es'
            ? 'ToolBox World nace con una misión clara: devolver a internet herramientas digitales útiles, rápidas y verdaderamente respetuosas con la privacidad.'
            : 'ToolBox World was founded with a single mission: to bring back digital tools that are genuinely fast, useful, and privacy-respecting.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white mb-1">100% Procesamiento Local</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Aprovechamos las capacidades modernas de tu navegador (WebAssembly, Canvas, WebCrypto) para procesar tus archivos en tu máquina.
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white mb-1">Sin trucos ni engaños</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Nunca colocamos botones falsos de descarga ni descargamos programas no solicitados. El botón de descarga entrega tu archivo real.
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white mb-1">Global y Multilingüe</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Diseñado para personas de todo el mundo, estudiantes, autónomos, desarrolladores y pymes.
          </p>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <h4 className="font-bold text-slate-900 dark:text-white mb-1">Declaración de Independencia</h4>
        <p>
          ToolBox World es una plataforma independiente de utilidades digitales. No estamos asociados, respaldados ni afiliados a Adobe Inc, Microsoft Corporation, Alphabet Inc (Google) u otras marcas registradas. Todas las marcas pertenecen a sus respectivos titulares.
        </p>
      </div>
    </div>
  );
};

interface PortalReply {
  id: string;
  senderRole: 'user' | 'support';
  senderName: string;
  message: string;
  createdAt: number;
}

interface PortalTicket {
  id: string;
  ticketCode: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'answered' | 'closed';
  replies: PortalReply[];
  createdAt: number;
  updatedAt: number;
}

export const ContactPage: React.FC<LegalProps> = ({ lang }) => {
  const { user, isAuthenticated, token } = useAuth();
  const isEs = lang === 'es';

  const [portalTab, setPortalTab] = useState<'new' | 'track'>('new');
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('suggestion');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<PortalTicket | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Tracking & My Tickets state
  const [trackCode, setTrackCode] = useState('');
  const [trackEmail, setTrackEmail] = useState(user?.email || '');
  const [activeTicket, setActiveTicket] = useState<PortalTicket | null>(null);
  const [myTickets, setMyTickets] = useState<PortalTicket[]>([]);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [isSearchingTicket, setIsSearchingTicket] = useState(false);
  const [followUpText, setFollowUpText] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  useEffect(() => {
    if (user) {
      if (!name) setName(user.name || '');
      if (!email) setEmail(user.email || '');
      if (!trackEmail) setTrackEmail(user.email || '');
    }
  }, [user]);

  const fetchMyTickets = useCallback(async () => {
    if (!isAuthenticated) return;
    const authToken = token || localStorage.getItem('toolbox_token');
    if (!authToken) return;
    const res = await safeFetchJson<{ tickets: PortalTicket[] }>('/api/support/my-tickets', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (res.ok && res.data?.tickets) {
      setMyTickets(res.data.tickets);
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    if (portalTab === 'track' && isAuthenticated) {
      fetchMyTickets();
    }
  }, [portalTab, isAuthenticated, fetchMyTickets]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError(isEs ? 'Por favor completa todos los campos requeridos.' : 'Please fill in all fields.');
      return;
    }

    if (!email.includes('@')) {
      setError(isEs ? 'Introduce una dirección de correo válida.' : 'Please provide a valid email.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const authToken = token || localStorage.getItem('toolbox_token');
      const headers: Record<string, string> = {};
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

      const res = await safeFetchJson<{ ticket: PortalTicket }>('/api/support/tickets', {
        method: 'POST',
        headers,
        body: JSON.stringify({ name, email, subject, message, honeypot })
      });

      if (!res.ok || !res.data?.ticket) {
        setError(res.message || (isEs ? 'No se pudo enviar el mensaje.' : 'Failed to send message.'));
        return;
      }

      setCreatedTicket(res.data.ticket);
      setTrackCode(res.data.ticket.ticketCode);
      setTrackEmail(res.data.ticket.email);
      setActiveTicket(res.data.ticket);
      setMessage('');
      if (isAuthenticated) {
        fetchMyTickets();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrackLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    if (!trackCode.trim() || !trackEmail.trim()) {
      setTrackError(isEs ? 'Ingresa tu código de ticket y tu correo.' : 'Enter both ticket code and email.');
      return;
    }

    setIsSearchingTicket(true);
    try {
      const params = new URLSearchParams({
        code: trackCode.trim().toUpperCase(),
        email: trackEmail.trim().toLowerCase()
      });
      const res = await safeFetchJson<{ ticket: PortalTicket }>(`/api/support/tickets/track?${params.toString()}`);
      if (!res.ok || !res.data?.ticket) {
        setActiveTicket(null);
        setTrackError(res.message || (isEs ? 'No encontramos un ticket con esos datos.' : 'No matching ticket found.'));
      } else {
        setActiveTicket(res.data.ticket);
      }
    } finally {
      setIsSearchingTicket(false);
    }
  };

  const handleFollowUpReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !followUpText.trim()) return;

    setIsReplying(true);
    setTrackError(null);
    try {
      const authToken = token || localStorage.getItem('toolbox_token');
      const headers: Record<string, string> = {};
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

      const res = await safeFetchJson<{ ticket: PortalTicket }>(
        `/api/support/tickets/${activeTicket.id}/reply`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            message: followUpText.trim(),
            ticketCode: activeTicket.ticketCode,
            email: activeTicket.email
          })
        }
      );

      if (res.ok && res.data?.ticket) {
        setActiveTicket(res.data.ticket);
        setFollowUpText('');
        if (isAuthenticated) fetchMyTickets();
      } else {
        setTrackError(res.message || (isEs ? 'No se pudo enviar tu respuesta.' : 'Failed to send reply.'));
      }
    } finally {
      setIsReplying(false);
    }
  };

  const statusLabels: Record<PortalTicket['status'], { label: string; color: string }> = {
    open: { label: isEs ? 'Abierto' : 'Open', color: 'text-amber-600 dark:text-amber-400' },
    in_progress: { label: isEs ? 'En revisión' : 'In Progress', color: 'text-blue-600 dark:text-blue-400' },
    answered: { label: isEs ? 'Respondido' : 'Answered', color: 'text-emerald-600 dark:text-emerald-400' },
    closed: { label: isEs ? 'Cerrado' : 'Closed', color: 'text-slate-500' }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          {getTranslation(lang, 'contact')}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {isEs
            ? 'Envía una consulta, queja o reporte técnico y consulta la respuesta oficial con tu código de seguimiento.'
            : 'Send a question, complaint, or technical report and track official support replies with your ticket code.'}
        </p>
      </div>

      {/* Portal Mode Tabs */}
      <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-md mx-auto">
        <button
          type="button"
          onClick={() => setPortalTab('new')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            portalTab === 'new'
              ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {isEs ? 'Enviar Mensaje' : 'New Message'}
        </button>
        <button
          type="button"
          onClick={() => setPortalTab('track')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            portalTab === 'track'
              ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {isEs ? 'Consultar / Mis Tickets' : 'Track / My Tickets'}
        </button>
      </div>

      {portalTab === 'new' ? (
        createdTicket ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/70 shadow-xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {isEs ? '¡Solicitud recibida y registrada!' : 'Ticket Registered Successfully!'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
              {isEs
                ? 'Guarda este código de seguimiento para consultar la respuesta de Soporte ToolBox Word en cualquier momento:'
                : 'Save this tracking code to check replies from Soporte ToolBox Word anytime:'}
            </p>

            <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <span className="font-mono text-lg font-extrabold tracking-wider text-blue-600 dark:text-blue-400">
                {createdTicket.ticketCode}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(createdTicket.ticketCode);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2000);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer"
                title={isEs ? 'Copiar código' : 'Copy code'}
              >
                {copiedCode ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPortalTab('track')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                {isEs ? 'Ver seguimiento del ticket' : 'Open Ticket Thread'}
              </button>
              <button
                type="button"
                onClick={() => setCreatedTicket(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                {isEs ? 'Enviar otro mensaje' : 'Send Another Message'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="hidden" aria-hidden="true">
              <input type="text" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isEs ? 'Tu nombre:' : 'Your Name:'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Juan Pérez"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isEs ? 'Correo electrónico:' : 'Email Address:'}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="juan@ejemplo.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isEs ? 'Motivo del contacto:' : 'Subject:'}
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                <option value="suggestion">{isEs ? 'Sugerencia de nueva herramienta' : 'New tool suggestion'}</option>
                <option value="bug">{isEs ? 'Reporte de error técnico o queja' : 'Bug report or complaint'}</option>
                <option value="partnership">{isEs ? 'Colaboración o propuesta' : 'Partnership inquiry'}</option>
                <option value="privacy">{isEs ? 'Privacidad o datos' : 'Privacy inquiry'}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isEs ? 'Mensaje:' : 'Message:'}
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={isEs ? 'Cuéntanos los detalles de tu solicitud o inconveniente...' : 'Tell us the details of your request or issue...'}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? (isEs ? 'Enviando...' : 'Sending...') : (isEs ? 'Enviar mensaje y generar ticket' : 'Send & Create Ticket')}</span>
            </button>
          </form>
        )
      ) : (
        <div className="space-y-6">
          {/* Code + Email Lookup Form */}
          <form onSubmit={handleTrackLookup} className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Search className="w-4 h-4 text-blue-600" />
              <span>{isEs ? 'Consultar ticket por código de seguimiento' : 'Look up ticket by tracking code'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value.toUpperCase())}
                placeholder="TW-XXXXX"
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold uppercase"
              />
              <input
                type="email"
                value={trackEmail}
                onChange={(e) => setTrackEmail(e.target.value)}
                placeholder={isEs ? 'Correo del remitente' : 'Sender email'}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              />
              <button
                type="submit"
                disabled={isSearchingTicket}
                className="py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              >
                {isSearchingTicket ? (isEs ? 'Buscando...' : 'Searching...') : (isEs ? 'Consultar Ticket' : 'Find Ticket')}
              </button>
            </div>

            {trackError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{trackError}</span>
              </div>
            )}
          </form>

          {/* Authenticated User's Own Tickets */}
          {isAuthenticated && myTickets.length > 0 && (
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isEs ? 'Tus Tickets Recientes' : 'Your Recent Tickets'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {myTickets.map((t) => {
                  const st = statusLabels[t.status] || statusLabels.open;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTicket(t)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        activeTicket?.id === t.id
                          ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800'
                          : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 hover:border-blue-400'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{t.ticketCode}</span>
                        <span className={`font-semibold text-[11px] ${st.color}`}>{st.label}</span>
                      </div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{t.subject}</p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {t.replies.length} {isEs ? 'respuestas' : 'replies'} · {new Date(t.updatedAt).toLocaleDateString()}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Ticket Conversation */}
          {activeTicket && (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden">
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{activeTicket.ticketCode}</span>
                    <span>·</span>
                    <span className={`font-bold ${(statusLabels[activeTicket.status] || statusLabels.open).color}`}>
                      {(statusLabels[activeTicket.status] || statusLabels.open).label}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{activeTicket.subject}</h3>
                </div>
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(activeTicket.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="p-5 space-y-3 bg-slate-50/40 dark:bg-slate-950/30">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {activeTicket.name}
                    </span>
                    <span className="text-[11px] text-slate-400">{new Date(activeTicket.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {activeTicket.message}
                  </p>
                </div>

                {activeTicket.replies.length === 0 ? (
                  <div className="p-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
                    {isEs
                      ? 'Tu solicitud está en cola de revisión. Cuando Soporte ToolBox Word responda, verás su mensaje aquí.'
                      : 'Your request is pending review. Replies from Soporte ToolBox Word will appear here.'}
                  </div>
                ) : (
                  activeTicket.replies.map((rep) => {
                    const isSupport = rep.senderRole === 'support';
                    return (
                      <div
                        key={rep.id}
                        className={`p-4 rounded-2xl border space-y-1.5 ${
                          isSupport
                            ? 'bg-blue-50/80 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/60'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className={`font-bold flex items-center gap-1.5 ${isSupport ? 'text-blue-700 dark:text-blue-300' : 'text-slate-800 dark:text-slate-200'}`}>
                            {isSupport ? <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> : <User className="w-3.5 h-3.5 text-slate-400" />}
                            {rep.senderName}
                          </span>
                          <span className="text-[11px] text-slate-400">{new Date(rep.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                          {rep.message}
                        </p>
                      </div>
                    );
                  })
                )}

                {activeTicket.status !== 'closed' && (
                  <form onSubmit={handleFollowUpReply} className="pt-2 space-y-2.5">
                    <textarea
                      rows={2}
                      value={followUpText}
                      onChange={(e) => setFollowUpText(e.target.value)}
                      placeholder={isEs ? 'Añadir un comentario o información adicional...' : 'Add a follow-up comment...'}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                    />
                    <button
                      type="submit"
                      disabled={isReplying || !followUpText.trim()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{isReplying ? (isEs ? 'Enviando...' : 'Sending...') : (isEs ? 'Responder al hilo' : 'Send Reply')}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const DisclaimerPage: React.FC<LegalProps> = ({ lang }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
        {getTranslation(lang, 'disclaimer')}
      </h1>
      <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          Las marcas comerciales, logotipos, nombres de formatos o nombres de productos citados en ToolBox World (tales como Adobe, PDF, Word, Excel, JPG, PNG, Google, Apple) se mencionan exclusivamente con fines descriptivos para identificar la compatibilidad técnica de los archivos y formatos tratados.
        </p>
        <p>
          ToolBox World no reclama ninguna propiedad sobre dichas marcas, ni existe relación de patrocinio, afiliación comercial o asociación directa con sus propietarios legítimos.
        </p>
      </div>
    </div>
  );
};
