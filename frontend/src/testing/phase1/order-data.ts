// Independent wire data. Guest projections deliberately omit staff-only fields.
import { IDS, NOW, TRACKING_TOKEN, workflow } from './fixtures';
import { CUSTOMER_ITEMS } from './customer-data';

export const OTHER_ORDER_ID = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
export const OTHER_TRACKING_TOKEN = 'b'.repeat(43);
export type OrderWorkflow = ReturnType<typeof workflow>;
export interface OrderView {
  id: string;
  branchId: string;
  stageKey: string;
  status: string;
  canceledAt: string | null;
  placedBy: { actorType: 'GUEST' | 'STAFF' | 'CUSTOMER'; actorId: string | null };
  total: string;
  note: string | null;
  items: {
    id: string;
    menuItemId: string;
    name: string;
    unitPrice: string;
    quantity: number;
    lineTotal: string;
  }[];
  createdAt: string;
  updatedAt: string;
}
export function orderView(overrides: Partial<OrderView> = {}): OrderView {
  return {
    id: IDS.order,
    branchId: IDS.branch,
    stageKey: 'pending',
    status: 'pending',
    canceledAt: null,
    placedBy: { actorType: 'GUEST', actorId: null },
    total: '58.25',
    note: 'No onions',
    createdAt: NOW,
    updatedAt: NOW,
    items: [
      {
        id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
        menuItemId: CUSTOMER_ITEMS.burger,
        name: 'Classic Burger',
        unitPrice: '25.50',
        quantity: 2,
        lineTotal: '51.00',
      },
      {
        id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
        menuItemId: CUSTOMER_ITEMS.lemonade,
        name: 'Lemonade',
        unitPrice: '7.25',
        quantity: 1,
        lineTotal: '7.25',
      },
    ],
    ...overrides,
  };
}
export function createdOrder(overrides: Partial<OrderView> = {}) {
  return { ...orderView(overrides), trackingToken: TRACKING_TOKEN };
}
export function trackedOrder(value: OrderView, configuration = workflow()) {
  return {
    stageKey: value.stageKey,
    status: value.status,
    canceledAt: value.canceledAt,
    total: value.total,
    note: value.note,
    items: value.items.map(({ name, unitPrice, quantity, lineTotal }) => ({
      name,
      unitPrice,
      quantity,
      lineTotal,
    })),
    stages: configuration.stages.map(({ key, label, position, cancellable }) => ({
      key,
      label,
      position,
      cancellable,
    })),
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}
export function orderDetail(value: OrderView) {
  return {
    ...value,
    history: [
      {
        action: 'PLACED',
        fromStageKey: null,
        toStageKey: value.stageKey,
        actorId: null,
        at: value.createdAt,
      },
    ],
  };
}
export function alternateWorkflow(): OrderWorkflow {
  return {
    stages: [
      { key: 'new', label: 'Received', position: 1, cancellable: false, deductsInventory: false },
      { key: 'ready', label: 'Packing', position: 4, cancellable: true, deductsInventory: true },
      {
        key: 'pending',
        label: 'Counter pickup',
        position: 8,
        cancellable: false,
        deductsInventory: false,
      },
      {
        key: 'collected',
        label: 'Collected',
        position: 12,
        cancellable: false,
        deductsInventory: false,
      },
      {
        key: 'closed',
        label: 'Finished',
        position: 20,
        cancellable: false,
        deductsInventory: false,
      },
    ],
  };
}
