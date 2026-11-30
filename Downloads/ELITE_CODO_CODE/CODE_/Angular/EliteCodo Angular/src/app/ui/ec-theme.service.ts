import { Injectable } from '@angular/core';

export type EcThemeId = 'saffron' | 'blue' | 'violet';

export interface EcTheme {
  id: EcThemeId;
  name: string;
  swatch: string;
}

export const EC_THEMES: EcTheme[] = [
  { id: 'saffron', name: 'Saffron', swatch: '#ea580c' },
  { id: 'blue', name: 'Trust Blue', swatch: '#1d4ed8' },
  { id: 'violet', name: 'Violet', swatch: '#6d28d9' },
];

const KEY = 'ec.theme';

/** Remembers the colour theme per browser and applies it to <html data-ec-theme>. */
@Injectable({ providedIn: 'root' })
export class EcThemeService {
  readonly themes = EC_THEMES;

  get current(): EcThemeId {
    const t = document.documentElement.getAttribute('data-ec-theme') as EcThemeId | null;
    return t && EC_THEMES.some((x) => x.id === t) ? t : 'saffron';
  }

  set(id: EcThemeId): void {
    document.documentElement.setAttribute('data-ec-theme', id);
    try {
      localStorage.setItem(KEY, id);
    } catch {
      /* private mode: theme still applies for this page */
    }
  }

  /** Institute colour from the account (localStorage backgroundColor), used for the logo tile only. */
  applyBrandColour(): void {
    let c: string | null = null;
    try {
      c = localStorage.getItem('backgroundColor');
    } catch {
      c = null;
    }
    const ok = !!c && /^#[0-9a-f]{3,8}$/i.test(c);
    document.documentElement.style.setProperty('--ec-brand', ok ? (c as string) : 'var(--ec-accent)');
  }
}
