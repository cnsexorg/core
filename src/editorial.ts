import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

export type EditorialLink = {
  labelZh: string;
  labelEn: string;
  url: string;
};

export type EditorialEntry = {
  slug: string;
  titleZh: string;
  titleEn: string;
  dekZh?: string;
  dekEn?: string;
  bodyZh: string;
  bodyEn: string;
  imageId?: string;
  storyRefs?: string[];
  links?: EditorialLink[];
  order?: number;
  kind?: string;
  dateLabelZh?: string;
  dateLabelEn?: string;
  objectTypeZh?: string;
  objectTypeEn?: string;
  creditNoteZh?: string;
  creditNoteEn?: string;
};

export type RegionEssay = EditorialEntry & { key: string };
export type CollectionEssay = { door: string; key: string; bodyZh: string; bodyEn: string };
export type MethodEssay = {
  titleZh: string;
  titleEn: string;
  bodyZh: string;
  bodyEn: string;
  updatedZh?: string;
  updatedEn?: string;
};

export type StandardsSection = {
  titleZh: string;
  titleEn: string;
  bodyZh: string[];
  bodyEn: string[];
};

export type StandardsDoc = {
  titleZh: string;
  titleEn: string;
  updatedZh: string;
  updatedEn: string;
  introZh: string;
  introEn: string;
  sections: StandardsSection[];
};

export type CorrectionEntry = {
  date: string;
  storyRef: string;
  storyTitleZh: string;
  storyTitleEn: string;
  field: string;
  before: string;
  after: string;
  reasonZh: string;
  reasonEn: string;
};

export type CorrectionsDoc = {
  titleZh: string;
  titleEn: string;
  introZh: string;
  introEn: string;
  entries: CorrectionEntry[];
};

export type CertificationCommitteeMember = {
  roleZh: string;
  roleEn: string;
  name: string;
  nameEn: string;
  date: string;
  statementZh: string;
  statementEn: string;
  signature: string;
  signatureType: string;
};

export type CertificationGap = {
  id: string;
  labelZh: string;
  labelEn: string;
  status: 'resolved' | 'open' | 'out-of-scope';
  noteZh: string;
  noteEn: string;
  ownerZh: string;
  ownerEn: string;
};

export type CertificationDoc = {
  titleZh: string;
  titleEn: string;
  updatedZh: string;
  updatedEn: string;
  edition: string;
  status: string;
  statusLabelZh: string;
  statusLabelEn: string;
  introZh: string;
  introEn: string;
  methodZh: string[];
  methodEn: string[];
  coverage: {
    stories: number;
    claims: number;
    ai_story_level: number;
    ai_tradition_batch: number;
    ai_corpus_read: number;
    ai_total: number;
    images: {
      total: number;
      with_museum: number;
      with_accession: number;
      named_creator: number;
      anonymous_attribution: number;
      unidentified_creator: number;
      missing_creator: number;
    };
  };
  committee: CertificationCommitteeMember[];
  readerPanel: {
    typeZh: string;
    type: string;
    profilesZh: string[];
    profiles: string[];
    sample_size: number;
    findingsZh: string[];
    findings: string[];
    limitationsZh: string;
    limitations: string;
  };
  benchmark: {
    typeZh: string;
    type: string;
    reference_points_zh: string[];
    reference_points: string[];
    dimensionsZh: string[];
    dimensions: string[];
    resultZh: string;
    result: string;
    findingZh: string;
    finding: string;
  };
  gapRegister: CertificationGap[];
  openItems: { zh: string; en: string }[];
  limitationsZh: string;
  limitationsEn: string;
};

const requireFromSite = createRequire(path.join(process.cwd(), 'package.json'));

function contentRoot(): string {
  try {
    return path.dirname(requireFromSite.resolve('@shan-you-mu/content/package.json'));
  } catch {
    return path.resolve(process.cwd(), '..', 'poignant-love-stories');
  }
}

const cache = new Map<string, unknown>();

function readJson<T>(relativePath: string, fallback: T): T {
  if (cache.has(relativePath)) return cache.get(relativePath) as T;
  const filePath = path.join(contentRoot(), 'editorial', relativePath);
  if (!fs.existsSync(filePath)) {
    cache.set(relativePath, fallback);
    return fallback;
  }
  const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  cache.set(relativePath, parsed);
  return parsed;
}

