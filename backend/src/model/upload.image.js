import mongoose from "mongoose";

const uploadSchema = new mongoose.Schema({
    imageurl:{
        type:String,
        required:true

    }

})


    const uploadmodel = mongoose.model("upload", uploadSchema)

export default uploadmodel;

