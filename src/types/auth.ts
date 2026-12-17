import type { Role, PaymentState, PaymentMethod } from "./common";

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: Role;
  isActive: boolean;
  // NOTE: never a `password` field — see backend BK-32.
}

export interface AuthResponse {
  /** null while the email still has to be confirmed with a code */
  token: string | null;
  user: User;
  verificationRequired?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
}

export interface CreateUserRequest extends RegisterRequest {
  role: Role;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export interface UserStatusRequest {
  isActive: boolean;
}

export interface Payment {
  id: number;
  orderId: number;
  status: PaymentState;
  method: PaymentMethod;
}

export interface PaymentRequest {
  orderId: number;
  method: PaymentMethod;
  /** Real backend only: mock gateway outcome (honored when the backend allows it). */
  simulateOutcome?: "SUCCESS" | "FAILED";
}
