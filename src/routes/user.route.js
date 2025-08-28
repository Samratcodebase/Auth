import express from "express";

import { login, register ,profile } from "../controllers/user.controller.js";
import isLoggedin from "../middlewares/isLoggedin.middleware.js";
const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.get("/profile", isLoggedin , profile)

export default router;
