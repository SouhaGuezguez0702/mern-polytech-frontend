import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const inputStyle = { width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px', marginTop: '6px' };

export default function ArticleCreate() {
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('Architecture');
  const [contenu, setContenu] = useState('');
  const [erreur, setErreur] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const navigate = useNavigate();

  // Brouillon Gemini via POST /api/ai/draft (protégé par JWT)
  const handleGenererIA = async () => {
    if (!titre.trim()) return setErreur("Saisissez d'abord un titre.");
    try {
      setErreur('');
      setLoadingAI(true);
      const res = await api.post('/ai/draft', { titre });
      setContenu(res.data.brouillon);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur assistant Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  // Publication via POST /api/articles (backend TP4 : title, category, content)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titre.trim() || !contenu.trim()) {
      setErreur('Veuillez remplir le titre et le contenu.');
      return;
    }
    try {
      await api.post('/articles', { title: titre, category: categorie, content: contenu });
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || "Echec de l'enregistrement sur le serveur Express.");
    }
  };

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto', background: 'white', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h2 style={{ fontSize: '1.6rem', fontWeight: 'bold', marginBottom: '16px' }}>Publier un Nouvel Article</h2>
      {erreur && <p style={{ color: '#b91c1c', marginBottom: '12px' }}>{erreur}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <label style={{ fontWeight: '600' }}>Titre
          <input value={titre} onChange={(e) => setTitre(e.target.value)} style={inputStyle} />
        </label>

        <label style={{ fontWeight: '600' }}>Categorie
          <select value={categorie} onChange={(e) => setCategorie(e.target.value)} style={inputStyle}>
            <option>Architecture</option>
            <option>Front-End</option>
            <option>Back-End</option>
            <option>Cybersecurite</option>
          </select>
        </label>

        <button
          type="button"
          onClick={handleGenererIA}
          disabled={loadingAI}
          style={{ background: loadingAI ? '#a78bfa' : '#7c3aed', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}
        >
          {loadingAI ? 'Generation Gemini...' : '✨ Generer brouillon (Gemini)'}
        </button>

        <label style={{ fontWeight: '600' }}>Contenu
          <textarea value={contenu} onChange={(e) => setContenu(e.target.value)} rows={9} style={inputStyle} />
        </label>

        <button type="submit" className="btn-primary">Enregistrer sur Express</button>
      </form>
    </div>
  );
}