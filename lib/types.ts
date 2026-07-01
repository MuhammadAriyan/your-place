// Core data types for Rentathing MVP

export type UserRole = 'customer' | 'owner' | 'admin';
export type PropertyStatus = 'active' | 'inactive' | 'archived';
export type SlotStatus = 'available' | 'booked' | 'blocked';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface User {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Property {
  id: string;
  owner_id: string;
  name: string;
  location: string;
  description: string;
  photos: string[]; // Supabase storage URLs
  amenities: string[];
  price_per_slot: number; // in PKR
  status: PropertyStatus;
  created_at: string;
  updated_at: string;
}

export interface Slot {
  id: string;
  property_id: string;
  date: string; // YYYY-MM-DD
  time_start: string; // HH:mm
  time_end: string; // HH:mm
  status: SlotStatus;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  customer_id: string;
  property_id: string;
  slot_id: string;
  amount: number; // in PKR, before commission
  commission: number; // 10% of amount
  status: BookingStatus;
  payment_status: PaymentStatus;
  payment_reference: string | null; // EasyPaisa/JazzCash reference
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}
