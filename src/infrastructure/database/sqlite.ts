import * as SQLite from 'expo-sqlite';

export interface SQLiteDatabase {
  executeSql(sql: string, params?: any[]): Promise<{ rows: any[] }>;
}

class Database implements SQLiteDatabase {
  private initialized = false;
  private db: SQLite.SQLiteDatabase | null = null;

  constructor() { }

  async executeSql(sql: string, params: any[] = []): Promise<{ rows: any[] }> {
    if (!this.db) {
      this.db = await SQLite.openDatabaseAsync('appdb.db');
    }

    try {
      const upperSql = sql.trim().toUpperCase();
      if (upperSql.startsWith('SELECT') || upperSql.startsWith('PRAGMA')) {
        const rows = await this.db.getAllAsync(sql, params);
        return { rows: rows as any[] };
      } else {
        await this.db.runAsync(sql, params);
        return { rows: [] };
      }
    } catch (error) {
      console.error('SQL Error:', sql, params, error);
      throw error;
    }
  }

  async init() {
    if (this.initialized) return;

    if (!this.db) {
      this.db = await SQLite.openDatabaseAsync('appdb.db');
    }

    await this.executeSql(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT,
        price REAL,
        imageUrl TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const tableInfo = await this.executeSql('PRAGMA table_info(products)');
    const hasCreatedAt = tableInfo.rows.some((col: any) => col.name === 'createdAt');

    if (!hasCreatedAt) {
      await this.executeSql('ALTER TABLE products ADD COLUMN createdAt TEXT');
    }

    await this.executeSql(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        \`total\` REAL,
        status TEXT,
        \`date\` TEXT
      )
    `);

    await this.executeSql(`
      CREATE TABLE IF NOT EXISTS order_items (
        id TEXT PRIMARY KEY,
        orderId TEXT,
        productId TEXT,
        quantity INTEGER,
        price REAL
      )
    `);

    this.initialized = true;
  }
}

export const db = new Database();
