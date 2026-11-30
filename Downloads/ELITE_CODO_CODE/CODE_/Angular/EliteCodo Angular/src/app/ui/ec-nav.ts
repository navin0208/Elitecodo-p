/** Navigation model shared by every panel's sidebar and the Ctrl+K page search. */
export interface EcNavItem {
  label: string;
  icon: string;
  /** Absolute router path, e.g. /student/JEE/dashboard */
  link?: string;
  queryParams?: Record<string, any>;
  /** Full URL for pages served by the question portal */
  href?: string;
  /** Highlight only on an exact URL match */
  exact?: boolean;
  /** Extra words the page search should match */
  keywords?: string;
}

export interface EcNavSection {
  label?: string;
  items: EcNavItem[];
}

export interface EcShellContext {
  label: string;
  value: string;
  actionLabel?: string;
  actionLink?: string;
}
