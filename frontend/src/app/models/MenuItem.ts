export type MenuItemStatus = 'ACTIVE' | 'ARCHIVED';

export type Unit = 'G' | 'KG' | 'ML' | 'L' | 'PCS';

export interface Category {
  id: string;
  name: string;
  position: number;
  isActive: boolean;
}

export interface MenuItemIngredient {
  inventoryItemId: string;
  quantity: string;
  unit: Unit;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  branchId: string | null;
  name: string;
  description: string | null;
  price: string;
  status: MenuItemStatus;
  ingredients?: MenuItemIngredient[];
}
