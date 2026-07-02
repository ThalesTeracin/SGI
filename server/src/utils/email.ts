import { env } from "../config/env";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

async function sendViaResend(options: EmailOptions): Promise<boolean> {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) return false;

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from: env.FROM_EMAIL || "SGI <contato@sgi-inspecoes.com.br>",
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    return !result.error;
  } catch (err) {
    console.error("[EMAIL] Resend failed:", err);
    return false;
  }
}

async function sendViaSendGrid(options: EmailOptions): Promise<boolean> {
  const apiKey = env.SENDGRID_API_KEY;
  if (!apiKey) return false;

  try {
    const sgMail = await import("@sendgrid/mail");
    sgMail.default.setApiKey(apiKey);
    await sgMail.default.send({
      from: env.FROM_EMAIL || "contato@sgi-inspecoes.com.br",
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    return true;
  } catch (err) {
    console.error("[EMAIL] SendGrid failed:", err);
    return false;
  }
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  console.log(`[EMAIL] Para: ${options.to}`);
  console.log(`[EMAIL] Assunto: ${options.subject}`);

  // Production: try real providers
  if (env.NODE_ENV === "production") {
    if (env.RESEND_API_KEY) {
      return sendViaResend(options);
    }
    if (env.SENDGRID_API_KEY) {
      return sendViaSendGrid(options);
    }
    console.warn("[EMAIL] No email provider configured. Email not sent.");
    return false;
  }

  // Development: simulate email
  console.log("--- EMAIL SIMULADO (DEV) ---");
  console.log(options.html);
  console.log("--- FIM EMAIL SIMULADO ---");
  return true;
}

export function generatePasswordResetEmail(resetLink: string, userName: string): { subject: string; html: string; text: string } {
  const subject = "Redefinição de senha - SGI";
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px; }
        .footer { margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Redefinição de Senha</h2>
        <p>Olá ${userName},</p>
        <p>Recebemos uma solicitação para redefinir sua senha no SGI - Sistema de Gestão de Inspeções.</p>
        <p>Clique no botão abaixo para criar uma nova senha:</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" class="button">Redefinir Senha</a>
        </p>
        <p>Ou copie e cole este link no seu navegador:</p>
        <p style="word-break: break-all; color: #2563eb;">${resetLink}</p>
        <p>Este link expira em 1 hora.</p>
        <p>Se você não solicitou esta redefinição, ignore este e-mail.</p>
        <div class="footer">
          <p>Este é um e-mail automático, não responda.</p>
          <p>SGI - Sistema de Gestão de Inspeções</p>
        </div>
      </div>
    </body>
    </html>
  `;
  const text = `
    Redefinição de Senha - SGI
    
    Olá ${userName},
    
    Recebemos uma solicitação para redefinir sua senha.
    
    Acesse o link abaixo para criar uma nova senha:
    ${resetLink}
    
    Este link expira em 1 hora.
    
    Se você não solicitou esta redefinição, ignore este e-mail.
    
    SGI - Sistema de Gestão de Inspeções
  `;

  return { subject, html, text };
}

export function generateWelcomeEmail(userName: string, companyName: string, planName: string): { subject: string; html: string; text: string } {
  const subject = "Bem-vindo ao SGI - Sistema de Gestão de Inspeções";
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px; }
        .footer { margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Bem-vindo ao SGI!</h2>
        <p>Olá ${userName},</p>
        <p>A empresa <strong>${companyName}</strong> foi cadastrada com sucesso no SGI - Sistema de Gestão de Inspeções.</p>
        <p>Plano selecionado: <strong>${planName}</strong></p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${env.FRONTEND_URL}/login" class="button">Acessar o SGI</a>
        </p>
        <p>Ou copie e cole este link no seu navegador:</p>
        <p style="word-break: break-all; color: #2563eb;">${env.FRONTEND_URL}/login</p>
        <div class="footer">
          <p>Este é um e-mail automático, não responda.</p>
          <p>SGI - Sistema de Gestão de Inspeções</p>
        </div>
      </div>
    </body>
    </html>
  `;
  const text = `
    Bem-vindo ao SGI!
    
    Olá ${userName},
    
    A empresa ${companyName} foi cadastrada com sucesso no SGI - Sistema de Gestão de Inspeções.
    Plano selecionado: ${planName}
    
    Acesse: ${env.FRONTEND_URL}/login
    
    SGI - Sistema de Gestão de Inspeções
  `;

  return { subject, html, text };
}
