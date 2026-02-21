const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const db = require('./db');

// Cấu hình biến môi trường
dotenv.config();

const app = express();
const PORT = process.env.PORT || 6001;

// Middleware
app.use(cors()); // Cho phép Frontend gọi API (tránh lỗi CORS)
app.use(express.json()); // Cho phép đọc dữ liệu JSON từ body request

// --- MIDDLEWARE ---

// Middleware kiểm tra phân quyền (Mock)
// Header: x-role (viewer, developer, admin)
const checkPermission = (allowedRoles) => (req, res, next) => {
  const userRole = req.headers['x-role'] || 'viewer'; // Mặc định là viewer
  if (allowedRoles.includes(userRole)) {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Không có quyền truy cập' });
  }
};

// --- API ROUTES ---

// 1. API kiểm tra server hoạt động
app.get('/', (req, res) => {
  res.send('Server đang chạy trên port ' + PORT);
});

// 2. API lấy danh sách tất cả các tên bảng trong database
app.get('/api/tables', async (req, res) => {
  try {
    const tables = await db.getTables();
    res.json({ success: true, tables: tables });
  } catch (error) {
    console.error('Lỗi lấy danh sách bảng:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// 3. API lấy dữ liệu từ một bảng cụ thể (Dynamic Route)
// Ví dụ gọi: GET http://localhost:6001/api/data/users
app.get('/api/data/:tableName', async (req, res) => {
  const { tableName } = req.params;

  try {
    // LƯU Ý QUAN TRỌNG: Sử dụng ?? để escape tên bảng, tránh SQL Injection
    const query = 'SELECT * FROM ??'; 
    const rows = await db.query(query, [tableName]);
    
    res.json({
      success: true,
      table: tableName,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error(`Lỗi khi lấy dữ liệu bảng ${tableName}:`, error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi truy vấn hoặc bảng không tồn tại' 
    });
  }
});

// 3.5. API lấy cấu trúc cột của một bảng
app.get('/api/columns/:tableName', async (req, res) => {
  const { tableName } = req.params;

  try {
    const dbType = process.env.DB_TYPE || 'mysql';
    const dbSchema = process.env.DB_SCHEMA || 'public';
    let columns = [];

    if (dbType === 'pg') {
      // PostgreSQL
      const result = await db.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_schema = $1 AND table_name = $2
        ORDER BY ordinal_position
      `, [dbSchema, tableName]);
      columns = result.map(col => ({
        name: col.column_name,
        type: col.data_type,
        nullable: col.is_nullable === 'YES'
      }));
    } else {
      // MySQL
      const result = await db.query('DESCRIBE ??', [tableName]);
      columns = result.map(col => ({
        name: col.Field,
        type: col.Type,
        nullable: col.Null === 'YES'
      }));
    }

    res.json({
      success: true,
      table: tableName,
      columns: columns
    });
  } catch (error) {
    console.error(`Lỗi lấy cấu trúc bảng ${tableName}:`, error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi truy vấn hoặc bảng không tồn tại' 
    });
  }
});

// 4. API thực thi câu lệnh SQL phức tạp (Dành cho Developer/Admin)
// Body: { sql: "SELECT * FROM users JOIN orders ..." }
app.post('/api/query', checkPermission(['developer', 'admin']), async (req, res) => {
  const { sql } = req.body;

  if (!sql) {
    return res.status(400).json({ success: false, message: 'Vui lòng cung cấp câu lệnh SQL' });
  }

  try {
    // Thực thi query
    const rows = await db.query(sql);

    // Lưu kết quả vào file JSON
    const reportDir = path.join(__dirname, 'reports');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir);
    }
    const fileName = `query_result_${Date.now()}.json`;
    const filePath = path.join(reportDir, fileName);
    
    fs.writeFileSync(filePath, JSON.stringify(rows, null, 2));

    res.json({
      success: true,
      count: rows.length,
      savedToFile: fileName,
      data: rows
    });
  } catch (error) {
    console.error('Lỗi thực thi SQL:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// 5. API lấy danh sách reports đã lưu (Dành cho Viewer)
app.get('/api/reports', async (req, res) => {
  try {
    const reportDir = path.join(__dirname, 'reports');
    
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir);
      return res.json({ success: true, reports: [] });
    }

    const files = fs.readdirSync(reportDir)
      .filter(file => file.endsWith('.json'))
      .sort((a, b) => {
        const timeA = parseInt(a.match(/\d+/)?.[0] || 0);
        const timeB = parseInt(b.match(/\d+/)?.[0] || 0);
        return timeB - timeA; // Newest first
      });

    res.json({ success: true, reports: files });
  } catch (error) {
    console.error('Lỗi lấy danh sách reports:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// 6. API xem nội dung một report cụ thể (Dành cho Viewer)
app.get('/api/reports/:fileName', async (req, res) => {
  try {
    const { fileName } = req.params;
    const reportDir = path.join(__dirname, 'reports');
    const filePath = path.join(reportDir, fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Report không tồn tại' });
    }

    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    
    res.json({
      success: true,
      fileName: fileName,
      count: data.length,
      data: data
    });
  } catch (error) {
    console.error('Lỗi đọc report:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// Khởi động server
app.listen(PORT, () => {
  console.log(`Server đang chạy tại: http://localhost:${PORT}`);
});
