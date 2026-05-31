export const ensureVerified = (req, res, next) => {
    // expects `req.user` to be populated by authentication middleware
    if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' })
    }

    if (!req.user.isVerified) {
        return res.status(403).json({ success: false, message: 'Email not verified' })
    }

    next()
}
