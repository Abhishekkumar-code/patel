import "dotenv/config";

import mongoose from "mongoose";

async function connectodb(){
    await mongoose.connect(process.env.MONGO_URI)
    console.log("database connected")
}

export default connectodb;