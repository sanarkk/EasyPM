import { Schema, model, Document, Types } from "mongoose";

export type JoinRequestStatus = "pending" | "approved" | "rejected";

export interface IJoinRequest extends Document {
    project: Types.ObjectId;
    user: Types.ObjectId;
    status: JoinRequestStatus;
    createdAt: Date;
    updatedAt: Date;
}

const joinRequestSchema = new Schema<IJoinRequest>(
    {
        project: {
            type: Schema.Types.ObjectId,
            ref: "Project",
            required: true,
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
        },
    },
    { timestamps: true }
);

// One pending request per user per project
joinRequestSchema.index({ project: 1, user: 1 }, { unique: true });

export default model<IJoinRequest>("JoinRequest", joinRequestSchema);
