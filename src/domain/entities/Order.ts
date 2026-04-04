export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  total: number;
  status: 'delivered' | 'cancelled';
  date: string;
  items?: OrderItem[];
}
