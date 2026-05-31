import { sendOtpMail } from "../emailVerify/sendOtpMail.js";
import { verifyMail } from "../emailVerify/verifyMail.js";
import { Session } from "../models/sessionModel.js";
import { User } from "../models/userModel.js";
import bcrypt from "bcryptjs"
import crypto from 'crypto'
import jwt from "jsonwebtoken"

const cleanText = (value) => (typeof value === 'string' ? value.trim() : "")

const cleanList = (value) => {
    if (Array.isArray(value)) {
        return value.map(cleanText).filter(Boolean)
    }

    if (typeof value === 'string') {
        return value.split(',').map(cleanText).filter(Boolean)
    }

    return []
}

const isFarmerProfileComplete = (profile = {}) => {
    return Boolean(
        cleanText(profile.fullName) &&
        cleanText(profile.village) &&
        cleanText(profile.district) &&
        cleanText(profile.state) &&
        cleanList(profile.primaryCrops).length > 0 &&
        cleanText(profile.farmSize) &&
        cleanText(profile.irrigationType)
    )
}

export const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' })
        }

        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email already exists' })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const token = crypto.randomBytes(32).toString('hex')
        const tokenExpiry = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

        const newUser = await User.create({
            username,
            email,
            password: hashedPassword,
            isVerified: false,
            token,
            tokenExpiry
        })

        // Send verification email using server SMTP (from .env)
        try {
            await verifyMail(token, email)
        } catch (err) {
            console.error('Verification email send failed (non-blocking):', err.message)
        }

        return res.status(201).json({ success: true, message: 'User registered successfully. Check your email to verify your account.' })
    } catch (error) {
        console.error('Register error:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' })
    }
}

export const verification = async (req, res) => {
    try {
        const { token } = req.params
        console.log('🔍 Verification attempt with token:', token ? token.substring(0, 20) + '...' : 'missing')
        
        if (!token) {
            return res.status(400).json({ success: false, message: 'Token is required' })
        }

        const user = await User.findOne({ token })
        console.log('User found:', !!user, user ? `email: ${user.email}` : 'none')
        
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid token' })
        }

        if (!user.tokenExpiry || user.tokenExpiry < new Date()) {
            console.log('Token expired. Expiry:', user.tokenExpiry, 'Now:', new Date())
            return res.status(400).json({ success: false, message: 'Token has expired' })
        }

        user.isVerified = true
        user.token = null
        user.tokenExpiry = null
        await user.save()
        console.log('✅ Email verified for:', user.email)

        // Redirect to frontend login page (use CLIENT_URL from env, fallback to 5173)
        const clientURL = process.env.CLIENT_URL || 'http://localhost:5173'
        return res.redirect(`${clientURL}/login?verified=true`)
    } catch (error) {
        console.error('Verification error:', error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            })
        }
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access"
            })
        }
        const passwordCheck = await bcrypt.compare(password, user.password)
        if (!passwordCheck) {
            return res.status(402).json({
                success: false,
                message: "Incorrect Password"
            })
        }

        //check if user is verified 
        if (user.isVerified !== true) {
            return res.status(403).json({ success: false, message: 'Please verify your email before logging in' })
        }

        // check for existing session and delete it
        const existingSession = await Session.findOne({ userId: user._id });
        if (existingSession) {
            await Session.deleteOne({ userId: user._id })
        }

        //create a new session
        await Session.create({ userId: user._id })

        //Generate tokens
        const accessToken = jwt.sign({ id: user._id }, process.env.SECRET_KEY, { expiresIn: "10d" })
        const refreshToken = jwt.sign({ id: user._id }, process.env.SECRET_KEY, { expiresIn: "30d" })

        user.isLoggedIn = true;
        await user.save()

        return res.status(200).json({
            success: true,
            message: `Welcome back ${user.username}`,
            accessToken,
            refreshToken,
            user
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const logoutUser = async (req, res) => {
    try {
        const userId = req.userId;
        await Session.deleteMany({ userId });
        await User.findByIdAndUpdate(userId, { isLoggedIn: false })
        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const updateFarmerProfile = async (req, res) => {
    try {
        const user = req.user
        const currentProfile = user.farmerProfile?.toObject?.() || user.farmerProfile || {}
        const incoming = req.body || {}

        const farmerProfile = {
            ...currentProfile,
            fullName: cleanText(incoming.fullName),
            phone: cleanText(incoming.phone),
            village: cleanText(incoming.village),
            district: cleanText(incoming.district),
            state: cleanText(incoming.state),
            pincode: cleanText(incoming.pincode),
            primaryCrops: cleanList(incoming.primaryCrops),
            farmSize: cleanText(incoming.farmSize),
            farmSizeUnit: cleanText(incoming.farmSizeUnit) || 'acre',
            yearsFarming: cleanText(incoming.yearsFarming),
            irrigationType: cleanText(incoming.irrigationType),
            soilType: cleanText(incoming.soilType),
            farmingType: cleanText(incoming.farmingType),
            preferredLanguage: cleanText(incoming.preferredLanguage) || 'en',
            seasonGoal: cleanText(incoming.seasonGoal)
        }

        user.farmerProfile = farmerProfile
        user.profileCompleted = isFarmerProfileComplete(farmerProfile)
        await user.save()

        return res.status(200).json({
            success: true,
            message: user.profileCompleted
                ? "Farmer profile saved successfully"
                : "Profile saved. Add the required farm details for better AI advice.",
            user
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        })
    }
}

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            })
        }
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiry = new Date(Date.now() + 10 * 60 * 1000)

        user.otp = otp;
        user.otpExpiry = expiry;
        await user.save()
        
        // Send OTP email with error handling. Prefer user's configured SMTP if available.
        try {
            const settings = await Settings.findOne({ userId: user._id });
            if (settings && settings.emailAddress && settings.appPassword) {
                const decryptedPass = decrypt(settings.appPassword);
                await sendOtpMail(email, otp, {
                    emailAddress: settings.emailAddress,
                    appPassword: decryptedPass,
                    smtpHost: settings.smtpHost,
                    smtpPort: settings.smtpPort
                });
            } else {
                // fallback to env-based SMTP
                await sendOtpMail(email, otp);
            }
        } catch (emailError) {
            console.log('OTP send error (non-blocking):', emailError.message);
            // Don't fail the request if email fails
        }
        
        return res.status(200).json({
            success:true,
            message:"OTP sent successfully. Check your email or console for OTP."
        })
    } catch (error) {
        console.error('Forgot password error:', error);
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const verifyOTP = async (req, res)=>{
    const {otp} = req.body
    const email = req.params.email

    if(!otp){
        return res.status(400).json({
            success:false,
            message:"OTP is requried"
        })
    }

    try {
        const user = await User.findOne({email})
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }
        if(!user.otp || !user.otpExpiry){
            return res.status(400).json({
                success:false,
                message:"OTP not generated or already verified"
            })
        }
        if (user.otpExpiry < new Date()){
            return res.status(400).json({
                success:false,
                message:"OTP has expired. Please request a new one"
            })
        }
        if(otp !== user.otp){
            return res.status(400).json({
                success:false,
                message:"Invalid OTP"
            })
        }

        user.otp = null
        user.otpExpiry = null
        await user.save()

        return res.status(200).json({
            success:true,
            message:"OTP verified successfully"
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Internal server error"
        })
    }
}

