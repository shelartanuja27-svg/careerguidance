import bcrypt from 'bcrypt';
import mongoose, { Schema } from 'mongoose';

const techExpertSchema = new Schema({
    firstName: {
        type: String,
        required: true,
        trim: true,
        min: 3
    },
    lastName: {
        type: String,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    address: {
        type: String,
        trim: true
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    dateOfBirth: {
        type: Date
    },
    qualification: {
        type: String,
        trim: true
    },
    experience: {
        type: String,
        trim: true
    },
    approved: {
        type: Boolean,
        default: false
    },
    course: {
        type: {
            id: {
                type: mongoose.Types.ObjectId,
                ref: 'Course'
            },
            name: {
                type: String
            }
        }
    },
    stream: {
        type: {
            id: {
                type: mongoose.Types.ObjectId,
                ref: 'Stream'
            },
            name: {
                type: String
            }
        }
    }
});

// Hash password before saving
techExpertSchema.pre('save', async function (next) {
    try {
        if (this.isModified('password')) {
            this.password = await bcrypt.hash(this.password, 10);
        }
        next();
    } catch (error) {
        next(error);
    }
});

// Hash password before updating
techExpertSchema.pre('findOneAndUpdate', async function (next) {
    try {
        const update = this.getUpdate();
        if (update.password) {
            update.password = await bcrypt.hash(update.password, 10);
        }
        next();
    } catch (error) {
        next(error);
    }
});

export default mongoose.model('TechExpert', techExpertSchema);
