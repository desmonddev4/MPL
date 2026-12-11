"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, LoaderCircle, Package, Save, Search, Trash2, X } from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import ProductImageWithWatermark from "@/components/ProductImageWithWatermark";
import { formatPrice } from "@/lib/content";
import { formatGhanaPhone } from "@/lib/order-utils";
import styles from "./AdminOrdersManager.module.css";

type AdminOrder = {
  id: string;
  reference: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  address_line: string;
  city: string;
  region: string;
  delivery_notes: string;
  delivery_rate_agreed: boolean;
  sms_consent: boolean;
  subtotal_ghs: number;
  delivery_fee_ghs: number;
  total_ghs: number;
  status: string;
  payment_status: string;
  vehicle_registration: string | null;
  driver_phone: string | null;
  created_at: string;
  order_items: {
    id: string;
    product_title: string;
    quantity: number;
    line_total_ghs: number;
    product_image_url: string;
    product_image_alt: string;
  }[];
  sms_notifications: { notification_type: string; status: string; error_message: string | null }[];
};

type OrderFilter = "all" | "awaiting_payment" | "paid" | "processing" | "out_for_delivery" | "delivered" | "cancelled";

const orderFilters: { id: OrderFilter; label: string }[] = [
  { id: "all", label: "All orders" },
  { id: "awaiting_payment", label: "Awaiting payment" },
  { id: "paid", label: "Paid" },
  { id: "processing", label: "Processing" },
  { id: "out_for_delivery", label: "Out for delivery" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled / failed" },
];

const editableStatuses = ["processing", "out_for_delivery", "delivered"];

function label(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function matchesFilter(order: AdminOrder, filter: OrderFilter) {
  switch (filter) {
    case "all":
      return true;
    case "awaiting_payment":
      return order.status === "pending_payment" || order.payment_status === "pending";
    case "paid":
      return order.payment_status === "paid";
    case "processing":
      return order.status === "processing";
    case "out_for_delivery":
      return order.status === "out_for_delivery";
    case "delivered":
      return order.status === "delivered";
    case "cancelled":
      return order.status === "cancelled" || order.status === "payment_failed" || order.payment_status === "failed";
  }
}

function StatusDropdown({ value, options, onChange }: { value: string; options: string[]; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(Math.max(0, options.indexOf(value)));
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = Math.max(0, options.indexOf(value));

  useEffect(() => {
    if (open) optionRefs.current[activeIndex]?.focus();
  }, [activeIndex, open]);

  useEffect(() => {
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, []);

  function showMenu(index = selectedIndex) {
    setActiveIndex(index);
    setOpen(true);
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      showMenu(selectedIndex);
    }
  }

  function handleOptionKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index + direction + options.length) % options.length);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActiveIndex(event.key === "Home" ? 0 : options.length - 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  return (
    <div ref={rootRef} className={styles.statusDropdown}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.statusDropdownTrigger}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => open ? setOpen(false) : showMenu()}
        onKeyDown={handleTriggerKeyDown}
      >
        {label(value)}
        <ChevronDown size={16} aria-hidden className={open ? styles.statusDropdownChevronOpen : ""} />
      </button>
      {open && (
        <div className={styles.statusDropdownMenu} role="menu" aria-label="Choose order status">
          {options.map((option, index) => (
            <button
              key={option}
              ref={(element) => { optionRefs.current[index] = element; }}
              type="button"
              role="menuitemradio"
              aria-checked={option === value}
              className={styles.statusDropdownOption}
              onClick={() => {
                onChange(option);
                setOpen(false);
                triggerRef.current?.focus();
              }}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
            >
              <span>{label(option)}</span>
              {option === value && <Check size={15} aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersManager({ initialOrders, readOnly = false }: { initialOrders: AdminOrder[]; readOnly?: boolean }) {
  const { showToast } = useToast();
  const [orders, setOrders] = useState(initialOrders);
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("all");
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState<Record<string, { status: string; vehicle: string; driver: string; deliveryRateAgreed: boolean }>>(
    Object.fromEntries(initialOrders.map((order) => [order.id, {
      status: order.status === "paid" ? "processing" : order.status,
      vehicle: order.vehicle_registration ?? "",
      driver: order.driver_phone ? formatGhanaPhone(order.driver_phone) : "",
      deliveryRateAgreed: order.delivery_rate_agreed,
    }])),
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, { kind: "success" | "error"; text: string }>>({});

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredOrders = orders.filter((order) => {
    if (!matchesFilter(order, activeFilter)) return false;
    if (!normalizedQuery) return true;
    const searchable = [
      order.reference,
      order.customer_name,
      order.customer_phone,
      order.customer_email ?? "",
      order.address_line,
      order.city,
      order.region,
      ...(order.order_items ?? []).map((item) => item.product_title),
    ].join(" ").toLocaleLowerCase();
    return searchable.includes(normalizedQuery);
  });
  const awaitingPaymentCount = orders.filter((order) => matchesFilter(order, "awaiting_payment")).length;
  const activeFulfillmentCount = orders.filter((order) => ["paid", "processing", "out_for_delivery"].includes(order.status) && order.payment_status === "paid").length;
  const deliveredCount = orders.filter((order) => order.status === "delivered").length;

  function updateDraft(id: string, field: "status" | "vehicle" | "driver" | "deliveryRateAgreed", value: string | boolean) {
    setDrafts((current) => ({ ...current, [id]: { ...current[id], [field]: value } }));
  }

  async function save(order: AdminOrder) {
    const draft = drafts[order.id];
    if (!draft) return;
    setBusy(order.id);
    setMessages((current) => ({ ...current, [order.id]: { kind: "success", text: "" } }));
    try {
      if (readOnly) {
        setOrders((current) => current.map((entry) => entry.id === order.id
          ? {
            ...entry,
            status: draft.status,
            vehicle_registration: draft.vehicle,
            driver_phone: draft.driver,
            delivery_rate_agreed: draft.deliveryRateAgreed,
          }
          : entry));
        setDrafts((current) => ({
          ...current,
          [order.id]: { ...draft },
        }));
        setMessages((current) => ({
          ...current,
          [order.id]: { kind: "success", text: "Preview only: status changed locally. It was not saved and no SMS was sent." },
        }));
        return;
      }

      const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: draft.status,
          vehicleRegistration: draft.vehicle,
          driverPhone: draft.driver,
          deliveryRateAgreed: draft.deliveryRateAgreed,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Order could not be updated.");
      const deliveryNotificationType = draft.status === "out_for_delivery"
        ? "customer_out_for_delivery"
        : draft.status === "delivered" ? "customer_delivered" : null;
      setOrders((current) => current.map((entry) => entry.id === order.id
        ? {
          ...entry,
          status: draft.status,
          vehicle_registration: draft.vehicle,
          driver_phone: draft.driver,
          delivery_rate_agreed: draft.deliveryRateAgreed,
          sms_notifications: deliveryNotificationType && order.sms_consent
            ? [
              ...(entry.sms_notifications ?? []).filter((sms) => sms.notification_type !== deliveryNotificationType),
              {
                notification_type: deliveryNotificationType,
                status: result.notificationError ? "failed" : "sent",
                error_message: result.notificationError,
              },
            ]
            : entry.sms_notifications,
        }
        : entry));
      setDrafts((current) => ({
        ...current,
        [order.id]: { ...draft },
      }));
      setMessages((current) => ({
        ...current,
        [order.id]: result.notificationError
          ? { kind: "error", text: `Order updated, but delivery SMS failed: ${result.notificationError}` }
          : {
            kind: "success",
            text: draft.status === "delivered"
              ? "Order marked delivered and customer SMS accepted by the configured provider."
              : draft.status === "out_for_delivery"
                ? "Order marked out for delivery and the customer was sent the vehicle and driver details."
                : "Order status updated.",
          },
      }));
      showToast(result.notificationError
        ? { title: "Order updated", description: `SMS could not be sent: ${result.notificationError}`, variant: "error" }
        : {
          title: draft.status === "delivered" ? "Order delivered" : draft.status === "out_for_delivery" ? "Order out for delivery" : "Order updated",
          description: draft.status === "delivered"
            ? "Customer delivery SMS was accepted by the configured provider."
            : draft.status === "out_for_delivery"
              ? "Customer vehicle and driver details were sent."
              : `Order ${order.reference} status saved.`,
          variant: "success",
        });
    } catch (cause) {
      setMessages((current) => ({
        ...current,
        [order.id]: { kind: "error", text: cause instanceof Error ? cause.message : "Order could not be updated." },
      }));
      showToast({ title: "Order update failed", description: cause instanceof Error ? cause.message : "Order could not be updated.", variant: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function retryOwnerSms(order: AdminOrder) {
    setBusy(order.id);
    setMessages((current) => ({ ...current, [order.id]: { kind: "success", text: "" } }));
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.id)}/owner-sms`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Owner SMS could not be sent.");
      setOrders((current) => current.map((entry) => entry.id === order.id
        ? {
          ...entry,
          sms_notifications: [
            ...(entry.sms_notifications ?? []).filter((sms) => sms.notification_type !== "owner_order"),
            { notification_type: "owner_order", status: "sent", error_message: null },
          ],
        }
        : entry));
      setMessages((current) => ({ ...current, [order.id]: { kind: "success", text: "Owner order SMS was accepted by the configured provider." } }));
      showToast({ title: "Owner SMS sent", description: `Order ${order.reference} notification accepted by the configured provider.`, variant: "success" });
    } catch (cause) {
      setMessages((current) => ({
        ...current,
        [order.id]: { kind: "error", text: cause instanceof Error ? cause.message : "Owner SMS could not be sent." },
      }));
      showToast({ title: "Owner SMS failed", description: cause instanceof Error ? cause.message : "Owner SMS could not be sent.", variant: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function retryCustomerSms(order: AdminOrder) {
    setBusy(order.id);
    setMessages((current) => ({ ...current, [order.id]: { kind: "success", text: "" } }));
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.id)}/customer-sms`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Customer confirmation SMS could not be sent.");
      setOrders((current) => current.map((entry) => entry.id === order.id
        ? {
          ...entry,
          sms_notifications: [
            ...(entry.sms_notifications ?? []).filter((sms) => sms.notification_type !== "customer_order_confirmed"),
            { notification_type: "customer_order_confirmed", status: "sent", error_message: null },
          ],
        }
        : entry));
      setMessages((current) => ({ ...current, [order.id]: { kind: "success", text: "Customer confirmation SMS was accepted by the configured provider." } }));
      showToast({ title: "Customer SMS sent", description: `Order ${order.reference} confirmation accepted by the configured provider.`, variant: "success" });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Customer confirmation SMS could not be sent.";
      setMessages((current) => ({ ...current, [order.id]: { kind: "error", text: message } }));
      showToast({ title: "Customer SMS failed", description: message, variant: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function retryDeliverySms(order: AdminOrder) {
    setBusy(order.id);
    setMessages((current) => ({ ...current, [order.id]: { kind: "success", text: "" } }));
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.id)}/delivery-sms`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Delivery SMS could not be sent.");
      setOrders((current) => current.map((entry) => entry.id === order.id
        ? {
          ...entry,
          sms_notifications: [
            ...(entry.sms_notifications ?? []).filter((sms) => sms.notification_type !== "customer_out_for_delivery"),
            { notification_type: "customer_out_for_delivery", status: "sent", error_message: null },
          ],
        }
        : entry));
      setMessages((current) => ({ ...current, [order.id]: { kind: "success", text: "Vehicle and driver details SMS was accepted by the configured provider." } }));
      showToast({ title: "Delivery SMS sent", description: `Vehicle and driver details for order ${order.reference} were sent.`, variant: "success" });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Delivery SMS could not be sent.";
      setMessages((current) => ({ ...current, [order.id]: { kind: "error", text: message } }));
      showToast({ title: "Delivery SMS failed", description: message, variant: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function deleteOrder(order: AdminOrder) {
    if (readOnly || busy) return;
    const confirmed = window.confirm(
      `Permanently delete order ${order.reference} for ${order.customer_name}? Its items and SMS records will also be deleted. This cannot be undone.`,
    );
    if (!confirmed) return;

    setBusy(order.id);
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.id)}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Order could not be deleted.");

      setOrders((current) => current.filter((entry) => entry.id !== order.id));
      setDrafts((current) => {
        const next = { ...current };
        delete next[order.id];
        return next;
      });
      setMessages((current) => {
        const next = { ...current };
        delete next[order.id];
        return next;
      });
      showToast({ title: "Order deleted", description: `Order ${order.reference} and its records were deleted.`, variant: "success" });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Order could not be deleted.";
      setMessages((current) => ({ ...current, [order.id]: { kind: "error", text: message } }));
      showToast({ title: "Order deletion failed", description: message, variant: "error" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className={styles.list}>
      {readOnly && <p className={styles.previewNotice}>Preview mode: status changes can be tested locally, but are not saved and no SMS is sent.</p>}
      <section className={styles.overview} aria-label="Order summary">
        <article className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Total orders</span>
          <strong className={styles.summaryValue}>{orders.length}</strong>
        </article>
        <article className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Awaiting payment</span>
          <strong className={styles.summaryValue}>{awaitingPaymentCount}</strong>
        </article>
        <article className={styles.summaryCard}>
          <span className={styles.summaryLabel}>In fulfillment</span>
          <strong className={styles.summaryValue}>{activeFulfillmentCount}</strong>
        </article>
        <article className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Delivered</span>
          <strong className={styles.summaryValue}>{deliveredCount}</strong>
        </article>
      </section>

      <section className={styles.orderTools} aria-label="Search and filter orders">
        <label className={styles.searchBox}>
          <Search size={17} aria-hidden />
          <span className="sr-only">Search orders</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search reference, customer, phone or item"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear order search">
              <X size={16} />
            </button>
          )}
        </label>
        <div className={styles.filters} aria-label="Filter orders by status">
          {orderFilters.map((filter) => {
            const count = filter.id === "all" ? orders.length : orders.filter((order) => matchesFilter(order, filter.id)).length;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={activeFilter === filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`${styles.filterButton} ${activeFilter === filter.id ? styles.filterButtonActive : ""}`}
              >
                {filter.label}<span>{count}</span>
              </button>
            );
          })}
        </div>
        <p className={styles.resultCount} aria-live="polite">
          Showing {filteredOrders.length} of {orders.length} orders
        </p>
      </section>

      {filteredOrders.map((order) => {
        const draft = drafts[order.id];
        const orderConfirmationSms = order.sms_notifications?.find((sms) => sms.notification_type === "customer_order_confirmed");
        const deliveryUpdateSms = order.sms_notifications?.find((sms) => sms.notification_type === "customer_out_for_delivery");
        const deliverySms = order.sms_notifications?.find((sms) => sms.notification_type === "customer_delivered");
        const ownerSms = order.sms_notifications?.find((sms) => sms.notification_type === "owner_order");
        const statuses = order.payment_status === "paid" ? editableStatuses : [];
        return (
          <article key={order.id} className={styles.order}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-signal">Order {order.reference}</p>
                <h2 className="mt-1 font-display text-xl font-semibold text-brand-deep">{order.customer_name}</h2>
                <p className="mt-1 text-xs text-brand-ink/55">{new Date(order.created_at).toLocaleString("en-GH")}</p>
              </div>
              <div className="flex gap-2 text-xs">
                <span className="rounded-full bg-white px-3 py-1.5 font-semibold text-brand-deep">{label(order.status)}</span>
                <span className={`rounded-full px-3 py-1.5 font-semibold ${order.payment_status === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>{label(order.payment_status)}</span>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => void deleteOrder(order)}
                    disabled={busy !== null}
                    aria-label={`Delete order ${order.reference}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    {busy === order.id ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    Delete
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1fr]">
              <div>
                <h3 className="text-sm font-semibold text-brand-deep">Items</h3>
                <ul className="mt-2 space-y-2 text-sm">
                  {order.order_items?.map((item) => (
                    <li key={item.id} className={styles.orderItem}>
                      <div className={styles.orderItemImage}>
                        {item.product_image_url ? (
                          <ProductImageWithWatermark
                            src={item.product_image_url}
                            alt={item.product_image_alt || item.product_title}
                            fill
                            unoptimized={item.product_image_url.startsWith("http")}
                            sizes="56px"
                          />
                        ) : <Package size={20} aria-hidden />}
                      </div>
                      <div className={styles.orderItemInfo}>
                        <p className={styles.orderItemTitle}>{item.product_title}</p>
                        <p className={styles.orderItemQuantity}>Quantity: {item.quantity}</p>
                      </div>
                      <span className={styles.orderItemPrice}>{formatPrice(Number(item.line_total_ghs))}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 border-t border-brand/10 pt-3 text-sm text-brand-deep">
                  <p className="flex justify-between"><span>Products</span><strong>{formatPrice(Number(order.subtotal_ghs))}</strong></p>
                  <p className="mt-1 flex justify-between gap-2"><span>Delivery charge</span><strong className="text-right">
                    {Number(order.delivery_fee_ghs) > 0
                      ? `${formatPrice(Number(order.delivery_fee_ghs))} (Previous order)`
                      : order.delivery_rate_agreed ? "Agreed By Phone" : "To Be Agreed By Phone"}
                  </strong></p>
                  <p className="mt-2 flex justify-between font-semibold"><span>Paid Online</span><strong>{formatPrice(Number(order.total_ghs))}</strong></p>
                </div>
              </div>
              <div className="text-sm text-brand-ink/70">
                <h3 className="font-semibold text-brand-deep">Customer and delivery</h3>
                <p className="mt-2"><a className="font-semibold text-brand hover:underline" href={`tel:${formatGhanaPhone(order.customer_phone).replace(/\s/g, "")}`}>{formatGhanaPhone(order.customer_phone)}</a>{order.customer_email ? ` · ${order.customer_email}` : ""}</p>
                <p className="mt-1">{order.address_line}, {order.city}, {order.region}</p>
                {order.delivery_notes && <p className="mt-1 text-xs">Note: {order.delivery_notes}</p>}
                {order.vehicle_registration && <p className="mt-2 text-xs">Vehicle {order.vehicle_registration} · Driver {order.driver_phone ? formatGhanaPhone(order.driver_phone) : ""}</p>}
                {ownerSms && (
                  <p className={`mt-2 text-xs ${ownerSms.status === "sent" ? "text-emerald-700" : "text-red-700"}`}>
                    Owner SMS: {label(ownerSms.status)}{ownerSms.error_message ? ` — ${ownerSms.error_message}` : ""}
                    {ownerSms.status !== "sent" && !readOnly && <button type="button" onClick={() => void retryOwnerSms(order)} disabled={busy === order.id} className="ml-2 font-semibold underline disabled:opacity-50">Retry</button>}
                  </p>
                )}
                {orderConfirmationSms && (
                  <p className={`mt-2 text-xs ${orderConfirmationSms.status === "sent" ? "text-emerald-700" : "text-red-700"}`}>
                    Customer order SMS: {label(orderConfirmationSms.status)}{orderConfirmationSms.error_message ? ` — ${orderConfirmationSms.error_message}` : ""}
                    {orderConfirmationSms.status !== "sent" && !readOnly && <button type="button" onClick={() => void retryCustomerSms(order)} disabled={busy !== null} className="ml-2 font-semibold underline disabled:opacity-50">Retry</button>}
                  </p>
                )}
                {order.status === "out_for_delivery" && (
                  <p className={`mt-2 text-xs ${deliveryUpdateSms?.status === "sent" ? "text-emerald-700" : "text-red-700"}`}>
                    Vehicle and driver SMS: {deliveryUpdateSms ? label(deliveryUpdateSms.status) : order.sms_consent ? "Not sent" : "Not requested"}
                    {deliveryUpdateSms?.error_message ? ` — ${deliveryUpdateSms.error_message}` : ""}
                    {!readOnly && order.sms_consent && deliveryUpdateSms?.status !== "sent" && deliveryUpdateSms?.status !== "pending" && (
                      <button type="button" onClick={() => void retryDeliverySms(order)} disabled={busy !== null} className="ml-2 font-semibold underline disabled:opacity-50">
                        {deliveryUpdateSms?.status === "failed" ? "Retry" : "Send details"}
                      </button>
                    )}
                  </p>
                )}
                {deliverySms && <p className={`mt-2 text-xs ${deliverySms.status === "sent" ? "text-emerald-700" : "text-red-700"}`}>Delivered SMS: {label(deliverySms.status)}{deliverySms.error_message ? ` — ${deliverySms.error_message}` : ""}</p>}
              </div>
            </div>

            {statuses.length > 0 && (!readOnly || order.status !== "delivered") && (
              <div className={`mt-5 grid gap-3 border-t border-brand/10 pt-4 sm:items-end ${readOnly ? "sm:grid-cols-[16rem_auto]" : "sm:grid-cols-[1fr_1fr_1fr_auto]"}`}>
                {!order.delivery_rate_agreed && order.payment_status === "paid" && (
                  <label className="flex items-start gap-2 text-xs leading-relaxed text-brand-ink/70 sm:col-span-full">
                    <input
                      type="checkbox"
                      checked={draft?.deliveryRateAgreed ?? false}
                      onChange={(event) => updateDraft(order.id, "deliveryRateAgreed", event.target.checked)}
                      className="mt-0.5"
                    />
                    <span>I called the customer and they agreed to the delivery charge. Required before fulfillment.</span>
                  </label>
                )}
                <div className={styles.statusControl}>
                  <span>Set order status</span>
                  {draft && <StatusDropdown value={draft.status} options={statuses} onChange={(value) => updateDraft(order.id, "status", value)} />}
                </div>
                {!readOnly && <>
                  <label className="text-xs font-semibold text-brand-ink/70">Vehicle registration
                    <input value={draft?.vehicle ?? ""} onChange={(event) => updateDraft(order.id, "vehicle", event.target.value)} placeholder="e.g. GR 1234-24" className="admin-input" />
                  </label>
                  <label className="text-xs font-semibold text-brand-ink/70">Driver phone
                    <input type="tel" value={draft?.driver ?? ""} onChange={(event) => updateDraft(order.id, "driver", event.target.value)} placeholder="+233 24 123 4567" className="admin-input" />
                  </label>
                </>}
                <button
                  type="button"
                  onClick={() => void save(order)}
                  disabled={busy === order.id || (!order.delivery_rate_agreed && order.payment_status === "paid" && !draft?.deliveryRateAgreed)}
                  className={`btn-primary !px-4 !py-2.5 disabled:opacity-60 ${readOnly ? styles.previewUpdateButton : ""}`}
                >
                  {busy === order.id ? <LoaderCircle size={15} className="animate-spin" /> : <Save size={15} />}
                  {readOnly ? "Preview update" : order.status === "delivered" && draft?.status === "delivered" ? "Retry SMS" : "Update status"}
                </button>
              </div>
            )}
            {messages[order.id]?.text && (
              <p role={messages[order.id].kind === "error" ? "alert" : "status"} className={`mt-3 rounded-xl p-3 text-sm ${messages[order.id].kind === "error" ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>
                {messages[order.id].text}
              </p>
            )}
          </article>
        );
      })}
      {orders.length === 0 && <div className="glass rounded-2xl p-8 text-center text-sm text-brand-ink/60">Orders will appear here after customers begin checkout.</div>}
      {orders.length > 0 && filteredOrders.length === 0 && (
        <div className={styles.noMatches}>
          <h2 className="font-display text-lg font-semibold text-brand-deep">No matching orders</h2>
          <p className="mt-1 text-sm text-brand-ink/60">Try another search or status filter.</p>
          <button type="button" onClick={() => { setActiveFilter("all"); setQuery(""); }} className="btn-glass mt-4">Clear filters</button>
        </div>
      )}
    </div>
  );
}
