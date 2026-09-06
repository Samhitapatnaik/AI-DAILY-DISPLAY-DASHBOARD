import {connectDB} from "@/app/lib/mongodb"
import User from "@/app/models/user"

export async function POST(request : Request){
    try{
        const {name,gmail,password} = await request.json();

        await connectDB();

        const user = await User.create({
            name,
            gmail,
            password,
        });
//SENDING RESPONSW FROM BACKEND TO FFRONTEND
        return Response.json(
            {
            message:"User Registred Sucessfully",
            user,
            },
            {status:201}
        );
    }  catch(error){
console.error(error);
return Response.json({
    message:"Registration Failed",
},
{status:500}
);
    }
}

     