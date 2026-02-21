import './App.css';
import { useState, useEffect } from 'react';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import TableMenu from './components/TableMenu';
import QueryBuilder from './components/QueryBuilder';
import Settings from './components/Settings';

function App() {
  const [user, setUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState('query');

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="App">
      
      <div className="main-wrapper">
        <Header user={user} onLogout={handleLogout} />
        
        <div className="content-wrapper">
          {activeMenu === 'home' && (
            <div className="page-content">
              <h1>Welcome to Database Query Builder</h1>
              <p>Select a menu item to get started</p>
            </div>
          )}

          {activeMenu === 'query' && (
            <div className="query-page">
              <div className="tables-sidebar">
                <TableMenu userRole={user.role} />
              </div>
              <div className="query-content">
                <QueryBuilder userRole={user.role} />
              </div>
            </div>
          )}

          {activeMenu === 'settings' && (
            <div className="page-content">
              <Settings userRole={user.role} user={user} />
            </div>
          )}

          {['tables', 'reports', 'resources'].includes(activeMenu) && (
            <div className="page-content">
              <h1>{activeMenu.charAt(0).toUpperCase() + activeMenu.slice(1)}</h1>
              <p>This section is under development</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
