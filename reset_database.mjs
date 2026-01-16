import mysql from 'mysql2/promise';

async function resetDatabase() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  try {
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    
    const tables = [
      'audit_logs', 'currency_settings', 'leave_requests', 'attendance', 
      'employees', 'shifts', 'payments', 'order_item_modifiers', 'order_items', 
      'orders', 'modifiers', 'menu_item_variants', 'menu_items', 'categories', 
      'tables', 'areas', 'branches', 'users', 'restaurants', '__drizzle_migrations'
    ];
    
    for (const table of tables) {
      await conn.query(`DROP TABLE IF EXISTS ${table}`);
      console.log(`✓ Dropped: ${table}`);
    }
    
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('\n✅ Database reset complete');
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await conn.end();
  }
}

resetDatabase();
