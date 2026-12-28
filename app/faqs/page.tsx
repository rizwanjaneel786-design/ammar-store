import type { Metadata } from 'next';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';

export const metadata: Metadata = {
  title: 'FAQs — Frequently Asked Questions',
  description: 'Answers to common questions about ordering, delivery, payment and returns at Ammar Store.',
};

const FAQS = [
  {
    q: 'How can I place an order?',
    a: 'Browse our collections, add items to your cart and proceed to checkout. Fill in your delivery details and choose Cash on Delivery or Bank Transfer. You will receive an order reference immediately after placing the order.',
  },
  {
    q: 'Which payment methods do you accept?',
    a: 'We currently accept Cash on Delivery and Bank Transfer. Online card payments will be added once our payment gateway is configured and tested.',
  },
  {
    q: 'How long does delivery take?',
    a: 'Orders are typically delivered within 2–5 working days, depending on your city. Our team confirms every order by phone before dispatch.',
  },
  {
    q: 'Do you offer free delivery?',
    a: 'Yes — delivery is free on orders above Rs. 5,000. For smaller orders a flat delivery charge of Rs. 199 applies.',
  },
  {
    q: 'Can I track my order?',
    a: 'Yes. Use the Track Your Order page with your order reference and the phone number you used at checkout, or sign in to your account to see your order history.',
  },
  {
    q: 'What is your return policy?',
    a: 'Unused products in their original packaging can be returned within 7 days of delivery. Contact our support team to arrange a return or exchange.',
  },
  {
    q: 'Do you offer gift wrapping?',
    a: 'Many of our gift boxes and bundles arrive beautifully packaged. You can also add gift notes in the order notes field at checkout.',
  },
  {
    q: 'How do I contact customer support?',
    a: 'Use the Contact page, email hello@ammarstore.pk, or message us on WhatsApp. We respond within 1–2 business days.',
  },
];

export default function FaqsPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div className="container-page max-w-3xl py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <h1 className="font-display text-3xl font-bold">Frequently Asked Questions</h1>
      <p className="mt-2 text-sm text-muted-foreground">Everything you need to know about shopping with Ammar Store.</p>
      <Accordion type="single" collapsible className="mt-8">
        {FAQS.map((f, i) => (
          <AccordionItem key={i} value={`faq-${i}`}>
            <AccordionTrigger className="text-left text-sm font-semibold">{f.q}</AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
