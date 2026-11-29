// routes/authRoutes.js
import express from 'express';
import { signup, login, clearDB } from '../controllers/authController.js';
import {
    authenticate,
    requireAdmin
} from '../controllers/authController.js';

const authRouter = express.Router();

// This maps POST requests to the controller function
authRouter.post('/signup', signup);

authRouter.post('/login', login);

authRouter.post(
    '/clearDatabase',
    authenticate,
    requireAdmin,
    clearDB
);

export default authRouter;