export function getRegionEssays(): RegionEssay[] {
  return readJson<RegionEssay[]>('regions.json', []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function getRegionEssay(key: string): RegionEssay | undefined {
  return getRegionEssays().find((entry) => entry.key === key);
}

export function getCollectionEssays(): CollectionEssay[] {
  return readJson<CollectionEssay[]>('collections.json', []);
}

export function getCollectionEssay(door: string, key: string): CollectionEssay | undefined {
  return getCollectionEssays().find((entry) => entry.door === door && entry.key === key);
}

export function getPaths(): EditorialEntry[] {
  return readJson<EditorialEntry[]>('paths.json', []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function getPath(slug: string): EditorialEntry | undefined {
  return getPaths().find((entry) => entry.slug === slug);
}

export function getMotifs(): EditorialEntry[] {
  return readJson<EditorialEntry[]>('motifs.json', []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function getMotif(slug: string): EditorialEntry | undefined {
  return getMotifs().find((entry) => entry.slug === slug);
}

export function getObjects(): EditorialEntry[] {
  return readJson<EditorialEntry[]>('objects.json', []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function getObject(slug: string): EditorialEntry | undefined {
  return getObjects().find((entry) => entry.slug === slug);
}

export function getArchiveLetters(): EditorialEntry[] {
  return readJson<EditorialEntry[]>('archive.json', []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function getArchiveLetter(slug: string): EditorialEntry | undefined {
  return getArchiveLetters().find((entry) => entry.slug === slug);
}

export function getPerformances(): EditorialEntry[] {
  return readJson<EditorialEntry[]>('performance.json', []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function getPerformance(slug: string): EditorialEntry | undefined {
  return getPerformances().find((entry) => entry.slug === slug);
}

export function getContemporaries(): EditorialEntry[] {
  return readJson<EditorialEntry[]>('contemporary.json', []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function getContemporary(slug: string): EditorialEntry | undefined {
  return getContemporaries().find((entry) => entry.slug === slug);
}

export function getMethod(): MethodEssay {
  return readJson<MethodEssay>('method.json', {
    titleZh: '方法',
    titleEn: 'Method',
    bodyZh: '',
    bodyEn: '',
  });
}

export function getSourcePacks(): EditorialEntry[] {
  return readJson<EditorialEntry[]>('source-packs.json', []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function getSourcePack(slug: string): EditorialEntry | undefined {
  return getSourcePacks().find((entry) => entry.slug === slug);
}

export function getStandards(): StandardsDoc {
  return readJson<StandardsDoc>('standards.json', {
    titleZh: '编辑标准',
    titleEn: 'Editorial standards',
    updatedZh: '',
    updatedEn: '',
    introZh: '',
    introEn: '',
    sections: [],
  });
}

export function getCorrections(): CorrectionsDoc {
  return readJson<CorrectionsDoc>('corrections.json', {
    titleZh: '更正记录',
    titleEn: 'Corrections',
    introZh: '',
    introEn: '',
    entries: [],
  });
}

export function getCertification(): CertificationDoc {
  return readJson<CertificationDoc>('certification.json', {
    titleZh: 'AI 审读与认证记录',
    titleEn: 'AI review and certification record',
    updatedZh: '',
    updatedEn: '',
    edition: 'v2.1',
    status: 'in-progress',
    statusLabelZh: '认证记录待生成',
    statusLabelEn: 'Certification record pending',
    introZh: '',
    introEn: '',
    methodZh: [],
    methodEn: [],
    coverage: {
      stories: 0,
      claims: 0,
      ai_story_level: 0,
      ai_tradition_batch: 0,
      ai_corpus_read: 0,
      ai_total: 0,
      images: {
        total: 0,
        with_museum: 0,
        with_accession: 0,
        named_creator: 0,
        anonymous_attribution: 0,
        unidentified_creator: 0,
        missing_creator: 0,
      },
    },
    committee: [],
    readerPanel: {
      typeZh: '',
      type: '',
      profilesZh: [],
      profiles: [],
      sample_size: 0,
      findingsZh: [],
      findings: [],
      limitationsZh: '',
      limitations: '',
    },
    benchmark: {
      typeZh: '',
      type: '',
      reference_points_zh: [],
      reference_points: [],
      dimensionsZh: [],
      dimensions: [],
      resultZh: '',
      result: '',
      findingZh: '',
      finding: '',
    },
    gapRegister: [],
    openItems: [],
    limitationsZh: '',
    limitationsEn: '',
  });
}
