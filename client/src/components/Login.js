import React, { useState } from 'react';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Mock authentication - trong thực tế sẽ gọi API
    const users = {
      'viewer': { password: 'viewer123', role: 'viewer' },
      'developer': { password: 'dev123', role: 'developer' },
      'admin': { password: 'admin123', role: 'admin' }
    };

    if (users[username] && users[username].password === password) {
      onLogin({
        username,
        role: users[username].role
      });
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">EnergyAngels</span>
          </div>
          <h2>Database Query Builder</h2>
          <p>Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button type="submit" className="btn-login">
            Sign In
          </button>
        </form>

        <div className="login-footer">
          <p>Demo accounts:</p>
          <ul>
            <li><strong>viewer</strong> / viewer123</li>
            <li><strong>developer</strong> / dev123</li>
            <li><strong>admin</strong> / admin123</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Login;
