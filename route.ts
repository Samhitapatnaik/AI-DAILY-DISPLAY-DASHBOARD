import {connectDB} from "@/app/lib/mongodb"
import User from "@/app/models/user"

export async function POST(request : Request){
    try{
        const {gmail,password} = await request.json();

        await connectDB();

        const user=await User.findOne({ gmail });
        if(!user){
            return Response.json({
                 message: "Invalid Gmail or password",
            },
              { status: 401 }
        )
        }

        if(user.password!=password){
            return Response.json({
                message:"Invalid Gmail or password",
            },
            {status:401}
        );
        }

        return Response.json({
            message:"Login Succesfull",
            user,
        },
        {status:200}
    );
    } catch(error){
 console.error(error);

    return Response.json(
      {
        message: "Login failed",
      },
      { status: 500 }
    );
    }
}