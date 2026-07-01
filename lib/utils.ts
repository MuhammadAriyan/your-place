import { ApiResponse } from './types';

export function successResponse<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
  };
}

export function errorResponse(error: string, code?: string): ApiResponse<null> {
  return {
    success: false,
    error,
    code,
  };
}

export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export function validatePhone(phone: string): boolean {
  // Pakistani phone numbers: +923001234567 or 03001234567
  const re = /^(\+92|0)3[0-9]{9}$/;
  return re.test(phone.replace(/\s/g, ''));
}

export function validatePrice(price: number): boolean {
  return price > 0 && Number.isFinite(price);
}

export function calculateCommission(amount: number): number {
  return Math.round(amount * 0.1 * 100) / 100; // 10% commission, rounded to 2 decimals
}
