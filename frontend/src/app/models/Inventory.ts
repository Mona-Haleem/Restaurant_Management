import type { Unit } from './MenuItem';

export type InventoryItemType = 'RAW' | 'READY' | 'MIXED';

export type InventoryTransactionType =
  'PURCHASE' | 'CONSUMPTION' | 'WASTE' | 'TRANSFER' | 'ADJUSTMENT';

export interface InventoryItemComponent {
  componentItemId: string;
  quantity: string;
  unit: Unit;
}

export interface InventoryItem {
  id: string;
  name: string;
  type: InventoryItemType;
  unit: Unit;
  standardUnitCost: string | null;
  isActive: boolean;
  components?: InventoryItemComponent[];
}

export interface BranchStock {
  branchId: string;
  inventoryItemId: string;
  currentStock: string;
  lowStockThreshold: string | null;
  avgUnitCost: string | null;
  updatedAt: string;
}

export interface InventoryTransaction {
  id: string;
  branchId: string;
  inventoryItemId: string;
  type: InventoryTransactionType;
  quantityDelta: string;
  unitCost: string | null;
  relatedOrderId: string | null;
  actorId: string;
  note: string | null;
  createdAt: string;
}

export interface InventorySnapshot {
  id: string;
  branchId: string;
  inventoryItemId: string;
  quantity: string;
  takenAt: string;
}

export interface WasteEntry {
  id: string;
  branchId: string;
  inventoryItemId: string;
  quantity: string;
  unit: Unit;
  reason: string;
  transactionId: string;
  actorId: string;
  createdAt: string;
}

export interface ReconciliationEntry {
  id: string;
  branchId: string;
  inventoryItemId: string;
  countedQuantity: string;
  expectedQuantity: string;
  gap: string;
  adjustmentTransactionId: string | null;
  snapshotId: string;
  actorId: string;
  note: string | null;
  createdAt: string;
}
