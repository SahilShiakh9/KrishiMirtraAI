import nodemailer from "nodemailer"
import 'dotenv/config'
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import handlebars from "handlebars"
import { transporter as defaultTransporter } from "../utils/mailer.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const verifyMail = async (token, email, userEmailConfig = null) => {
    return new Promise(async (resolve, reject) => {
        try {
            // Use centralized transporter (from .env) unless an explicit userEmailConfig is provided
            const emailTemplateSource = fs.readFileSync(
                path.join(__dirname, 'template.hbs'),
                'utf-8'
            );

            const template = handlebars.compile(emailTemplateSource);
            // token will be interpolated into the template
            const htmlToSend = template({ token: encodeURIComponent(token) });

            const mailConfigurations = {
                from: process.env.MAIL_USER,
                to: email,
                subject: 'Email Verification - Verify Your Email Address',
                html: htmlToSend
            };

            const transporter = userEmailConfig && userEmailConfig.emailAddress && userEmailConfig.appPassword
                ? nodemailer.createTransport({
                    host: userEmailConfig.smtpHost || process.env.SMTP_HOST || 'smtp.gmail.com',
                    port: Number(userEmailConfig.smtpPort || process.env.SMTP_PORT || 587),
                    secure: Number(userEmailConfig.smtpPort || process.env.SMTP_PORT) === 465,
                    auth: {
                        user: userEmailConfig.emailAddress,
                        pass: userEmailConfig.appPassword
                    }
                })
                : defaultTransporter;

            transporter.sendMail(mailConfigurations, function (error, info) {
                if (error) {
                    console.error('❌ Verification email send failed:', error.message);
                    reject(error);
                } else {
                    console.log('✅ Verification email sent successfully to:', email, 'messageId:', info.messageId);
                    resolve({ success: true, messageId: info.messageId });
                }
            });
        } catch (error) {
            console.error('❌ Email configuration error:', error.message);
            reject(error);
        }
    });
};