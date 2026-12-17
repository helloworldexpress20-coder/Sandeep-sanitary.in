import Link from "next/link";
import { ArrowRight, Boxes, CircleDollarSign, FolderKanban, GalleryVerticalEnd, Mail, MessageSquareText, PackageCheck, Shapes, ShoppingBasket, Tag, TrendingUp, Users } from "lucide-react";
import { AdminCard, AdminPageHeader } from "@/components/admin/admin-ui";
import { getDashboardStats, getEnquiries, getReviews } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [stats, enquiries, reviews] = await Promise.all([getDashboardStats(), getEnquiries(), getReviews("all")]);
  const cards = [
    ["Total products", stats.products, Boxes, "/admin/products"],
    ["Categories", stats.categories, Shapes, "/admin/categories"],
    ["Total orders", stats.totalOrders, ShoppingBasket, "/admin/orders"],
    ["Pending confirmation", stats.pendingOrders, Mail, "/admin/orders"],
    ["Confirmed orders", stats.confirmedOrders, PackageCheck, "/admin/orders"],
    ["Ready for pickup", stats.readyForPickup, PackageCheck, "/admin/orders"],
    ["Picked up", stats.completedOrders, PackageCheck, "/admin/orders"],
    ["Customers", stats.customers, Users, "/admin/customers"],
    ["Customer enquiries", stats.enquiries, Mail, "/admin/enquiries"],
    ["Published reviews", stats.publishedReviews, MessageSquareText, "/admin/reviews"],
    ["Gallery photographs", stats.galleryItems, GalleryVerticalEnd, "/admin/gallery"],
    ["Customer projects", stats.projects, FolderKanban, "/admin/projects"],
    ["Verified brands", stats.brands, Tag, "/admin/brands"]
  ] as const;
  const latestEnquiries = enquiries.slice(0, 4);
  const latestReviews = reviews.slice(0, 4);
  const completedSales = stats.completedSales;
  return (
    <div>
      <AdminPageHeader
        eyebrow="Overview"
        title="Good morning, owner."
        description="Manage catalogue content, customer communication and public-facing business information from one secure workspace."
        action={<Link href="/admin/products" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-navy px-5 py-2 text-sm font-bold text-white hover:bg-teal">Manage products <ArrowRight className="h-4 w-4" /></Link>}
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value, Icon, href]) => {
          const StatIcon = Icon as typeof Boxes;
          return (
            <Link key={label} href={href}>
              <AdminCard className="p-5 transition hover:border-teal">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-mist text-teal"><StatIcon className="h-4 w-4" /></span>
                  <ArrowRight className="h-4 w-4 text-slate-300" />
                </div>
                <p className="mt-5 text-3xl font-extrabold text-navy">{value}</p>
                <p className="mt-1 text-sm font-semibold text-slate-500">{label}</p>
              </AdminCard>
            </Link>
          );
        })}
      </div>
      <AdminCard className="mt-5 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mist text-teal"><CircleDollarSign className="h-5 w-5" /></span>
          <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Completed pickup sales</p><p className="mt-1 font-display text-2xl font-extrabold text-navy">{formatCurrency(completedSales)}</p></div>
        </div>
        <p className="max-w-xl text-sm leading-6 text-slate-500">Sales include only orders marked Picked Up. Online payments and home delivery are not supported.</p>
      </AdminCard>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <AdminCard>
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div><h2 className="font-display text-xl font-bold text-navy">Recent enquiries</h2><p className="mt-1 text-xs text-slate-400">Customer contact requests received through the website.</p></div>
            <Link href="/admin/enquiries" className="text-xs font-bold text-teal">View all</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {latestEnquiries.length ? latestEnquiries.map((enquiry) => (
              <div key={enquiry.id} className="flex items-center gap-4 p-5">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-navy text-sm font-bold text-white">{enquiry.name.slice(0, 1).toUpperCase()}</span>
                <div className="min-w-0 flex-1"><p className="truncate font-bold text-navy">{enquiry.name}</p><p className="truncate text-xs text-slate-500">{enquiry.productInterest || enquiry.message}</p></div>
                <span className={`status-pill ${enquiry.status === "new" ? "warning" : "neutral"}`}>{enquiry.status}</span>
              </div>
            )) : <p className="p-8 text-center text-sm text-slate-500">No customer enquiries yet.</p>}
          </div>
        </AdminCard>
        <AdminCard>
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div><h2 className="font-display text-xl font-bold text-navy">Review moderation</h2><p className="mt-1 text-xs text-slate-400">Approve only genuine customer feedback.</p></div>
            <Link href="/admin/reviews" className="text-xs font-bold text-teal">Moderate</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {latestReviews.length ? latestReviews.map((review) => (
              <div key={review.id} className="p-5">
                <div className="flex items-center justify-between gap-3"><p className="font-bold text-navy">{review.customerName}</p><span className={`status-pill ${review.status === "approved" ? "success" : review.status === "pending" ? "warning" : "danger"}`}>{review.status}</span></div>
                <p className="mt-2 line-clamp-2 text-sm text-slate-500">{review.content}</p>
                <p className="mt-2 text-xs text-slate-400">{formatDate(review.createdAt)}</p>
              </div>
            )) : <p className="p-8 text-center text-sm text-slate-500">No review submissions yet.</p>}
          </div>
        </AdminCard>
      </div>
      <AdminCard className="mt-8 flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-700"><TrendingUp className="h-5 w-5" /></span>
        <div className="flex-1"><h2 className="font-bold text-navy">Website analytics integration</h2><p className="mt-1 text-sm text-slate-500">Visitor analytics is not configured. Add a privacy-conscious analytics provider through the deployment environment when required.</p></div>
        <span className="status-pill warning">Not configured</span>
      </AdminCard>
    </div>
  );
}
