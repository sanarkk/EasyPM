import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { generateInvite } from "../controllers/inviteController";
import { acceptInvite } from "../controllers/inviteController";

const router = Router();

router.use(authenticateToken);

/**
 * @swagger
 * tags:
 *   name: Invites
 *   description: Project invite link management
 */

/**
 * @swagger
 * /api/projects/{id}/invite:
 *   post:
 *     summary: Generate an invite link for a project (owner only)
 *     tags: [Invites]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Invite link generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 inviteLink:
 *                   type: string
 *                 expiresAt:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Project not found or not authorized
 */
router.post("/projects/:id/invite", generateInvite);

/**
 * @swagger
 * /api/invites/{token}/accept:
 *   post:
 *     summary: Accept an invite and join a project
 *     tags: [Invites]
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successfully joined the project
 *       400:
 *         description: Invalid or expired invite link / already a member
 */
router.post("/invites/:token/accept", acceptInvite);

export default router;
