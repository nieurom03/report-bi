const mysql = require('mysql2');
const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const dbType = process.env.DB_TYPE || 'mysql';
const dbSchema = process.env.DB_SCHEMA || 'public';

let mysqlPool;
let pgPool;

if (dbType === 'mysql') {
  // Tạo kết nối pool để tái sử dụng và hiệu suất tốt hơn
  mysqlPool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000 // 10s timeout cho MySQL
  }).promise();
} else if (dbType === 'pg') {
  pgPool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
    connectionTimeoutMillis: 10000, // 10s timeout cho Postgres
    idleTimeoutMillis: 30000,
    max: 10,
    // Set search_path to use specific schema
    options: `-c search_path=${dbSchema}`
  });
}

console.log(`Đang kết nối đến database (${dbType}): ${process.env.DB_NAME}, schema: ${dbSchema}`);

// Kiểm tra kết nối ngay khi khởi động để debug lỗi
(async () => {
  try {
    if (dbType === 'mysql') {
      await mysqlPool.query('SELECT 1');
      console.log('✅ Kết nối MySQL thành công');
    } else if (dbType === 'pg') {
      const client = await pgPool.connect();
      console.log('✅ Kết nối PostgreSQL thành công');
      client.release();
    }
  } catch (err) {
    console.error('❌ Lỗi kết nối Database:', err.message);
  }
})();

const query = async (sql, params = []) => {
  if (dbType === 'mysql') {
    const [rows] = await mysqlPool.query(sql, params);
    return rows;
  } else if (dbType === 'pg') {
    // Xử lý thay thế ?? (identifier) cho Postgres vì pg không hỗ trợ ??
    let executedSql = sql;
    let executedParams = [...params];

    if (executedSql.includes('??')) {
      executedSql = executedSql.replace(/\?\?/g, () => {
        const val = executedParams.shift();
        return '"' + val.replace(/"/g, '""') + '"';
      });
    }

    // Chuyển đổi ? thành $1, $2... cho Postgres
    let paramIdx = 1;
    while (executedSql.includes('?')) {
      executedSql = executedSql.replace('?', '$' + paramIdx++);
    }

    const res = await pgPool.query(executedSql, executedParams);
    return res.rows;
  }
};

const getTables = async () => {
  const dbSchema = process.env.DB_SCHEMA || 'public';
  
  if (dbType === 'mysql') {
    const [rows] = await mysqlPool.query('SHOW TABLES');
    return rows.map(row => Object.values(row)[0]);
  } else if (dbType === 'pg') {
    const sql = "SELECT table_name FROM information_schema.tables WHERE table_schema = $1 ORDER BY table_name";
    const res = await pgPool.query(sql, [dbSchema]);
    return res.rows.map(row => row.table_name);
  }
};

module.exports = {
  query,
  getTables
};
