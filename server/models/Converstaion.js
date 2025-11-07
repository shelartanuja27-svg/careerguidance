import mongoose from 'mongoose';

const conversation = new mongoose.Schema({
    date: { type: Date, default: Date.now },
    time: { type: String },
    message: { type: String, required: true },
    user_id: {
        type: mongoose.Types.ObjectId,
        ref: "User",
    },
    expert_id: {
        type: mongoose.Types.ObjectId,
        ref: "TechExpert",
    }
});

const convestaionSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Types.ObjectId,
        ref: "User",
    },
    expert_id: {
        type: mongoose.Types.ObjectId,
        ref: "TechExpert",
    },
    course: {
        type: mongoose.Types.ObjectId,
        ref: "Technology",
        Required: true
    },
    stream: {
        type: mongoose.Types.ObjectId,
        ref: "ErrorType",
        Required: true
    },
    message: [conversation]

});

export default mongoose.model('Conversation', convestaionSchema);
