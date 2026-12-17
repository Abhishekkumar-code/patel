import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authrouter from "./routes/authroutes.js";
import uploadrouter from "./routes/upload.routes.js";
import connectdb from "./config/database.js";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

connectdb();
app.use("/api/auth", authrouter);
app.use("/api/upload", uploadrouter);

export default app;
