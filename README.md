# Database Query Builder

Ứng dụng Query Builder với phân quyền theo role (Viewer, Developer, Admin).

## Yêu cầu

- Node.js >= 14
- PostgreSQL đang chạy trên localhost:5432
- Database tên `energise` đã được tạo

## Cài đặt

### 1. Cài đặt dependencies

```bash
# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 2. Cấu hình Database

Đảm bảo PostgreSQL đang chạy và tạo database:

```bash
createdb energise
```

Hoặc trong psql:

```sql
CREATE DATABASE energise;
```

### 3. Tạo schema và sample data

```bash
cd server
node create-schema-energies.js
```

Script này sẽ:
- Tạo schema `energies` trong database `energise`
- Tạo 3 tables: `users`, `orders`, `products`
- Insert sample data vào các tables

### 4. Cấu hình môi trường

File `server/.env` đã được cấu hình sẵn:
```
DB_TYPE=pg
DB_HOST=localhost
DB_USER=default
DB_PASSWORD=secret
DB_NAME=energise
DB_SCHEMA=energies
DB_PORT=5432
```

Cập nhật thông tin kết nối nếu cần.

## Khởi động

### Terminal 1 - Server

```bash
cd server
node index.js
```

Server sẽ chạy tại: http://localhost:6001

### Terminal 2 - Client

```bash
cd client
npm start
```

Client sẽ chạy tại: http://localhost:3000

## Tài khoản demo

- **Viewer**: `viewer` / `viewer123`
  - Chỉ xem reports đã lưu
  
- **Developer**: `developer` / `dev123`
  - Xem tables, tạo query, execute SQL
  
- **Admin**: `admin` / `admin123`
  - Toàn quyền

## Tính năng

### Admin/Developer
- Xem danh sách tables trong sidebar
- Kéo thả tables vào query builder
- Tạo JOIN (INNER, LEFT, RIGHT, FULL OUTER)
- Tạo filters động
- Viết SQL query tùy chỉnh
- Execute query và xem kết quả
- Kết quả tự động lưu vào `server/reports/`

### Viewer
- Xem danh sách reports đã lưu trong sidebar
- Click vào report để xem chi tiết
- Không thể tạo query mới

## Cấu trúc

```
.
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── App.js
│   │   └── App.css
│   └── package.json
│
├── server/                # Node.js backend
│   ├── db.js             # Database connection
│   ├── index.js          # Express server
│   ├── .env              # Environment variables
│   ├── reports/          # Saved query results
│   └── package.json
│
└── README.md
```

## Troubleshooting

### Database connection timeout

Kiểm tra:
1. PostgreSQL có đang chạy không: `pg_isready`
2. Database `energise` đã được tạo chưa
3. Schema `energies` đã được tạo chưa: chạy `node create-schema-energies.js`
4. Thông tin đăng nhập trong `server/.env` có đúng không

### Sidebar không hiển thị tables

1. Đảm bảo server đang chạy
2. Kiểm tra console browser để xem lỗi
3. Chạy lại `node create-schema-energies.js` để tạo schema và tables
4. Kiểm tra API: `curl http://localhost:6001/api/tables`

### CORS errors

Đảm bảo server đang chạy trên port 6001 và client trên port 3000.

### Schema không tồn tại

Nếu gặp lỗi "schema does not exist", chạy:
```bash
cd server
node create-schema-energies.js
```
