import type {
  Category,
  InventoryItemType,
  MenuItem,
  MenuItemIngredient,
  MenuItemStatus,
  Order,
  OrderItem,
  OrderStage,
  PlacedByType,
  Tenant,
  Unit,
  User,
  UserRole,
} from '../../models';

// ── Health & Context ─────────────────────────────────────────────────────────────────────

export interface HealthResponse {
  status: 'ok';
  commit: string | null;
}

export interface DatabaseHealthResponse {
  status: 'ok';
  database: 'up';
}

export type TenantSummary = Pick<Tenant, 'id' | 'slug' | 'name' | 'isDemo'>;

export type ContextActor = Pick<User, 'id' | 'name' | 'role'>;

export interface RequestContextResponse {
  tenant: TenantSummary;
  branchId: string | null;
  actor: ContextActor | null;
}

// ── Catalog & Menu ───────────────────────────────────────────────────────────────────────

export interface CustomerMenuQuery {
  categoryId?: string;
  search?: string;
}

export type CustomerCategory = Pick<Category, 'id' | 'name' | 'position'>;

export interface CustomerMenuItem extends Pick<
  MenuItem,
  'id' | 'categoryId' | 'name' | 'description' | 'price'
> {
  available: boolean;
}

export interface CustomerMenuResponse {
  categories: CustomerCategory[];
  items: CustomerMenuItem[];
}

export interface CreateCategoryRequest {
  name: string;
  position?: number;
}

export interface UpdateCategoryRequest {
  name?: string;
  position?: number;
  isActive?: boolean;
}

export interface ListMenuItemsQuery {
  status?: MenuItemStatus;
  categoryId?: string;
  search?: string;
}

export interface MenuItemSummary extends Omit<MenuItem, 'ingredients'> {
  updatedAt: string;
}

export interface MenuItemIngredientDetail extends MenuItemIngredient {
  inventoryItemName: string;
}

export interface MenuItemDetail extends MenuItemSummary {
  ingredients: MenuItemIngredientDetail[];
}

export interface CreateMenuItemRequest {
  categoryId: string;
  branchId?: string | null;
  name: string;
  description?: string | null;
  price: string;
  ingredients?: MenuItemIngredient[];
}

export interface UpdateMenuItemRequest {
  categoryId?: string;
  branchId?: string | null;
  name?: string;
  description?: string | null;
  price?: string;
  ingredients?: MenuItemIngredient[];
}

// ── Orders & Tracking ────────────────────────────────────────────────────────────────────

export interface OrderLineInput {
  menuItemId: string;
  quantity: number;
}

export interface PlaceOrderRequest {
  items: OrderLineInput[];
  note?: string;
}

export interface PlacedByInfo {
  actorType: PlacedByType;
  actorId: string | null;
}

export interface OrderResponse extends Omit<Order, 'placedByType' | 'placedById' | 'history'> {
  status: string;
  placedBy: PlacedByInfo;
}

export interface PlacedOrderResponse extends OrderResponse {
  trackingToken: string | null;
}

export interface ListOrdersQuery {
  scope?: 'active' | 'all';
  stageKey?: string;
  branchId?: string;
}

export interface OrderHistoryItem {
  action: 'PLACED' | 'ADVANCED' | 'CANCELED';
  fromStageKey: string | null;
  toStageKey: string | null;
  actorId: string | null;
  at: string;
}

export interface OrderDetailResponse extends OrderResponse {
  history: OrderHistoryItem[];
}

export type TrackedOrderItem = Pick<OrderItem, 'name' | 'quantity' | 'unitPrice' | 'lineTotal'>;

export type TrackedOrderStage = Pick<OrderStage, 'key' | 'label' | 'position' | 'cancellable'>;

export interface TrackedOrderResponse {
  stageKey: string;
  status: string;
  canceledAt: string | null;
  total: string;
  note: string | null;
  items: TrackedOrderItem[];
  stages: TrackedOrderStage[];
  createdAt: string;
  updatedAt: string;
}

// ── Inventory, Waste & Reconciliation ────────────────────────────────────────────────────

export type StockStatus =
  'negative' | 'critical' | 'out-of-stock' | 'low-stock' | 'in-stock' | 'derived';

