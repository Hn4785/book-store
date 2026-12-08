export interface CartItem {
  id: number;
  book: number;
  book_title: string;
  book_author: string;
  book_price: string;
  book_stock: number;
  quantity: number;
  subtotal: string;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total_quantity: number;
  total_price: string;
  created_at: string;
  updated_at: string;
}

export interface AddCartItemPayload {
  book_id: number;
  quantity: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
}