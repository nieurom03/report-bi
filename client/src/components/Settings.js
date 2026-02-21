import React, { useState } from 'react';

const Settings = ({ userRole, user }) => {
  const [selectedRole, setSelectedRole] = useState(userRole);

  const roles = [
    { value: 'viewer', label: 'Viewer', description: 'Chỉ xem dữ liệu, không thể thực thi query', color: '#95a5a6' },
    { value: 'developer', label: 'Developer', description: 'Có thể thực thi query và xem kết quả', color: '#3498db' },
    { value: 'admin', label: 'Admin', description: 'Toàn quyền: thực thi query, quản lý database', color: '#27ae60' }
  ];

  const handleSave = () => {
    alert('Cài đặt đã được lưu! Vui lòng đăng nhập lại để áp dụng role mới.');
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Quản lý cài đặt tài khoản và phân quyền</p>
      </div>

      <div className="settings-grid">
        <div className="settings-card">
          <div className="card-header">
            <h3>Thông tin tài khoản</h3>
          </div>
          <div className="card-body">
            <div className="info-row">
              <label>Username:</label>
              <span>{user.username}</span>
            </div>
            <div className="info-row">
              <label>Current Role:</label>
              <span className={`role-badge role-${user.role}`}>{user.role}</span>
            </div>
            <div className="info-row">
              <label>Database:</label>
              <span>energise</span>
            </div>
            <div className="info-row">
              <label>Server:</label>
              <span>localhost:6001</span>
            </div>
          </div>
        </div>

        <div className="settings-card">
          <div className="card-header">
            <h3>Phân quyền</h3>
          </div>
          <div className="card-body">
            <p className="card-description">Chọn role để xác định quyền truy cập của bạn</p>
            
            <div className="roles-grid">
              {roles.map(role => (
                <div 
                  key={role.value} 
                  className={`role-option ${selectedRole === role.value ? 'selected' : ''}`}
                  onClick={() => setSelectedRole(role.value)}
                  style={{ borderColor: selectedRole === role.value ? role.color : '#ddd' }}
                >
                  <div className="role-radio">
                    <input 
                      type="radio" 
                      name="role" 
                      value={role.value}
                      checked={selectedRole === role.value}
                      onChange={(e) => setSelectedRole(e.target.value)}
                    />
                  </div>
                  <div className="role-details">
                    <h4 style={{ color: role.color }}>{role.label}</h4>
                    <p>{role.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <button className="btn-primary" onClick={handleSave}>
              Lưu thay đổi
            </button>
          </div>
        </div>

        <div className="settings-card full-width">
          <div className="card-header">
            <h3>Bảng phân quyền</h3>
          </div>
          <div className="card-body">
            <table className="permissions-table">
              <thead>
                <tr>
                  <th>Chức năng</th>
                  <th>Viewer</th>
                  <th>Developer</th>
                  <th>Admin</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Xem danh sách bảng</td>
                  <td><span className="check">✓</span></td>
                  <td><span className="check">✓</span></td>
                  <td><span className="check">✓</span></td>
                </tr>
                <tr>
                  <td>Xem dữ liệu bảng</td>
                  <td><span className="check">✓</span></td>
                  <td><span className="check">✓</span></td>
                  <td><span className="check">✓</span></td>
                </tr>
                <tr>
                  <td>Thực thi SQL query</td>
                  <td><span className="cross">✗</span></td>
                  <td><span className="check">✓</span></td>
                  <td><span className="check">✓</span></td>
                </tr>
                <tr>
                  <td>Tạo JOIN phức tạp</td>
                  <td><span className="cross">✗</span></td>
                  <td><span className="check">✓</span></td>
                  <td><span className="check">✓</span></td>
                </tr>
                <tr>
                  <td>Lưu kết quả vào file</td>
                  <td><span className="cross">✗</span></td>
                  <td><span className="check">✓</span></td>
                  <td><span className="check">✓</span></td>
                </tr>
                <tr>
                  <td>Quản lý database</td>
                  <td><span className="cross">✗</span></td>
                  <td><span className="cross">✗</span></td>
                  <td><span className="check">✓</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
