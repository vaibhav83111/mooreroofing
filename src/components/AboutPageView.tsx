import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { COMPANY_INFO, TESTIMONIALS } from '../data/siteData';

interface AboutPageViewProps {
  onBackToHome: () => void;
  onOpenGalleryPage: () => void;
  onRequestQuote: (serviceTitle?: string) => void;
}

export function AboutPageView({
  onBackToHome,
  onOpenGalleryPage,
  onRequestQuote,
}: AboutPageViewProps) {
  return (
    <main className="min-h-screen bg-[#f4f7fb] pt-24 pb-24 text-[#18212c] sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#117eb5] uppercase transition-colors hover:text-[#28b0f0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Homepage</span>
        </button>

        {/* Page Title */}
        <div className="mt-6 border-b border-slate-200 pb-8">
          <span className="inline-block rounded-full bg-[#28b0f0]/12 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#117eb5] uppercase">
            Established {COMPANY_INFO.established} · {COMPANY_INFO.area}
          </span>
          <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight text-[#111923] sm:text-5xl">
            About {COMPANY_INFO.name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Founded in {COMPANY_INFO.established} by {COMPANY_INFO.founder}, we
            have grown from a dedicated specialist roofing contractor into a
            trusted full-service roofing and residential building firm across
            Essex and North London.
          </p>
        </div>

        {/* Founder Section: Perry Moore */}
        <section
          aria-labelledby="founder-heading"
          className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="grid lg:grid-cols-12 lg:items-center">
            <div className="relative overflow-hidden bg-slate-200 lg:col-span-6">
              <img
                src="/images/about/founder-perry-moore.webp"
                alt="Perry Moore, Founder of P. Moore Roofing Ltd, standing outside a restored slate-roofed residence"
                className="aspect-[3/2] h-full w-full object-cover object-top"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/65 to-transparent" />
              <div className="absolute bottom-3 left-4 text-white">
                <p className="text-xs font-bold tracking-[0.16em] text-[#5ec7f8] uppercase">
                  Founder &amp; Managing Director
                </p>
                <p className="font-display text-2xl font-semibold">
                  {COMPANY_INFO.founder}
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#28b0f0]/12 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#117eb5] uppercase">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Meet Our Founder</span>
              </span>

              <h2
                id="founder-heading"
                className="font-display mt-3 text-3xl font-semibold text-[#111923]"
              >
                {COMPANY_INFO.founder} — Built on Honest Craftsmanship Since 1998
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Perry Moore established {COMPANY_INFO.name} in{' '}
                {COMPANY_INFO.established} with a straightforward commitment:
                inspect every roof personally, never recommend unnecessary work,
                and finish every slate course, lead flashing, and ridge detail
                to stand up to decades of British weather.
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Over 25 years on, homeowners and commercial clients across
                Romford, Chigwell, Brentwood, Chelmsford, and North London still
                deal directly with Perry and his experienced in-house trades from
                initial site survey to final sign-off.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {COMPANY_INFO.accreditations.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#28b0f0]/30 bg-[#f4f7fb] px-2.5 py-1 text-[11px] font-semibold text-[#117eb5]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#28b0f0]" aria-hidden="true" />
                    <span>{badge}</span>
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#28b0f0]" aria-hidden="true" />
                  <span>{COMPANY_INFO.address}</span>
                </span>
                <a
                  href={`tel:${COMPANY_INFO.landline.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-bold text-[#117eb5] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{COMPANY_INFO.landline}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section
          aria-labelledby="team-heading"
          className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="relative overflow-hidden bg-slate-200">
            <img
              src="/images/about/roofing-team.webp"
              alt="The P. Moore Roofing Ltd team of slate roofers, leadworkers and builders standing in front of a residential roofing project"
              className="aspect-[16/9] max-h-[480px] w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent" />
            <div className="absolute right-4 bottom-4 left-4 flex flex-col justify-between gap-2 text-white sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#5ec7f8] uppercase">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Our Crew on Site</span>
                </span>
                <h2
                  id="team-heading"
                  className="font-display mt-0.5 text-2xl font-semibold sm:text-3xl"
                >
                  Dedicated Roofers, Leadworkers &amp; Builders
                </h2>
              </div>
              <span className="inline-flex w-fit rounded-full border border-white/25 bg-[#111822]/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                {COMPANY_INFO.area}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Every pitched slate re-roof, GRP flat roof, fascia installation, and
              brickwork extension is delivered by our own skilled team—never left
              to unvetted subcontracted gangs. We keep sites tidy, weatherproof
              roofs daily as work progresses, and explain every repair clearly.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Specialist Slaters & Tilers',
                  text: 'Experienced in natural Welsh & Spanish slate, plain clay tiles, dry-ridge systems, and heritage repairs.',
                },
                {
                  icon: Award,
                  title: 'Traditional Leadwork',
                  text: 'Hand-dressed Code 4 and Code 5 lead flashings, chimney back gutters, stepped aprons, and valleys.',
                },
                {
                  icon: Sparkles,
                  title: 'Clean, Respectful Sites',
                  text: 'Daily weatherproofing, protective scaffolding, clear communication, and thorough final clean-down.',
                },
                {
                  icon: Users,
                  title: 'Integrated Building Trades',
                  text: 'Working alongside Velux Certified installers plus Gas Safe & NIC registered partner trades.',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="rounded-xl border border-slate-200 bg-[#f8fafd] p-4"
                  >
                    <Icon
                      className="h-5 w-5 text-[#28b0f0]"
                      aria-hidden="true"
                    />
                    <h3 className="mt-2.5 text-sm font-bold text-[#111923]">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {card.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Client Trust + CTA Strip */}
        <section className="mt-10 grid gap-6 lg:grid-cols-12">
          <blockquote className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <p className="text-base leading-relaxed text-slate-700">
              &ldquo;{TESTIMONIALS[2].quote}&rdquo;
            </p>
            <footer className="mt-4 border-t border-slate-100 pt-3">
              <div className="text-sm font-bold text-[#111923]">
                {TESTIMONIALS[2].author}
              </div>
              <div className="text-xs font-semibold text-[#117eb5]">
                {TESTIMONIALS[2].location} · {TESTIMONIALS[2].service}
              </div>
            </footer>
          </blockquote>

          <div className="flex flex-col justify-between rounded-2xl border border-[#28b0f0]/40 bg-gradient-to-br from-[#13202e] to-[#1a2c3e] p-6 text-white shadow-md lg:col-span-5">
            <div>
              <span className="text-[10px] font-bold tracking-[0.18em] text-[#5ec7f8] uppercase">
                Speak With {COMPANY_INFO.founder} &amp; Team
              </span>
              <h3 className="font-display mt-1 text-2xl font-semibold">
                Arrange a Free Roof Survey
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-200">
                Need honest advice on a roof repair, replacement, or extension?
                Book an obligation-free survey anywhere across Essex &amp; North
                London.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onRequestQuote('Quality Roofing')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#28b0f0] px-4 py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow transition-colors hover:bg-[#49bef4]"
              >
                <span>Request Free Quote</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenGalleryPage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#28b0f0] hover:text-[#5ec7f8]"
              >
                <span>Project Gallery</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
