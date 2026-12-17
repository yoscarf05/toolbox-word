import express, { Response } from 'express';
import crypto from 'crypto';
import { db, SupportTicketRecord } from '../db';
import { AuthenticatedRequest, rateLimiter, requireAuth } from '../middleware';

export const supportRouter = express.Router();

const supportLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  actionName: 'support_ticket',
  message: 'Has enviado demasiadas solicitudes en poco tiempo. Espera unos minutos antes de reintentar.'
});

const SUBJECT_LABELS: Record<string, string> = {
  suggestion: 'Sugerencia de herramienta',
  bug: 'Reporte técnico',
  partnership: 'Colaboración',
  privacy: 'Privacidad y datos',
  general: 'Consulta general'
};

function generateTicketCode(): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = crypto.randomBytes(5);
  let suffix = '';
  for (let i = 0; i < 5; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `TW-${suffix}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// 1. Submit a new support ticket (public or logged-in user)
supportRouter.post('/tickets', supportLimiter, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await db.ensureReady();
    const { name, email, subject, message, honeypot } = req.body || {};

    // Silent anti-spam drop
    if (honeypot && String(honeypot).trim().length > 0) {
      return res.json({
        success: true,
        ticket: {
          id: 'ignored',
          ticketCode: 'TW-00000',
          status: 'open'
        }
      });
    }

    const cleanName = typeof name === 'string' ? name.trim().slice(0, 100) : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 150) : '';
    const cleanSubjectKey = typeof subject === 'string' ? subject.trim().slice(0, 120) : 'general';
    const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 4000) : '';

    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Por favor ingresa tu nombre.'
      });
    }

    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Por favor ingresa un correo electrónico válido.'
      });
    }

    if (!cleanMessage || cleanMessage.length < 5) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Por favor escribe tu mensaje con al menos 5 caracteres.'
      });
    }

    const now = Date.now();
    const ticketId = `tkt_${now}_${crypto.randomBytes(4).toString('hex')}`;
    const ticketCode = generateTicketCode();
    const subjectLabel = SUBJECT_LABELS[cleanSubjectKey] || cleanSubjectKey;

    const ticket: SupportTicketRecord = {
      id: ticketId,
      ticketCode,
      userId: req.user?.id,
      name: cleanName,
      email: cleanEmail,
      subject: subjectLabel,
      message: cleanMessage,
      status: 'open',
      replies: [],
      createdAt: now,
      updatedAt: now
    };

    await db.saveSupportTicket(ticket);

    const data = db.getData();
    data.adminAlerts.unshift({
      id: `alt_${now}_${crypto.randomBytes(3).toString('hex')}`,
      timestamp: now,
      severity: 'info',
      type: 'support_ticket',
      message: `Nuevo ticket de soporte (${ticketCode}) de ${cleanName}: ${subjectLabel}`,
      read: false
    });
    if (data.adminAlerts.length > 200) {
      data.adminAlerts.length = 200;
    }
    db.save();

    return res.status(201).json({
      success: true,
      ticket,
      message: `Tu solicitud ha sido registrada con el código ${ticketCode}.`
    });
  } catch (err) {
    console.error('[SUPPORT] Failed to create ticket:', err);
    return res.status(500).json({
      error: 'InternalServerError',
      message: 'No se pudo registrar tu ticket en este momento. Intenta nuevamente.'
    });
  }
});

// 2. Track a ticket by unique tracking code + email
supportRouter.get('/tickets/track', async (req: AuthenticatedRequest, res: Response) => {
  try {
    await db.ensureReady();
    const code = typeof req.query.code === 'string' ? req.query.code.trim() : '';
    const email = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';

    if (!code || !email) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Debes proporcionar el código de seguimiento y tu correo electrónico.'
      });
    }

    const ticket = await db.findSupportTicketByCodeAndEmail(code, email);
    if (!ticket) {
      return res.status(404).json({
        error: 'NotFound',
        message: 'No encontramos un ticket que coincida con ese código y correo electrónico.'
      });
    }

    return res.json({ success: true, ticket });
  } catch (err) {
    console.error('[SUPPORT] Track lookup failed:', err);
    return res.status(500).json({
      error: 'InternalServerError',
      message: 'No se pudo consultar el ticket.'
    });
  }
});

// 3. Logged-in user's own tickets
supportRouter.get('/my-tickets', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await db.ensureReady();
    const tickets = await db.listUserSupportTickets(req.user!.id, req.user!.email);
    return res.json({ success: true, tickets });
  } catch (err) {
    console.error('[SUPPORT] Failed listing user tickets:', err);
    return res.status(500).json({
      error: 'InternalServerError',
      message: 'No se pudieron cargar tus tickets.'
    });
  }
});

// 4. User follow-up reply on an existing ticket (verified by session owner or code+email)
supportRouter.post('/tickets/:id/reply', supportLimiter, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await db.ensureReady();
    const ticket = await db.findSupportTicketById(req.params.id);
    if (!ticket) {
      return res.status(404).json({
        error: 'NotFound',
        message: 'Ticket no encontrado.'
      });
    }

    const { message, ticketCode, email } = req.body || {};
    const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 4000) : '';
    if (!cleanMessage || cleanMessage.length < 2) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'El mensaje de respuesta no puede estar vacío.'
      });
    }

    const isOwnerBySession =
      !!req.user &&
      (ticket.userId === req.user.id || ticket.email.toLowerCase() === req.user.email.toLowerCase());

    const cleanCode = typeof ticketCode === 'string' ? ticketCode.trim().toUpperCase() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const isOwnerByLookup =
      cleanCode === ticket.ticketCode.toUpperCase() && cleanEmail === ticket.email.toLowerCase();

    if (!isOwnerBySession && !isOwnerByLookup) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'No tienes permiso para responder a este ticket.'
      });
    }

    const now = Date.now();
    ticket.replies.push({
      id: `rep_${now}_${crypto.randomBytes(3).toString('hex')}`,
      senderRole: 'user',
      senderName: req.user?.name || ticket.name,
      message: cleanMessage,
      createdAt: now
    });
    ticket.status = 'open';
    ticket.updatedAt = now;

    await db.saveSupportTicket(ticket);

    return res.json({ success: true, ticket });
  } catch (err) {
    console.error('[SUPPORT] Failed user reply:', err);
    return res.status(500).json({
      error: 'InternalServerError',
      message: 'No se pudo enviar tu respuesta.'
    });
  }
});
