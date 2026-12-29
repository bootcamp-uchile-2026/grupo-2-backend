import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {

    constructor(private readonly configService: ConfigService) { }

    isConfigured(): boolean {

        const host = this.configService.get<string>('SMTP_HOST');
        const from = this.configService.get<string>('SMTP_FROM');
        const port = Number(this.configService.get<string>('SMTP_PORT', '587'));
        const user = this.configService.get<string>('SMTP_USER');
        const password = this.configService.get<string>('SMTP_PASSWORD');

        return Boolean(host && from && Number.isInteger(port)
            && port > 0 && port <= 65535
            && Boolean(user) === Boolean(password));
    }

    async sendMail(to: string, subject: string, text: string): Promise<void> {

        if (!this.isConfigured()) {
            throw new ServiceUnavailableException('El servicio de correo no está configurado');
        }

        const user = this.configService.get<string>('SMTP_USER');
        const password = this.configService.get<string>('SMTP_PASSWORD');
        const secure = this.configService.get<string>('SMTP_SECURE', 'false') === 'true';
        const isProduction = this.configService.get<string>('NODE_ENV') === 'production';

        const transporter = nodemailer.createTransport({
            host: this.configService.get<string>('SMTP_HOST'),
            port: Number(this.configService.get<string>('SMTP_PORT', '587')),
            secure,
            requireTLS: isProduction && !secure,
            auth: user && password ? { user, pass: password } : undefined,
            connectionTimeout: 5000,
            greetingTimeout: 5000,
            socketTimeout: 10000,
        });

        try {
            await transporter.sendMail({
                from: this.configService.get<string>('SMTP_FROM'),
                to,
                subject,
                text,
            });
        } finally {
            transporter.close();
        }
    }
}
