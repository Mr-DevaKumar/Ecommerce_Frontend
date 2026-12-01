import { Link, NavLink } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { STORE_NAME } from '../lib/env';
import { BUSINESS as B, hasContact } from '../lib/business';
import { FREE_SHIPPING_ABOVE, SHIPPING_FEE } from '../lib/pricing';
import { money } from '../lib/format';

const NAV = [
  ['/shipping-policy', 'Shipping policy'],
  ['/refund-policy', 'Refund & cancellation'],
  ['/privacy-policy', 'Privacy policy'],
  ['/terms', 'Terms & conditions'],
  ['/contact', 'Contact us'],
];

const emailText = B.email || 'the contact email listed on our Contact page';

function Layout({ title, intro, children, updated = true }) {
  return (
    <div className="container-luxe py-14">
      <div className="mb-12 text-center">
        <p className="eyebrow mb-3">{STORE_NAME}</p>
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {intro && <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-500">{intro}</p>}
        {updated && <p className="mt-3 text-xs text-slate-400">Last updated: {B.lastUpdated}</p>}
      </div>
      <div className="grid gap-12 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Policies" className="lg:sticky lg:top-32 lg:self-start">
          <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:border-l lg:border-slate-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {NAV.map(([to, label]) => (
              <li key={to}>
                <NavLink to={to} className={({ isActive }) =>
                  `block whitespace-nowrap rounded-full px-4 py-2 text-sm transition lg:rounded-none lg:border-l-2 lg:py-2.5 lg:pl-5 lg:-ml-px ${
                    isActive ? 'bg-slate-800 text-white lg:border-indigo-600 lg:bg-transparent lg:text-indigo-600' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-900 lg:border-transparent lg:bg-transparent lg:ring-0'}`}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <article className="max-w-3xl space-y-10 text-[15px] leading-relaxed text-slate-600">{children}</article>
      </div>
    </div>
  );
}

function Section({ n, title, children }) {
  return (
    <section>
      <h2 className="mb-3 text-xl text-slate-900"><span className="mr-2 text-slate-300">{String(n).padStart(2, '0')}</span>{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
const List = ({ items }) => <ul className="list-disc space-y-1.5 pl-5 marker:text-slate-300">{items.map((i, k) => <li key={k}>{i}</li>)}</ul>;

/* ───────────────────────── Shipping ───────────────────────── */
export function ShippingPolicy() {
  return (
    <Layout title="Shipping policy" intro={`How and when your ${STORE_NAME} order reaches you.`}>
      <Section n={1} title="Where we deliver">
        <p>We currently deliver to addresses across India that have a valid 6-digit PIN code. Enter your full address at checkout; if a location cannot be served, we will contact you and refund the order in full.</p>
      </Section>
      <Section n={2} title="Shipping charges">
        <List items={[
          `Orders of ${money(FREE_SHIPPING_ABOVE)} and above: free shipping.`,
          `Orders below ${money(FREE_SHIPPING_ABOVE)}: a flat shipping fee of ${money(SHIPPING_FEE)}.`,
          'The shipping fee is shown in your cart and at checkout before you pay. There are no hidden charges.',
        ]} />
      </Section>
      <Section n={3} title="Processing and delivery time">
        <List items={[
          `Processing: orders are packed and handed to the courier within ${B.processingTime} of payment confirmation.`,
          `Delivery: typically ${B.deliveryTime} after dispatch, depending on your location.`,
          'Busy periods (such as the Christmas season), weather and courier delays can add time. These are estimates, not guarantees.',
        ]} />
        <p>Products are shipped by the dealer named on each product page, so items in a single order may arrive in separate parcels.</p>
      </Section>
      <Section n={4} title="Tracking your order">
        <p>Sign in and open <Link to="/orders" className="link-luxe">My orders</Link> to follow the status of every order: confirmed, processing, shipped and delivered.</p>
      </Section>
      <Section n={5} title="Delivery attempts and wrong addresses">
        <p>Please make sure your address and mobile number are correct; the courier may call you before delivery. If delivery fails because of an incorrect address or because nobody was reachable after repeated attempts, the parcel may be returned to us. In that case we can re-ship it (a new shipping fee may apply) or cancel the order and refund the product amount.</p>
      </Section>
      <Section n={6} title="Damaged or incorrect parcels">
        <p>Please check your parcel when it arrives. If an item is damaged in transit or is not what you ordered, tell us within {B.damageReportHours} hours of delivery, with your order number and clear photos of the item and packaging. See our <Link to="/refund-policy" className="link-luxe">Refund &amp; cancellation policy</Link> for what happens next.</p>
      </Section>
      <Section n={7} title="Questions">
        <p>Write to us at {emailText} and quote your order number.</p>
      </Section>
    </Layout>
  );
}

/* ───────────────────────── Refund & cancellation ───────────────────────── */
export function RefundPolicy() {
  return (
    <Layout title="Refund & cancellation policy" intro="Clear, fair rules for cancelling an order and getting your money back.">
      <Section n={1} title="Cancelling an order">
        <List items={[
          <>You can cancel an order yourself from <Link key="o" to="/orders" className="link-luxe">My orders</Link> at any time before it has been shipped.</>,
          'Once an order is shipped it can no longer be cancelled, but you may still request a return if the item qualifies (see section 3).',
          'We may cancel an order if an item is unavailable, a price was shown in error, or we cannot deliver to your address. If we do, you receive a full refund.',
        ]} />
      </Section>
      <Section n={2} title="Refunds for cancelled orders">
        <List items={[
          'Orders cancelled before shipping are refunded in full, including the shipping fee, automatically to the original payment method (card, UPI, net banking or wallet) through Razorpay.',
          `Refunds usually reach your account within ${B.refundTime}. The exact time depends on your bank or payment provider.`,
          'You do not need to do anything; we start the refund the moment the cancellation is confirmed.',
        ]} />
      </Section>
      <Section n={3} title="Returns: damaged, defective or wrong items">
        <p>If your item arrives damaged, defective or different from what you ordered:</p>
        <List items={[
          `Contact us at ${emailText} within ${B.returnWindowDays} days of delivery (within ${B.damageReportHours} hours for damage in transit) with your order number and clear photos.`,
          'We will arrange a replacement or a refund once we have confirmed the issue. We may ask you to return the item; unused, in its original packaging where possible.',
          'If a refund is approved it is paid to the original payment method within the time given above.',
        ]} />
      </Section>
      <Section n={4} title="What we cannot accept">
        <List items={[
          'Items damaged, used or altered after delivery.',
          'Returns requested after the return window has passed.',
          'Change-of-mind returns: because many seasonal and decorative items are one-of-a-kind or time-sensitive, we currently do not accept returns simply because you changed your mind.',
        ]} />
      </Section>
      <Section n={5} title="Payment debited but no order">
        <p>If money was debited but you did not see an order confirmation, please wait a few minutes: your order page updates automatically once the payment is confirmed. If the payment was not confirmed, the amount is automatically reversed by your bank or Razorpay within {B.refundTime}. If it does not arrive, write to us with your payment reference and we will help.</p>
      </Section>
      <Section n={6} title="Contact">
        <p>Questions about a cancellation or refund? Reach us at {emailText}. See <Link to="/contact" className="link-luxe">Contact us</Link>.</p>
      </Section>
    </Layout>
  );
}

/* ───────────────────────── Privacy ───────────────────────── */
export function PrivacyPolicy() {
  return (
    <Layout title="Privacy policy" intro={`How ${STORE_NAME} collects, uses and protects your personal information.`}>
      <Section n={1} title="Who we are">
        <p>{STORE_NAME} ({B.legalName}) runs this online store. This policy explains what we do with your information when you browse, create an account, place an order or subscribe to our newsletter.</p>
      </Section>
      <Section n={2} title="Information we collect">
        <List items={[
          'Account details: your name, email address, mobile number and password (passwords are handled by our authentication provider and are never visible to us).',
          'Order details: items purchased, delivery name, address and phone number, order amounts and order status.',
          'Payment confirmation: we receive a payment reference and status from Razorpay. We never see or store your full card number, CVV, UPI PIN or net-banking credentials.',
          'Newsletter: your email address if you choose to subscribe.',
          'Technical data kept in your browser: your sign-in session, the items in your cart and your snow on/off preference. We do not use advertising or tracking cookies.',
        ]} />
      </Section>
      <Section n={3} title="How we use it">
        <List items={[
          'To create and secure your account, and to process, deliver and support your orders.',
          'To confirm payments, prevent fraud and handle cancellations and refunds.',
          'To send newsletters, only if you subscribed. You can unsubscribe at any time by writing to us.',
          'To comply with legal, tax and accounting obligations.',
        ]} />
        <p>We do not sell your personal information.</p>
      </Section>
      <Section n={4} title="Who we share it with">
        <List items={[
          'Razorpay: to take payment and process refunds.',
          'The dealer and courier fulfilling your order: your name, delivery address and phone number, so the parcel can reach you.',
          'Our technology provider (Supabase): which securely hosts our database and sign-in service.',
          'Authorities, where the law requires it.',
        ]} />
      </Section>
      <Section n={5} title="Security and retention">
        <p>Connections to our site are encrypted, payments are handled by Razorpay, and access to customer data is restricted to authorised staff. We keep order and tax records for as long as the law requires, and account and newsletter data until you ask us to delete it.</p>
      </Section>
      <Section n={6} title="Your rights">
        <p>You may ask to access, correct or delete your personal data, or withdraw consent for the newsletter, by writing to {emailText}. We will respond within a reasonable time and in line with applicable Indian law, including the Digital Personal Data Protection Act, 2023. Some records (such as invoices) must be kept for legal reasons.</p>
      </Section>
      <Section n={7} title="Children">
        <p>Our store is intended for adults. We do not knowingly collect information from children under 18.</p>
      </Section>
      <Section n={8} title="Changes and grievances">
        <p>We may update this policy and will change the date above when we do.{B.grievanceOfficer ? ` Grievance officer: ${B.grievanceOfficer}.` : ''} For any privacy concern, contact {emailText}.</p>
      </Section>
    </Layout>
  );
}

/* ───────────────────────── Terms ───────────────────────── */
export function Terms() {
  return (
    <Layout title="Terms & conditions" intro={`Please read these terms before using ${STORE_NAME}.`}>
      <Section n={1} title="Agreement">
        <p>By visiting or buying from {STORE_NAME} you agree to these terms, our <Link to="/privacy-policy" className="link-luxe">Privacy policy</Link>, <Link to="/shipping-policy" className="link-luxe">Shipping policy</Link> and <Link to="/refund-policy" className="link-luxe">Refund &amp; cancellation policy</Link>. If you do not agree, please do not use the site.</p>
      </Section>
      <Section n={2} title="Your account">
        <p>You must be 18 or older to place an order. Keep your login details confidential and give accurate information; you are responsible for activity on your account. Tell us at once if you suspect unauthorised use.</p>
      </Section>
      <Section n={3} title="Products and dealers">
        <p>Products are listed and supplied by the dealer named on each product page. We take care to describe items accurately, but colours and finishes can vary slightly between screens and photographs, and photographs are illustrative.</p>
      </Section>
      <Section n={4} title="Prices and payment">
        <List items={[
          'All prices are in Indian Rupees (INR) and include applicable taxes unless stated otherwise.',
          'Payment is made online through Razorpay (cards, UPI, net banking and wallets). Your order is confirmed only once the payment is successfully received.',
          'If a price or description is clearly wrong, we may cancel the order and refund you in full.',
        ]} />
      </Section>
      <Section n={5} title="Orders, availability and cancellation">
        <p>An order is accepted when you receive confirmation of successful payment. Stock is limited; if an item becomes unavailable we will cancel that order and refund it. Customer cancellations and refunds follow our <Link to="/refund-policy" className="link-luxe">Refund &amp; cancellation policy</Link>.</p>
      </Section>
      <Section n={6} title="Acceptable use">
        <List items={[
          'Do not misuse the site: no attempts to disrupt it, probe its security, scrape it at scale or use it for fraud.',
          'Do not submit false orders or payment details.',
          'We may suspend or close accounts that break these rules.',
        ]} />
      </Section>
      <Section n={7} title="Intellectual property">
        <p>The {STORE_NAME} name, design, text and graphics are protected. You may not copy or reuse them without permission. Product images remain the property of their owners.</p>
      </Section>
      <Section n={8} title="Liability">
        <p>We provide the site and products with reasonable care. To the extent permitted by law, we are not liable for indirect or consequential losses, or for delays outside our control. Nothing in these terms limits any right you have under Indian consumer law.</p>
      </Section>
      <Section n={9} title="Governing law">
        <p>These terms are governed by the laws of India. Disputes will be subject to the courts of {B.jurisdictionCity ? `${B.jurisdictionCity}, India` : 'competent jurisdiction in India'}.</p>
      </Section>
      <Section n={10} title="Changes">
        <p>We may update these terms from time to time. The date at the top shows the latest version; continued use means you accept the update.</p>
      </Section>
    </Layout>
  );
}

/* ───────────────────────── Contact ───────────────────────── */
export function Contact() {
  const rows = [
    [Mail, 'Email', B.email, B.email && `mailto:${B.email}`],
    [Phone, 'Phone', B.phone, B.phone && `tel:${B.phone.replace(/\s+/g, '')}`],
    [MapPin, 'Address', B.address],
    [Clock, 'Hours', B.hours],
  ].filter(([, , v]) => v);

  return (
    <Layout title="Contact us" intro="We are happy to help with orders, delivery and anything else." updated={false}>
      {import.meta.env.DEV && !hasContact && (
        <p className="rounded-lg bg-amber-100 p-4 text-sm text-amber-700">Developer note: add your email, phone and address in <code>client/src/lib/business.js</code>. This message is only shown while developing.</p>
      )}
      {hasContact ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {rows.map(([Icon, label, value, href]) => (
            <div key={label} className="rounded-xl bg-white p-6 ring-1 ring-slate-200">
              <Icon size={20} strokeWidth={1.4} className="text-indigo-600" />
              <p className="mt-3 text-xs uppercase tracking-wider text-slate-400">{label}</p>
              {href ? <a href={href} className="mt-1 block break-words text-slate-900 hover:text-indigo-600">{value}</a> : <p className="mt-1 text-slate-900">{value}</p>}
            </div>
          ))}
        </div>
      ) : (
        <p>Our contact details will be published here shortly.</p>
      )}
      {B.gstin && <p className="text-sm">GSTIN: {B.gstin}</p>}
      <div className="rounded-xl bg-sand p-6 text-sm">
        <p className="text-slate-900">When you write to us, please include:</p>
        <List items={['Your order number (from My orders)', 'The email address on your account', 'Photos, if you are reporting a damaged item']} />
        <p className="mt-3">Related: <Link to="/shipping-policy" className="link-luxe">Shipping</Link> · <Link to="/refund-policy" className="link-luxe">Refunds &amp; cancellation</Link> · <Link to="/orders" className="link-luxe">Track an order</Link></p>
      </div>
    </Layout>
  );
}
