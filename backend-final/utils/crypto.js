import crypto from 'crypto'
import 'dotenv/config'

const ALGORITHM = 'aes-256-cbc'
const KEY = crypto.createHash('sha256').update(String(process.env.ENCRYPTION_KEY || process.env.SECRET_KEY || 'fallback_key')).digest()
const IV_LENGTH = 16

export function encrypt(text){
    const iv = crypto.randomBytes(IV_LENGTH)
    const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv)
    let encrypted = cipher.update(text, 'utf8', 'hex')
    encrypted += cipher.final('hex')
    return iv.toString('hex') + ':' + encrypted
}

export function decrypt(data){
    try{
        const parts = data.split(':')
        const iv = Buffer.from(parts.shift(), 'hex')
        const encryptedText = parts.join(':')
        const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv)
        let decrypted = decipher.update(encryptedText, 'hex', 'utf8')
        decrypted += decipher.final('utf8')
        return decrypted
    } catch (err){
        return null
    }
}
