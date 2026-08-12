import { Request, Response } from "express";
import Task from "../models/Task";
import Project from "../models/Project";

async function isMember(projectId: string, userId: string): Promise<boolean> {
    const project = await Project.findOne({
        _id: projectId,
        $or: [{ owner: userId }, { members: userId }]
    });
    return !!project;
}

export async function createTask(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;
        const projectId = req.params.projectId as string;
        const { title, description, assignee, priority, dueDate } = req.body;

        if (!(await isMember(projectId, userId))) {
            return res.status(403).json({ message: "Not a project member" });
        }

        const task = await Task.create({
            title,
            description,
            project: projectId,
            assignee,
            createdBy: userId,
            priority,
            dueDate
        });

        await task.populate("assignee", "username email");
        await task.populate("createdBy", "username email");

        res.status(201).json(task);
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}

export async function getTasks(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;
        const projectId = req.params.projectId as string;

        if (!(await isMember(projectId, userId))) {
            return res.status(403).json({ message: "Not a project member" });
        }

        const tasks = await Task.find({ project: projectId })
            .populate("assignee", "username email")
            .populate("createdBy", "username email")
            .sort({ createdAt: -1 });

        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}

export async function getTask(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;
        const projectId = req.params.projectId as string;
        const id = req.params.id as string;

        if (!(await isMember(projectId, userId))) {
            return res.status(403).json({ message: "Not a project member" });
        }

        const task = await Task.findOne({ _id: id, project: projectId })
            .populate("assignee", "username email")
            .populate("createdBy", "username email");

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.json(task);
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}

export async function updateTask(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;
        const projectId = req.params.projectId as string;
        const id = req.params.id as string;
        const { title, description, assignee, status, priority, dueDate } = req.body;

        if (!(await isMember(projectId, userId))) {
            return res.status(403).json({ message: "Not a project member" });
        }

        const task = await Task.findOne({ _id: id, project: projectId });

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        if (title !== undefined) task.title = title;
        if (description !== undefined) task.description = description;
        if (assignee !== undefined) task.assignee = assignee;
        if (status !== undefined) task.status = status;
        if (priority !== undefined) task.priority = priority;
        if (dueDate !== undefined) task.dueDate = dueDate;

        await task.save();

        await task.populate("assignee", "username email");
        await task.populate("createdBy", "username email");

        res.json(task);
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}

export async function deleteTask(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;
        const projectId = req.params.projectId as string;
        const id = req.params.id as string;

        const project = await Project.findOne({
            _id: projectId,
            $or: [{ owner: userId }, { members: userId }]
        });

        if (!project) {
            return res.status(403).json({ message: "Not a project member" });
        }

        const isOwner = project.owner.toString() === userId;

        const query = isOwner
            ? { _id: id, project: projectId }
            : { _id: id, project: projectId, createdBy: userId };

        const task = await Task.findOneAndDelete(query);

        if (!task) {
            return res.status(404).json({ message: "Task not found or not authorized" });
        }

        res.json({ message: "Task deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}
