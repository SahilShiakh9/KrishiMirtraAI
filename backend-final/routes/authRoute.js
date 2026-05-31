import express from "express"
import passport from "passport"
import jwt from "jsonwebtoken"
import { isAuthenticated } from "../middleware/isAuthenticated.js";

const router = express.Router();

//Step-1: Redirect to Google login
router.get("/google", passport.authenticate("google", {scope:["profile", "email"]}))

router.get("/google/callback", 

    passport.authenticate("google", {session:false}),
    (req, res)=>{
        try {
            const token = jwt.sign({id:req.user._id, email:req.user.email}, process.env.SECRET_KEY, {expiresIn:"7d"})
            const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
            res.redirect(`${clientUrl}/auth-success?token=${token}`)
        } catch (error) {
            console.error("Google login error:", error)
            const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
            res.redirect(`${clientUrl}/login?error=google_failed`)
        }
    }
)

router.get("/me", isAuthenticated, (req, res)=>{
    res.json({success:true, user:req.user})
})

export default router