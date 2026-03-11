import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
dotenv.config();
import userRouter from './src/routers/userRouter.js';


import connectDB from './src/db/database.js';
import router from './src/routers/payment.js';

export const app = express();
const port = process.env.PORT || 3000;
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(cors());
app.use("/user",userRouter);
app.use("/payment",router);

connectDB();
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});