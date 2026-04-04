import { IProductRepository } from '../../domain/repositories/IProductRepository';
import { Product } from '../../domain/entities/Product';

export class GetProductsUseCase {
  constructor(private productRepo: IProductRepository) {}
  async execute(): Promise<Product[]> {
    return this.productRepo.getAll();
  }
}

export class CreateProductUseCase {
  constructor(private productRepo: IProductRepository) {}
  async execute(product: Product): Promise<void> {
    if (!product.name || product.price < 0) {
      throw new Error('Invalid product data');
    }
    return this.productRepo.save(product);
  }
}
