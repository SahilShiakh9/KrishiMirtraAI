import mongoose from 'mongoose'
import 'dotenv/config'

const userSchema = new mongoose.Schema({
    username: { type: String},
    email: { type: String, required: true, unique: true },
    password: { type: String},
    googleId: { type: String},
    avatar: { type: String},
    isVerified: { type: Boolean, default: false },
    isLoggedIn: { type: Boolean, default: false },
    token: { type: String, default: null },
    tokenExpiry: { type: Date, default: null },
    otp: { type: String, default: null },
    otpExpiry: { type: Date, default: null }
}, { timestamps: true })

const User = mongoose.model('User', userSchema)

async function dropAndCheck() {
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log('✅ Connected to MongoDB')

        // Drop collection
        console.log('\n🗑️  Dropping User collection...')
        await User.collection.drop()
        console.log('✅ Collection dropped')

        // Create a new user with token
        console.log('\n📝 Creating test user...')
        const newUser = new User({
            username: 'TestUser',
            email: 'fresh-test@example.com',
            password: 'hashed-password-here',
            isVerified: false,
            token: 'abc123tokenvalue',
            tokenExpiry: new Date(Date.now() + 60 * 60 * 1000)
        })

        const saved = await newUser.save()
        console.log('✅ User saved:', saved._id)

        // Read it back
        console.log('\n📖 Reading back from DB...')
        const readBack = await User.findOne({ email: 'fresh-test@example.com' })
        console.log('User:')
        console.log('  email:', readBack.email)
        console.log('  token:', readBack.token)
        console.log('  tokenExpiry:', readBack.tokenExpiry)
        console.log('  isVerified:', readBack.isVerified)

    } catch (err) {
        console.error('❌ Error:', err.message)
    } finally {
        process.exit(0)
    }
}

dropAndCheck()
