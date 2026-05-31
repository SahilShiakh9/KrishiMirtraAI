import axios from 'axios'
import { User } from './models/userModel.js'
import { connect } from './database/db.js'
import 'dotenv/config'

const BASE_URL = 'http://localhost:8000'

async function testVerification() {
    try {
        // Connect to DB
        await connect()
        console.log('✅ DB Connected')

        // Clear previous test user
        await User.deleteOne({ email: 'test@example.com' })

        // 1. Register
        console.log('\n📝 Registering user...')
        const registerRes = await axios.post(`${BASE_URL}/user/register`, {
            username: 'Test User',
            email: 'test@example.com',
            password: 'Password123'
        })
        console.log('Register response:', registerRes.data.message)

        // 2. Get user from DB and check token
        console.log('\n🔍 Checking token in DB...')
        const user = await User.findOne({ email: 'test@example.com' })
        if (!user) {
            console.error('❌ User not found in DB')
            return
        }

        console.log('User found:')
        console.log('  Email:', user.email)
        console.log('  Token:', user.token ? user.token.substring(0, 20) + '...' : 'NOT SET')
        console.log('  TokenExpiry:', user.tokenExpiry)
        console.log('  isVerified:', user.isVerified)

        if (!user.token) {
            console.error('❌ Token not saved in DB!')
            return
        }

        // 3. Test verification with token
        console.log('\n✅ Testing verification endpoint...')
        try {
            const verifyRes = await axios.get(`${BASE_URL}/user/verify/${user.token}`, {
                maxRedirects: 0
            })
            console.log('Verify response:', verifyRes.status, verifyRes.data)
        } catch (err) {
            if (err.response) {
                console.log('Verify response:', err.response.status)
                console.log('Headers:', err.response.headers)
                console.log('Data:', err.response.data)
            } else {
                console.error('Error:', err.message)
            }
        }

        // 4. Debug check
        console.log('\n🔎 Using debug endpoint...')
        const debugRes = await axios.get(`${BASE_URL}/user/debug/verify/${user.token}`)
        console.log('Debug response:', debugRes.data)

        // 5. Check updated user
        console.log('\n📋 Checking user after verification...')
        const updatedUser = await User.findOne({ email: 'test@example.com' })
        console.log('Updated user:')
        console.log('  isVerified:', updatedUser.isVerified)
        console.log('  Token:', updatedUser.token)
        console.log('  TokenExpiry:', updatedUser.tokenExpiry)

    } catch (error) {
        console.error('Test error:', error.message)
        if (error.response) {
            console.error('Response:', error.response.data)
        }
    } finally {
        process.exit(0)
    }
}

testVerification()
