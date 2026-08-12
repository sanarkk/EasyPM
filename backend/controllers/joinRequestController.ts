import { Request, Response } from "express";
import Project from "../models/Project";
import JoinRequest from "../models/JoinRequest";

// POST /api/projects/:id/join-requests
// Any authenticated user submits a request to join
export async function requestJoin(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;
        const projectId = req.params.id as string;

        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        // Already a member?
        const alreadyMember =
            project.owner.toString() === userId ||
            project.members.some((m) => m.toString() === userId);
        if (alreadyMember) {
            return res.status(400).json({ message: "Already a member of this project" });
        }

        // Upsert — if rejected before, allow re-request
        const existing = await JoinRequest.findOne({ project: projectId, user: userId });
        if (existing) {
            if (existing.status === "pending") {
                return res.status(400).json({ message: "Join request already pending" });
            }
            existing.status = "pending";
            await existing.save();
            return res.status(200).json({ message: "Join request re-submitted" });
        }

        await JoinRequest.create({ project: projectId, user: userId });
        res.status(201).json({ message: "Join request submitted" });
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}

// GET /api/projects/:id/join-requests
// Project owner lists all pending requests
export async function listJoinRequests(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;
        const projectId = req.params.id;

        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }
        if (project.owner.toString() !== userId) {
            return res.status(403).json({ message: "Only the project owner can view join requests" });
        }

        const requests = await JoinRequest.find({ project: projectId, status: "pending" })
            .populate("user", "username email")
            .sort({ createdAt: 1 });

        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}

// PATCH /api/projects/:id/join-requests/:requestId
// Owner approves or rejects a request — body: { action: "approve" | "reject" }
export async function reviewJoinRequest(req: Request, res: Response) {
    try {
        const userId = req.user!.userId;
        const { id: projectId, requestId } = req.params;
        const { action } = req.body as { action: "approve" | "reject" };

        if (action !== "approve" && action !== "reject") {
            return res.status(400).json({ message: "action must be 'approve' or 'reject'" });
        }

        const project = await Project.findById(projectId);
        if (!project) return res.status(404).json({ message: "Project not found" });
        if (project.owner.toString() !== userId) {
            return res.status(403).json({ message: "Only the project owner can review requests" });
        }

        const joinReq = await JoinRequest.findOne({ _id: requestId, project: projectId });
        if (!joinReq) return res.status(404).json({ message: "Join request not found" });

        joinReq.status = action === "approve" ? "approved" : "rejected";
        await joinReq.save();

        if (action === "approve") {
            await Project.findByIdAndUpdate(projectId, {
                $addToSet: { members: joinReq.user },
            });
        }

        res.json({ message: `Request ${action}d` });
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
}
