import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams(); // ObjectId MongoDB (chaîne de 24 caractères)
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    async function fetchOne() {
      try {
        const res = await api.get(`/articles/${id}`);
        setArticle(res.data);
      } catch (err) {
        setArticle(null);
      } finally {
        setLoading(false);
      }
    }
    fetchOne();
  }, [id]);

  // Suppression : le backend TP4 n'autorise que l'auteur ou un admin
  const handleDelete = async () => {
    try {
      await api.delete(`/articles/${id}`);
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Suppression impossible.');
    }
  };

  // Synthèse JSON via POST /api/ai/summarize
  const handleResumer = async () => {
    try {
      setErreur('');
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', { titre: article.title, contenu: article.content });
      setSynthese(res.data);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la synthese.');
    } finally {
      setLoadingAI(false);
    }
  };

  if (loading) return <p>Chargement...</p>;

  if (!article) {
    return (
      <div style={{ background: '#fef2f2', padding: '20px', borderRadius: '8px', color: '#b91c1c' }}>
        <h3>Article introuvable.</h3>
        <Link to="/articles" style={{ color: '#2563eb', display: 'inline-block', marginTop: '10px' }}>&larr; Retour au catalogue</Link>
      </div>
    );
  }

  // Même règle que le backend : auteur de l'article ou administrateur
  const peutSupprimer = user && (user._id === article.author?._id || user.role === 'admin');

  return (
    <article style={{ background: 'white', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <span className="badge">{article.category}</span>
      <h1 style={{ fontSize: '1.8rem', margin: '12px 0 8px' }}>{article.title}</h1>
      <p style={{ color: '#64748b', marginBottom: '20px' }}>
        Par <strong>{article.author?.name || 'Inconnu'}</strong> &bull; ID #{article._id}
      </p>
      <p style={{ lineHeight: 1.7, color: '#1e293b', whiteSpace: 'pre-line' }}>{article.content}</p>

      {/* Panneau IA : synthèse en 3 points */}
      <div style={{ marginTop: '20px' }}>
        <button
          type="button"
          onClick={handleResumer}
          disabled={loadingAI}
          style={{ background: loadingAI ? '#6ee7b7' : '#059669', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}
        >
          {loadingAI ? 'Analyse en cours...' : 'Resumer en 3 points cles'}
        </button>
        {erreur && <p style={{ color: '#b91c1c', marginTop: '10px' }}>{erreur}</p>}
        {synthese && (
          <div style={{ marginTop: '14px', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '10px', padding: '16px' }}>
            <h3 style={{ color: '#065f46', fontWeight: 'bold', marginBottom: '8px' }}>
              Synthese Express par Gemini ({synthese.tempsLecture} min de lecture)
            </h3>
            <ul style={{ paddingLeft: '20px', color: '#064e3b' }}>
              {synthese.points.map((pt, i) => <li key={i}>{pt}</li>)}
            </ul>
          </div>
        )}
      </div>

      <div style={{ marginTop: '24px', paddingTop: '14px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/articles" style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>&larr; Retour a la liste</Link>
        {peutSupprimer && (
          <button
            onClick={handleDelete}
            style={{ background: '#dc2626', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}
          >
            Supprimer
          </button>
        )}
      </div>
    </article>
  );
}