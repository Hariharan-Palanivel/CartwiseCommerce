const {database,samples} = require('./store')
async function seed() {
  const db = database()
  try {
    await db.run(`CREATE TABLE IF NOT EXISTS products (
      id INT UNSIGNED PRIMARY KEY, name VARCHAR(80) NOT NULL, category VARCHAR(40) NOT NULL,
      description VARCHAR(160) NOT NULL, cents INT UNSIGNED NOT NULL CHECK(cents > 0))`)
    await db.run(`CREATE TABLE IF NOT EXISTS orders (
      id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT, items JSON NOT NULL, total BIGINT UNSIGNED NOT NULL,
      status ENUM('Placed','Packed','Completed','Cancelled') NOT NULL,
      created TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`)
    for (const p of require('./products.json')) {
      await db.run('INSERT INTO products(id,name,category,description,cents) VALUES(?,?,?,?,?) ON DUPLICATE KEY UPDATE id=id',
        [p.id,p.name,p.category,p.description,p.cents])
    }
    if (!(await db.orders()).length) for (const order of samples()) await db.add(order)
  } finally { await db.close() }
}
seed().catch(() => {console.error('Seed failed. Check database access and schema.'); process.exitCode=1})
