import express from 'express';
import { init } from './models/database.js';
import cors from 'cors';
import authRouter from './routes/authRoutes.js';
import folderRouter from './routes/folderRoutes.js';
import recipeRouter from './routes/recipeRoutes.js';

const app = express();
const PORT = 3000;                                                                                                                             

app.use(cors());
app.use(express.json({ limit: '10mb' }));

try {
    await init();
    console.log("Database initialized successfully.");
} catch (error) {
    console.error("Failed to initialize database:", error);
}

app.use('/api/auth', authRouter);
app.use('/api/folder', folderRouter);
app.use('/api/recipes', recipeRouter);

app.listen(PORT, () => {
	console.log(`Server running at http://localhost:${PORT}`); //
});

