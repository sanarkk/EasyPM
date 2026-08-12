import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { requestJoin, listJoinRequests, reviewJoinRequest } from "../controllers/joinRequestController";

const router = Router();

router.use(authenticateToken);

router.post("/:id/join-requests", requestJoin);
router.get("/:id/join-requests", listJoinRequests);
router.patch("/:id/join-requests/:requestId", reviewJoinRequest);

export default router;
