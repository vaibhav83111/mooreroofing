import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Expand, MapPin, X } from 'lucide-react';
import { GALLERY_PHOTOS, type GalleryPhoto, type ServiceSlug } from '../data/siteData';

interface ProjectGallerySectionProps {
  onOpenServicePage: (slug: ServiceSlug) => void;
  onOpenGalleryPage: () => void;
  onRequestQuote: (serviceTitle?: string) => void;
}

const CATEGORIES = [
  'All',
  'Pitched Roofing',
  'Flat Roofing',
  'Leadwork & Repairs',
  'Fascias & Gutters',
  'Extensions',
] as const;

export function ProjectGallerySection({
  onOpenServicePage,
  onOpenGalleryPage,
  onRequestQuote,
}: ProjectGallerySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  const filtered =
    selectedCategory === 'All'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === selectedCategory);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhoto(null);
      } else if (e.key === 'ArrowRight') {
        const idx = filtered.findIndex((p) => p.id === lightboxPhoto.id);
        setLightboxPhoto(filtered[(idx + 1) % filtered.length]);
      } else if (e.key === 'ArrowLeft') {
        const idx = filtered.findIndex((p) => p.id === lightboxPhoto.id);
        setLightboxPhoto(filtered[(idx - 1 + filtered.length) % filtered.length]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto, filtered]);

  return (
    <section
      id="project-gallery"
      className="border-t border-slate-200 bg-white py-20 text-[#18212c] sm:py-24"
      aria-labelledby="gallery-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-block rounded-full bg-[#28b0f0]/12 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#117eb5] uppercase">
              Our Work · Project Gallery
            </span>
            <h2
              id="gallery-heading"
              className="font-display mt-3 text-4xl font-semibold text-[#111923] sm:text-5xl"
            >
              Completed Projects Across Essex &amp; North London
            </h2>
          </div>

          {/* Category Filters */}
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter gallery by service category"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0] ${
                    active
                      ? 'border-[#28b0f0] bg-[#28b0f0] text-white shadow-sm'
                      : 'border-slate-200 bg-[#f6f9fc] text-slate-700 hover:border-[#28b0f0] hover:text-[#117eb5]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Photo Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((photo) => (
            <article
              key={photo.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#f8fafd] shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#28b0f0]/60 hover:shadow-lg"
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(photo)}
                className="relative aspect-[3/2] w-full overflow-hidden bg-slate-200 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#28b0f0]"
                aria-label={`Enlarge photograph: ${photo.title} in ${photo.location}`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent opacity-80" />
                <span className="absolute top-3 left-3 rounded-full bg-[#28b0f0] px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase shadow">
                  {photo.category}
                </span>
                <span className="absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-900 opacity-0 shadow transition-opacity group-hover:opacity-100">
                  <Expand className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 text-xs font-medium text-white">
                  <MapPin className="h-3.5 w-3.5 text-[#5ec7f8]" aria-hidden="true" />
                  <span>{photo.location}</span>
                </span>
              </button>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#111923]">
                    {photo.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {photo.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenServicePage(photo.serviceSlug)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#117eb5] hover:text-[#28b0f0]"
                  >
                    <span>Related Service</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(photo)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                  >
                    View Photo
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={onOpenGalleryPage}
            className="inline-flex items-center gap-2 rounded-lg border border-[#28b0f0] bg-[#28b0f0]/8 px-6 py-3 text-xs font-bold tracking-[0.14em] text-[#117eb5] uppercase transition-colors hover:bg-[#28b0f0] hover:text-white"
          >
            <span>Open Dedicated Gallery Page ({GALLERY_PHOTOS.length} Projects)</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.title}
        >
          <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#121a24] text-white shadow-2xl">
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close photograph lightbox"
              className="absolute top-3 right-3 z-10 rounded-full bg-slate-950/80 p-2 text-white hover:bg-[#28b0f0] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-[16/10] w-full bg-slate-900">
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.alt}
                className="h-full w-full object-cover"
              />
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => {
                      const idx = filtered.findIndex(
                        (p) => p.id === lightboxPhoto.id
                      );
                      setLightboxPhoto(
                        filtered[(idx - 1 + filtered.length) % filtered.length]
                      );
                    }}
                    className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-slate-950/75 p-2 text-white hover:bg-[#28b0f0]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => {
                      const idx = filtered.findIndex(
                        (p) => p.id === lightboxPhoto.id
                      );
                      setLightboxPhoto(filtered[(idx + 1) % filtered.length]);
                    }}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-slate-950/75 p-2 text-white hover:bg-[#28b0f0]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <span className="text-[11px] font-bold tracking-wider text-[#5ec7f8] uppercase">
                  {lightboxPhoto.category} · {lightboxPhoto.location}
                </span>
                <h3 className="font-display mt-1 text-2xl font-semibold text-white">
                  {lightboxPhoto.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {lightboxPhoto.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLightboxPhoto(null);
                  onRequestQuote(lightboxPhoto.category);
                }}
                className="shrink-0 rounded-lg bg-[#28b0f0] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#4bc0f5]"
              >
                Request Similar Quote
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
