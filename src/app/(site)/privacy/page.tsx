export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <main className="bg-white py-24">
      <article className="page-container max-w-4xl">
        <p className="eyebrow">Privacy policy</p>
        <h1 className="display-title mt-5 text-5xl text-navy">How enquiry data is handled.</h1>
        <div className="mt-10 space-y-7 text-base leading-8 text-slate-600">
          <p>Sandeep Sanitary collects information you submit through the contact or review forms, including your name, phone number, optional email, product interest and message. This information is used to respond to your enquiry and manage customer requests.</p>
          <p>Submitted data is stored in the website’s private database and is accessible only through protected administration tools. It is not sold. Production operators should configure secure hosting, access controls, encrypted transport, backups and retention policies appropriate for their business.</p>
          <p>WhatsApp links open WhatsApp’s own service. Review their privacy terms before sharing personal information. Google Maps is provided by Google and may collect technical information under its own policies.</p>
          <p>Customer photographs and reviews should be submitted only with appropriate consent. The store should remove content promptly if consent is withdrawn.</p>
          <p>For questions about personal information, contact Sandeep Sanitary by phone or WhatsApp at 8825388810.</p>
        </div>
      </article>
    </main>
  );
}
