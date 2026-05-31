import nodemailer from 'nodemailer'
import 'dotenv/config'

const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com'
const smtpPort = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587
const mailUser = process.env.MAIL_USER
const mailPass = process.env.MAIL_PASS

if (!mailUser || !mailPass) {
    console.warn('MAIL_USER or MAIL_PASS not set in environment. Email sending will fail until configured.')
}

export const createTransporter = () => {
    return nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
            user: mailUser,
            pass: mailPass
        }
    })
}

// Export a default singleton transporter for convenience
export const transporter = createTransporter()
