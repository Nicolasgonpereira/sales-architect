import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreateOrderUseCase, GetOrdersUseCase, UpdateOrderStatusUseCase } from '../../application/useCases/OrderUseCases';
import { Order } from '../../domain/entities/Order';
import { db } from '../../infrastructure/database/sqlite';
import { SqliteOrderRepository } from '../../infrastructure/repositories/SqliteOrderRepository';

const orderRepo = new SqliteOrderRepository(db);
const getOrdersUseCase = new GetOrdersUseCase(orderRepo);
const createOrderUseCase = new CreateOrderUseCase(orderRepo);
const updateOrderStatusUseCase = new UpdateOrderStatusUseCase(orderRepo);

export const useOrders = () => {
  return useQuery({
    queryKey: ['orders'],
    queryFn: () => getOrdersUseCase.execute(),
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (order: Order) => createOrderUseCase.execute(order),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateOrderStatusUseCase.execute(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
};
