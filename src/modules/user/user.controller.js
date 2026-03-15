import { Router } from "express";
import { profile } from "./user.service.js";
const router = Router();

router.get("/", (req, res, next) => {
  const result = profile(req.headers);
  return res.status(200).json({ message: "Profile", result });
});
export default router;
