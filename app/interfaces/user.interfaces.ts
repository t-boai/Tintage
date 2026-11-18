export interface AddressData {
  id?: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  fullAddress?: string;
  lat?: number;
  lng?: number;
  isDefault?: boolean;
}

export interface ShopLocationData {
  province: string;
  district: string;
  ward: string;
  street: string;
  fullAddress?: string;
}

//  thông tin User trả về từ API
export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  avatar?: string;
  slug?: string;
  isActive?: boolean;
  isEmailVerified?: boolean;
  isVerifiedSeller?: boolean;
  sellerRole?: string;
  sellerRating?: number;
  address?: AddressData[];
  shopLocation?: ShopLocationData;
}

// cấu trúc  của API Đăng ký / Đăng nhập
export interface AuthResponse {
  accessToken: string;
  user: User;
  message: string;
}
