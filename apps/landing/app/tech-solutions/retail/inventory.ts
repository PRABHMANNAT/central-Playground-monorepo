export type Product = {
  id: string;
  name: string;
  sku: string;
  priceCents: number;
  stock: number;
};

export type Channel = "register" | "online";

type Sale = {
  id: string;
  product: string;
  quantity: number;
  totalCents: number;
  channel: Channel;
};

export type Inventory = { products: Product[]; sales: Sale[] };

export const sampleInventory: Inventory = {
  products: [
    { id: "mug", name: "Ceramic Mug", sku: "MUG-01", priceCents: 2400, stock: 24 },
    { id: "tote", name: "Canvas Tote", sku: "TOTE-01", priceCents: 1800, stock: 12 },
    { id: "notebook", name: "Field Notebook", sku: "NOTE-01", priceCents: 1450, stock: 4 },
    { id: "tray", name: "Oak Desk Tray", sku: "TRAY-01", priceCents: 3600, stock: 0 },
    { id: "lamp", name: "Desk Lamp", sku: "LAMP-01", priceCents: 8900, stock: 8 },
  ],
  sales: [],
};

export const lowStockThreshold = 5;

export function saveProduct(inventory: Inventory, details: FormData, original?: Product) {
  const name = String(details.get("name") ?? "").trim();
  const sku = String(details.get("sku") ?? "").trim().toUpperCase();
  const price = String(details.get("price") ?? "");
  const quantity = String(details.get("stock") ?? "");
  const stock = Number(quantity);
  if (!name || name.length > 70 || !sku || sku.length > 32 ||
      !/^\d{1,6}(\.\d{1,2})?$/.test(price) || !/^\d{1,6}$/.test(quantity)) {
    throw new Error("Enter a name, SKU, price and whole-number stock count.");
  }
  if (inventory.products.some(product => product.sku === sku && product.id !== original?.id)) {
    throw new Error("That SKU is already in use.");
  }
  const current = inventory.products.find(product => product.id === original?.id);
  if (original && (!current || current.stock !== original.stock || current.priceCents !== original.priceCents ||
      current.sku !== original.sku || current.name !== original.name)) {
    throw new Error("This product changed while you were editing. Reopen it to use the latest details.");
  }
  const product = { id: original?.id ?? crypto.randomUUID(), name, sku, stock, priceCents: Math.round(Number(price) * 100) };
  const products = original
    ? inventory.products.map(item => item.id === product.id ? product : item)
    : [...inventory.products, product];
  return { ...inventory, products };
}

export function recordSale(inventory: Inventory, productId: string, quantity: number, channel: Channel): Inventory {
  const product = inventory.products.find(item => item.id === productId);
  if (!product || !Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new Error("Choose a product and enter a positive whole-number quantity.");
  }
  if (product.stock === 0) throw new Error(`${product.name} is out of stock.`);
  if (quantity > product.stock) throw new Error(`Only ${product.stock} units of ${product.name} are in stock.`);

  return {
    products: inventory.products.map(item => item.id === productId ? { ...item, stock: item.stock - quantity } : item),
    sales: [
      {
        id: crypto.randomUUID(),
        product: product.name,
        totalCents: product.priceCents * quantity,
        quantity,
        channel,
      },
      ...inventory.sales,
    ],
  };
}

// A single transaction keeps the stock count and sales history in sync across tabs.
export function accessInventory(update?: (inventory: Inventory) => Inventory): Promise<Inventory> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("playground-retail-demo", 1);
    open.onerror = () => reject(open.error);
    open.onupgradeneeded = () => { open.result.createObjectStore("workspace"); };
    open.onsuccess = () => {
      const database = open.result;
      const transaction = database.transaction("workspace", update ? "readwrite" : "readonly");
      const store = transaction.objectStore("workspace");
      let inventory = sampleInventory;
      let failure: unknown;
      transaction.oncomplete = () => {
        database.close();
        resolve(inventory);
      };
      transaction.onabort = () => {
        database.close();
        reject(failure ?? transaction.error);
      };
      const read = store.get("inventory");
      read.onsuccess = () => {
        inventory = read.result ?? sampleInventory;
        if (!update) return;
        try {
          inventory = update(inventory);
          store.put(inventory, "inventory");
        } catch (error) {
          failure = error;
          transaction.abort();
        }
      };
    };
  });
}
