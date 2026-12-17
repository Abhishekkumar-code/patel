import usermodel from "../model/authmodel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
export const registercontroller = async(req,res)=>{
    const {username,password}= req.body;
    const iseuseralreadyexists = await usermodel.findOne({
        username
    })

    if(iseuseralreadyexists){
        return res.status(400).json({
            message:"user already exists"
        })

    } 

    const hash = await bcrypt.hash(password,10);

    const user = await usermodel.create ({
        username,
        password:hash
    })

    const token = jwt.sign({
        id:user._id,
        username:user.username
    },process.env.JWT_SECRET,{
        expiresIn:"1d"
    })
    res.cookie("token",token)

    return res.status(201).json({
        message:"user created successfully",
        username:user.username,
    })
}  

export const logincontroller = async(req,res)=>{
  const {username,password}= req.body;
  const user = await usermodel.findOne({username}).select("+password");

  if(!user){
    return res.status(400).json({
        message:"user not found"
    })
  }

  const ispasswordmatched = await bcrypt.compare(password,user.password);
  if(!ispasswordmatched){
    return res.status(400).json({
        message:"invalid credentials"
    })
  }
  const token = jwt.sign({
      id: user._id,
      username: user.username
   }, process.env.JWT_SECRET, { expiresIn: "3d" })

   res.cookie("token", token)

   return res.status(200).json({
      message: "user logged in successfully",
      user: {
         id: user._id,
         username: user.username,
      }
   })
}

export const getme = async(req, res) => {
   const userid = req.user.id
   const user = await usermodel.findById(userid)

   res.status(200).json({
      message: "user fetched succesfully", user
   })
}

export const logoutcontroller = async (req, res) => {
   res.clearCookie("token")
   return res.status(200).json({
      message: "user logged out successfully"
   })
}
