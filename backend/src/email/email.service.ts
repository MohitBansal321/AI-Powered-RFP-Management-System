import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as imaps from 'imap-simple';
import { simpleParser } from 'mailparser';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor(private configService: ConfigService) {
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;

    if (!emailUser || !emailPass) {
      this.logger.error('Email credentials not configured.');
    }

    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587', 10),
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: emailUser,
        pass: emailPass,
      },
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    });
  }

  async sendEmail(to: string, subject: string, text: string, html?: string) {
    try {
      const info = await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to,
        subject,
        text,
        html,
      });
      this.logger.log(`Email sent: ${info.messageId}`);
      return info;
    } catch (error) {
      this.logger.error('Error sending email', error);
      throw error;
    }
  }

  async checkEmails(searchCriteria: any[] = ['UNSEEN']): Promise<any[]> {
    const config: imaps.ImapSimpleOptions = {
      imap: {
        user: process.env.EMAIL_USER || '',
        password: process.env.EMAIL_PASS || '',
        host: 'imap.gmail.com',
        port: 993,
        tls: true,
        authTimeout: 3000,
        tlsOptions: { rejectUnauthorized: false },
      },
    };

    try {
      const connection = await imaps.connect(config);
      await connection.openBox('INBOX');

      const results = await connection.search(searchCriteria, {
        bodies: [''],
        markSeen: true,
      });

      const emails = await Promise.all(
        results.map(async (res) => {
          const all = res.parts.find((part) => part.which === '');

          if (!all) {
            return {
              subject: 'No Content',
              from: 'Unknown',
              text: '',
              date: new Date(),
            };
          }

          const mail = await simpleParser(all.body);

          return {
            subject: mail.subject,
            from: mail.from?.text || 'Unknown',
            text: mail.text || '',
            date: mail.date,
            inReplyTo: mail.inReplyTo,
            references: mail.references,
          };
        }),
      );

      connection.end();
      return emails.filter(email => email !== null);
    } catch (error) {
      this.logger.error('Error checking emails', error);
      return [];
    }
  }
}
