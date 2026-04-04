import { IProductRepository } from '../../domain/repositories/IProductRepository';
import { Product } from '../../domain/entities/Product';
import { SQLiteDatabase } from '../database/sqlite';

export class SqliteProductRepository implements IProductRepository {
  constructor(private db: SQLiteDatabase) {}

  async getAll(): Promise<Product[]> {
    const { rows } = await this.db.executeSql('SELECT * FROM products');
    return rows as Product[];
  }

  async getById(id: string): Promise<Product | null> {
    const { rows } = await this.db.executeSql('SELECT * FROM products WHERE id = ?', [id]);
    return rows.length > 0 ? (rows[0] as Product) : null;
  }

  async save(product: Product): Promise<void> {
    const existing = await this.getById(product.id);
    if (existing) {
      await this.db.executeSql(
        'UPDATE products SET name = ?, price = ?, imageUrl = ? WHERE id = ?',
        [product.name, product.price, product.imageUrl || '', product.id]
      );
    } else {
      await this.db.executeSql(
        'INSERT INTO products (id, name, price, imageUrl, createdAt) VALUES (?, ?, ?, ?, ?)',
        [product.id, product.name, product.price, product.imageUrl || '', new Date().toISOString()]
      );
    }
  }
}
