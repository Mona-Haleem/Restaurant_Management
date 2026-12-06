//getWorkflowConfigs() gets configs from backend and use it to build a type with the following const as a fallback
// export async function getWorkflowConfigs(): Promise<OrderWorkflowConfig> {
//     try {
//         const config = await api.get<OrderWorkflowConfig>(
//             "/order-workflow/config"
//         );

//         if (!config.data?.stages?.length) {
//             return DEFAULT_ORDER_WORKFLOW_CONFIG;
//         }

//         return config.data;
//     } catch {
//         return DEFAULT_ORDER_WORKFLOW_CONFIG;
//     }
// }
export type PlacedByType = 'STAFF' | 'CUSTOMER' | 'GUEST';

export type OrderHistoryAction = 'PLACED' | 'ADVANCED' | 'CANCELED';

export interface OrderStage {
  key: string;
  label: string;
  arLabel?: string;
  position: number;
  cancellable: boolean;
  deductsInventory: boolean;
}

export interface OrderWorkflowConfig {
  stages: OrderStage[];
}

export const DEFAULT_ORDER_WORKFLOW_CONFIG: OrderWorkflowConfig = {
  stages: [
    { key: 'pending', label: 'Pending', position: 1, cancellable: true, deductsInventory: false },
    {
      key: 'in-preparation',
      label: 'In Preparation',
      position: 2,
      cancellable: false,
      deductsInventory: true,
    },
    { key: 'ready', label: 'Ready', position: 3, cancellable: false, deductsInventory: false },
    {
      key: 'delivered',
      label: 'Delivered',
      position: 4,
      cancellable: false,
      deductsInventory: false,
    },
  ],
};

export type OrderStatus = OrderStage['key'];

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  unitPrice: string;
  quantity: number;
  lineTotal: string;
}

export interface OrderStageHistory {
  action: OrderHistoryAction;
  fromStageKey: string | null;
  toStageKey: string | null;
  actorId: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  branchId: string;
  stageKey: OrderStatus;
  canceledAt: string | null;
  placedByType: PlacedByType;
  placedById: string | null;
  total: string;
  note: string | null;
  items: OrderItem[];
  history?: OrderStageHistory[];
  createdAt: string;
  updatedAt: string;
}
