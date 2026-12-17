import React, { useEffect, useRef, useState } from 'react';

export type AdProvider = 'adsense' | 'ethicalads' | 'carbon' | 'both';

export interface PublicAdConfig {
  adsEnabled: boolean;
  adProvider: AdProvider;
  adsenseClientId: string;
  adsenseSlotId: string;
  ethicalAdsPublisher: string;
  carbonServeId: string;
  carbonPlacement: string;
}

const DEFAULT_AD_CONFIG: PublicAdConfig = {
  adsEnabled: true,
  adProvider: 'adsense',
  adsenseClientId: (import.meta as any).env?.VITE_ADSENSE_CLIENT || 'ca-pub-1281772257761582',
  adsenseSlotId: '',
  ethicalAdsPublisher: '',
  carbonServeId: '',
  carbonPlacement: ''
};

let cachedConfig: PublicAdConfig | null = null;
let inflightPromise: Promise<PublicAdConfig> | null = null;
const subscribers = new Set<(cfg: PublicAdConfig) => void>();

function applyDocumentAdState(adsEnabled: boolean) {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-toolbox-ads', adsEnabled ? 'enabled' : 'disabled');
  }
}

function notifySubscribers(cfg: PublicAdConfig) {
  cachedConfig = cfg;
  applyDocumentAdState(cfg.adsEnabled);
  subscribers.forEach((cb) => cb(cfg));
}

