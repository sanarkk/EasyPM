import { Schema, model, Document, Types } from "mongoose";

export type TaskStatus = "todo" | "in-progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface ITask extends Document {
    title: string;
    description?: string;
    project: Types.ObjectId;
    assignee?: Types.ObjectId;
    createdBy: Types.ObjectId;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate?: Date;
}

const taskSchema = new Schema<ITask>(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        project: {
            type: Schema.Types.ObjectId,
            ref: "Project",
            required: true
        },
        assignee: {
            type: Schema.Types.ObjectId,
            ref: "User"
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status: {
            type: String,
            enum: ["todo", "in-progress", "done"],
            default: "todo"
        },
        priority: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium"
        },
        dueDate: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

export default model<ITask>("Task", taskSchema);
