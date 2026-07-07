import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">Sky Box Partner Portal</p>
        <h1>SkyBox Share</h1>
      </div>
      <div className="user-area">
        <div>
          <strong>{user.name}</strong>
          <span>{user.role === 'admin' ? 'Admin partner' : 'Partner'}</span>
        </div>
        <button className="ghost-button" onClick={logout}>Logout</button>
      </div>
    </header>
  );
}
