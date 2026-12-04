import { ArrowLeft, CheckCircle2, Compass, ShieldCheck } from 'lucide-react';
import { GALLERY_PHOTOS, SERVICES, type HotspotId, type ServiceSlug } from '../data/siteData';

interface ServicePageViewProps {
  slug: ServiceSlug;
  onBackToHome: () => void;
  onInspectIn3D: (hotspotId: HotspotId) => void;
  onSelectService: (slug: ServiceSlug) => void;
  onOpenGalleryPage: () => void;
  onRequestQuote: (serviceTitle: string) => void;
}

export function ServicePageView({
  slug,
  onBackToHome,
  onInspectIn3D,
  onSelectService,
  onOpenGalleryPage,
  onRequestQuote,
}: ServicePageViewProps) {
  const service = SERVICES.find((s) => s.slug === slug) ?? SERVICES[0];
  const relatedPhotos = GALLERY_PHOTOS.filter((g) => g.serviceSlug === service.slug);
  const moreProjects = GALLERY_PHOTOS.filter((g) => g.serviceSlug !== service.slug).slice(0, 3);

  return (
    <main className="min-h-screen bg-[#f4f7fb] pt-24 pb-20 text-[#18212c]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#117eb5] uppercase transition-colors hover:text-[#28b0f0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to 3D Property Showcase</span>
        </button>

        {/* Service Hero Split with High-Res Project Photograph */}
        <div className="mt-6 grid gap-8 border-b border-slate-200 pb-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full bg-[#28b0f0]/12 px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-[#117eb5] uppercase">
              Established 1998 · Essex &amp; North London
            </span>
            <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight text-[#111923] sm:text-5xl">
              {service.title}
            </h1>
            <p className="mt-2 text-lg font-semibold text-[#117eb5]">
              {service.tagline}
            </p>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {service.overview}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onRequestQuote(service.title)}
                className="rounded-lg bg-[#28b0f0] px-6 py-3 text-xs font-bold tracking-[0.14em] text-white uppercase shadow-sm transition-colors hover:bg-[#1a96d1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111923]"
              >
                Request a Free Quote
              </button>
              <button
                type="button"
                onClick={() => onInspectIn3D(service.hotspotId)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-xs font-bold tracking-wider text-[#18212c] uppercase shadow-sm transition-colors hover:border-[#28b0f0] hover:text-[#117eb5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0]"
              >
                <Compass className="h-4 w-4 text-[#28b0f0]" aria-hidden="true" />
                <span>Inspect on 3D House</span>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg lg:col-span-5">
            <img
              src={service.image}
              alt={service.imageAlt}
              className="aspect-[3/2] w-full object-cover"
            />
          </div>
        </div>

        {/* Technical Scope & Trust */}
        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="font-display text-2xl font-semibold text-[#111923]">
              What Is Included
            </h2>
            <ul className="mt-4 space-y-3">
              {service.specifications.map((spec, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#28b0f0]"
                    aria-hidden="true"
                  />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#28b0f0]/30 bg-white p-6 shadow-sm">
            <div>
              <ShieldCheck
                className="h-8 w-8 text-[#28b0f0]"
                aria-hidden="true"
              />
              <h2 className="font-display mt-3 text-2xl font-semibold text-[#111923]">
                Workmanship Standard
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {service.guarantee}
              </p>
              <p className="mt-4 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500">
                {service.coverageNote}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onRequestQuote(service.title)}
              className="mt-6 w-full rounded-lg border border-[#28b0f0] px-4 py-2.5 text-xs font-bold tracking-wider text-[#117eb5] uppercase transition-colors hover:bg-[#28b0f0] hover:text-white"
            >
              Book Site Assessment
            </button>
          </div>
        </div>

        {/* Related Project Photos */}
        {relatedPhotos.length > 0 && (
          <section className="mt-12" aria-label="Service project examples">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-3xl font-semibold text-[#111923]">
                Completed {service.title} Projects ({relatedPhotos.length})
              </h2>
              <button
                type="button"
                onClick={onOpenGalleryPage}
                className="text-xs font-bold text-[#117eb5] hover:text-[#28b0f0] hover:underline"
              >
                View Full Gallery ({GALLERY_PHOTOS.length} Projects) →
              </button>
            </div>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="p-4">
                    <span className="text-[10px] font-bold tracking-wider text-[#117eb5] uppercase">
                      {photo.location} · {photo.year}
                    </span>
                    <h3 className="font-display text-xl font-semibold text-[#111923]">
                      {photo.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      {photo.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Additional Portfolio Projects */}
        <section className="mt-12" aria-label="More completed projects">
          <h2 className="font-display text-2xl font-semibold text-[#111923]">
            More Recent Projects Across Essex &amp; North London
          </h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {moreProjects.map((photo) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="p-4">
                  <span className="text-[10px] font-bold tracking-wider text-[#117eb5] uppercase">
                    {photo.category} · {photo.location}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[#111923]">
                    {photo.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="mt-12" aria-label="Frequently asked questions">
          <h2 className="font-display text-3xl font-semibold text-[#111923]">
            Common Homeowner Questions
          </h2>
          <div className="mt-5 space-y-4">
            {service.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h3 className="text-sm font-bold text-[#111923]">{faq.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Cross-Navigation */}
        <section className="mt-14 border-t border-slate-200 pt-10">
          <h2 className="text-xs font-bold tracking-[0.18em] text-[#117eb5] uppercase">
            Explore All Services
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.filter((s) => s.slug !== service.slug).map((other) => (
              <a
                key={other.slug}
                href={`/services/${other.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectService(other.slug);
                }}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-colors hover:border-[#28b0f0]"
              >
                <img
                  src={other.image}
                  alt={other.imageAlt}
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="p-3.5">
                  <div className="font-display text-xl font-semibold text-[#111923]">
                    {other.title}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {other.summary}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
