import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private resend: Resend;
  private fromEmail: string;

  constructor(private configService: ConfigService) {
    this.resend = new Resend(this.configService.get<string>('RESEND_API_KEY'));
    this.fromEmail = 'Care Assist <onboarding@resend.dev>'; // Replace with verified domain in production
  }

  private getBaseTemplate(content: string) {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f8fafc; border-radius: 24px; overflow: hidden; border: 1px solid #e2e8f0;">
        <div style="background-color: #0f172a; padding: 40px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -1px; font-style: italic;">Care Assist</h1>
          <p style="color: #94a3b8; margin-top: 8px; font-size: 14px;">Your Hospital Errand Companion</p>
        </div>
        <div style="padding: 40px; background-color: #ffffff;">
          ${content}
        </div>
        <div style="padding: 30px; background-color: #f1f5f9; text-align: center; color: #64748b; font-size: 12px;">
          <p style="margin: 0;">&copy; 2026 Care Assist Application. All rights reserved.</p>
          <p style="margin-top: 8px;">Ensuring comfort and care in every errand.</p>
        </div>
      </div>
    `;
  }

  async sendWelcomeEmail(to: string, name: string) {
    const html = this.getBaseTemplate(`
      <h2 style="color: #0f172a; font-size: 24px; margin-bottom: 20px;">Welcome to Care Assist, ${name}! 👋</h2>
      <p style="color: #475569; line-height: 1.6; font-size: 16px;">We're excited to have you on board. Care Assist is designed to make hospital stays easier by connecting patients with reliable staff for errands.</p>
      <div style="margin-top: 32px; padding: 24px; background-color: #f8fafc; border-radius: 16px; border-left: 4px solid #3b82f6;">
        <h4 style="margin: 0 0 10px 0; color: #1e40af;">What's Next?</h4>
        <ul style="margin: 0; padding-left: 20px; color: #475569; font-size: 14px;">
          <li style="margin-bottom: 8px;">Fund your wallet via your unique virtual account.</li>
          <li style="margin-bottom: 8px;">Request an errand anytime you need help.</li>
          <li>Chat with staff in real-time.</li>
        </ul>
      </div>
      <a href="#" style="display: inline-block; margin-top: 32px; padding: 16px 32px; background-color: #3b82f6; color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 700;">Get Started Now</a>
    `);

    return this.resend.emails.send({
      from: this.fromEmail,
      to,
      subject: 'Welcome to Care Assist!',
      html,
    });
  }

  async sendErrandStatusEmail(to: string, name: string, errandTitle: string, status: string) {
    const statusColors: { [key: string]: string } = {
      pending: '#f59e0b',
      assigned: '#3b82f6',
      in_progress: '#0ea5e9',
      completed: '#10b981',
      cancelled: '#ef4444',
    };

    const html = this.getBaseTemplate(`
      <h2 style="color: #0f172a; font-size: 20px;">Errand Update: ${errandTitle}</h2>
      <p style="color: #475569; line-height: 1.6;">Hello ${name}, your errand status has been updated to:</p>
      <div style="display: inline-block; padding: 8px 20px; background-color: ${statusColors[status] || '#64748b'}; color: #ffffff; border-radius: 50px; font-weight: 800; text-transform: uppercase; font-size: 12px; letter-spacing: 1px; margin: 16px 0;">
        ${status.replace('_', ' ')}
      </div>
      <p style="color: #475569; line-height: 1.6;">Check the app for more details and to chat with the assigned staff member.</p>
    `);

    return this.resend.emails.send({
      from: this.fromEmail,
      to,
      subject: `Errand Update: ${status.replace('_', ' ').toUpperCase()}`,
      html,
    });
  }

  async sendWithdrawalEmail(to: string, name: string, amount: number) {
    const html = this.getBaseTemplate(`
      <h2 style="color: #0f172a; font-size: 20px;">Withdrawal Request Received</h2>
      <p style="color: #475569; line-height: 1.6;">Hello ${name}, we have received your request to withdraw <strong>₦${amount.toLocaleString()}</strong> from your Care Assist wallet.</p>
      <div style="margin: 24px 0; padding: 24px; background-color: #f0fdf4; border-radius: 16px; border: 1px solid #dcfce7; text-align: center;">
        <p style="margin: 0; color: #166534; font-size: 14px;">The funds will be transferred to your resolved bank account shortly.</p>
      </div>
      <p style="color: #64748b; font-size: 12px;">If you did not initiate this request, please contact support immediately.</p>
    `);

    return this.resend.emails.send({
      from: this.fromEmail,
      to,
      subject: 'Withdrawal Request Received',
      html,
    });
  }
}
