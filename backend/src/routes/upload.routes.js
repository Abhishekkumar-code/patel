import express from "express";
import { trainimages, uploadimage } from "../controller/uploadcontroller.js";
import { authuser } from "../middleware/authmiddleware.js";
import upload from "../middleware/upload.middleware.js";

const uploadrouter = express.Router();

uploadrouter.post("/train", upload.any(), trainimages);
uploadrouter.post("/upload", authuser, upload.single("image"), uploadimage);

export default uploadrouter;
