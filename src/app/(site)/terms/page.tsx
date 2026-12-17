export const metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <main className="bg-white py-24">
      <article className="page-container max-w-4xl">
        <p className="eyebrow">Terms of use</p>
        <h1 className="display-title mt-5 text-5xl text-navy">Clear information. Direct verification.</h1>
        <div className="mt-10 space-y-7 text-base leading-8 text-slate-600">
          <p>This website provides product catalogue information for discovery and enquiry. Sample products, prices, specifications and availability are clearly marked and must be verified with Sandeep Sanitary before any purchase decision.</p>
          <p>Brand names, warranties, certifications, installation requirements, stock, discounts and final prices are valid only when confirmed by the store. Website content does not constitute a binding offer.</p>
          <p>Customers are responsible for confirming product compatibility, dimensions and installation needs. The store can provide current information and guidance based on available products.</p>
          <p>Customer projects, photographs and reviews may be published only with permission. Do not upload content that infringes privacy, intellectual property or applicable law.</p>
        </div>
      </article>
    </main>
  );
}
