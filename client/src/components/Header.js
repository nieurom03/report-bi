import React from 'react';

const Header = ({ user, onLogout }) => {
  return (
    <header className="app-header">
      <div className="header-left">
        <input 
          type="text" 
          className="search-input" 
          placeholder=" Search"
        />
        <button className="btn-search">🔍</button>
      </div>

      <div className="header-right">
        <button className="btn-notification">
          🔔
          <span className="notification-badge">3</span>
        </button>
        
        <div className="user-menu">
          <div className="user-avatar">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <span className="user-name">{user.username}</span>
        </div>

        <button className="btn-logout-header" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
