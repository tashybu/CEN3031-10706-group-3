import express from 'express';
import { search } from './database.js';

const router = express.Router();

router.get('/search', async(req, res) => {
    const searchParams = {
        RecipeName: req.query.q || '',
        IncludedIng: [],
        ExcludedIng: [],
        Difficulty: [0, 5],
        Labels: []
    };

    const recipes = await search(searchParams);
    res.json(recipes);
});


export default router;
