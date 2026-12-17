import { ExternalLink, Star } from "lucide-react";
import { ReviewForm, ReviewList } from "@/components/review-content";
import { SectionHeading } from "@/components/section-heading";
import { getReviews, getSettings } from "@/lib/db";

export const metadata = {
  title: "Customer Reviews",
  description: "Read genuine approved Sandeep Sanitary customer reviews or share your experience with the Ichak More store."
};

export default async function ReviewsPage() {
  const [reviews, settings] = await Promise.all([getReviews(), getSettings()]);
  return (
    <>
      <section className="bg-navy py-24 text-white">
        <div className="grid-lines absolute inset-0 opacity-40" />
        <div className="page-container relative">
          <SectionHeading eyebrow="Customer voices" title="Trust is built on genuine feedback." description="No demo reviews, invented names or fake ratings. Customer submissions are moderated and only approved feedback is published." light />
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="button-secondary"><ExternalLink className="h-4 w-4" /> Open Google Maps listing</a>
          </div>
        </div>
      </section>
      <section className="bg-[#f5f8f8] py-20">
        <div className="page-container">
          <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            Verified-purchase labels are used only when Sandeep Sanitary can genuinely verify the transaction.
          </div>
          <div className="mt-8"><ReviewList reviews={reviews} /></div>
          <div className="mt-14 grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <SectionHeading eyebrow="Review policy" title="Help future customers choose confidently." description="Share what was useful, what could improve and what you purchased. Your submission remains private until approved." />
            </div>
            <ReviewForm />
          </div>
        </div>
      </section>
    </>
  );
}
