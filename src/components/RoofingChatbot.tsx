import { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Layers,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import {
  COMPANY_INFO,
  type HotspotId,
  type ServiceSlug,
} from '../data/siteData';

interface BotAction {
  label: string;
  kind: 'hotspot' | 'service' | 'quote' | 'map' | 'exploded';
  hotspotId?: HotspotId;
  serviceSlug?: ServiceSlug;
  quoteService?: string;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  actions?: BotAction[];
}

interface RoofingChatbotProps {
  onInspectHotspot: (id: HotspotId) => void;
  onLaunchExploded: () => void;
  onOpenServicePage: (slug: ServiceSlug) => void;
  onRequestQuote: (serviceTitle?: string) => void;
  onScrollToMap: () => void;
}

const QUICK_PROMPTS = [
  'New Slate Roof',
  'Flat Roof / Lantern',
  'Leak or Chimney Repair',
  'Fascias & Gutters',
  'Extensions & Lofts',
  'Areas & Free Quote',
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  sender: 'bot',
  text: "Hello! Welcome to P. Moore Roofing Ltd (Established 1998). How can I help with your roof, roofline, chimney, or building project across Essex & North London?",
  actions: [
    {
      label: 'Explore Roof Layers in 3D',
      kind: 'exploded',
    },
    {
      label: 'Request a Free Quote',
      kind: 'quote',
      quoteService: 'Quality Roofing',
    },
  ],
};

function generateBotReply(rawInput: string): Omit<ChatMessage, 'id' | 'sender'> {
  const q = rawInput.toLowerCase();

  if (
    q.includes('flat') ||
    q.includes('grp') ||
    q.includes('epdm') ||
    q.includes('felt') ||
    q.includes('lantern') ||
    q.includes('garage roof')
  ) {
    return {
      text: 'We install seamless GRP fibreglass, one-piece EPDM rubber, and 3-layer torch-on felt flat roofs—ideal for rear extensions, dormers, porches, and garages, with warm-deck PIR insulation and up to 20–25 year system warranties.',
      actions: [
        {
          label: 'Inspect Flat Roof in 3D',
          kind: 'hotspot',
          hotspotId: 'flat-roof',
        },
        {
          label: 'Flat Roofing Details',
          kind: 'service',
          serviceSlug: 'flat-roofing',
        },
        {
          label: 'Get Flat Roof Quote',
          kind: 'quote',
          quoteService: 'Flat Roofing',
        },
      ],
    };
  }

  if (
    q.includes('fascia') ||
    q.includes('soffit') ||
    q.includes('gutter') ||
    q.includes('downpipe') ||
    q.includes('roofline')
  ) {
    return {
      text: 'We carry out full-removal uPVC and aluminium fascia, soffit, bargeboard, and rainwater gutter replacements—never capping over decayed timber—fitted with continuous eaves ventilation and bird-comb protection.',
      actions: [
        {
          label: 'Inspect Roofline in 3D',
          kind: 'hotspot',
          hotspotId: 'fascias-gutters',
        },
        {
          label: 'Fascias & Gutters Page',
          kind: 'service',
          serviceSlug: 'fascias-and-gutters',
        },
        {
          label: 'Get Roofline Quote',
          kind: 'quote',
          quoteService: 'Fascias & Gutters',
        },
      ],
    };
  }

  if (
    q.includes('repair') ||
    q.includes('leak') ||
    q.includes('chimney') ||
    q.includes('lead') ||
    q.includes('storm') ||
    q.includes('slipped') ||
    q.includes('emergency')
  ) {
    return {
      text: `For leaks, slipped tiles, storm damage, chimney repointing, or Code 4/5 lead flashing, we provide honest photographic assessments and clear fixed quotes. For urgent help, call ${COMPANY_INFO.landline} or ${COMPANY_INFO.mobile}.`,
      actions: [
        {
          label: 'Inspect Chimney in 3D',
          kind: 'hotspot',
          hotspotId: 'chimney-repairs',
        },
        {
          label: 'Roof Repairs Service',
          kind: 'service',
          serviceSlug: 'roof-repairs',
        },
        {
          label: 'Book Repair Inspection',
          kind: 'quote',
          quoteService: 'Roof Repairs',
        },
      ],
    };
  }

  if (
    q.includes('extension') ||
    q.includes('loft') ||
    q.includes('build') ||
    q.includes('brick') ||
    q.includes('renovation') ||
    q.includes('garden room')
  ) {
    return {
      text: 'Established in 1998 and expanded into full residential building, we deliver single & two-storey extensions, loft conversions, garden rooms, and brickwork renovations backed by Gas Safe and NIC registered trades.',
      actions: [
        {
          label: 'Inspect Extension in 3D',
          kind: 'hotspot',
          hotspotId: 'extensions',
        },
        {
          label: 'Building & Extensions Page',
          kind: 'service',
          serviceSlug: 'building-and-extensions',
        },
        {
          label: 'Discuss Extension Quote',
          kind: 'quote',
          quoteService: 'Building & Extensions',
        },
      ],
    };
  }

  if (
    q.includes('slate') ||
    q.includes('tile') ||
    q.includes('pitched') ||
    q.includes('new roof') ||
    q.includes('re-roof') ||
    q.includes('velux') ||
    q.includes('skylight')
  ) {
    return {
      text: 'Our pitched roofs use natural Welsh & Spanish slate, clay or concrete tiles over BS 5534 breathable membrane, treated battens, dry-ridge ventilation, and Velux Certified skylight installations—typically completed in 4–8 working days.',
      actions: [
        {
          label: 'Inspect Slate Roof in 3D',
          kind: 'hotspot',
          hotspotId: 'roof-tiles',
        },
        {
          label: 'Explore 5 Roof Layers',
          kind: 'exploded',
        },
        {
          label: 'Request Roof Survey',
          kind: 'quote',
          quoteService: 'Quality Roofing',
        },
      ],
    };
  }

  if (
    q.includes('where') ||
    q.includes('area') ||
    q.includes('location') ||
    q.includes('essex') ||
    q.includes('london') ||
    q.includes('romford') ||
    q.includes('address') ||
    q.includes('map')
  ) {
    return {
      text: `Our office is at ${COMPANY_INFO.address}. We cover Romford, Brentwood, Chigwell, Upminster, Epping, Loughton, Chelmsford, Enfield, Barnet, Winchmore Hill, and across Essex & North London.`,
      actions: [
        {
          label: 'View Interactive Map',
          kind: 'map',
        },
        {
          label: 'Book Free Site Survey',
          kind: 'quote',
          quoteService: 'Quality Roofing',
        },
      ],
    };
  }

  if (
    q.includes('price') ||
    q.includes('cost') ||
    q.includes('quote') ||
    q.includes('estimate') ||
    q.includes('survey') ||
    q.includes('phone') ||
    q.includes('contact')
  ) {
    return {
      text: `Every property is unique, so we provide a free, no-obligation physical roof survey and itemised fixed written quote. You can submit the form below or call us directly on ${COMPANY_INFO.landline} / ${COMPANY_INFO.mobile}.`,
      actions: [
        {
          label: 'Open Quote Form',
          kind: 'quote',
          quoteService: 'Quality Roofing',
        },
        {
          label: 'View Location & Contact',
          kind: 'map',
        },
      ],
    };
  }

  return {
    text: `Thanks for getting in touch! P. Moore Roofing Ltd handles pitched slate & tiled roofs, GRP/EPDM flat roofs, fascias & gutters, chimney/leadwork repairs, and extensions across Essex & North London. Would you like a free survey or to inspect a part of our 3D house?`,
    actions: [
      {
        label: 'Request a Free Quote',
        kind: 'quote',
        quoteService: 'Quality Roofing',
      },
      {
        label: 'Explore Roof Layers',
        kind: 'exploded',
      },
      {
        label: 'View Coverage Map',
        kind: 'map',
      },
    ],
  };
}

export function RoofingChatbot({
  onInspectHotspot,
  onLaunchExploded,
  onOpenServicePage,
  onRequestQuote,
  onScrollToMap,
}: RoofingChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const reply = generateBotReply(trimmed);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      actions: reply.actions,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleAction = (action: BotAction) => {
    setIsOpen(false);
    if (action.kind === 'hotspot' && action.hotspotId) {
      onInspectHotspot(action.hotspotId);
    } else if (action.kind === 'exploded') {
      onLaunchExploded();
    } else if (action.kind === 'service' && action.serviceSlug) {
      onOpenServicePage(action.serviceSlug);
    } else if (action.kind === 'map') {
      onScrollToMap();
    } else if (action.kind === 'quote') {
      onRequestQuote(action.quoteService);
    }
  };

  return (
    <>
      {/* Chat Window */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="P. Moore Roofing Assistant"
          className="fixed right-3 bottom-16 left-3 z-[75] flex max-h-[74vh] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-[#18212c] shadow-2xl sm:right-5 sm:bottom-20 sm:left-auto sm:w-[385px]"
        >
          {/* PMR Blue Chat Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#111923] to-[#1a293a] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#28b0f0] text-white shadow">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[#111923] bg-emerald-400" />
              </div>
              <div>
                <h3 className="text-xs font-bold tracking-wide text-white uppercase">
                  P. Moore Roofing Assistant
                </h3>
                <p className="text-[10px] text-[#5ec7f8]">
                  Instant Roofing &amp; Quote Help · Est. 1998
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMessages([INITIAL_MESSAGE])}
                aria-label="Reset conversation"
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat assistant"
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f4f7fb] p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                    msg.sender === 'user'
                      ? 'rounded-br-sm bg-[#28b0f0] font-medium text-white'
                      : 'rounded-bl-sm border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.actions.map((act, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleAction(act)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#28b0f0]/50 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#117eb5] shadow-xs transition-colors hover:bg-[#28b0f0] hover:text-white"
                      >
                        {act.kind === 'hotspot' && (
                          <Compass className="h-3 w-3" aria-hidden="true" />
                        )}
                        {act.kind === 'exploded' && (
                          <Layers className="h-3 w-3" aria-hidden="true" />
                        )}
                        {act.kind === 'map' && (
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{act.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick Prompt Chips (wrapped cleanly so all topics are immediately tappable on mobile) */}
          <div className="flex flex-wrap gap-1.5 border-t border-slate-200 bg-white px-3 py-2">
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="rounded-full border border-slate-200 bg-[#f6f9fc] px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[#28b0f0] hover:text-[#117eb5]"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Form + Direct Phone Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about roofs, repairs, areas or quotes..."
              aria-label="Ask P. Moore Roofing Assistant"
              className="flex-1 rounded-lg border border-slate-300 bg-[#f8fafd] px-3 py-2 text-base text-[#111923] placeholder-slate-400 focus:border-[#28b0f0] focus:bg-white focus:outline-none sm:text-xs"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#28b0f0] text-white transition-colors hover:bg-[#1a96d1] sm:h-8 sm:w-8"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-3.5 py-1.5 text-[10px] text-slate-500">
            <span>Direct Survey Line</span>
            <a
              href={`tel:${COMPANY_INFO.landline.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1 font-bold text-[#117eb5] hover:underline"
            >
              <Phone className="h-3 w-3" aria-hidden="true" />
              <span>{COMPANY_INFO.landline}</span>
            </a>
          </div>
        </section>
      )}

      {/* Floating Chatbot Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close roofing chat assistant' : 'Open roofing chat assistant'}
        className="fixed right-3 bottom-3 z-[75] inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-[#28b0f0] px-3.5 text-xs font-bold text-white shadow-[0_8px_28px_rgba(40,176,240,0.45)] transition-all hover:scale-105 hover:bg-[#1a96d1] focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-5 sm:bottom-5 sm:h-11 sm:px-4"
      >
        {isOpen ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <>
            <span className="relative flex h-2.5 w-2.5">
              <span className="hotspot-pulse absolute inset-0 rounded-full bg-white" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-300" />
            </span>
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Ask PMR</span>
          </>
        )}
      </button>
    </>
  );
}
