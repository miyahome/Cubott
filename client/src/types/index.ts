export type UserRole = 'admin' | 'operator' | 'technician' | 'manufacturer' | 'manufacturer_warehouse' | 'supervisor';

export type RequestType = 'oil_change' | 'breakdown' | 'warranty_claim' | 'other';

export type RequestStatus = 'pending' | 'approved' | 'assigned' | 'in_progress' | 'awaiting_parts' | 'completed' | 'cancelled';

export type Priority = 'normal' | 'high' | 'urgent';

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  tenantId: string;
}

export interface DashboardStats {
  totalRequests: number;
  pendingRequests: number;
  inProgressRequests: number;
  completedRequests: number;
  totalParts: number;
  lowStockCount: number;
  partsUsedMonth: number;
  stockValue: number;
}

export interface ServiceRequestWithDetails {
  id: string;
  ticketNumber: string;
  customerName: string;
  customerPhone: string;
  chassisNumber: string;
  type: RequestType;
  status: RequestStatus;
  priority: Priority;
  description: string;
  currentLocation: string;
  assignedTechnicianName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItemWithStatus {
  id: string;
  partCode: string;
  partName: string;
  category: string;
  currentStock: number;
  minStock: number;
  unitPrice: number;
  supplier: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}
