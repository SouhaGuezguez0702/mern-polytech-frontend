import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const CATEGORIES = ['All', 'Architecture', 'Front-End', 'Back-End', 'Cybersecurite'];

export default function ArticleList() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    async function fetchArticles() {
      try {
        setLoading(true);
        const res = await api.get('/articles');
        setArticles(res.data);
      } catch (err) {
        setError('Impossible de joindre le serveur Express (port 3000).');
      } finally {
        setLoading(false);
      }
    }
    fetchArticles();
  }, []);

  if (loading) return <p>Chargement des articles depuis MongoDB...</p>;
  if (error) return <div style={{ color: 'red' }}>Erreur : {error}</div>;

  const visibles = activeCategory === 'All'
    ? articles
    : articles.filter((a) => a.category === activeCategory);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.7rem', fontWeight: 'bold' }}>Catalogue des Articles ({visibles.length})</h2>
        <Link to="/nouveau" className="btn-primary">+ Nouvel Article</Link>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={cat === activeCategory ? 'filter-btn active' : 'filter-btn'}
          >
            {cat === 'All' ? 'Toutes' : cat}
          </button>
        ))}
      </div>

      {visibles.length === 0 && <p style={{ color: '#64748b' }}>Aucun article dans cette categorie.</p>}

      <div className="card-grid">
        {visibles.map((article) => (
          <div key={article._id} className="card">
            <div>
              <span className="badge">{article.category}</span>
              <h3 style={{ fontSize: '1.2rem', margin: '10px 0 6px' }}>{article.title}</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Auteur : {article.author?.name || 'Inconnu'}</p>
              <p style={{ marginTop: '10px', color: '#334155' }}>
                {article.content.length > 160 ? article.content.slice(0, 160) + '…' : article.content}
              </p>
            </div>
            <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
              <Link to={`/articles/${article._id}`} style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>
                Lire le detail &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}