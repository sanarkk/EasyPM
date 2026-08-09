import { Request, Response } from "express";
import crypto from "crypto";
import Project from "../models/Project";

export async function generateInvite(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;

        const project = await Project.findOne({
            _id: req.params.id as string,
            owner: userId
        });

        if (!project) {
            return res.status(404).json({ message: "Project not found or not authorized" });
        }

        const token = crypto.randomBytes(32).toString("hex");
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 7); // 7-day expiry

        project.inviteToken = token;
        project.inviteTokenExpiry = expiry;
        await project.save();

        const inviteLink = `${process.env.CLIENT_URL}/invite/${token}`;

        res.json({ inviteLink, expiresAt: expiry });
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}

export async function acceptInvite(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;
        const token = req.params.token as string;

        const project = await Project.findOne({
            inviteToken: token,
            inviteTokenExpiry: { $gt: new Date() }
        });

        if (!project) {
            return res.status(400).json({ message: "Invalid or expired invite link" });
        }

        const alreadyMember = project.members.some(
            (m) => m.toString() === userId
        );

        if (alreadyMember) {
            return res.status(400).json({ message: "Already a member of this project" });
        }

        project.members.push(userId as any);
        await project.save();

        res.json({ message: "Successfully joined the project", projectId: project._id });
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}
