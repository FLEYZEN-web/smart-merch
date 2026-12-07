'use client';

import { useEffect } from 'react';

const SCRIPTS = ['main', 'modals', 'quiz', 'calculator', 'bot-demo', 'form'] as const;

type InitFn = () => (() => void) | void;

declare global {
  interface Window {
    __SMARTMERCH_INITS__?: Record<string, InitFn>;
  }
}

function loadScript(name: string): Promise<void> {
  if (window.__SMARTMERCH_INITS__?.[name]) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-smartmerch-script="${name}"]`,
    );
    if (existing) {
      if (existing.dataset.loaded === 'true') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Failed to load ${name}`)), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = `/js/${name}.js`;
    script.async = false;
    script.dataset.smartmerchScript = name;
    script.addEventListener(
      'load',
      () => {
        script.dataset.loaded = 'true';
        resolve();
      },
      { once: true },
    );
    script.addEventListener('error', () => reject(new Error(`Failed to load ${name}`)), {
      once: true,
    });
    document.body.appendChild(script);
  });
}

export default function LandingScripts() {
  useEffect(() => {
    let cancelled = false;
    const cleanups: Array<() => void> = [];

    Promise.all(SCRIPTS.map((name) => loadScript(name)))
      .then(() => {
        if (cancelled) return;
        const registry = window.__SMARTMERCH_INITS__ ?? {};
        for (const name of SCRIPTS) {
          const init = registry[name];
          if (typeof init === 'function') {
            const cleanup = init();
            if (typeof cleanup === 'function') {
              cleanups.push(cleanup);
            }
          }
        }
      })
      .catch((err) => {
        console.error('[landing] script initialization failed', err);
      });

    return () => {
      cancelled = true;
      for (const cleanup of cleanups) {
        try {
          cleanup();
        } catch {
          // ignore cleanup errors on unmount
        }
      }
    };
  }, []);

  return null;
}
