import mongoose, { mongo } from "mongoose";
import emailJobSchema from "./emailJobSchema.js";
import { normalizeAuthEmail } from "../services/authEmail.js";
import { AVATAR_IDS } from "../../shared/avatarPresets.mjs";

const userSchema = new mongoose.Schema({
    name: {type:String, required: true},
    avatarId: {type: String, enum: ["", ...AVATAR_IDS], default: ""},
    email: {type:String, required: true, unique:true, validate: {
        validator: (value) => normalizeAuthEmail(value) !== null,
        message: 'A valid single email address is required',
    }},
    password: {type:String, required: true},
    // Legacy accounts have no recorded agreement; never backfill acceptance.
    termsAcceptedAt: {type:Date, default: null},
    termsVersion: {type:String, default: ""},
    tokenVersion: {type:Number, default: 0, min: 0, validate: Number.isSafeInteger},
    accessDeniedCount: {type:Number, default: 0, min: 0, max: 3, validate: Number.isInteger},
    isBanned: {type:Boolean, default: false},
    bannedAt: {type:Date, default: null},
    banReason: {type:String, default: ''},
    emailFlagged: {type:Boolean, default: false},
    emailUpdatesEnabled: {type:Boolean, default: true},
    flaggedEmail: {type:String, default: ''},
    verifyOtp: {type:String, default: ''},
    verifyOtpExpireAt: {type:Number, default: 0},
    verifyOtpRequestedAt: {type:Number, default: 0},
    verifyOtpAttempts: {type:Number, default: 0, min: 0, max: 5},
    verifyOtpGeneration: {type:String, default: ''},
    isAccountVerified: {type:Boolean, default: false},
    resetOtp: {type:String, default: ''},
    resetOtpExpireAt: {type:Number, default: 0},
    resetOtpRequestedAt: {type:Number, default: 0},
    resetOtpAttempts: {type:Number, default: 0, min: 0, max: 5},
    resetOtpGeneration: {type:String, default: ''},
    class: {type: Number, default: 0, min: 0, max: 12, validate: Number.isInteger},
    phone: {type: String, default: ''},
    job: {type: String, trim: true, maxlength: 200, default: ''},
    role: {
        type: [String],
        enum: ["pascal", "admin", "servant", "parent", "pamela", "unAssigned"],
        required: true,
        default: ["unAssigned"],
        validate: {
            validator: (roles) => Array.isArray(roles) && roles.length === 1,
            message: "A user must have exactly one role",
        },
    },
    emailJobs: {
        welcome: emailJobSchema,
        verification: emailJobSchema,
        passwordReset: emailJobSchema,
        ban: emailJobSchema,
    },

    
})
for (const kind of ["welcome", "verification", "passwordReset", "ban"]) {
    userSchema.index({ [`emailJobs.${kind}.status`]: 1, [`emailJobs.${kind}.nextAttemptAt`]: 1 });
    userSchema.index({ [`emailJobs.${kind}.status`]: 1, [`emailJobs.${kind}.lockedUntil`]: 1 });
}
const userModel = mongoose.models.user || mongoose.model('user',
    userSchema
);
export default userModel;
