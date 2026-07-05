export interface Product {
  id: number;
  category: string;
  zhName: string;
  enName: string;
  price: number;
  imgSrc?: string;
  thumbs?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  size: string;
  color: string;
}

export interface Look {
  id: string;
  type: 'on' | 'off';
  badge: string;
  title: string;
  descriptionZh: string;
  descriptionEn: string;
  imgSrc?: string;
  productId: number;
}

export type Section = 'home' | 'shop' | 'product-detail' | 'cart' | 'checkout' | 'about' | 'policy' | 'account';

export interface User {
  name: string;
  email: string;
}
