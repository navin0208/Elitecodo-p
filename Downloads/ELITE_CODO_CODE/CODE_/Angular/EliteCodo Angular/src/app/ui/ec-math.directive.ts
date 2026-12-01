import { Directive, ElementRef, Input, NgZone, OnChanges, SecurityContext } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import renderMathInElement from 'katex/dist/contrib/auto-render.mjs';
import 'katex/dist/contrib/mhchem.mjs';

/**
 * Renders question HTML and turns the TeX inside it into equations (KaTeX).
 * Use instead of [innerHTML]: `[ecMath]="question.question"`.
 *
 * Security is the same as [innerHTML]: plain strings go through Angular's sanitizer;
 * values a page already marked as trusted (bypassSecurityTrustHtml) are used as they are.
 * Supports \( \), \[ \], $$ $$ and $ $ — the formats saved by the question editor and
 * the question portal — plus \ce{} for chemistry.
 */
@Directive({
  selector: '[ecMath]',
  host: { class: 'ec-math' },
})
export class EcMathDirective implements OnChanges {
  @Input() ecMath: string | SafeHtml | null | undefined = '';

  constructor(private el: ElementRef<HTMLElement>, private sanitizer: DomSanitizer, private zone: NgZone) {}

  ngOnChanges(): void {
    const host = this.el.nativeElement;
    host.innerHTML = this.sanitizer.sanitize(SecurityContext.HTML, this.ecMath ?? '') ?? '';
    if (!/\\\(|\\\[|\$/.test(host.textContent || '')) return;
    this.zone.runOutsideAngular(() => {
      try {
        renderMathInElement(host, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false },
            { left: '$', right: '$', display: false },
          ],
          throwOnError: false,
          strict: 'ignore',
          ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
        });
      } catch {
        /* leave the TeX as text rather than break the page */
      }
    });
  }
}
