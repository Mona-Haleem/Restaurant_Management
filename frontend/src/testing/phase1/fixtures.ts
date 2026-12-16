// Copy to frontend/src/testing/phase1/fixtures.ts. Independent test data; no future imports.
export const IDS = {
  tenant: '11111111-1111-4111-8111-111111111111',
  branch: '22222222-2222-4222-8222-222222222222',
  actor: '33333333-3333-4333-8333-333333333333',
  category: '44444444-4444-4444-8444-444444444444',
  menu: '55555555-5555-4555-8555-555555555555',
  order: '66666666-6666-4666-8666-666666666666',
  inventory: '77777777-7777-4777-8777-777777777777',
  transaction: '88888888-8888-4888-8888-888888888888',
  snapshot: '99999999-9999-4999-8999-999999999999',
  reconciliation: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  waste: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
};
export const NOW = '2026-11-15T10:00:00.000Z';
export const SCOPE = {
  tenantId: IDS.tenant,
  tenantSlug: 'demo',
  branchId: IDS.branch,
  actorId: IDS.actor,
};
export const GUEST_SCOPE = {
  tenantId: IDS.tenant,
  tenantSlug: 'demo',
  branchId: IDS.branch,
};
export const TRACKING_TOKEN = 'a'.repeat(43);

export function menuItem(overrides: Record<string, unknown> = {}) {
  return {
    id: IDS.menu,
    tenantId: IDS.tenant,
    branchId: IDS.branch,
    categoryId: IDS.category,
    name: 'Classic Burger',
    description: 'Freshly prepared',
    price: '25.50',
    status: 'ACTIVE' as const,
    available: true,
    imageUrl: '/test_recipe_0.png',
    isCombo: false,
    ingredients: [
      {
        inventoryItemId: IDS.inventory,
        inventoryItemName: 'Beef',
        quantity: '0.150',
        unit: 'KG' as const,
      },
    ],
    updatedAt: NOW,
    ...overrides,
  };
}

export function order(overrides: Record<string, unknown> = {}) {
  return {
    id: IDS.order,
    tenantId: IDS.tenant,
    branchId: IDS.branch,
    stageKey: 'pending',
    status: 'pending',
    placedBy: { actorType: 'GUEST' as const, actorId: null },
    total: '51.00',
    note: null,
    canceledAt: null,
    createdAt: NOW,
    updatedAt: NOW,
    items: [
      {
        id: 'line-1',
        menuItemId: IDS.menu,
        name: 'Classic Burger',
        unitPrice: '25.50',
        quantity: 2,
        lineTotal: '51.00',
      },
    ],
    ...overrides,
  };
}

export function inventoryItem(overrides: Record<string, unknown> = {}) {
  return {
    id: IDS.inventory,
    inventoryItemId: IDS.inventory,
    tenantId: IDS.tenant,
    branchId: IDS.branch,
    name: 'Beef',
    type: 'RAW' as const,
    unit: 'KG' as const,
    status: 'in-stock',
    currentStock: '10.000',
    expectedStock: '10.000',
    lowStockThreshold: '2.000',
    avgUnitCost: '100.0000',
    standardUnitCost: '100.0000',
    lastCountedAt: NOW,
    derivedStock: null,
    limitingItemId: null,
    components: [],
    ...overrides,
  };
}

export function transaction(overrides: Record<string, unknown> = {}) {
  return {
    id: IDS.transaction,
    tenantId: IDS.tenant,
    branchId: IDS.branch,
    itemId: IDS.inventory,
    type: 'PURCHASE' as const,
    quantityDelta: '10.000',
    timestamp: NOW,
    relatedOrderId: null,
    actorId: IDS.actor,
    unitCost: '100.0000',
    ...overrides,
  };
}

export function snapshot(overrides: Record<string, unknown> = {}) {
  return {
    id: IDS.snapshot,
    tenantId: IDS.tenant,
    branchId: IDS.branch,
    itemId: IDS.inventory,
    quantity: '10.000',
    timestamp: NOW,
    reconciliationEntryId: IDS.reconciliation,
    throughSeq: '1',
    ...overrides,
  };
}

export function wasteEntry(overrides: Record<string, unknown> = {}) {
  return {
    id: IDS.waste,
    tenantId: IDS.tenant,
    branchId: IDS.branch,
    inventoryItemId: IDS.inventory,
    quantity: '0.250',
    unit: 'KG' as const,
    reason: 'Failed prep',
    transactionId: IDS.transaction,
    actorId: IDS.actor,
    createdAt: NOW,
    quantityDelta: '-0.250',
    stockAfter: '9.750',
    negative: false,
    ...overrides,
  };
}

export function reconciliation(overrides: Record<string, unknown> = {}) {
  return {
    id: IDS.reconciliation,
    tenantId: IDS.tenant,
    branchId: IDS.branch,
    itemId: IDS.inventory,
    expectedQuantity: '10.000',
    physicalQuantity: '10.000',
    unexplainedDelta: '0.000',
    actorId: IDS.actor,
    timestamp: NOW,
    ...overrides,
  };
}

export function user(overrides: Record<string, unknown> = {}) {
  return {
    id: IDS.actor,
    tenantId: IDS.tenant,
    branchId: IDS.branch,
    name: 'Omar Hassan',
    email: 'omar@example.test',
    role: 'worker' as const,
    isActive: true,
    ...overrides,
  };
}

export function workflow() {
  return {
    stages: [
      {
        key: 'pending',
        label: 'Pending',
        position: 1,
        cancellable: true,
        deductsInventory: false,
      },
      {
        key: 'in-preparation',
        label: 'In Preparation',
        position: 2,
        cancellable: false,
        deductsInventory: false,
      },
      {
        key: 'ready',
        label: 'Ready',
        position: 3,
        cancellable: false,
        deductsInventory: false,
      },
      {
        key: 'delivered',
        label: 'Delivered',
        position: 4,
        cancellable: false,
        deductsInventory: true,
      },
    ],
  };
}

export function customerMenu() {
  const { id, categoryId, name, description, price, available } = menuItem();
  return {
    categories: [{ id: IDS.category, name: 'Burgers', position: 1 }],
    items: [{ id, categoryId, name, description, price, available }],
  };
}

export const TRANSLATIONS = {
  en: {
    queryState: {
      loading: 'Loading items',
      error: 'Could not load items',
      retry: 'Retry',
      empty: 'No items yet',
    },
    test: { greeting: 'Hello' },
  },
  ar: {
    queryState: {
      loading: 'جارٍ تحميل العناصر',
      error: 'تعذر تحميل العناصر',
      retry: 'إعادة المحاولة',
      empty: 'لا توجد عناصر بعد',
    },
    test: { greeting: 'مرحباً' },
  },
};
