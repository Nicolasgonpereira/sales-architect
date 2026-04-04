import { Order, OrderItem } from '../../domain/entities/Order';
import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { SQLiteDatabase } from '../database/sqlite';

export class SqliteOrderRepository implements IOrderRepository {
  constructor(private db: SQLiteDatabase) { }

  async getAll(): Promise<Order[]> {
    const { rows } = await this.db.executeSql('SELECT * FROM orders ORDER BY `date` DESC');
    const orders = rows as Order[];

    for (const order of orders) {
      const { rows: itemRows } = await this.db.executeSql('SELECT * FROM order_items WHERE orderId = ?', [order.id]);
      order.items = itemRows as OrderItem[];
    }

    return orders;
  }

  async getById(id: string): Promise<Order | null> {
    const { rows } = await this.db.executeSql('SELECT * FROM orders WHERE id = ?', [id]);
    if (rows.length === 0) return null;

    const order = rows[0] as Order;
    const { rows: itemRows } = await this.db.executeSql('SELECT * FROM order_items WHERE orderId = ?', [id]);
    order.items = itemRows as OrderItem[];

    return order;
  }

  async save(order: Order): Promise<void> {
    const existing = await this.getById(order.id);

    if (existing) {
      await this.db.executeSql(
        'UPDATE orders SET `total` = ?, status = ?, `date` = ? WHERE id = ?',
        [order.total, order.status, order.date, order.id]
      );
      await this.db.executeSql('DELETE FROM order_items WHERE orderId = ?', [order.id]);
    } else {
      await this.db.executeSql(
        'INSERT INTO orders (id, `total`, status, `date`) VALUES (?, ?, ?, ?)',
        [order.id, order.total, order.status, order.date]
      );
    }

    if (order.items && order.items.length > 0) {
      for (const item of order.items) {
        await this.db.executeSql(
          'INSERT INTO order_items (id, orderId, productId, quantity, price) VALUES (?, ?, ?, ?, ?)',
          [item.id, order.id, item.productId, item.quantity, item.price]
        );
      }
    }
  }

  async updateStatus(id: string, status: string): Promise<void> {
    await this.db.executeSql('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  }
}
