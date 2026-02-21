const db = require('./db');

async function createSampleData() {
  try {
    console.log('🔧 Creating sample tables...');

    // Create users table
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        role VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Created users table');

    // Create orders table
    await db.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        product_name VARCHAR(200),
        amount DECIMAL(10, 2),
        status VARCHAR(50),
        order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Created orders table');

    // Create products table
    await db.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        category VARCHAR(100),
        price DECIMAL(10, 2),
        stock INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Created products table');

    // Insert sample users
    await db.query(`
      INSERT INTO users (username, email, role) VALUES
      ('john_doe', 'john@example.com', 'admin'),
      ('jane_smith', 'jane@example.com', 'developer'),
      ('bob_wilson', 'bob@example.com', 'viewer')
      ON CONFLICT DO NOTHING
    `);
    console.log('✅ Inserted sample users');

    // Insert sample products
    await db.query(`
      INSERT INTO products (name, category, price, stock) VALUES
      ('Laptop', 'Electronics', 999.99, 50),
      ('Mouse', 'Electronics', 29.99, 200),
      ('Keyboard', 'Electronics', 79.99, 150),
      ('Monitor', 'Electronics', 299.99, 75),
      ('Desk Chair', 'Furniture', 199.99, 30)
      ON CONFLICT DO NOTHING
    `);
    console.log('✅ Inserted sample products');

    // Insert sample orders
    await db.query(`
      INSERT INTO orders (user_id, product_name, amount, status) VALUES
      (1, 'Laptop', 999.99, 'completed'),
      (1, 'Mouse', 29.99, 'completed'),
      (2, 'Keyboard', 79.99, 'pending'),
      (3, 'Monitor', 299.99, 'completed')
      ON CONFLICT DO NOTHING
    `);
    console.log('✅ Inserted sample orders');

    // Verify tables
    const tables = await db.getTables();
    console.log('\n📊 Tables in database:', tables);

    console.log('\n✅ Sample data created successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating sample data:', err.message);
    process.exit(1);
  }
}

// Wait for DB connection
setTimeout(createSampleData, 2000);
