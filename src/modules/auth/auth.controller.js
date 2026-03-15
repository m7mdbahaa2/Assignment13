import { Router } from "express";
import { signin, signup, signupWithGmail } from "./auth.service.js";
const router = Router();
router.post("/signup", async (req, res, next) => {
  const result = await signup(req.body);
  return res.status(201).json({ message: "Done signup", result });
});

router.post("/login", async (req, res, next) => {
  const result = await signin(req.body);
  return res.status(201).json({ message: "login successfully", result });
});

router.post("/signup/gmail", async (req, res, next) => {
  const result = await signupWithGmail(req.body);
  return res.status(201).json({ message: "Done", result });
});

export default router;
