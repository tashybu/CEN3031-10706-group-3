import { search, getUserAllRecipes } from '../models/User.js';


export const searchRecipes = async (req, res) => {
    console.log("🚨 HIT THE SEARCH RECIPES CONTROLLER!");
    try {
        const searchParams = {
            RecipeName: req.query.RecipeName || '',
            IncludedIng: Array.isArray(req.query.IncludedIng) ? req.query.IncludedIng : [req.query.IncludedIng].filter(Boolean),
            ExcludedIng: Array.isArray(req.query.ExcludedIng) ? req.query.ExcludedIng : [req.query.ExcludedIng].filter(Boolean),
            Difficulty: [0, 5],
            Labels: []
        };

        //console.log(searchParams);
        const recipes = await search(searchParams);
        return res.status(200).json(recipes);

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to search recipes" });
    }
};


export const getUser_AllRecipes = async (req, res) => {
    try {
        const userId = req.query.user_id;

        const allRecipes = await getUserAllRecipes(userId);
        return res.json(allRecipes);
    } 
    catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error" });
    }
};