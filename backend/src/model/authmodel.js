import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username: {
        required: true,
        type: String,
        unique: true
    },
    password:{
        required: true,
        type: String,
        select:false
   }
})

const usermodel = mongoose.model("user",userSchema);

export default usermodel;