import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { genererBrouillon, resumerArticle } from '../services/geminiService.js';

const router = express.Router();

// POST /api/ai/draft (protégée par JWT)
router.post('/draft', protect, async (req, res) => {
  const { titre } = req.body;
  if (!titre || titre.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caracteres min).' });
  }
  try {
    const brouillon = await genererBrouillon(titre.trim());
    res.status(200).json({ brouillon });
  } catch (err) {
    console.error('[Gemini draft]', err.message);
    res.status(502).json({ message: 'Erreur lors de la generation Gemini.' });
  }
});

// POST /api/ai/summarize (résumé JSON en 3 points)
router.post('/summarize', async (req, res) => {
  const { titre, contenu } = req.body;
  if (!contenu || contenu.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un resume.' });
  }
  try {
    const synthese = await resumerArticle(titre || 'Article MERN', contenu.trim());
    res.status(200).json(synthese);
  } catch (err) {
    console.error('[Gemini summarize]', err.message);
    res.status(502).json({ message: 'Erreur lors de la synthese Gemini.' });
  }
});

export default router;