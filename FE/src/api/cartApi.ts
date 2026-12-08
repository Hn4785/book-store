import { http } from "./http";
import type { AddCartItemPayload, Cart, CartItem, UpdateCartItemPayload } from "../types/cart";

export const cartApi = {
  get: () => http.get<Cart>("cart/"),
  add: (payload: AddCartItemPayload) => http.post<Cart>("cart/items/", payload),
  update: (itemId: number, payload: UpdateCartItemPayload) =>
    http.patch<CartItem>(`cart/items/${itemId}/`, payload),
  remove: (itemId: number) => http.delete<void>(`cart/items/${itemId}/remove/`),
};