import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Shield } from 'lucide-react';
import { COMPANY_INFO, SERVICES } from '../data/siteData';

interface QuoteSectionProps {
  selectedService: string;
  onSelectService: (service: string) => void;
}

export function QuoteSection({
  selectedService,
  onSelectService,
}: QuoteSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [postcode, setPostcode] = useState('');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !postcode.trim()) return;
    setSubmitted(true);
  };

  return (
    <section
      id="quote-section"
      className="border-t border-slate-200 bg-[#f4f7fb] py-20 text-[#18212c] sm:py-24"
      aria-labelledby="quote-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Direct Contact & Trust */}
          <div className="lg:col-span-5">
            <span className="inline-block rounded-full bg-[#28b0f0]/12 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#117eb5] uppercase">
              Free No-Obligation Quote
            </span>
            <h2
              id="quote-heading"
              className="font-display mt-3 text-4xl font-semibold text-[#111923] sm:text-5xl"
            >
              Contact P. Moore Roofing Ltd
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Whether you are planning a complete slate roof, flat roof
              extension, roofline upgrade, loft conversion, or urgent repair,
              contact our Romford team for friendly, insured advice and a clear
              written quotation.
            </p>

            <div className="mt-7 space-y-3.5">
              <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <Phone
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#28b0f0]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-bold text-[#111923]">
                    Direct Telephone &amp; Mobile
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Landline:{' '}
                    <a
                      href={`tel:${COMPANY_INFO.landline.replace(/\s+/g, '')}`}
                      className="font-semibold text-[#117eb5] hover:underline"
                    >
                      {COMPANY_INFO.landline}
                    </a>{' '}
                    · Mobile:{' '}
                    <a
                      href={`tel:${COMPANY_INFO.mobile.replace(/\s+/g, '')}`}
                      className="font-semibold text-[#117eb5] hover:underline"
                    >
                      {COMPANY_INFO.mobile}
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <Mail
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#28b0f0]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-bold text-[#111923]">Email</h3>
                  <p className="mt-1 text-xs text-slate-600">
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      className="font-semibold text-[#117eb5] hover:underline"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#28b0f0]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-bold text-[#111923]">
                    Romford Office &amp; Service Area
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {COMPANY_INFO.address} · Serving {COMPANY_INFO.area}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <Shield
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#28b0f0]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-bold text-[#111923]">
                    Insured, Guaranteed &amp; Registered Trades
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Established 1998 · Velux Certified, Gas Safe &amp; NIC
                    registered building professionals.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Quote Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8 lg:col-span-7">
            {submitted ? (
              <div className="py-8 text-center" role="status" aria-live="polite">
                <CheckCircle2
                  className="mx-auto h-12 w-12 text-[#28b0f0]"
                  aria-hidden="true"
                />
                <h3 className="font-display mt-4 text-3xl font-semibold text-[#111923]">
                  Enquiry Received
                </h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                  Thank you, <strong className="text-[#111923]">{name}</strong>.
                  Your request regarding{' '}
                  <strong className="text-[#117eb5]">{selectedService}</strong>{' '}
                  in{' '}
                  <strong className="text-[#111923]">
                    {postcode.toUpperCase()}
                  </strong>{' '}
                  has been logged for our surveying team.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setDetails('');
                  }}
                  className="mt-6 rounded-lg border border-slate-300 px-5 py-2.5 text-xs font-semibold tracking-wider text-slate-800 uppercase hover:border-[#28b0f0] hover:text-[#117eb5]"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                    >
                      Full Name *
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. James Bennett"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111923] placeholder-slate-400 focus:border-[#28b0f0] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-phone"
                      className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 07700 900123"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111923] placeholder-slate-400 focus:border-[#28b0f0] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quote-email"
                      className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                    >
                      Email Address
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.co.uk"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111923] placeholder-slate-400 focus:border-[#28b0f0] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-postcode"
                      className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                    >
                      Property Postcode *
                    </label>
                    <input
                      id="quote-postcode"
                      type="text"
                      required
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value)}
                      placeholder="e.g. RM1 / EN2"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111923] uppercase placeholder-slate-400 focus:border-[#28b0f0] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-service"
                    className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                  >
                    Service Required
                  </label>
                  <select
                    id="quote-service"
                    value={selectedService}
                    onChange={(e) => onSelectService(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111923] focus:border-[#28b0f0] focus:bg-white focus:outline-none"
                  >
                    {SERVICES.map((svc) => (
                      <option key={svc.slug} value={svc.title}>
                        {svc.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="quote-details"
                    className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                  >
                    Project Notes
                  </label>
                  <textarea
                    id="quote-details"
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Briefly describe your roof, extension or repair requirement..."
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111923] placeholder-slate-400 focus:border-[#28b0f0] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#28b0f0] px-6 py-3.5 text-xs font-bold tracking-[0.15em] text-white uppercase shadow-sm transition-colors hover:bg-[#1a96d1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111923]"
                >
                  Request a Free Quote
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
