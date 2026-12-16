// Independent restaurant data used by component, integration, and browser tests.
import { IDS, menuItem } from './fixtures';

export const CUSTOMER_ITEMS = {
  burger: IDS.menu,
  chicken: '55555555-5555-4555-8555-555555555556',
  cake: '55555555-5555-4555-8555-555555555557',
  soldOut: '55555555-5555-4555-8555-555555555558',
  lemonade: '55555555-5555-4555-8555-555555555559',
};
export const CUSTOMER_CATEGORIES = {
  burgers: IDS.category,
  desserts: '44444444-4444-4444-8444-444444444445',
  drinks: '44444444-4444-4444-8444-444444444446',
};

export function customerCatalog() {
  return {
    categories: [
      { id: CUSTOMER_CATEGORIES.burgers, name: 'Burgers', position: 1 },
      { id: CUSTOMER_CATEGORIES.desserts, name: 'Desserts', position: 2 },
      { id: CUSTOMER_CATEGORIES.drinks, name: 'Drinks', position: 3 },
    ],
    items: [
      {
        id: CUSTOMER_ITEMS.burger,
        categoryId: CUSTOMER_CATEGORIES.burgers,
        name: 'Classic Burger',
        description: 'Beef, lettuce and house sauce',
        price: '25.50',
        available: true,
      },
      {
        id: CUSTOMER_ITEMS.chicken,
        categoryId: CUSTOMER_CATEGORIES.burgers,
        name: 'Chicken Burger',
        description: 'Grilled chicken and fresh salad',
        price: '30.00',
        available: true,
      },
      {
        id: CUSTOMER_ITEMS.cake,
        categoryId: CUSTOMER_CATEGORIES.desserts,
        name: 'Vanilla Cake',
        description: 'A slice with vanilla cream',
        price: '12.00',
        available: true,
      },
      {
        id: CUSTOMER_ITEMS.soldOut,
        categoryId: CUSTOMER_CATEGORIES.desserts,
        name: 'Chocolate Cake',
        description: 'Dark chocolate sponge',
        price: '15.00',
        available: false,
      },
      {
        id: CUSTOMER_ITEMS.lemonade,
        categoryId: CUSTOMER_CATEGORIES.drinks,
        name: 'Lemonade',
        description: 'Fresh lemon and mint',
        price: '7.25',
        available: true,
      },
    ],
  };
}

export function burgerForCart() {
  return menuItem({ id: CUSTOMER_ITEMS.burger, name: 'Classic Burger', price: '25.50' });
}
export function lemonadeForCart() {
  return menuItem({ id: CUSTOMER_ITEMS.lemonade, name: 'Lemonade', price: '7.25' });
}
