import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreateProductUseCase, GetProductsUseCase } from '../../application/useCases/ProductUseCases';
import { Product } from '../../domain/entities/Product';
import { db } from '../../infrastructure/database/sqlite';
import { SqliteProductRepository } from '../../infrastructure/repositories/SqliteProductRepository';

const productRepo = new SqliteProductRepository(db);
const getProductsUseCase = new GetProductsUseCase(productRepo);
const createProductUseCase = new CreateProductUseCase(productRepo);

export const useProducts = () => {
  return useQuery({
    queryKey: ['products'],
    queryFn: () => getProductsUseCase.execute(),
  });
};

export const useSaveProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (product: Product) => createProductUseCase.execute(product),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};
