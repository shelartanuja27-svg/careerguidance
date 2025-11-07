import express from "express"
import { createTechnology, deleteTechnologyById, getAllTechnologies, updateTechnologyById } from "../controller/SectorController.js";

const sectorRouter = express.Router();

sectorRouter.post("/createCategory", createTechnology);
sectorRouter.get("/", getAllTechnologies);
sectorRouter.put("/updateCategoryById/:id", updateTechnologyById);
sectorRouter.delete("/deleteCategoryById/:id", deleteTechnologyById);

export default sectorRouter;