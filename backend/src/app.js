import express from "express";
import cors from "cors";
import { fileURLToPath } from 'url'
import cookieParser from "cookie-parser";
import authrouter from "./routes/authroutes.js";
import uploadrouter from "./routes/upload.routes.js";
import connectdb from "./config/database.js";
import path from "path";

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '..', 'dist')))

const allaworigin =[
  "http://localhost:5173",
  "https://patel-nks2.onrender.com"
]
app.use(
  cors({
    origin: allaworigin,
    credentials: true,
  })
);
app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() })
})

app.get("/{*splat}", (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'))
})
connectdb();
app.use("/api/auth", authrouter);
app.use("/api/upload", uploadrouter);

export default app;
