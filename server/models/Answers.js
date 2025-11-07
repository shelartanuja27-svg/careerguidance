import mongoose, { Schema } from "mongoose";


const answersSchema = new Schema({
    title: {
        type: String
    },
    course: {
        type: {
            id: {
                type: mongoose.Types.ObjectId,
                ref: 'Course',
                required: true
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
                ref: 'Stream',
                required: true
            },
            name: {
                type: String
            }
        }
    },
    sector: {
        type: {
            id: {
                type: mongoose.Types.ObjectId,
                ref: 'Sector',
                required: true
            },
            name: {
                type: String
            }
        }
    },
    role: {
        type: {
            id: {
                type: mongoose.Types.ObjectId,
                ref: 'Role',
                required: true
            },
            name: {
                type: String
            }
        }
    },
    details: {
        type: String,
    },
    careerOptions: {
        type: String,
    },
    skillsGained: {
        type: String,
    },
    video: {
        type: String,
    },
    amount: {
        type: String
    }
});

export default mongoose.model("Answers", answersSchema);