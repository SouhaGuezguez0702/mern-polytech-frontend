import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';

export default function Login() {
  const [email, setEmail] = useState('souha@polytecsousse.tn');
  const [password, setPassword] = useState('souha2027');
  const [erreur, setErreur] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setErreur('');
      // Backend TP4 : POST /api/users/login -> { _id, name, email, role, token }
      const res = await api.post('/users/login', { email, password });
      const { token, ...user } = res.data;
      dispatch(loginSuccess({ token, user }));
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Connexion impossible (serveur injoignable).');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', background: 'white', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h2 style={{ fontSize: '1.6rem', fontWeight: 'bold', marginBottom: '16px' }}>Connexion</h2>
      {erreur && <p style={{ color: '#b91c1c', marginBottom: '12px' }}>{erreur}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <label style={{ fontWeight: '600' }}>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          style={{ padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
        <label style={{ fontWeight: '600' }}>Mot de passe</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          style={{ padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
        <button type="submit" className="btn-primary">Se connecter</button>
      </form>
      <p style={{ marginTop: '14px' }}>Pas de compte ? <Link to="/register" style={{ color: '#2563eb' }}>Creer un compte</Link></p>
    </div>
  );
}