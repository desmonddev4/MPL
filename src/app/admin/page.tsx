import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Clock3,
  CreditCard,
  ExternalLink,
  PackageCheck,
  Truck,
} from "lucide-react";
import AdminNav from "@/components/AdminNav";
import { formatPrice } from "@/lib/content";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/server";
import { previewOrders, previewProducts } from "@/lib/admin-preview-data";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Store dashboard" };

type DashboardOrder = {
  id: string;
  reference: string;
  customer_name: string;
  created_at: string;
  status: string;
  payment_status: string;
  total_ghs: number;
  order_items: { product_title: string; quantity: number }[];
};

function statusLabel(status: string) {
  return status.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function AdminDashboardPage() {
  const user = await requireAdmin();
  let counts = {
    products: previewProducts.length,
    totalOrders: previewOrders.length,
    pending: previewOrders.filter((order) => order.payment_status === "pending").length,
    paid: previewOrders.filter((order) => order.payment_status === "paid").length,
    processing: previewOrders.filter((order) => order.status === "processing").length,
    outForDelivery: previewOrders.filter((order) => order.status === "out_for_delivery").length,
    delivered: previewOrders.filter((order) => order.status === "delivered").length,
  };
  let recentOrders: DashboardOrder[] = previewOrders.map((order) => ({
    id: order.id,
    reference: order.reference,
    customer_name: order.customer_name,
    created_at: order.created_at,
    status: order.status,
    payment_status: order.payment_status,
    total_ghs: order.total_ghs,
    order_items: order.order_items.map((item) => ({ product_title: item.product_title, quantity: item.quantity })),
  }));

  if (!user.preview) {
    const supabase = getSupabaseAdmin();
    const [products, totalOrders, pending, paid, processing, outForDelivery, delivered, latest] = await Promise.all([
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase.from("orders").select("id", { count: "exact", head: true }).eq("payment_status", "pending"),
      supabase.from("orders").select("id", { count: "exact", head: true }).eq("payment_status", "paid"),
      supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "processing"),
      supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "out_for_delivery"),
      supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "delivered"),
      supabase.from("orders")
        .select("id, reference, customer_name, created_at, status, payment_status, total_ghs, order_items(product_title, quantity)")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);
    const errors = [products.error, totalOrders.error, pending.error, paid.error, processing.error, outForDelivery.error, delivered.error, latest.error].filter(Boolean);
    if (errors.length) throw new Error(`Could not load dashboard data: ${errors.map((error) => error?.message).join("; ")}`);

    counts = {
      products: products.count ?? 0,
      totalOrders: totalOrders.count ?? 0,
      pending: pending.count ?? 0,
      paid: paid.count ?? 0,
      processing: processing.count ?? 0,
      outForDelivery: outForDelivery.count ?? 0,
      delivered: delivered.count ?? 0,
    };
    recentOrders = (latest.data ?? []) as DashboardOrder[];
  }

  const inFulfillment = counts.processing + counts.outForDelivery;
  const maxFlowCount = Math.max(counts.pending, counts.processing, counts.outForDelivery, counts.delivered, 1);
  const summaryCards = [
    { title: "Product catalog", value: counts.products, note: "Listings in your store", icon: Boxes, href: "/admin/products", tone: "blue" },
    { title: "Total orders", value: counts.totalOrders, note: `${counts.paid} payment-confirmed`, icon: ClipboardList, href: "/admin/orders", tone: "violet" },
    { title: "Awaiting payment", value: counts.pending, note: "Payment not yet confirmed", icon: CreditCard, href: "/admin/orders", tone: "amber" },
    { title: "In fulfillment", value: inFulfillment, note: `${counts.delivered} delivered`, icon: Truck, href: "/admin/orders", tone: "green" },
  ];
  const flow = [
    { label: "Awaiting payment", value: counts.pending, icon: Clock3, tone: "amber" },
    { label: "Processing", value: counts.processing, icon: Activity, tone: "blue" },
    { label: "Out for delivery", value: counts.outForDelivery, icon: Truck, tone: "violet" },
    { label: "Delivered", value: counts.delivered, icon: CheckCircle2, tone: "green" },
  ];
  const today = new Intl.DateTimeFormat("en-GH", { weekday: "long", month: "long", day: "numeric" }).format(new Date());

  return (
    <>
      <AdminNav email={user.email ?? ""} preview={user.preview} />
      <section className={styles.page}>
        <div className={styles.container}>
          <section className={styles.hero}>
            <div className={styles.heroGlow} aria-hidden="true" />
            <div className={styles.heroContent}>
              <p className={styles.heroDate}>{today}</p>
              <p className={styles.heroEyebrow}><span /> Owner dashboard</p>
              <h1 className={styles.heroTitle}>Welcome back<span>.</span></h1>
              <p className={styles.heroDescription}>A clear view of your shop today. Track orders, monitor fulfillment, and keep your product catalog up to date.</p>
              <div className={styles.heroActions}>
                <Link href="/admin/orders" className={styles.primaryAction}>Review orders <ArrowRight size={16} /></Link>
                <Link href="/admin/products" className={styles.secondaryAction}>Manage products <ArrowUpRight size={15} /></Link>
              </div>
            </div>
            <div className={styles.heroVisual} aria-hidden="true">
              <div className={styles.orbit} />
              <div className={styles.heroIcon}><Boxes size={35} strokeWidth={1.6} /></div>
              <span className={styles.heroDotOne} />
              <span className={styles.heroDotTwo} />
              <span className={styles.heroVisualLabel}>MPL <b>·</b> Commerce</span>
            </div>
          </section>

          {user.preview && (
            <div className={styles.previewNotice}>
              <span className={styles.noticeIcon}><Activity size={16} /></span>
              Preview workspace <span>Sample data only — changes are not saved.</span>
            </div>
          )}

          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionEyebrow}>Your business at a glance</p>
              <h2 className={styles.sectionTitle}>Store overview</h2>
            </div>
            <Link href="/admin/orders" className={styles.viewAll}>View all orders <ArrowRight size={14} /></Link>
          </div>

          <div className={styles.stats}>
            {summaryCards.map(({ title, value, note, icon: Icon, href, tone }, index) => (
              <Link key={title} href={href} className={`${styles.statCard} ${styles[`tone_${tone}`]}`} style={{ animationDelay: `${index * 70}ms` }}>
                <div className={styles.statTop}>
                  <span className={styles.statIcon}><Icon size={19} /></span>
                  <span className={styles.statArrow}><ArrowUpRight size={15} /></span>
                </div>
                <span className={styles.statLabel}>{title}</span>
                <strong className={styles.statValue}>{value.toLocaleString("en-GH")}</strong>
                <span className={styles.statNote}>{note}</span>
              </Link>
            ))}
          </div>

          <div className={styles.dashboardGrid}>
            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <p className={styles.panelEyebrow}>Live pipeline</p>
                  <h2 className={styles.panelTitle}>Order fulfillment</h2>
                </div>
                <span className={styles.panelIcon}><PackageCheck size={18} /></span>
              </div>
              <p className={styles.panelDescription}>See where paid orders are in the delivery process.</p>
              <div className={styles.flowList}>
                {flow.map(({ label: stage, value, icon: Icon, tone }) => (
                  <div key={stage} className={styles.flowRow}>
                    <span className={`${styles.flowIcon} ${styles[`tone_${tone}`]}`}><Icon size={16} /></span>
                    <div className={styles.flowDetails}>
                      <div className={styles.flowText}><span>{stage}</span><strong>{value}</strong></div>
                      <div className={styles.flowTrack}><span className={styles[`bar_${tone}`]} style={{ width: `${Math.max(value ? 8 : 0, Math.round((value / maxFlowCount) * 100))}%` }} /></div>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/admin/orders" className={styles.panelLink}>Open order management <ArrowRight size={14} /></Link>
            </section>

            <section className={`${styles.panel} ${styles.recentPanel}`}>
              <div className={styles.panelHeading}>
                <div>
                  <p className={styles.panelEyebrow}>Latest activity</p>
                  <h2 className={styles.panelTitle}>Recent orders</h2>
                </div>
                <span className={styles.panelIcon}><ClipboardList size={18} /></span>
              </div>
              {recentOrders.length > 0 ? (
                <div className={styles.recentList}>
                  {recentOrders.map((order) => (
                    <Link key={order.id} href="/admin/orders" className={styles.recentOrder}>
                      <span className={styles.recentOrderIcon}><ClipboardList size={16} /></span>
                      <span className={styles.recentDetails}>
                        <span className={styles.recentTopLine}><strong>{order.reference}</strong><span>{formatPrice(Number(order.total_ghs))}</span></span>
                        <span className={styles.recentCustomer}>{order.customer_name}</span>
                        <span className={styles.recentItem}>{order.order_items.map((item) => `${item.quantity} × ${item.product_title}`).join(", ")}</span>
                      </span>
                      <span className={`${styles.statusBadge} ${styles[`status_${order.status}`]}`}>{statusLabel(order.status)}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyRecent}>
                  <span><ClipboardList size={20} /></span>
                  <strong>No orders yet</strong>
                  <p>New customer orders will appear here.</p>
                </div>
              )}
              <Link href="/admin/orders" className={styles.panelLink}>See all orders <ArrowRight size={14} /></Link>
            </section>

            <section className={`${styles.panel} ${styles.shortcutsPanel}`}>
              <div className={styles.panelHeading}>
                <div>
                  <p className={styles.panelEyebrow}>Get things done</p>
                  <h2 className={styles.panelTitle}>Quick access</h2>
                </div>
              </div>
              <div className={styles.shortcutList}>
                <Link href="/admin/products" className={styles.shortcut}>
                  <span className={`${styles.shortcutIcon} ${styles.shortcutBlue}`}><Boxes size={18} /></span>
                  <span><strong>Product catalog</strong><small>Review listings and pricing</small></span>
                  <ArrowRight size={15} />
                </Link>
                <Link href="/admin/orders" className={styles.shortcut}>
                  <span className={`${styles.shortcutIcon} ${styles.shortcutViolet}`}><CreditCard size={18} /></span>
                  <span><strong>Payment queue</strong><small>{counts.pending} order{counts.pending === 1 ? "" : "s"} awaiting payment</small></span>
                  <ArrowRight size={15} />
                </Link>
                <Link href="/shop" target="_blank" rel="noreferrer" className={styles.shortcut}>
                  <span className={`${styles.shortcutIcon} ${styles.shortcutGreen}`}><ExternalLink size={18} /></span>
                  <span><strong>View storefront</strong><small>See the customer shopping experience</small></span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </section>
          </div>

          <aside className={styles.paymentNotice}>
            <span className={styles.paymentNoticeIcon}><CreditCard size={18} /></span>
            <div>
              <strong>Payment and fulfillment safeguards</strong>
              <p>Orders enter fulfillment only after payment is verified. Confirm each product&apos;s current price before enabling checkout.</p>
            </div>
            <ArrowUpRight size={17} className={styles.paymentNoticeArrow} />
          </aside>
        </div>
      </section>
    </>
  );
}
