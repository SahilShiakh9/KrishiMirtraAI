import express from "express"
import { changePassword, forgotPassword, loginUser, logoutUser, registerUser, updateFarmerProfile, verification, verifyOTP } from "../controllers/userController.js"
import { isAuthenticated } from "../middleware/isAuthenticated.js"
import { userSchema, validateUser } from "../validators/userValidate.js"
import { User } from "../models/userModel.js"

const router = express.Router()


router.post('/register',validateUser(userSchema), registerUser)
router.get('/verify/:token', verification)

// DEBUG: Check if token exists in DB
router.get('/debug/verify/:token', async (req, res) => {
    try {
        const { token } = req.params
        const user = await User.findOne({ token }).select('email isVerified token tokenExpiry')
        if (user) {
            res.json({ found: true, email: user.email, isVerified: user.isVerified, tokenExpiry: user.tokenExpiry })
        } else {
            res.json({ found: false, message: 'Token not found in DB' })
        }
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

router.post('/login', loginUser)
router.post('/logout',isAuthenticated, logoutUser)
router.put('/profile', isAuthenticated, updateFarmerProfile)
router.post('/forgot-password', forgotPassword)
router.post('/verify-otp/:email', verifyOTP)
router.post('/change-password/:email', changePassword)

export default router
