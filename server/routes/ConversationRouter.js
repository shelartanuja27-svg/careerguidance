
import express from 'express'
import { createOrUpdateConversation, findByDepartmentAndSubDepartment, getConversationById, getConversationByUserAndDepartmentAndSubDepartment } from '../controller/ConversationController.js';

const conversationRouter = express.Router();

conversationRouter.post("/create", createOrUpdateConversation);
conversationRouter.get("/findByUserAndDepAndSubDep/:user_id/:course/:stream",
    getConversationByUserAndDepartmentAndSubDepartment);

conversationRouter.get("/findByDepartmentAndSubDepartment/:course/:stream",
    findByDepartmentAndSubDepartment)

conversationRouter.get("/getChatById/:id", getConversationById);
export default conversationRouter;