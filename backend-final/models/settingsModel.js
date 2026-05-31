import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    smtpHost: {
        type: String,
        default: "smtp.gmail.com"
    },
    smtpPort: {
        type: Number,
        default: 587
    },
    emailAddress: {
        type: String,
        required: true
    },
    appPassword: {
        type: String,
        required: true
    },
    isConfigured: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

export const Settings = mongoose.model("Settings", settingsSchema);
