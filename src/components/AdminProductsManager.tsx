"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Eye, EyeOff, LoaderCircle, Pencil, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { formatPrice } from "@/lib/content";
import styles from "./AdminProductsManager.module.css";

type AdminProduct = {
  id: string;
  title: string;
  category: string;
  description: string;
  details: string;
  price_ghs: number;
  image_url: string;
  image_urls?: string[];
  active: boolean;
  price_confirmed: boolean;
};

type ProductForm = {
  title: string;
  category: string;
  description: string;
  details: string;
  price: string;
  imageUrls: string[];
  active: boolean;
  priceConfirmed: boolean;
};

const emptyForm: ProductForm = {
  title: "",
  category: "",
  description: "",
  details: "",
  price: "",
  imageUrls: [],
  active: true,
  priceConfirmed: false,
};

export default function AdminProductsManager({ initialProducts, readOnly = false }: { initialProducts: AdminProduct[]; readOnly?: boolean }) {
  const [products, setProducts] = useState(initialProducts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [listFeedback, setListFeedback] = useState("");
  const [listError, setListError] = useState("");
  const [expandedProductId, setExpandedProductId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedImageNames, setSelectedImageNames] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function setField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startEdit(product: AdminProduct) {
    setEditingId(product.id);
    setSelectedImageNames([]);
    setListError("");
    setForm({
      title: product.title,
      category: product.category,
      description: product.description,
      details: product.details,
      price: String(product.price_ghs),
      imageUrls: product.image_urls?.length ? product.image_urls : [product.image_url],
      active: product.active,
      priceConfirmed: product.price_confirmed,
    });
    setFeedback("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (fileRef.current) fileRef.current.value = "";
  }

  function startNew() {
    setEditingId(null);
    setForm(emptyForm);
    setSelectedImageNames([]);
    setFeedback("");
    setError("");
    setListError("");
    if (fileRef.current) fileRef.current.value = "";
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setFeedback("");
    setListError("");
    try {
      let imageUrls = form.imageUrls;
      const files = Array.from(fileRef.current?.files ?? []);
      if (files.length > 4) throw new Error("Choose no more than four product images.");
      if (files.length > 0) {
        const uploadedUrls: string[] = [];
        for (const file of files) {
          const upload = new FormData();
          upload.set("image", file);
          const uploadResponse = await fetch("/api/admin/products/upload", { method: "POST", body: upload });
          const uploadResult = await uploadResponse.json();
          if (!uploadResponse.ok || typeof uploadResult.imageUrl !== "string") {
            throw new Error(uploadResult.error || "Product image upload failed.");
          }
          uploadedUrls.push(uploadResult.imageUrl);
        }
        imageUrls = uploadedUrls;
      }

      const price = Number(form.price);
      if (!Number.isFinite(price) || price <= 0) {
        throw new Error("Enter a valid product price.");
      }
      if (imageUrls.length === 0 || imageUrls.length > 4) {
        throw new Error("Upload between one and four images for this product.");
      }
      const payload = {
        title: form.title,
        category: form.category,
        description: form.description,
        details: form.details,
        price,
        imageUrl: imageUrls[0],
        imageUrls,
        imageAlt: form.title.trim(),
        active: form.active,
        priceConfirmed: form.priceConfirmed,
      };
      const endpoint = editingId ? `/api/admin/products/${encodeURIComponent(editingId)}` : "/api/admin/products";
      const response = await fetch(endpoint, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.product) {
        if (response.status === 409) {
          const listResponse = await fetch("/api/admin/products", { cache: "no-store" });
          const listResult = await listResponse.json();
          if (!listResponse.ok || !Array.isArray(listResult.products)) {
            throw new Error(listResult.error || "A product with that name already exists, but the product list could not be refreshed.");
          }
          setProducts(listResult.products as AdminProduct[]);
          setListFeedback("Product list refreshed. The existing product is shown below.");
        }
        throw new Error(result.error || "Product could not be saved.");
      }
      const saved = result.product as AdminProduct;
      setProducts((current) => editingId
        ? current.map((product) => product.id === editingId ? saved : product).sort((a, b) => a.title.localeCompare(b.title))
        : [...current, saved].sort((a, b) => a.title.localeCompare(b.title)));
      setFeedback(`${saved.title} saved.`);
      if (editingId) {
        setEditingId(saved.id);
        setForm({
          title: saved.title,
          category: saved.category,
          description: saved.description,
          details: saved.details,
          price: String(saved.price_ghs),
          imageUrls: saved.image_urls?.length ? saved.image_urls : [saved.image_url],
          active: saved.active,
          priceConfirmed: saved.price_confirmed,
        });
      } else {
        setForm(emptyForm);
      }
      if (fileRef.current) fileRef.current.value = "";
      setSelectedImageNames([]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Product could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct(product: AdminProduct) {
    if (readOnly || busy || deletingId) return;
    if (!window.confirm(`Delete "${product.title}"? This cannot be undone.`)) return;

    setDeletingId(product.id);
    setListError("");
    setListFeedback("");
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Product could not be deleted.");

      setProducts((current) => current.filter((item) => item.id !== product.id));
      setListFeedback(`${product.title} deleted.`);
      if (editingId === product.id) {
        setEditingId(null);
        setForm(emptyForm);
        setSelectedImageNames([]);
        if (fileRef.current) fileRef.current.value = "";
      }
    } catch (cause) {
      setListError(cause instanceof Error ? cause.message : "Product could not be deleted.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className={`${styles.layout} ${readOnly ? styles.readOnly : ""}`}>
      {readOnly && <p className={styles.previewNotice}>Read-only preview: these are sample products. Editing and uploads are disabled.</p>}
      {!readOnly && <form ref={formRef} onSubmit={submit} className={styles.form}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-signal">{editingId ? "Edit product" : "New product"}</p>
            <h2 className="mt-1 font-display text-xl font-semibold text-brand-deep">{editingId ? form.title : "Add a product"}</h2>
          </div>
          {editingId && <button type="button" onClick={startNew} className="inline-flex items-center gap-1 rounded-full border border-brand/15 px-3 py-2 text-xs font-semibold"><X size={14} /> New</button>}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-brand-deep sm:col-span-2">Product name
            <input value={form.title} onChange={(event) => setField("title", event.target.value)} maxLength={120} required className="admin-input" />
          </label>
          <label className="text-sm font-semibold text-brand-deep">Category
            <input value={form.category} onChange={(event) => setField("category", event.target.value)} maxLength={80} required className="admin-input" />
          </label>
          <label className="text-sm font-semibold text-brand-deep">Price (GHS)
            <input type="number" step="0.01" min="0.01" value={form.price} onChange={(event) => {
              const value = event.target.value;
              setForm((current) => ({ ...current, price: value, priceConfirmed: current.price === value ? current.priceConfirmed : false }));
            }} required className="admin-input" />
          </label>
          <label className="text-sm font-semibold text-brand-deep sm:col-span-2">Short description
            <textarea value={form.description} onChange={(event) => setField("description", event.target.value)} maxLength={1000} rows={2} className="admin-input" />
          </label>
          <label className="text-sm font-semibold text-brand-deep sm:col-span-2">Product details
            <textarea value={form.details} onChange={(event) => setField("details", event.target.value)} maxLength={4000} rows={3} className="admin-input" />
          </label>
          <label className="text-sm font-semibold text-brand-deep sm:col-span-2">Product images (up to 4)
            <span className={styles.uploadRow}>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                aria-label="Choose up to four product images"
                tabIndex={-1}
                className={styles.fileInput}
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  if (files.length > 4) {
                    event.target.value = "";
                    setSelectedImageNames([]);
                    setError("Choose no more than four product images.");
                    return;
                  }
                  setSelectedImageNames(files.map((file) => file.name));
                  setError("");
                }}
              />
              <button type="button" onClick={() => fileRef.current?.click()} className={styles.uploadButton}>
                <Upload size={15} /> Upload images
              </button>
              <span className={styles.uploadName}>
                {selectedImageNames.length > 0
                  ? selectedImageNames.join(", ")
                  : editingId
                    ? `${form.imageUrls.length} current image${form.imageUrls.length === 1 ? "" : "s"}`
                    : "No images selected"}
              </span>
            </span>
            <span className="mt-1 block text-xs font-normal text-brand-ink/50">JPG, PNG or WebP, up to 5 MB each. Selecting new files replaces the current image set.</span>
          </label>
          <div className="flex flex-col justify-center gap-3">
            <label className="flex items-center gap-2 text-sm text-brand-ink/75"><input type="checkbox" checked={form.active} onChange={(event) => setField("active", event.target.checked)} /> Available in shop</label>
            <label className="flex items-start gap-2 text-sm text-brand-ink/75"><input type="checkbox" checked={form.priceConfirmed} onChange={(event) => setField("priceConfirmed", event.target.checked)} className="mt-1" /> I confirm this price is correct for payment</label>
          </div>
        </div>

        {error && <p role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {feedback && <p role="status" className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-50 p-3 text-sm text-emerald-800">{feedback}</p>}
        <button type="submit" disabled={busy} className="btn-primary mt-5 w-full disabled:opacity-60">
          {busy ? <><LoaderCircle size={16} className="animate-spin" /> Saving...</> : <><Save size={16} /> Save product</>}
        </button>
      </form>}

      <section className={styles.productList}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-brand-deep">Products</h2>
          <div className="flex items-center gap-3">
            <span className="text-xs text-brand-ink/55">{products.length} total</span>
            {!readOnly && (
              <button type="button" onClick={startNew} className={styles.addProductButton} disabled={busy || Boolean(deletingId)}>
                <Plus size={16} /> Add product
              </button>
            )}
          </div>
        </div>
        {listError && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-50 p-3 text-sm text-red-800">{listError}</p>}
        {listFeedback && <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-50 p-3 text-sm text-emerald-800">{listFeedback}</p>}
        <div className={styles.productGrid}>
          {products.map((product, index) => {
            const mediaClass = readOnly ? styles.productMediaPhoto : styles.productMediaDefault;
            const imageClass = readOnly ? styles.productImageCover : styles.productImageContain;

            return (
              <article key={product.id} className={`${styles.product} ${product.active ? "" : styles.productHidden}`}>
                <div className={`${styles.productMedia} ${mediaClass}`}>
                  <span className={styles.productCategory}>{product.category}</span>
                  <Image
                    src={product.image_url}
                    alt={product.title}
                    fill
                    priority={index < 2}
                    unoptimized={product.image_url.startsWith("http")}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className={`${styles.productImage} ${imageClass}`}
                  />
                </div>
                <div className={styles.productBody}>
                  <h3 className={styles.productTitle}>{product.title}</h3>
                  <p className={styles.productDescription}>{product.description || "No product description provided."}</p>
                  <button
                    type="button"
                    className={styles.detailsToggle}
                    aria-expanded={expandedProductId === product.id}
                    aria-controls={`product-details-${product.id}`}
                    onClick={() => setExpandedProductId((current) => current === product.id ? null : product.id)}
                  >
                    {expandedProductId === product.id ? <EyeOff size={15} /> : <Eye size={15} />}
                    {expandedProductId === product.id ? "Hide details" : "View details"}
                  </button>
                  <div id={`product-details-${product.id}`} className={styles.productDetails} hidden={expandedProductId !== product.id}>
                    <p className={styles.detailsLabel}>Product details</p>
                    <p>{product.details || "No additional product details provided."}</p>
                  </div>
                  <p className={styles.productStatus}>{product.active ? "Visible in shop" : "Hidden from shop"}</p>
                  <div className={styles.productPrice}>
                    <p className={styles.productPriceLabel}>{product.price_confirmed ? "Current price" : "Indicative price"}</p>
                    <p className={styles.productPriceValue}>{formatPrice(Number(product.price_ghs))}</p>
                  </div>
                  {!readOnly && (
                    <div className={styles.productActions}>
                      <button type="button" onClick={() => startEdit(product)} className={styles.productEdit} disabled={busy || Boolean(deletingId)}>
                        <Pencil size={15} /> Edit
                      </button>
                      <button type="button" onClick={() => deleteProduct(product)} className={styles.productDelete} disabled={busy || Boolean(deletingId)}>
                        {deletingId === product.id ? <LoaderCircle size={15} className="animate-spin" /> : <Trash2 size={15} />}
                        {deletingId === product.id ? "Deleting" : "Delete"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
          {products.length === 0 && <p className="glass rounded-2xl p-5 text-sm text-brand-ink/60">No products yet. Add your first product using the form.</p>}
        </div>
        <p className="text-xs leading-relaxed text-brand-ink/55">Payments are enabled only for products you mark as active and price-confirmed. Uploads require Supabase Storage to be configured.</p>
      </section>
    </div>
  );
}
