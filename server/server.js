import 'dotenv/config'; // Ligne 1 : charge .env (GEMINI_API_KEY, JWT_SECRET...)
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { protect } from './middleware/authMiddleware.js';

const app = express();
const PORT = process.env.PORT || 5000;

// CORS dynamique : localhost en dev + l'URL Vercel en production
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Origine bloquee par CORS_ORIGINS'));
  }
}));
app.use(express.json());

let articles = [
  { id: 1, titre: "L'essor du MERN Stack en 2026", categorie: 'Architecture', auteur: 'Dr. Gueddes',
    contenu: 'Le couplage de Node.js, Express, MongoDB et React permet de construire des applications Single-Page reactives et modulaires.' },
  { id: 2, titre: 'Securite Stateless avec JWT', categorie: 'Cybersecurite', auteur: 'Ing. Slim',
    contenu: 'Les jetons signes cryptographiquement remplacent les sessions serveur en memoire et facilitent la montee en charge.' },
  { id: 3, titre: 'Flux Unidirectionnel Redux Toolkit', categorie: 'Front-End', auteur: 'Dr. Gueddes',
    contenu: "Utilisation conjointe de createSlice et Immer pour garantir des mises a jour d etat predictibles et tracables." },
  { id: 4, titre: 'Communication Asynchrone avec Axios', categorie: 'Back-End', auteur: 'Dr. Gueddes',
    contenu: 'Une instance Axios centralisee simplifie les appels HTTP GET, POST et DELETE entre React Router et Express.' }
];

// Sonde de disponibilité (vérifiée par Render)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: process.env.MONGO_URI
      ? (mongoose.connection.readyState === 1 ? 'connected' : 'connecting')
      : 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// Routeurs dédiés
app.use('/api/auth', authRoutes); // Séance 8
app.use('/api/ai', aiRoutes);     // Séance 9 : /draft et /summarize

// Articles : lecture publique
app.get('/api/articles', (req, res) => res.status(200).json(articles));

app.get('/api/articles/:id', (req, res) => {
  const article = articles.find((a) => a.id === Number(req.params.id));
  if (!article) return res.status(404).json({ message: 'Article introuvable' });
  res.status(200).json(article);
});

// Articles : écriture protégée par JWT
app.post('/api/articles', protect, (req, res) => {
  const { titre, categorie, contenu } = req.body;
  if (!titre || !contenu) {
    return res.status(400).json({ message: 'Le titre et le contenu sont obligatoires.' });
  }
  const nouvelArticle = { id: Date.now(), titre, categorie: categorie || 'Architecture', auteur: req.user.name, contenu };
  articles = [nouvelArticle, ...articles];
  res.status(201).json(nouvelArticle);
});

app.delete('/api/articles/:id', protect, (req, res) => {
  articles = articles.filter((a) => a.id !== Number(req.params.id));
  res.status(200).json({ message: 'Article supprime avec succes.' });
});

app.listen(PORT, () => {
  console.log(`[API Express + JWT + Gemini] Serveur actif sur http://localhost:${PORT}/api/articles`);
  console.log(`[Gemini] Modele : ${process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'} | Cle : ${process.env.GEMINI_API_KEY ? 'chargee' : 'absente (mode demo)'}`);
});