export interface ListStockQuery {
  status?: StockStatus;
  type?: InventoryItemType;
}

export interface StockComponent {
  inventoryItemId: string;
  name: string;
  quantityPerUnit: string;
  unit: Unit;
}

export interface StockItem {
  inventoryItemId: string;
  name: string;
  type: InventoryItemType;
  unit: Unit;
  status: StockStatus;
  currentStock: string | null;
  expectedStock: string | null;
  lowStockThreshold: string | null;
  avgUnitCost: string | null;
  standardUnitCost: string | null;
  lastCountedAt: string | null;
  derivedStock: string | null;
  limitingItemId: string | null;
  components: StockComponent[];
}

export interface StockItemDetail extends StockItem {
  lastCountQuantity: string | null;
  changeSinceLastCount: string | null;
}

export interface RestockRequest {
  quantity: string;
  unit?: Unit;
  unitCost?: string;
  note?: string;
}

export interface RestockResult {
  transactionId: string;
  inventoryItemId: string;
  quantityDelta: string;
  unitCost: string | null;
  stockAfter: string;
  avgUnitCost: string | null;
}

export interface LogWasteRequest {
  inventoryItemId: string;
  quantity: string;
  unit: Unit;
  reason: string;
}

export interface WasteEntryResult {
  id: string;
  branchId: string;
  inventoryItemId: string;
  quantity: string;
  unit: Unit;
  reason: string;
  transactionId: string;
  actorId: string;
  createdAt: string;
  quantityDelta: string;
  stockAfter: string;
  negative: boolean;
}

export interface CountLineInput {
  inventoryItemId: string;
  quantity: string;
  unit: Unit;
}

export interface CreateReconciliationRequest {
  counts: CountLineInput[];
  note?: string;
}

export interface ReconciliationEntryResult {
  id: string;
  inventoryItemId: string;
  countedQuantity: string;
  expectedQuantity: string;
  gap: string;
  flagged: boolean;
  adjustmentTransactionId: string | null;
  snapshotId: string;
  stockAfter: string;
}

export interface ReconciliationResult {
  branchId: string;
  actorId: string;
  note: string | null;
  createdAt: string;
  entries: ReconciliationEntryResult[];
}

// ── Reports ──────────────────────────────────────────────────────────────────────────────

export interface KpisQuery {
  date?: string;
}

export interface DateRangeQuery {
  from: string;
  to: string;
}

export interface DayFigures {
  date: string;
  revenue: string;
  orderCount: number;
  wasteCost: string;
  uncostedWasteRows: number;
}

export interface KpisReport extends DayFigures {
  timezone: string;
  branchId: string | null;
  lowStockCount: number;
}

export interface DailyReport {
  from: string;
  to: string;
  timezone: string;
  branchId: string | null;
  days: DayFigures[];
  totals: DayFigures;
}

export type AnomalyKind = 'OVER_DEDUCTED' | 'UNDER_DEDUCTED' | 'NOT_IN_RECIPE' | 'NOT_DEDUCTED';

export interface DeductionAnomaly {
  orderId: string;
  deliveredAt: string;
  inventoryItemId: string;
  itemName: string;
  kind: AnomalyKind;
  expectedQuantity: string;
  actualQuantity: string;
  unit: Unit;
  reason: string;
}

export interface UncheckedOrder {
  orderId: string;
  deliveredAt: string;
  reason: string;
}

export interface AnomaliesReport {
  from: string;
  to: string;
  branchId: string | null;
  checkedOrders: number;
  anomalies: DeductionAnomaly[];
  unchecked: UncheckedOrder[];
}

// ── Staff ────────────────────────────────────────────────────────────────────────────────

export type StaffStatus = 'ACTIVE' | 'INACTIVE';

export interface StaffMember extends User {
  updatedAt: string;
}

export interface ListStaffQuery {
  status?: StaffStatus;
  role?: UserRole;
  branchId?: string;
}

export interface CreateStaffMemberRequest {
  name: string;
  email?: string | null;
  password: string;
  role: UserRole;
  branchId?: string | null;
}

export interface UpdateStaffMemberRequest {
  name?: string;
  email?: string | null;
  role?: UserRole;
  branchId?: string | null;
  isActive?: boolean;
}
