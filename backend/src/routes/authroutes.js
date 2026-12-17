import router from "express";
import {
  registercontroller,
  logincontroller,
  getme,
  logoutcontroller,
} from "../controller/authcontroller.js";
import { authuser } from "../middleware/authmiddleware.js";

const authrouter = router();

authrouter.post("/register", registercontroller);
authrouter.post("/login", logincontroller);
authrouter.get("/me", authuser, getme);
authrouter.get("/logout", logoutcontroller);

export default authrouter;
