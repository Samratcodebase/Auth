import  express , { urlencoded } from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import UserRouter from "./routes/user.route.js";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

app.use("/api/v1", UserRouter);

export default app;