export const changePassword = async (req, res)=>{
    const {newPassword, confirmPassword} = req.body
    const email = req.params.email
    
    if(!newPassword || !confirmPassword){
        return res.status(400).json({
            success:false,
            message:"All fields are required"
        })
    }

    if(newPassword !== confirmPassword) {
        return res.status(400).json({
            success:false,
            message:"Password do not match"
        })
    }

    try {
        const user = await User.findOne({email})
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10)
        user.password = hashedPassword
        await user.save()

        return res.status(200).json({
            success:true,
            message:"Password changed successsfully"
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Internal server error"
        })
    }
}

export const getEmailSettings = async (req, res) => {
    try {
        const userId = req.user.id || req.params.userId;
        
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required"
            })
        }

        const settings = await Settings.findOne({ userId });

        if (!settings) {
            return res.status(404).json({
                success: false,
                message: "Email settings not configured"
            })
        }

        return res.status(200).json({
            success: true,
            data: {
                emailAddress: settings.emailAddress,
                isConfigured: settings.isConfigured
                // Don't send appPassword for security
            }
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        })
    }
}

export const updateEmailSettings = async (req, res) => {
    try {
        const userId = req.user.id || req.params.userId;
        const { emailAddress, appPassword } = req.body;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required"
            })
        }

        if (!emailAddress || !appPassword) {
            return res.status(400).json({
                success: false,
                message: "Email address and app password are required"
            })
        }

        let settings = await Settings.findOne({ userId });

        if (!settings) {
            settings = await Settings.create({
                userId,
                emailAddress,
                appPassword: encrypt(appPassword),
                isConfigured: true
            })
        } else {
            settings.emailAddress = emailAddress;
            settings.appPassword = encrypt(appPassword);
            settings.isConfigured = true;
            settings.updatedAt = new Date();
            await settings.save();
        }

        return res.status(200).json({
            success: true,
            message: "Email settings updated successfully",
            data: {
                emailAddress: settings.emailAddress,
                isConfigured: settings.isConfigured
            }
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        })
    }
}
