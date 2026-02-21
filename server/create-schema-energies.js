const db = require('./db');

async function createSchemaAndData() {
  try {
    const dbSchema = process.env.DB_SCHEMA || 'energies';
    
    console.log(`🔧 Creating schema: ${dbSchema}...`);

    // Create schema if not exists
    await db.query(`CREATE SCHEMA IF NOT EXISTS ${dbSchema}`);
    console.log(`✅ Schema ${dbSchema} created/verified`);

    // Set search path to use the schema
    await db.query(`SET search_path TO ${dbSchema}`);
    console.log(`✅ Set search_path to ${dbSchema}`);

    console.log('🔧 Creating sample tables...');

    // Create users table
    await db.query(`
      CREATE TABLE IF NOT EXISTS ${dbSchema}.users (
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
      CREATE TABLE IF NOT EXISTS ${dbSchema}.orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES ${dbSchema}.users(id),
        product_name VARCHAR(200),
        amount DECIMAL(10, 2),
        status VARCHAR(50),
        order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Created orders table');

    // Create products table
    await db.query(`
      CREATE TABLE IF NOT EXISTS ${dbSchema}.products (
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
      INSERT INTO ${dbSchema}.users (username, email, role) 
      SELECT 'john_doe', 'john@example.com', 'admin'
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.users WHERE username = 'john_doe')
    `);
    await db.query(`
      INSERT INTO ${dbSchema}.users (username, email, role) 
      SELECT 'jane_smith', 'jane@example.com', 'developer'
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.users WHERE username = 'jane_smith')
    `);
    await db.query(`
      INSERT INTO ${dbSchema}.users (username, email, role) 
      SELECT 'bob_wilson', 'bob@example.com', 'viewer'
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.users WHERE username = 'bob_wilson')
    `);
    console.log('✅ Inserted sample users');

    // Insert sample products
    await db.query(`
      INSERT INTO ${dbSchema}.products (name, category, price, stock) 
      SELECT 'Laptop', 'Electronics', 999.99, 50
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.products WHERE name = 'Laptop')
    `);
    await db.query(`
      INSERT INTO ${dbSchema}.products (name, category, price, stock) 
      SELECT 'Mouse', 'Electronics', 29.99, 200
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.products WHERE name = 'Mouse')
    `);
    await db.query(`
      INSERT INTO ${dbSchema}.products (name, category, price, stock) 
      SELECT 'Keyboard', 'Electronics', 79.99, 150
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.products WHERE name = 'Keyboard')
    `);
    await db.query(`
      INSERT INTO ${dbSchema}.products (name, category, price, stock) 
      SELECT 'Monitor', 'Electronics', 299.99, 75
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.products WHERE name = 'Monitor')
    `);
    await db.query(`
      INSERT INTO ${dbSchema}.products (name, category, price, stock) 
      SELECT 'Desk Chair', 'Furniture', 199.99, 30
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.products WHERE name = 'Desk Chair')
    `);
    console.log('✅ Inserted sample products');

    // Insert sample orders
    await db.query(`
      INSERT INTO ${dbSchema}.orders (user_id, product_name, amount, status) 
      SELECT 1, 'Laptop', 999.99, 'completed'
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.orders WHERE user_id = 1 AND product_name = 'Laptop')
    `);
    await db.query(`
      INSERT INTO ${dbSchema}.orders (user_id, product_name, amount, status) 
      SELECT 1, 'Mouse', 29.99, 'completed'
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.orders WHERE user_id = 1 AND product_name = 'Mouse')
    `);
    await db.query(`
      INSERT INTO ${dbSchema}.orders (user_id, product_name, amount, status) 
      SELECT 2, 'Keyboard', 79.99, 'pending'
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.orders WHERE user_id = 2 AND product_name = 'Keyboard')
    `);
    await db.query(`
      INSERT INTO ${dbSchema}.orders (user_id, product_name, amount, status) 
      SELECT 3, 'Monitor', 299.99, 'completed'
      WHERE NOT EXISTS (SELECT 1 FROM ${dbSchema}.orders WHERE user_id = 3 AND product_name = 'Monitor')
    `);
    console.log('✅ Inserted sample orders');

    // Verify tables
    const tables = await db.getTables();
    console.log(`\n📊 Tables in schema ${dbSchema}:`, tables);

    console.log(`\n✅ Schema ${dbSchema} and sample data created successfully!`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating schema and data:', err.message);
    console.error(err);
    process.exit(1);
  }
}

// Wait for DB connection
setTimeout(createSchemaAndData, 2000);
