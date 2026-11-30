import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { findUser, addUser, clearDatabase } from '../models/database.js'; 
import 'dotenv/config';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("FATAL ERROR: JWT_SECRET is not defined.");
}  

export const authenticate = (req, res, next) => {
	const header = req.headers.authorization;
	const token = header && header.split(' ')[1];
	if (!token) return res.sendStatus(401);

	jwt.verify(token, JWT_SECRET, (err, payload) => {
        if (err) return res.sendStatus(403);
		req.user = payload;
		next();
	});
}

export const requireAdmin = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.sendStatus(403);
    }

    next();
};

export const signup = async (req, res) => {
    try {
        console.log(req.body);
        const { username, password, adminCode } = req.body;

        let role = 'member';

        if (adminCode) {
            if (!process.env.ADMIN_REGISTRATION_CODE ||
                adminCode !== process.env.ADMIN_REGISTRATION_CODE) {
                return res.status(403).json({
                    error: 'Invalid administrator registration code'
                });
            }

            role = 'admin';
        }

        // 1. Check if user already exists
        const result = await findUser(username);
        if (result) {
            return res.status(409).json({ error: "Username is already taken" });
        }

        // 2. Hash the password securely
        const hash = await bcrypt.hash(password, 10);

        // 3. Save user to database
        await addUser(username, hash, role);
        console.log("User successfully registered!"); 

        return res.status(201).json({ message: "User registered successfully!" });    
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to register user" });
    }
};


export const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        console.log("authCotroller.js -> username is: ", username);
        const result = await findUser(username);

        if (!result) {
            return res.status(401).json({ error: "Invalid username or password" });
        }
        
        const match = await bcrypt.compare(password, result.password);

        if (match) {
            console.log("correct username and password...");
            
            const userPayload = {
                id: result.user_id,
                username: username,
                role: result.role
            };
            
            const accessToken = jwt.sign(userPayload, JWT_SECRET, { expiresIn: '24h' });

            return res.json({ token: accessToken });
            
        } else {
            // FIXED: Added .json() so the request doesn't hang
            return res.status(401).json({ error: "Invalid username or password" });
        } 
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error during login" });
    }
};

export const clearDB = async (req, res) => {
    try {
        const result = clearDatabase();

        // Send back a success response
        return res.status(200).json(result);
        
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to clear database tables',
            error: error.message
        });
    }
};