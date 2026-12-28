import type { Metadata } from 'next';

const PAGES: Record<string, { title: string; description: string; sections: { h: string; p: string[] }[] }> = {
  shipping: {
    title: 'Shipping Policy',
    description: 'Ammar Store shipping and delivery policy for orders across Pakistan.',
    sections: [
      { h: 'Delivery Coverage', p: ['We deliver to supported cities across Pakistan, including Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar and many more.'] },
      { h: 'Delivery Charges', p: ['A flat delivery charge of Rs. 199 applies to orders below Rs. 5,000. Orders of Rs. 5,000 or more are delivered free of charge.'] },
      { h: 'Delivery Time', p: ['Orders are usually delivered within 2–5 working days after confirmation. Our team calls to confirm every order before dispatch.'] },
      { h: 'Order Confirmation', p: ['Please make sure your phone number is correct at checkout. Orders that cannot be confirmed by phone may be delayed or cancelled.'] },
    ],
  },
  returns: {
    title: 'Return Policy',
    description: 'Ammar Store return and exchange policy for unused products in original condition.',
    sections: [
      { h: 'Return Window', p: ['Unused products in their original packaging can be returned within 7 days of delivery.'] },
      { h: 'Eligibility', p: ['To be eligible for a return, items must be unused, in original condition and with all packaging and tags included. For hygiene reasons, opened cosmetics, skincare and personal care items cannot be returned.'] },
      { h: 'How to Return', p: ['Contact our support team via the Contact page or WhatsApp with your order reference. Our team will guide you through the return process.'] },
      { h: 'Refunds and Exchanges', p: ['Once the returned item is received and inspected, we will offer an exchange or refund to your original payment method. Delivery charges are non-refundable.'] },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    description: 'How Ammar Store collects, uses and protects your personal information.',
    sections: [
      { h: 'Information We Collect', p: ['We collect the information you provide at checkout (name, phone number, delivery address) and, if you create an account, your email address. We use this only to process and deliver your orders.'] },
      { h: 'How We Use Your Information', p: ['Your information is used to confirm orders, arrange delivery, provide customer support and, if you subscribe, send newsletter updates. We never sell your personal data to third parties.'] },
      { h: 'Data Security', p: ['Your data is stored securely with industry-standard protections. Payment is handled through Cash on Delivery or Bank Transfer — we never store card information.'] },
      { h: 'Your Rights', p: ['You may request access to, correction of, or deletion of your personal data by contacting us at hello@ammarstore.pk.'] },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    description: 'Terms and conditions for shopping with Ammar Store.',
    sections: [
      { h: 'Using This Website', p: ['By placing an order with Ammar Store, you agree to these terms. Please read them carefully before checkout.'] },
      { h: 'Orders and Pricing', p: ['All prices are listed in Pakistani Rupees (PKR). We reserve the right to update prices, offers and product availability at any time. An order is confirmed only after our team verifies it by phone.'] },
      { h: 'Product Information', p: ['We take care to display products accurately. Slight variations in colour and packaging may occur. Sample catalogue items are clearly marked and will be replaced by actual shop inventory.'] },
      { h: 'Liability', p: ['Ammar Store is not liable for delays caused by courier services, weather or events beyond our reasonable control. Our liability is limited to the value of the products purchased.'] },
      { h: 'Contact', p: ['For any questions about these terms, contact us at hello@ammarstore.pk.'] },
    ],
  },
};

interface Props {
  params: { slug: string };
}

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = PAGES[params.slug];
  if (!page) return { title: 'Not Found' };
  return { title: page.title, description: page.description };
}

export default function PolicyPage({ params }: Props) {
  const page = PAGES[params.slug];
  if (!page) return null;

  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="font-display text-3xl font-bold">{page.title}</h1>
      <div className="mt-8 space-y-8">
        {page.sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-lg font-semibold text-charcoal">{s.h}</h2>
            {s.p.map((para, i) => (
              <p key={i} className="mt-2 text-sm leading-relaxed text-muted-foreground">{para}</p>
            ))}
          </section>
        ))}
      </div>
      <p className="mt-12 border-t pt-6 text-xs text-muted-foreground">
        Last updated: December 2026. Questions? Contact us at hello@ammarstore.pk.
      </p>
    </div>
  );
}
