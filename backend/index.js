import express from 'express';
import { init } from './database.js';

const app = express();
const PORT = 3000;

await init();

app.get('/:test', (req, res) => {
 res.send(req.params.test);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`); //
});

