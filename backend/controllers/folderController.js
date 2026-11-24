import { addFolder, getUserFolders, getFolderRecipes } from '../models/database.js';


export const addNew_Folder = async (req, res) => {
    try {
        const { name, parentFolderId } = req.body;
        if (!name) return res.status(400).json({ error: 'Name is required' });

        // Note: Added 'await' because database operations are asynchronous!
        // req.user.id comes securely from your token middleware
        const id = await addFolder(name, req.user.id, parentFolderId ?? null);

        return res.status(201).json({ id, name, parentFolderId: parentFolderId ?? null });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to add folder" });
    }
};


export const getUser_Folders = async (req, res) => {
    try {
        const userId = req.query.user_id;
        //const userId = req.user.id;
        const userFolders = await getUserFolders(userId);
        return res.json(userFolders);
    } 
    catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

export const getFolder_Recipes = async (req, res) => {
    try {
        const folderId = req.query.folder_id;
        
        if (!folderId) {
            return res.status(400).json({ error: "Missing folder ID" });
        }

        // 2. Call your database function 
        // (Note: If better-sqlite3 is synchronous, you don't strictly need 'await', 
        // but keeping it async/try-catch matches your controller pattern safely)
        const recipes = getFolderRecipes(folderId);

        return res.json(recipes);
    } 
    catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error" });
    }
};
