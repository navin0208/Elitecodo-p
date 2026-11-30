import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { EcNavItem, EcNavSection, EcShellContext } from './ec-nav';
import { EcThemeId, EcThemeService } from './ec-theme.service';

interface PaletteEntry {
  item: EcNavItem;
  section: string;
}

const COLLAPSE_KEY = 'ec.sidebar.collapsed';
const RECENT_KEY = 'ec.recent';

@Component({
  selector: 'ec-shell',
  templateUrl: './ec-shell.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class EcShellComponent implements OnInit, OnDestroy {
  @Input() nav: EcNavSection[] = [];
  @Input() brandName = 'EliteCodo';
  @Input() brandLogo: string | null = null;
  @Input() brandCaption = '';
  @Input() userName = '';
  @Input() userRole = '';
  @Input() userAvatar: string | null = null;
  @Input() context: EcShellContext | null = null;
  @Input() showBack = false;
  @Input() showNotifications = false;
  @Input() watermark: string | null = null;
  /** Focus mode: hide sidebar and top bar (used while a test is running). */
  @Input() bare = false;

  @Output() back = new EventEmitter<void>();
  @Output() logout = new EventEmitter<void>();
  @Output() notifications = new EventEmitter<void>();

  @ViewChild('paletteInput') paletteInput?: ElementRef<HTMLInputElement>;

  collapsed = false;
  drawerOpen = false;
  menuOpen = false;
  paletteOpen = false;
  query = '';
  activeIndex = 0;
  results: PaletteEntry[] = [];
  logoFailed = false;
  avatarFailed = false;
  isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  private sub?: Subscription;

  constructor(public theme: EcThemeService, private router: Router, private host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    try {
      this.collapsed = localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch {
      this.collapsed = false;
    }
    this.theme.applyBrandColour();
    this.sub = this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.drawerOpen = false;
      this.menuOpen = false;
      this.rememberCurrent();
    });
    this.rememberCurrent();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  get initials(): string {
    const n = (this.userName || '').trim();
    if (!n || n === 'null') return '?';
    const parts = n.split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  get brandInitials(): string {
    const n = (this.brandName || 'EliteCodo').replace(/[^A-Za-z0-9 ]/g, '').trim();
    const parts = n.split(/\s+/).filter(Boolean);
    if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
    return n.slice(0, 2).toUpperCase();
  }

  get displayName(): string {
    return this.userName && this.userName !== 'null' ? this.userName : 'My account';
  }

  get shortcutLabel(): string {
    return this.isMac ? '⌘K' : 'Ctrl K';
  }

  toggleCollapse(): void {
    this.collapsed = !this.collapsed;
    try {
      localStorage.setItem(COLLAPSE_KEY, this.collapsed ? '1' : '0');
    } catch {
      /* ignore */
    }
  }

  setTheme(id: EcThemeId): void {
    this.theme.set(id);
  }

  open(item: EcNavItem): void {
    this.paletteOpen = false;
    this.drawerOpen = false;
    if (item.href) {
      window.location.href = item.href;
      return;
    }
    if (item.link) {
      this.router.navigate([item.link], { queryParams: item.queryParams });
    }
  }

  // ---------- Page search (Ctrl/⌘ + K) ----------
  openPalette(): void {
    this.paletteOpen = true;
    this.menuOpen = false;
    this.query = '';
    this.filter();
    setTimeout(() => this.paletteInput?.nativeElement.focus(), 0);
  }

  closePalette(): void {
    this.paletteOpen = false;
  }

  filter(): void {
    const all: PaletteEntry[] = [];
    this.nav.forEach((s) => s.items.forEach((item) => all.push({ item, section: s.label || '' })));
    const q = this.query.trim().toLowerCase();
    if (!q) {
      const recent = this.recentLinks();
      const recentEntries = recent
        .map((l) => all.find((e) => e.item.link === l))
        .filter((e): e is PaletteEntry => !!e);
      const rest = all.filter((e) => !recentEntries.includes(e));
      this.results = [...recentEntries, ...rest];
    } else {
      const words = q.split(/\s+/);
      this.results = all
        .map((e) => {
          const hay = `${e.item.label} ${e.section} ${e.item.keywords || ''}`.toLowerCase();
          const label = e.item.label.toLowerCase();
          if (!words.every((w) => hay.includes(w))) return null;
          const score = label.startsWith(q) ? 0 : label.includes(q) ? 1 : 2;
          return { e, score };
        })
        .filter((x): x is { e: PaletteEntry; score: number } => !!x)
        .sort((a, b) => a.score - b.score)
        .map((x) => x.e);
    }
    this.activeIndex = 0;
  }

  isRecent(entry: PaletteEntry): boolean {
    return !this.query && !!entry.item.link && this.recentLinks().includes(entry.item.link);
  }

  paletteKey(ev: KeyboardEvent): void {
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      this.activeIndex = Math.min(this.activeIndex + 1, this.results.length - 1);
      this.scrollActive();
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      this.activeIndex = Math.max(this.activeIndex - 1, 0);
      this.scrollActive();
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      const hit = this.results[this.activeIndex];
      if (hit) this.open(hit.item);
    } else if (ev.key === 'Escape') {
      this.closePalette();
    }
  }

  private scrollActive(): void {
    setTimeout(() => {
      const el = this.host.nativeElement.querySelector('.ec-palette__item.is-active');
      el?.scrollIntoView({ block: 'nearest' });
    });
  }

  private recentLinks(): string[] {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').slice(0, 4);
    } catch {
      return [];
    }
  }

  private rememberCurrent(): void {
    const path = this.router.url.split('?')[0];
    const match = this.nav.flatMap((s) => s.items).find((i) => i.link && decodeURI(i.link) === decodeURI(path));
    if (!match?.link) return;
    try {
      const list = this.recentLinks().filter((l) => l !== match.link);
      localStorage.setItem(RECENT_KEY, JSON.stringify([match.link, ...list].slice(0, 6)));
    } catch {
      /* ignore */
    }
  }

  // ---------- Global keys and outside clicks ----------
  @HostListener('document:keydown', ['$event'])
  onKey(ev: KeyboardEvent): void {
    if (this.bare) return; // exam screen owns the keyboard
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target as HTMLElement)?.tagName) ||
      (ev.target as HTMLElement)?.isContentEditable;
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      this.paletteOpen ? this.closePalette() : this.openPalette();
    } else if (ev.key === '/' && !typing && !this.paletteOpen) {
      ev.preventDefault();
      this.openPalette();
    } else if (ev.key === 'Escape') {
      this.menuOpen = false;
      this.drawerOpen = false;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocClick(ev: MouseEvent): void {
    if (!this.menuOpen) return;
    const menu = this.host.nativeElement.querySelector('.ec-user');
    if (menu && !menu.contains(ev.target as Node)) this.menuOpen = false;
  }
}
