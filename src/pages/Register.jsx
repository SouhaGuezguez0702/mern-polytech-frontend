import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setErreur('');
      // Backend TP4 : POST /api/users/register -> { _id, name, email, role, token }
      const res = await api.post('/users/register', { name, email, password });
      const { token, ...user } = res.data;
      dispatch(loginSuccess({ token, user }));
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || "Echec de l'inscription.");
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', background: 'white', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h2 style={{ fontSize: '1.6rem', fontWeight: 'bold', marginBottom: '16px' }}>Creer un compte</h2>
      {erreur && <p style={{ color: '#b91c1c', marginBottom: '12px' }}>{erreur}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input placeholder="Nom" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
        <input type="password" placeholder="Mot de passe (6 caracteres min.)" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
        <button type="submit" className="btn-primary">S'inscrire</button>
      </form>
      <p style={{ marginTop: '14px' }}>Deja un compte ? <Link to="/login" style={{ color: '#2563eb' }}>Se connecter</Link></p>
    </div>
  );
}