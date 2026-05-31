import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username: { type: String},
    email: { type: String, required: true, unique: true },
    password: { type: String},
    googleId: { type: String},
    avatar: { type: String},
    profileCompleted: { type: Boolean, default: false },
    farmerProfile: {
        fullName: { type: String, default: "" },
        phone: { type: String, default: "" },
        village: { type: String, default: "" },
        district: { type: String, default: "" },
        state: { type: String, default: "" },
        pincode: { type: String, default: "" },
        primaryCrops: { type: [String], default: [] },
        farmSize: { type: String, default: "" },
        farmSizeUnit: { type: String, default: "acre" },
        yearsFarming: { type: String, default: "" },
        irrigationType: { type: String, default: "" },
        soilType: { type: String, default: "" },
        farmingType: { type: String, default: "" },
        preferredLanguage: { type: String, default: "en" },
        seasonGoal: { type: String, default: "" }
    },
    isVerified: { type: Boolean, default: false },
    isLoggedIn: { type: Boolean, default: false },
    token: { type: String, default: null },
    tokenExpiry: { type: Date, default: null },
    otp: { type: String, default: null },
    otpExpiry: { type: Date, default: null }
}, { timestamps: true })

export const User = mongoose.model("User", userSchema)
