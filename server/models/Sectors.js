import mongoose, { Schema } from "mongoose";

const technologySchema = new Schema({
    name: {
        type: String
    },
    description: {
        type: String
    }

});


export default mongoose.model("sector", technologySchema);