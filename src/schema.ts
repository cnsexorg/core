import { z } from 'zod';

export const doorKeys = ['love', 'vows', 'parting', 'memory'] as const;
export const cultureKeys = [
  'china',
  'europe',
  'middle-east-persia',
  'south-asia',
  'east-asia',
  'africa',
  'americas',
  'southeast-asia',
  'caucasus-central-asia',
  'pacific',
  'caribbean',
] as const;
export const eraKeys = ['ancient', 'medieval', 'early-modern', 'modern', 'contemporary'] as const;
export const bondKeys = ['romantic', 'family', 'friendship', 'devotion', 'homeland', 'self'] as const;
export const formKeys = [
  'myth',
  'epic',
  'folktale',
  'drama',
  'poetry',
  'novel',
  'letter',
  'history',
  'memoir',
  'oral-history',
  'diary',
] as const;
export const sourceTypeKeys = ['history', 'literature', 'myth', 'oral', 'memoir'] as const;
export const editorialFormKeys = ['short', 'standard', 'long'] as const;
export const reviewStatusKeys = ['ai', 'internal', 'external', 'community', 'pending'] as const;
export const reviewScopeKeys = ['story', 'tradition-batch', 'corpus'] as const;
export const reviewReviewerTypeKeys = ['ai', 'human', 'community'] as const;
export const statusKeys = [
  'idea',
  'sourced',
  'drafted',
  'fact_checked',
  'translated',
  'image_ready',
  'qa_passed',
  'published',
] as const;
export const sensitivityKeys = ['none', 'mention', 'content_note'] as const;

export const sourceSchema = z.object({
  type: z.enum(sourceTypeKeys),
  primary: z.boolean().default(false),
  citation: z.string().min(1),
  url: z.string().url().optional().or(z.literal('')),
  note: z.string().optional().default(''),
  note_en: z.string().optional().default(''),
});

export const claimSchema = z.object({
  claim: z.string().min(1),
  source: z.string().default(''),
  status: z.enum(['checked', 'contested', 'unverified']).default('checked'),
});

export const reviewSchema = z.object({
  status: z.enum(reviewStatusKeys).default('ai'),
  reviewer_type: z.enum(reviewReviewerTypeKeys).default('ai'),
  scope: z.enum(reviewScopeKeys).default('corpus'),
  method: z.string().default(''),
  reviewers: z.array(z.string()).default([]),
  date: z.string().default(''),
  note: z.string().default(''),
  note_en: z.string().default(''),
});

export const storyMetaSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/, 'id 只能使用小写字母、数字和连字符'),
    title_zh: z.string().min(1),
    title_en: z.string().default(''),
    door: z.enum(doorKeys),
    collection: z.string().min(1),
    collection_order: z.number().int().min(1).max(99).default(1),
    culture: z.enum(cultureKeys),
    country: z.string().default(''),
    place: z.string().default(''),
    place_en: z.string().default(''),
    coordinates: z
      .object({
        lat: z.number().min(-90).max(90),
        lon: z.number().min(-180).max(180),
      })
      .optional(),
    era: z.enum(eraKeys),
    year_label: z.string().default(''),
    year_start: z.number().int().optional(),
    year_end: z.number().int().optional(),
    bond: z.enum(bondKeys),
    form: z.enum(formKeys),
    motifs: z.array(z.string()).min(1).max(6).default([]),
    source_type: z.enum(sourceTypeKeys),
    sources: z.array(sourceSchema).default([]),
    image_ids: z.array(z.string()).default([]),
    image_plan: z.array(z.string()).optional(),
    series: z.string().default(''),
    series_order: z.number().int().default(0),
    original_language: z.string().default(''),
    original_language_en: z.string().default(''),
    textual_witness: z.string().default(''),
    textual_witness_en: z.string().default(''),
    translation_note: z.string().default(''),
    translation_note_en: z.string().default(''),
    image_note: z.string().default(''),
    image_note_en: z.string().default(''),
    sensitivity: z.enum(sensitivityKeys).default('none'),
    content_note_zh: z.string().default(''),
    content_note_en: z.string().default(''),
    status: z.enum(statusKeys).default('idea'),
    score: z.number().min(0).max(100).default(0),
    published_at: z.string().nullable().default(null),
    updated_at: z.string().nullable().default(null),
    summary_zh: z.string().default(''),
    summary_en: z.string().default(''),
    editorial_form: z.enum(editorialFormKeys).default('standard'),
    editorial_note: z.string().default(''),
    language_family: z.string().default(''),
    claims: z.array(claimSchema).default([]),
    review: reviewSchema.optional(),
    corrections: z
      .array(
        z.object({
          date: z.string().min(1),
          field: z.string().min(1),
          note: z.string().min(1),
          note_en: z.string().default(''),
        }),
      )
      .default([]),
  })
  .superRefine((value, ctx) => {
    if (value.status !== 'idea' && value.sources.length < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sources'],
        message: 'status 进入 sourced 后至少需要一条可核查来源',
      });
    }

    if (value.status === 'published' && !value.published_at) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['published_at'],
        message: 'published 状态必须有 published_at',
      });
    }

    if (
      value.sensitivity === 'content_note' &&
      !value.content_note_zh.trim() &&
      !value.content_note_en.trim()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['content_note_zh'],
        message: 'content_note 状态至少需要一条中文或英文内容提示',
      });
    }
  });

export const imageSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  title_zh: z.string().default(''),
  creator: z.string().default(''),
  creator_status: z.enum(['recorded', 'unidentified']).default('recorded'),
  museum: z.string().default(''),
  accession_number: z.string().default(''),
  metadata_source: z.string().url().optional(),
  metadata_checked: z.string().default(''),
  department: z.string().default(''),
  date: z.string().default(''),
  culture: z.enum(cultureKeys),
  medium: z.string().default(''),
  source_url: z.string().url(),
  license: z.string().min(1),
  credit: z.string().min(1),
  alt_zh: z.string().min(1),
  alt_en: z.string().min(1),
  focal_point: z.string().default('50% 50%'),
  dominant_color: z.string().default('#d9d0c1'),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  files: z.record(z.string(), z.string()).default({}),
  story_refs: z.array(z.string()).default([]),
  archive_only: z.boolean().default(false),
  status: z.enum(['draft', 'cleared', 'published', 'retired']).default('draft'),
});

export type StoryMeta = z.infer<typeof storyMetaSchema>;
export type ImageMeta = z.infer<typeof imageSchema>;

export function validateStoryMeta(input: unknown, sourcePath = 'meta.json'): StoryMeta {
  const result = storyMetaSchema.safeParse(input);
  if (!result.success) {
    const detail = result.error.issues
      .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('; ');
    throw new Error(`${sourcePath} 不符合 schema：${detail}`);
  }
  return result.data;
}


