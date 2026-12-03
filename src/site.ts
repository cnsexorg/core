import type { DoorKey, SiteKind } from './types';

export interface SiteConfig {
  key: string;
  kind: SiteKind;
  door?: DoorKey;
  domain: string;
  nameZh: string;
  nameEn: string;
  taglineZh: string;
  taglineEn: string;
  descriptionZh: string;
  descriptionEn: string;
  accent: string;
  accentDark?: string;
}

export function defineSiteConfig<T extends SiteConfig>(config: T): T {
  return config;
}
