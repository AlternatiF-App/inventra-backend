/**
 * User role enumeration
 */
export enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  WAREHOUSE_STAFF = 'warehouse_staff'
}

/**
 * Product status enumeration
 */
export enum ProductStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DISCONTINUED = 'discontinued'
}

/**
 * Transaction type enumeration
 */
export enum TransactionType {
  STOCK_IN = 'stock_in',
  STOCK_OUT = 'stock_out',
  TRANSFER = 'transfer',
  ADJUSTMENT = 'adjustment'
}

/**
 * Transaction status enumeration
 */
export enum TransactionStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

/**
 * Reservation status enumeration
 */
export enum ReservationStatus {
  ACTIVE = 'active',
  CONSUMED = 'consumed',
  RELEASED = 'released',
  EXPIRED = 'expired'
}

/**
 * Activity action enumeration
 */
export enum ActivityAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LOGIN = 'login',
  LOGOUT = 'logout',
  STOCK_IN = 'stock_in',
  STOCK_OUT = 'stock_out',
  TRANSFER = 'transfer',
  ADJUSTMENT = 'adjustment'
}
