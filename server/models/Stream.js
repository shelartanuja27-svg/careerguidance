import mongoose, { Schema } from "mongoose";

const errorTypeSchema = new Schema({
    course: {
        type: mongoose.Types.ObjectId,
        ref: "Course"
    },
    stream: {
        type: String
    },
    description: {
        type: String
    }

});


export default mongoose.model("ErrorType", errorTypeSchema);