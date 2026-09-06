import mongoose from "mongoose";

interface IUser {
  name: string;
  gmail: string;
  password: string;

  google?:{
    email?:string;
    refreshToken?:string;
  };
}

const userSchema = new mongoose.Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
    },

    gmail: {
      type: String,
      required: true,
    },

    password: {
      type: String,
      required: true,
    },

    google:{
      email:{
        type:String,
      },
       refreshToken: {
        type: String,
      },
    },
  },
  {
    timestamps: true,
  }
);

const User =
  (mongoose.models.User as mongoose.Model<IUser>) ||
  mongoose.model<IUser>("User", userSchema);

export default User;