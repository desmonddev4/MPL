"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, LoaderCircle, Pencil, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { formatPrice } from "@/lib/content";
import { PRODUCT_CATEGORIES } from "@/lib/product-categories";
import CustomSelect from "@/components/CustomSelect";
import ProductImageWithWatermark from "@/components/ProductImageWithWatermark";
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
  const [error, setError] = useState("");
  const [listFeedback, setListFeedback] = useState("");
  const [listError, setListError] = useState("");
  const [expandedProductId, setExpandedProductId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedImageFiles, setSelectedImageFiles] = useState<File[]>([]);
  const [selectedImagePreviews, setSelectedImagePreviews] = useState<{ file: File; url: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const previews = selectedImageFiles.map((file) => ({ file, url: URL.createObjectURL(file) }));
    setSelectedImagePreviews(previews);
    return () => previews.forEach(({ url }) => URL.revokeObjectURL(url));
  }, [selectedImageFiles]);

  function setField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startEdit(product: AdminProduct) {
    setEditingId(product.id);
    setIsFormOpen(true);
    setSelectedImageFiles([]);
    setListError("");
    setListFeedback("");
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
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function startNew() {
    setEditingId(null);
    setIsFormOpen(true);
    setForm(emptyForm);
    setSelectedImageFiles([]);
    setError("");
    setListError("");
    setListFeedback("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function closeForm() {
    if (busy) return;
    setIsFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setSelectedImageFiles([]);
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  }

  useEffect(() => {
    if (!isFormOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        setIsFormOpen(false);
        setEditingId(null);
        setForm(emptyForm);
        setSelectedImageFiles([]);
        setError("");
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [busy, isFormOpen]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setListError("");
    try {
      let imageUrls = form.imageUrls;
      const files = selectedImageFiles;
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
      setListFeedback(`${saved.title} ${editingId ? "updated" : "added"}.`);
      setEditingId(null);
      setForm(emptyForm);
      setIsFormOpen(false);
      if (fileRef.current) fileRef.current.value = "";
      setSelectedImageFiles([]);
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
        setIsFormOpen(false);
        setSelectedImageFiles([]);
        if (fileRef.current) fileRef.current.value = "";
      }
    } catch (cause) {
      setListError(cause instanceof Error ? cause.message : "Product could not be deleted.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className={styles.layout}>
      {readOnly && <p className={styles.previewNotice}>Read-only preview: these are sample products. Editing and uploads are disabled.</p>}
      {isFormOpen && !readOnly && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-deep/65 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
            className="glass max-h-[calc(100vh-1.5rem)] w-full max-w-3xl overflow-y-auto rounded-3xl p-4 shadow-2xl sm:max-h-[calc(100vh-3rem)] sm:p-6"
          >
            <form onSubmit={submit} className={styles.form}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-signal">{editingId ? "Edit product" : "New product"}</p>
                  <h2 id="product-form-title" className="mt-1 font-display text-xl font-semibold text-brand-deep">{editingId ? form.title : "Add a product"}</h2>
                </div>
                <button type="button" onClick={closeForm} disabled={busy} aria-label="Close product form" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/80 text-brand-deep transition hover:bg-white disabled:opacity-50">
                  <X size={18} />
                </button>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold text-brand-deep sm:col-span-2">Product name
                  <input autoFocus value={form.title} onChange={(event) => setField("title", event.target.value)} maxLength={120} required className="admin-input" />
                </label>
                <div className="text-sm font-semibold text-brand-deep">Category
                  <CustomSelect
                    value={form.category}
                    required
                    placeholder="Select a category"
                    ariaLabel="Product category"
                    className="mt-1"
                    onChange={(category) => setField("category", category)}
                    options={Array.from(new Set([...PRODUCT_CATEGORIES, ...(form.category ? [form.category] : [])])).map((category) => ({
                      value: category,
                      label: category,
                    }))}
                  />
                </div>
                <label className="text-sm font-semibold text-brand-deep">Price (GHS)
                  <input type="number" step="0.01" min="0.01" value={form.price} onChange={(event) => {
                    const value = event.target.value;
                    setForm((current) => ({ ...current, price: value, priceConfirmed: current.price === value ? current.priceConfirmed : false }));
                  }} required className="admin-input" />
                </label>
                <label className="text-sm font-semibold text-brand-deep sm:col-span-2">Product features
                  <textarea value={form.details} onChange={(event) => setField("details", event.target.value)} maxLength={4000} rows={3} className="admin-input" />
                  <span className="mt-1 block text-xs font-normal text-brand-ink/50">Describe the features and specifications the product has.</span>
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
                          setSelectedImageFiles([]);
                          setError("Choose no more than four product images.");
                          return;
                        }
                        if (files.length === 0) return;
                        setSelectedImageFiles(files);
                        setError("");
                        event.target.value = "";
                      }}
                    />
                    <button type="button" onClick={() => fileRef.current?.click()} className={styles.uploadButton}>
                      <Upload size={15} /> Upload images
                    </button>
                    <span className={styles.uploadName}>
                      {selectedImageFiles.length > 0
                        ? selectedImageFiles.map((file) => file.name).join(", ")
                        : editingId
                          ? `${form.imageUrls.length} current image${form.imageUrls.length === 1 ? "" : "s"}`
                          : "No images selected"}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs font-normal text-brand-ink/50">JPG, PNG or WebP, up to 5 MB each. The logo watermark is applied when you save. Selecting new files replaces the current image set.</span>
                </label>
                {(selectedImagePreviews.length > 0 || form.imageUrls.length > 0) && (
                  <div role="group" aria-label="Product image previews" className={styles.imagePreviewGrid}>
                    {selectedImagePreviews.length > 0
                      ? selectedImagePreviews.map(({ file, url }, index) => (
                        <div key={`${file.name}-${index}`} className={styles.imagePreview}>
                          <Image src={url} alt={`Preview of ${file.name}`} fill unoptimized sizes="120px" className="object-cover" />
                          <svg viewBox="0 0 1280 428" aria-hidden="true" className="absolute left-1/2 top-1/2 z-20 h-auto w-[55%] -translate-x-1/2 -translate-y-1/2 blur-[0.7px] drop-shadow-md">
                            <defs>
                              <filter id={`product-preview-logo-${index}`} colorInterpolationFilters="sRGB">
                                <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -0.276 -0.93 -0.094 0 1.3" result="knocked" />
                                <feComposite in="knocked" in2="SourceAlpha" operator="in" result="logo" />
                                <feGaussianBlur in="logo" stdDeviation="0.8" />
                              </filter>
                            </defs>
                            <image href="/logo.jpeg" width="1280" height="428" opacity="0.22" filter={`url(#product-preview-logo-${index})`} />
                          </svg>
                          <button
                            type="button"
                            onClick={() => setSelectedImageFiles((current) => current.filter((_, imageIndex) => imageIndex !== index))}
                            aria-label={`Remove ${file.name}`}
                            className={styles.removeImageButton}
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ))
                      : form.imageUrls.map((url, index) => (
                        <div key={`${url}-${index}`} className={styles.imagePreview}>
                          <Image src={url} alt={`Product image ${index + 1}`} fill unoptimized sizes="120px" className="object-cover" />
                          <button
                            type="button"
                            onClick={() => setField("imageUrls", form.imageUrls.filter((_, imageIndex) => imageIndex !== index))}
                            aria-label={`Remove product image ${index + 1}`}
                            className={styles.removeImageButton}
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ))}
                  </div>
                )}
                <div className="flex flex-col justify-center gap-3">
                  <label className="flex items-center gap-2 text-sm text-brand-ink/75"><input type="checkbox" checked={form.active} onChange={(event) => setField("active", event.target.checked)} /> Available in shop</label>
                  <label className="flex items-start gap-2 text-sm text-brand-ink/75"><input type="checkbox" checked={form.priceConfirmed} onChange={(event) => setField("priceConfirmed", event.target.checked)} className="mt-1" /> I confirm this price is correct for payment</label>
                </div>
              </div>

              {error && <p role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
              <button type="submit" disabled={busy} className="btn-primary mt-5 w-full disabled:opacity-60">
                {busy ? <><LoaderCircle size={16} className="animate-spin" /> Saving...</> : <><Save size={16} /> Save product</>}
              </button>
            </form>
          </section>
        </div>
      )}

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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product, index) => {
            return (
              <article key={product.id} className={`card group flex flex-col rounded-3xl border border-white bg-white p-3 shadow-xl shadow-brand/10 sm:p-4 ${product.active ? "" : styles.productHidden}`}>
                <div className="product-media relative aspect-square w-full rounded-[1.5rem] bg-gradient-to-br from-brand-mist via-white to-brand-mist">
                  <span className="absolute left-3 top-3 z-20 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-brand shadow-sm">{product.category}</span>
                  <ProductImageWithWatermark
                    src={product.image_url}
                    alt={product.title}
                    fill
                    priority={index < 2}
                    unoptimized={product.image_url.startsWith("http")}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="z-10 object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
                  <h3 className="font-display text-[17px] font-semibold text-brand-deep">{product.title}</h3>
                  <p className="mt-1 flex-1 text-xs leading-relaxed text-brand-ink/65">{product.description || "No product description provided."}</p>
                  <button
                    type="button"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
                    aria-expanded={expandedProductId === product.id}
                    aria-controls={`product-details-${product.id}`}
                    onClick={() => setExpandedProductId((current) => current === product.id ? null : product.id)}
                  >
                    {expandedProductId === product.id ? "Hide details" : "View details"}
                    <ArrowRight size={13} />
                  </button>
                  <div id={`product-details-${product.id}`} className={styles.productDetails} hidden={expandedProductId !== product.id}>
                    <p className={styles.detailsLabel}>Product details</p>
                    <p>{product.details || "No additional product details provided."}</p>
                  </div>
                  <p className={styles.productStatus}>{product.active ? "Visible in shop" : "Hidden from shop"}</p>
                  <div className="mt-3 border-t border-brand/10 pt-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-ink/45">{product.price_confirmed ? "Current price" : "Indicative price"}</p>
                    <p className="mt-0.5 font-display text-lg font-semibold text-brand-deep">{formatPrice(Number(product.price_ghs))}</p>
                  </div>
                  {!readOnly && (
                    <div className={styles.productActions}>
                      <button type="button" onClick={() => startEdit(product)} className="btn-primary w-full !px-3 !py-1.5 text-xs disabled:opacity-60" disabled={busy || Boolean(deletingId)}>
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
          {products.length === 0 && <p className="glass rounded-2xl p-5 text-sm text-brand-ink/60">No products yet. Select “Add product” to create your first listing.</p>}
        </div>
      </section>
    </div>
  );
}
