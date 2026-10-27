import express from 'express';
import { search } from './database.js';

const router = express.Router();

router.get('/search', async(req, res) => {
    const searchParams = {
        RecipeName: req.query.RecipeName || '',
        IncludedIng: Array.isArray(req.query.IncludedIng) ? req.query.IncludedIng : [req.query.IncludedIng].filter(Boolean),
        ExcludedIng: Array.isArray(req.query.ExcludedIng) ? req.query.ExcludedIng: [req.query.ExcludedIng].filter(Boolean),
        Difficulty: [0, 5],
        Labels: []
    };
    console.log(searchParams);
    const recipes = await search(searchParams);
    res.json(recipes);
});


export default router;