export async function fetchPublicAdConfig(force = false): Promise<PublicAdConfig> {
  if (cachedConfig && !force) return cachedConfig;
  if (inflightPromise && !force) return inflightPromise;

  inflightPromise = fetch('/api/config/public')
    .then(async (res) => {
      if (!res.ok) throw new Error('Public config unavailable');
      const data = await res.json();
      const next: PublicAdConfig = {
        adsEnabled: Boolean(data.adsEnabled),
        adProvider: (['adsense', 'ethicalads', 'carbon', 'both'].includes(data.adProvider)
          ? data.adProvider
          : 'adsense') as AdProvider,
        adsenseClientId: data.adsenseClientId || DEFAULT_AD_CONFIG.adsenseClientId,
        adsenseSlotId: data.adsenseSlotId || '',
        ethicalAdsPublisher: data.ethicalAdsPublisher || '',
        carbonServeId: data.carbonServeId || '',
        carbonPlacement: data.carbonPlacement || ''
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('toolbox_ads_active', String(next.adsEnabled));
      }
      notifySubscribers(next);
      return next;
    })
    .catch(() => {
      const saved =
        typeof window !== 'undefined' ? localStorage.getItem('toolbox_ads_active') : null;
      const localActive = saved === null ? true : saved === 'true';
      const fallback: PublicAdConfig = { ...DEFAULT_AD_CONFIG, adsEnabled: localActive };
      notifySubscribers(fallback);
      return fallback;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

function usePublicAdConfig(): PublicAdConfig {
  const [config, setConfig] = useState<PublicAdConfig>(() => {
    if (cachedConfig) return cachedConfig;
    const saved =
      typeof window !== 'undefined' ? localStorage.getItem('toolbox_ads_active') : null;
    const localActive = saved === null ? true : saved === 'true';
    return { ...DEFAULT_AD_CONFIG, adsEnabled: localActive };
  });

  useEffect(() => {
    subscribers.add(setConfig);
    applyDocumentAdState(config.adsEnabled);
    fetchPublicAdConfig();

    const handleSettingsUpdated = (ev: Event) => {
      const custom = ev as CustomEvent<Partial<PublicAdConfig>>;
      if (custom?.detail && typeof custom.detail.adsEnabled === 'boolean') {
        const merged: PublicAdConfig = {
          adsEnabled: Boolean(custom.detail.adsEnabled),
          adProvider: (custom.detail.adProvider as AdProvider) || config.adProvider,
          adsenseClientId: custom.detail.adsenseClientId || config.adsenseClientId,
          adsenseSlotId: custom.detail.adsenseSlotId ?? config.adsenseSlotId,
          ethicalAdsPublisher: custom.detail.ethicalAdsPublisher ?? config.ethicalAdsPublisher,
          carbonServeId: custom.detail.carbonServeId ?? config.carbonServeId,
          carbonPlacement: custom.detail.carbonPlacement ?? config.carbonPlacement
        };
        notifySubscribers(merged);
      } else {
        fetchPublicAdConfig(true);
      }
    };

    const handleStorage = (ev: StorageEvent) => {
      if (ev.key === 'toolbox_ads_active') {
        fetchPublicAdConfig(true);
      }
    };

    window.addEventListener('toolbox:settings-updated', handleSettingsUpdated as EventListener);
    window.addEventListener('storage', handleStorage);
    return () => {
      subscribers.delete(setConfig);
      window.removeEventListener('toolbox:settings-updated', handleSettingsUpdated as EventListener);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return config;
}

function isRealAdsenseSlot(slot?: string): boolean {
  if (!slot) return false;
  const clean = slot.trim();
  return /^\d{6,20}$/.test(clean) && clean !== '1234567890';
}

function ensureExternalScript(id: string, src: string, attrs?: Record<string, string>) {
  if (typeof document === 'undefined') return;
  if (document.getElementById(id)) return;
  const script = document.createElement('script');
  script.id = id;
  script.src = src;
  script.async = true;
  if (attrs) {
    Object.entries(attrs).forEach(([k, v]) => script.setAttribute(k, v));
  }
  document.head.appendChild(script);
}

interface AdSlotProps {
  slotId?: string;
  format?: 'horizontal' | 'rectangle' | 'responsive' | 'vertical';
  className?: string;
}

/**
 * Policy-compliant, zero-placeholder AdSlot.
 * - Renders null when ads are disabled from Super Admin settings.
 * - Renders null for manual AdSense blocks until a real numeric AdSense Slot ID is configured
 *   (Auto Ads from <head> handles domain-level placement without drawing dummy boxes).
 * - Even when configured, stays completely collapsed (0px, hidden) until Google/EthicalAds/Carbon
 *   explicitly confirms a filled creative (data-ad-status="filled").
 */
export const AdSlot: React.FC<AdSlotProps> = ({ slotId = '', format = 'horizontal', className = '' }) => {
  const config = usePublicAdConfig();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pushedRef = useRef(false);
  const [isFilled, setIsFilled] = useState(false);

  const effectiveAdsenseSlot = isRealAdsenseSlot(config.adsenseSlotId)
    ? config.adsenseSlotId.trim()
    : isRealAdsenseSlot(slotId)
      ? slotId.trim()
      : '';

  const useAdsense =
    config.adsEnabled &&
    (config.adProvider === 'adsense' || config.adProvider === 'both') &&
    Boolean(config.adsenseClientId && effectiveAdsenseSlot);

  const useEthical =
    config.adsEnabled &&
    Boolean(config.ethicalAdsPublisher) &&
    (config.adProvider === 'ethicalads' || (config.adProvider === 'both' && !isFilled));

  const useCarbon =
    config.adsEnabled &&
    config.adProvider === 'carbon' &&
    Boolean(config.carbonServeId && config.carbonPlacement);

  const hasRenderableUnit = useAdsense || useEthical || useCarbon;

  useEffect(() => {
    setIsFilled(false);
    pushedRef.current = false;

    if (!config.adsEnabled || !hasRenderableUnit || !containerRef.current) return;

    const rootEl = containerRef.current;

    if (useAdsense) {
      ensureExternalScript(
        'toolbox-adsense-script',
        `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(config.adsenseClientId)}`,
        { crossorigin: 'anonymous' }
      );
      try {
        const insEl = rootEl.querySelector('ins.adsbygoogle');
        if (insEl && !pushedRef.current) {
          pushedRef.current = true;
          ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
        }
      } catch {
        // Ignore ad blocker or uninitialized queue errors safely
      }
    }

    if (useEthical && config.ethicalAdsPublisher) {
      ensureExternalScript(
        'toolbox-ethicalads-script',
        'https://media.ethicalads.io/media/client/ethicalads.min.js'
      );
      try {
        (window as any).ethicalads?.reload?.();
      } catch {
        // Ignore if not yet ready
      }
    }

    if (useCarbon && config.carbonServeId && config.carbonPlacement) {
      const target = rootEl.querySelector('[data-carbon-host="true"]');
      if (target && !target.querySelector('script')) {
        const script = document.createElement('script');
        script.async = true;
        script.type = 'text/javascript';
        script.id = '_carbonads_js';
        script.src = `https://cdn.carbonads.com/carbon.js?serve=${encodeURIComponent(config.carbonServeId)}&placement=${encodeURIComponent(config.carbonPlacement)}`;
        target.appendChild(script);
      }
    }

    const inspectFillState = () => {
      const ins = rootEl.querySelector('ins.adsbygoogle') as HTMLElement | null;
      if (ins) {
        const status = ins.getAttribute('data-ad-status');
        if (status === 'filled' && ins.getBoundingClientRect().height > 30) {
          setIsFilled(true);
          return;
        }
        if (status === 'unfilled') {
          setIsFilled(false);
        }
      }

      const eaFilled = rootEl.querySelector('.ea-content, .ea-callout a');
      if (eaFilled && (eaFilled as HTMLElement).offsetHeight > 12) {
        setIsFilled(true);
        return;
      }

      const carbonFilled = rootEl.querySelector('#carbonads');
      if (carbonFilled && (carbonFilled as HTMLElement).offsetHeight > 20) {
        setIsFilled(true);
        return;
      }
    };

    const observer = new MutationObserver(inspectFillState);
    observer.observe(rootEl, {
      attributes: true,
      attributeFilter: ['data-ad-status', 'style'],
      childList: true,
      subtree: true
    });

    const interval = window.setInterval(inspectFillState, 900);
    const stopTimer = window.setTimeout(() => window.clearInterval(interval), 12000);

    return () => {
      observer.disconnect();
      window.clearInterval(interval);
      window.clearTimeout(stopTimer);
    };
  }, [
    config.adsEnabled,
    config.adProvider,
    config.adsenseClientId,
    effectiveAdsenseSlot,
    config.ethicalAdsPublisher,
    config.carbonServeId,
    config.carbonPlacement,
    hasRenderableUnit,
    useAdsense,
    useEthical,
    useCarbon
  ]);

  if (!config.adsEnabled || !hasRenderableUnit) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={
        isFilled
          ? `w-full text-center select-none ${format === 'vertical' ? '' : 'my-6'} ${className}`
          : 'w-full h-0 overflow-hidden m-0 p-0 opacity-0 pointer-events-none select-none'
      }
      aria-hidden={!isFilled}
    >
      {isFilled && (
        <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
          Publicidad
        </span>
      )}

      <div className="w-full flex flex-col items-center justify-center">
        {useAdsense && (
          <ins
            className="adsbygoogle"
            style={{ display: 'block', width: '100%' }}
            data-ad-client={config.adsenseClientId}
            data-ad-slot={effectiveAdsenseSlot}
            data-ad-format={format === 'vertical' ? 'vertical' : 'auto'}
            data-full-width-responsive="true"
          />
        )}

        {useEthical && (
          <div
            className="w-full"
            data-ea-publisher={config.ethicalAdsPublisher}
            data-ea-type={format === 'vertical' ? 'image' : 'text'}
          />
        )}

        {useCarbon && <div data-carbon-host="true" className="w-full" />}
      </div>
    </div>
  );
};

export const InContentAd: React.FC<{ className?: string; slotId?: string }> = ({
  className = '',
  slotId
}) => {
  const config = usePublicAdConfig();
  if (!config.adsEnabled) return null;
  return (
    <aside aria-label="Anuncio contextual" className={`max-w-5xl mx-auto px-4 ${className}`}>
      <AdSlot format="responsive" slotId={slotId} />
    </aside>
  );
};

export const BannerAd = InContentAd;

export const TopAd: React.FC<{ className?: string }> = ({ className = '' }) => {
  const config = usePublicAdConfig();
  if (!config.adsEnabled) return null;
  return (
    <aside aria-label="Anuncio superior" className={`max-w-5xl mx-auto px-4 ${className}`}>
      <AdSlot format="horizontal" />
    </aside>
  );
};

export const BottomAd: React.FC<{ className?: string }> = ({ className = '' }) => {
  const config = usePublicAdConfig();
  if (!config.adsEnabled) return null;
  return (
    <aside aria-label="Anuncio inferior" className={`max-w-5xl mx-auto px-4 ${className}`}>
      <AdSlot format="horizontal" />
    </aside>
  );
};

/**
 * Lateral Skyscraper Ads (Left and Right).
 * Only activates when ads are enabled and a creative actually fills; zero empty boxes when disabled or unfilled.
 */
export const LateralAdLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const config = usePublicAdConfig();

  return (
    <div className="relative w-full">
      {config.adsEnabled && (
        <aside
          aria-label="Anuncio lateral izquierdo"
          className="hidden 2xl:block fixed left-4 top-28 w-[140px] z-10 pointer-events-auto"
        >
          <div className="sticky top-28 w-full">
            <AdSlot format="vertical" className="w-[140px]" />
          </div>
        </aside>
      )}

      <main className="w-full">{children}</main>

      {config.adsEnabled && (
        <aside
          aria-label="Anuncio lateral derecho"
          className="hidden 2xl:block fixed right-4 top-28 w-[140px] z-10 pointer-events-auto"
        >
          <div className="sticky top-28 w-full">
            <AdSlot format="vertical" className="w-[140px]" />
          </div>
        </aside>
      )}
    </div>
  );
};
