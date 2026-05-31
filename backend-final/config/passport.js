import passport from "passport";
import  {Strategy as GoogleStrategy} from "passport-google-oauth20"
import { User } from "../models/userModel.js";
import 'dotenv/config'

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: `${process.env.BACKEND_URL || 'http://localhost:8000'}/auth/google/callback`
  },
  async(accessToken, refreshToken, profile, cb)=> {
    console.log('Google Profile:', profile);
    
    try {
      let user = await User.findOneAndUpdate({ googleId: profile.id }, {isLoggedIn:true});
          
      if(!user){
        user = await User.create({
            googleId: profile.id,
            username:profile.displayName,
            email:profile.emails[0].value,
            avatar:profile.photos[0]?.value || '',  
            isLoggedIn:true,
            isVerified:true        
        })
      }

      return cb(null, user);

    } catch (error) {
        console.error('Google Auth Error:', error)
        return cb(error, null)
    }
    
  }
));