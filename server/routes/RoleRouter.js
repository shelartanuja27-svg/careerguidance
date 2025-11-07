import express from "express"
import { createTechnology, deleteTechnologyById, getAllTechnologies, updateTechnologyById } from "../controller/RoleController.js";

const roleRouter = express.Router();

roleRouter.post("/createCategory", createTechnology);
roleRouter.get("/", getAllTechnologies);
roleRouter.put("/updateCategoryById/:id", updateTechnologyById);
roleRouter.delete("/deleteCategoryById/:id", deleteTechnologyById);

export default roleRouter;