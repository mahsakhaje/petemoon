export type UserRole = 'admin' | 'provider' | 'user';

export interface User {
  id: string;
  phone: string;
  name?: string;
  isAdmin: boolean;
  createdAt: string;
}

export interface Provider {
  id: string;
  userId: string;
  name: string;
  type: string;
  phone: string;
  address: string;
  isApproved: boolean;
  isActive: boolean;
  createdAt: string;
  user?: User;
}

export interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration: number;
  providerId: string;
  isActive: boolean;
  provider?: Provider;
}

export interface Booking {
  id: string;
  userId: string;
  serviceId: string;
  providerId: string;
  scheduledAt: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
  createdAt: string;
  user?: User;
  service?: Service;
  provider?: Provider;
}

export interface Order {
  id: string;
  userId: string;
  bookingId?: string;
  totalAmount: number;
  status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  createdAt: string;
  user?: User;
  booking?: Booking;
}

export interface AdminStats {
  totalProviders: number;
  pendingProviders: number;
  totalUsers: number;
  totalBookings: number;
  totalOrders: number;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiError {
  message: string;
  statusCode?: number;
}
