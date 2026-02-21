import React from 'react';

const Sidebar = ({ activeMenu, setActiveMenu, user, onLogout }) => {
  const menuItems = [
    { id: 'home', icon: '🏠', label: 'Home' },
    { id: 'query', icon: '🔍', label: 'Query Builder' },
    { id: 'tables', icon: '📊', label: 'Data Transfers' },
    { id: 'reports', icon: '📈', label: 'Reports' },
    { id: 'resources', icon: '📦', label: 'Resources' },
    { id: 'settings', icon: '⚙️', label: 'Settings' },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">EnergyAngels</span>
        </div>
      </div>

      <div className="user-profile">
        <div className="avatar">
          <span>{user.username.charAt(0).toUpperCase()}</span>
        </div>
        <div className="user-info">
          <div className="username">{user.username}</div>
          <div className="user-role">{user.role}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <div
            key={item.id}
            className={`nav-item ${activeMenu === item.id ? 'active' : ''}`}
            onClick={() => setActiveMenu(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="btn-logout" onClick={onLogout}>
          <span>🚪</span> Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
