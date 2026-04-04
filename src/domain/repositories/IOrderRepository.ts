import { Order } from '../entities/Order';

export interface IOrderRepository {
  getAll(): Promise<Order[]>;
  getById(id: string): Promise<Order | null>;
  save(order: Order): Promise<void>;
  updateStatus(id: string, status: string): Promise<void>;
}
