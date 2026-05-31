import mongoose from 'mongoose'
import 'dotenv/config'

const userSchema = new mongoose.Schema({
    username: { type: String},
    email: { type: String, required: true, unique: true },
    password: { type: String},
    isVerified: { type: Boolean, default: false },
    token: { type: String, default: null },
    tokenExpiry: { type: Date, default: null }
})

const User = mongoose.model('User', userSchema)

async function checkDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log('✅ Connected to MongoDB')

        const users = await User.find({}, 'email isVerified token tokenExpiry')
        console.log('\n📋 Users in database:')
        users.forEach(u => {
            console.log(`  Email: ${u.email}`)
            console.log(`    isVerified: ${u.isVerified}`)
            console.log(`    token: ${u.token ? u.token.substring(0, 30) + '...' : 'NULL'}`)
            console.log(`    tokenExpiry: ${u.tokenExpiry}`)
            console.log('')
        })

    } catch (err) {
        console.error('❌ Error:', err.message)
    } finally {
        process.exit(0)
    }
}

checkDB()
