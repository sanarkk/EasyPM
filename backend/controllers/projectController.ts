import { Request, Response } from "express";
import Project from "../models/Project";

export async function createProject(req: Request, res: Response) {
    try {
        const { name, description, members } = req.body;
        const userId = req.user!.userId;

        const project = await Project.create({
            name,
            description,
            owner: userId,
            members: [userId, ...(members ?? [])]
        });

        res.status(201).json(project);
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}

export async function getProjects(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;

        const projects = await Project.find({
            $or: [{ owner: userId }, { members: userId }]
        })
            .populate("owner", "username email")
            .populate("members", "username email");

        res.json(projects);
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}

export async function getProject(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;

        const project = await Project.findOne({
            _id: req.params.id as string,
            $or: [{ owner: userId }, { members: userId }]
        })
            .populate("owner", "username email")
            .populate("members", "username email");

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        res.json(project);
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}

export async function updateProject(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;
        const { name, description, members } = req.body;

        const project = await Project.findOne({
            _id: req.params.id as string,
            owner: userId
        });

        if (!project) {
            return res.status(404).json({ message: "Project not found or not authorized" });
        }

        if (name !== undefined) project.name = name;
        if (description !== undefined) project.description = description;
        if (members !== undefined) {
            // Always keep owner in members list
            const memberSet = new Set([userId, ...members]);
            project.members = Array.from(memberSet) as any;
        }

        await project.save();

        res.json(project);
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}

export async function deleteProject(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;

        const project = await Project.findOneAndDelete({
            _id: req.params.id as string,
            owner: userId
        });

        if (!project) {
            return res.status(404).json({ message: "Project not found or not authorized" });
        }

        res.json({ message: "Project deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}
