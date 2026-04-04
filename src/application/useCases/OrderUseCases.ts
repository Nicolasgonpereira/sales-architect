import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { Order } from '../../domain/entities/Order';

export class GetOrdersUseCase {
  constructor(private orderRepo: IOrderRepository) {}
  async execute(): Promise<Order[]> {
    return this.orderRepo.getAll();
  }
}

export class CreateOrderUseCase {
  constructor(private orderRepo: IOrderRepository) {}
  async execute(order: Order): Promise<void> {
    if (!order.items || order.items.length === 0) {
      throw new Error('Order must have at least one item');
    }
    return this.orderRepo.save(order);
  }
}

export class UpdateOrderStatusUseCase {
  constructor(private orderRepo: IOrderRepository) {}
  async execute(id: string, status: string): Promise<void> {
    return this.orderRepo.updateStatus(id, status);
  }
}
