import express from "express";
import { register, login, getUserById, delUser, getAllUser, updateUserById } from "../controllers/userController.js";

const userRouter = express.Router();

userRouter.post("/register", register);
userRouter.post("/login", login);

userRouter.get("/all",getAllUser);
userRouter.get("/:id", getUserById);
userRouter.put("/update/:id", updateUserById);
// userRouter.get("/by-email", getUserByEmail);
userRouter.delete("/del/:id",delUser);
export default userRouter;

