export interface CheckoutPayload {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  superheroe_id: number | null;
  hero_name: string;
  unit_price: number;
  quantity: number;
  total: number;
}

export interface Order {
  id: number;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  payment_method: string;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: string;
  created_at: string;
  items: OrderItem[];
}

export interface CheckoutResponse {
  message: string;
  order: Order;
}
