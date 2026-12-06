import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';

const navClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

export default function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '14px 20px' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Polytech Portal -- MERN S9</h1>
          <p style={{ fontSize: '0.8rem', color: '#93c5fd' }}>IA Gemini & Deploiement Cloud</p>
        </div>
        <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <NavLink to="/" end className={navClass}>Accueil</NavLink>
          <NavLink to="/articles" className={navClass}>Articles (API)</NavLink>
          <NavLink to="/nouveau" className={navClass}>+ Publier</NavLink>
          {user ? (
            <button
              onClick={handleLogout}
              style={{ background: '#dc2626', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}
            >
              Deconnexion ({user.name})
            </button>
          ) : (
            <NavLink to="/login" className={navClass}>Connexion</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}