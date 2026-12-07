import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { verificationTemplate, resetPasswordTemplate } from './templates';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    const host = this.configService.get<string>('SMTP_HOST');
    const port = parseInt(
      this.configService.get<string>('SMTP_PORT') || '587',
      10,
    );
    const secure = this.configService.get<string>('SMTP_SECURE') === 'true';
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
      tls: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }

  async sendVerificationEmail(email: string, token: string) {
    const clientUrl = this.configService.get('CLIENT_URL');
    const url = `${clientUrl}/verify-email?token=${token}`;
    const html = verificationTemplate(url, token, clientUrl);

    await this.transporter.sendMail({
      from: `"Edgeucate" <${this.configService.get('SMTP_FROM')}>`,
      to: email,
      subject: 'Подтверждение email',
      html,
    });
  }

  async sendResetPasswordEmail(email: string, token: string) {
    const clientUrl = this.configService.get('CLIENT_URL');
    const url = `${clientUrl}/reset-password?token=${token}`;
    const html = resetPasswordTemplate(url, token, clientUrl);

    await this.transporter.sendMail({
      from: `"Edgeucate" <${this.configService.get('SMTP_FROM')}>`,
      to: email,
      subject: 'Восстановление пароля',
      html,
    });
  }
}
