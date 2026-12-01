// ─────────────────────────────────────────────────────────────────────────────
//  BUSINESS DETAILS — edit this one file. The policy pages, contact page and
//  footer all read from here.  Razorpay's live-account review expects real
//  contact details, so fill in email / phone / address before launch.
// ─────────────────────────────────────────────────────────────────────────────
export const BUSINESS = {
  legalName: 'mycanaan',          // registered business / proprietor name
  email: 'support@mycanaan.com',                      // e.g. 'support@yourdomain.com'
  phone: '7338800814',                      // e.g. '+91 98765 43210'
  address: 'Cuddalore, Tamil Nadu',                    // full registered address
  hours: 'Monday to Saturday, 10 am – 6 pm IST',
  gstin: 'GST12345678',                      // optional, shown on the contact page if set
  grievanceOfficer: 'Anbu',           // name of grievance officer (privacy policy), optional
  jurisdictionCity: 'Chennai',           // e.g. 'Chennai' (used in the Terms), optional

  // Operations — these numbers appear in the Shipping and Refund policies.
  // Change them to match what you can really deliver.
  processingTime: '1–3 business days',
  deliveryTime: '3–7 business days',
  returnWindowDays: 7,            // days after delivery to report damaged / wrong items
  damageReportHours: 48,          // hours after delivery to report transit damage
  refundTime: '5–7 business days',

  lastUpdated: '1 December 2026',
};

export const hasContact = Boolean(BUSINESS.email || BUSINESS.phone || BUSINESS.address);
