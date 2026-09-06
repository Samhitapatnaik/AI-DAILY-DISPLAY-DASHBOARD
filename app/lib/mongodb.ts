import mongoose from "mongoose";
const mongodb_url=process.env.MONGODB_URL;

if(!mongodb_url){
    throw new Error("Please define MongoDb_URL in .env.local");
}

export async function connectDB(){
try{
   await mongoose.connect(mongodb_url);
    console.log("MongoDb connected");
} catch(error){
    console.log("MongoDb connection failed" , error);
    throw error;
}
}