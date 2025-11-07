import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import userRouter from "./routes/UserRouter.js";
import cookieParser from "cookie-parser";
import categoryRouter from "./routes/CategoryRouter.js";
import notificationRouter from "./routes/NotificationsRouter.js";
import techExpertRouter from "./routes/TechExpertRouter.js";
import adminRouter from "./routes/AdminRouter.js";
import answerRouter from "./routes/AnswersRoute.js";
import conversationRouter from "./routes/ConversationRouter.js";
import technologyRouter from "./routes/CourseRouter.js";
import errorTypeRoute from "./routes/StreamRouter.js";
import sectorRouter from "./routes/SectorRouter.js";
import roleRouter from "./routes/RoleRouter.js";
import interactionRouter from "./routes/InteractionRouter.js";

dotenv.config();

const corsOptions = {
    origin: 'http://localhost:3000', // Allow only this origin
    credentials: true, // Allow credentials (cookies)
    optionsSuccessStatus: 200 // For legacy browser support
};

const app = express();
app.use(bodyParser.json());
app.use(cors(corsOptions));
app.use(cookieParser());

app.use("/user", userRouter);
app.use("/category", categoryRouter);
app.use("/notification", notificationRouter);
app.use("/techExpert", techExpertRouter);
app.use("/admin", adminRouter);
app.use("/technology", technologyRouter);
app.use("/errorType", errorTypeRoute);
app.use("/answers", answerRouter);
app.use("/sector", sectorRouter);
app.use("/role", roleRouter);
app.use("/interaction", interactionRouter);

// ----------------------
app.use("/conversation", conversationRouter);

const PORT = process.env.PORT || 7000;
const URL = process.env.MONGOURL; // Updated to match .env variable

mongoose.connect(URL, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
        console.log("DB Connected Successfully");
        app.listen(PORT, () => {
            console.log(`Server is running on Port: ${PORT}`);
        });
    })
    .catch(error => console.log(error));
