"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowDown, Plus, Search } from "lucide-react";
import {
  accessInventory, lowStockThreshold, recordSale, sampleInventory, saveProduct,
  type Channel, type Product,
} from "./inventory";
import styles from "./retail.module.css";

const currency = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" });
const money = (cents: number) => currency.format(cents / 100);
const channelLabels = { register: "Store register", online: "Online store" } as const;
const channels = ["register", "online"] as const;

type Notice = { message: string; error?: boolean };

function Feedback({ notice }: { notice: Notice | null }) {
  if (!notice) return null;
  return (
    <p className={styles.feedback} data-error={notice.error || undefined} role={notice.error ? "alert" : "status"}>
      {notice.message}
    </p>
  );
}

export function RetailWorkspace() {
  const [inventory, setInventory] = useState(sampleInventory);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [pending, setPending] = useState(false);
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState<Product | "new" | null>(null);
  const [productNotice, setProductNotice] = useState<Notice | null>(null);
  const [saleNotice, setSaleNotice] = useState<Notice | null>(null);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [channel, setChannel] = useState<Channel>("register");

  useEffect(() => {
    let mounted = true;
    function refresh() {
      accessInventory().then(result => {
        if (!mounted) return;
        setInventory(result);
        setStatus("ready");
      }).catch(() => {
        if (mounted) setStatus("unavailable");
      });
    }
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      mounted = false;
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const busy = pending || status !== "ready";
  const term = query.trim().toLowerCase();
  const original = editor && editor !== "new" ? editor : undefined;
  const products = inventory.products.filter(product => `${product.name} ${product.sku}`.toLowerCase().includes(term));
  const selected = inventory.products.find(product => product.id === productId);
  const units = inventory.products.reduce((sum, product) => sum + product.stock, 0);
  const runningTotal = inventory.sales.reduce((sum, sale) => sum + sale.totalCents, 0);
  const lowStock = inventory.products.filter(product => product.stock <= lowStockThreshold).length;
  const saleTotal = selected && Number.isSafeInteger(Number(quantity)) && Number(quantity) > 0
    ? selected.priceCents * Number(quantity)
    : 0;

  function startEdit(product: Product | "new") {
    setProductNotice(null);
    setEditor(product);
  }

  async function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setProductNotice(null);
    try {
      const result = await accessInventory(current => saveProduct(current, form, original));
      setInventory(result);
      setEditor(null);
      if (!original) setQuery("");
      setProductNotice({ message: original ? "Product updated." : "Product added to inventory." });
    } catch (error) {
      await accessInventory().then(setInventory).catch(() => {});
      setProductNotice({ message: error instanceof Error ? error.message : "Your changes couldn’t be saved.", error: true });
    } finally {
      setPending(false);
    }
  }

  async function submitSale(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setPending(true);
    setSaleNotice(null);
    try {
      const updated = await accessInventory(current => recordSale(current, productId, Number(quantity), channel));
      setInventory(updated);
      setQuantity("1");
      setSaleNotice({ message: channel === "register" ? "Register sale recorded. Stock updated." : "Online order recorded. Stock updated." });
    } catch (error) {
      await accessInventory().then(setInventory).catch(() => {});
      setSaleNotice({ message: error instanceof Error ? error.message : "The sale couldn’t be recorded.", error: true });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={styles.workspace} aria-label="Retail demo workspace">
      <div className={styles.workspaceHeader}>
        <strong>Demo workspace</strong>
        <p>Changes are saved in this browser. Orders and payments are simulated.</p>
      </div>
      {status === "unavailable" && <Feedback notice={{ message: "Browser storage is unavailable. You can still browse the sample inventory.", error: true }} />}
      <dl className={styles.metrics}>
        <div><dt>Units in stock</dt><dd>{units}</dd></div>
        <div><dt>Low or out of stock</dt><dd>{lowStock}</dd></div>
        <div><dt>Recorded sales (AUD)</dt><dd>{money(runningTotal)}</dd></div>
      </dl>
      <div className={styles.layout}>
        <section className={styles.panel} aria-labelledby="inventory-title">
          <div className={styles.panelHeader}>
            <h2 id="inventory-title">Inventory</h2>
            <button className={styles.outlineButton} type="button" disabled={busy} onClick={() => startEdit("new")}>
              <Plus size={16} aria-hidden="true" /> Add product
            </button>
          </div>
          <label className={styles.search}>
            <Search size={17} aria-hidden="true" />
            <span className={styles.srOnly}>Search products</span>
            <input type="search" placeholder="Search by product or SKU" value={query} onChange={event => setQuery(event.target.value)} />
          </label>

          {editor && (
            <form key={original?.id ?? "new"} className={styles.editor} aria-label={original ? "Edit product" : "Add product"} onSubmit={submitProduct}>
              <h3>{original ? `Edit ${original.name}` : "Add a product"}</h3>
              <div className={styles.fields}>
                <label>Product name<input name="name" defaultValue={original?.name} maxLength={70} autoFocus required /></label>
                <label>SKU<input name="sku" defaultValue={original?.sku} maxLength={32} required /></label>
                <label>Price (AUD)<input name="price" type="number" min="0" max="999999.99" step=".01" defaultValue={original ? (original.priceCents / 100).toFixed(2) : ""} required /></label>
                <label>Stock on hand<input name="stock" type="number" min="0" max="999999" step="1" defaultValue={original?.stock ?? 0} required /></label>
              </div>
              <div className={styles.formActions}>
                <button className={styles.primaryButton} disabled={busy}>Save product</button>
                <button type="button" className={styles.outlineButton} onClick={() => { setEditor(null); setProductNotice(null); }}>Cancel</button>
              </div>
            </form>
          )}
          <Feedback notice={productNotice} />
          <table className={styles.table} aria-label="Inventory stock">
            <thead><tr><th scope="col">Product</th><th scope="col">On hand</th><th scope="col">Price</th><th scope="col"><span className={styles.srOnly}>Actions</span></th></tr></thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id}>
                  <th scope="row"><strong>{product.name}</strong><span>{product.sku}</span></th>
                  <td><span className={styles.stock} data-low={product.stock <= lowStockThreshold || undefined}>{product.stock}</span></td>
                  <td>{money(product.priceCents)}</td>
                  <td><button className={styles.edit} type="button" disabled={busy} aria-label={`Edit ${product.name}`} onClick={() => startEdit(product)}>Edit</button></td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan={4}>No products match your search.</td></tr>}
            </tbody>
          </table>
        </section>

        <section className={styles.panel} aria-labelledby="sale-title">
          <div className={styles.panelHeader}><h2 id="sale-title">Record a sale</h2></div>
          <form className={styles.saleForm} aria-label="Record a sale" onSubmit={submitSale}>
            <fieldset className={styles.channels}>
              <legend className={styles.srOnly}>Sales channel</legend>
              {channels.map(option => (
                <label key={option}>
                  <input type="radio" name="channel" checked={channel === option} onChange={() => setChannel(option)} />
                  <span>{channelLabels[option]}</span>
                </label>
              ))}
            </fieldset>
            <label>Product
              <select value={productId} onChange={event => setProductId(event.target.value)} required>
                <option value="">Choose a product</option>
                {inventory.products.map(product => <option key={product.id} value={product.id} disabled={product.stock === 0}>{product.name} · {product.stock} in stock</option>)}
              </select>
            </label>
            <label>Quantity<input type="number" min="1" step="1" max="999999" value={quantity} onChange={event => setQuantity(event.target.value)} required /></label>
            <p className={styles.saleTotal}><span>Total</span><strong>{money(saleTotal)}</strong></p>
            <button className={styles.primaryButton} disabled={busy}>
              {channel === "register" ? "Record POS sale" : "Record online order"} <ArrowDown size={16} aria-hidden="true" />
            </button>
          </form>
          <Feedback notice={saleNotice} />
          <div className={styles.recent}>
            <h3>Recent sales</h3>
            {inventory.sales.length ? (
              <ul>
                {inventory.sales.slice(0, 6).map(sale => (
                  <li key={sale.id}>
                    <div><strong>{sale.product}</strong><span>{sale.quantity} × {channelLabels[sale.channel]}</span></div>
                    <strong>{money(sale.totalCents)}</strong>
                  </li>
                ))}
              </ul>
            ) : <p>No sales recorded yet.</p>}
          </div>
        </section>
      </div>
    </section>
  );
}
