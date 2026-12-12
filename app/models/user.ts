import mongoose from "mongoose";

interface IUser {
  name: string;
  gmail: string;
  password: string;

  google?: {
    email?: string;
    refreshToken?: string;
    calendarConnected?: boolean;
    calendarEmail?: string;
  };

  github?: {
    username?: string;
    accessToken?: string;
    connected?: boolean;
    profileUrl?: string;
  };

  notion?: {
    workspaceName?: string;
    workspaceIcon?: string;
    botId?: string;
    accessToken?: string;
    connected?: boolean;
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
      unique: true,       // unique index — enforced at DB level, backs 11000 error
    },

    password: {
      type: String,
      required: true,
    },

    google: {
      email: {
        type: String,
      },
      refreshToken: {
        type: String,
      },
      calendarConnected: {
        type: Boolean,
        default: false,
      },
      calendarEmail: {
        type: String,
      },
    },

    github: {
      username: {
        type: String,
      },
      accessToken: {
        type: String,
      },
      connected: {
        type: Boolean,
        default: false,
      },
      profileUrl: {
        type: String,
      },
    },

    notion: {
      workspaceName: {
        type: String,
      },
      workspaceIcon: {
        type: String,
      },
      botId: {
        type: String,
      },
      accessToken: {
        type: String,
      },
      connected: {
        type: Boolean,
        default: false,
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