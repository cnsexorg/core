#!/usr/bin/env node
/**
 * 山有木 v2.1 内容与资产质量门禁。
 *
 * 用法（在站点工作区根目录）：
 *   node core/scripts/quality-check.mjs
 *   node core/scripts/quality-check.mjs --strict   # 可选：旧版长度参考线，不作为 v2.1 发布条件
 *
 * 退出码 1 表示硬性门槛未通过；长度、来源密度、图片数量在默认模式下只报告、不阻断。
 * v2.1 不再设固定总篇数、来源条数与字数目标。
 */
import fs from 'node:fs';
import path from 'node:path';

const args = new Set(process.argv.slice(2));
const strictLength = args.has('--strict');
const rootArg = process.argv.slice(2).find((arg) => arg.startsWith('--root='))?.split('=').slice(1).join('=');
const root = rootArg ? path.resolve(rootArg) : path.resolve(import.meta.dirname, '..', '..');
const contentDir = path.resolve(root, process.env.CONTENT_DIR || 'poignant-love-stories');
const imagesDir = path.resolve(root, process.env.IMAGES_DIR || 'images');
const storiesDir = path.join(contentDir, 'stories');
const reportDir = path.join(root, 'reports');
const reportVersion = process.env.REPORT_VERSION || 'v2.1';

const DOORS = ['love', 'vows', 'parting', 'memory'];
const CULTURES = [
  'china', 'europe', 'middle-east-persia', 'south-asia', 'east-asia', 'africa',
  'americas', 'southeast-asia', 'caucasus-central-asia', 'pacific', 'caribbean',
];
const ERAS = ['ancient', 'medieval', 'early-modern', 'modern', 'contemporary'];
const FORMS = [
  'myth', 'epic', 'folktale', 'drama', 'poetry', 'novel', 'letter', 'history',
  'memoir', 'oral-history', 'diary',
];
const SOURCE_TYPES = ['history', 'literature', 'myth', 'oral', 'memoir'];

const academicPattern = /(University|Press|Journal|Brill|Verlag|Éditions|Presses|Bibliothèque|Encyclopaedia|Encyclopedia|Clarendon|Blackwell|Routledge|Palgrave|Macmillan|Penguin|Norton|Harvard|Oxford|Cambridge|Princeton|Stanford|Chicago|Yale|Columbia|California|Texas|Wisconsin|Washington|Pennsylvania|Toronto|McGill|Edinburgh|Manchester|Harrassowitz|Reichert|De Gruyter|Karthala|L'Harmattan|La Découverte|Gallimard|Seuil|Belles Lettres|CNRS|PUF|IFAO|Sage|Wiley|Springer|Taylor & Francis|Bloomsbury|Faber|Beacon|Vintage|Anchor|Harper|Pantheon|Basic Books|Little, Brown|Thames|Abrams|Phaidon|Taschen|Zed Books|Pluto|Verso|Polity|Hackett|Loeb|Teubner|Museum|Library|Archive|Foundation|Society|Association|Fordham|Europeana|Cleveland|Metropolitan|Rietberg|Gallica|JSTOR)/i;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) out.push(...walk(full));
    else if (name === 'meta.json') out.push(full);
  }
  return out;
}

function readText(file) {
  try { return fs.readFileSync(file, 'utf8'); } catch { return ''; }
}

function countZh(text) {
  return [...text.replace(/\s/g, '')].length;
}
function countEn(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

const imageIds = new Set();
const imageRecords = new Map();
const imageFile = path.join(imagesDir, 'data', 'images.jsonl');
if (fs.existsSync(imageFile)) {
  for (const line of fs.readFileSync(imageFile, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try {
      const record = JSON.parse(line);
      imageIds.add(record.id);
      imageRecords.set(record.id, record);
    } catch { /* ignore malformed line, reported below */ }
  }
}

const issues = [];
const warnings = [];
const rows = [];
const doorCounts = Object.fromEntries(DOORS.map((d) => [d, 0]));
const cultureCounts = Object.fromEntries(CULTURES.map((c) => [c, 0]));
const eraCounts = Object.fromEntries(ERAS.map((e) => [e, 0]));
const sourceTypeCounts = Object.fromEntries(SOURCE_TYPES.map((t) => [t, 0]));
const formCounts = Object.fromEntries(FORMS.map((f) => [f, 0]));
const bondCounts = Object.fromEntries(['romantic', 'family', 'friendship', 'devotion', 'homeland', 'self'].map((b) => [b, 0]));
let missingSummaryZh = 0;
let missingSummaryEn = 0;
let missingPlaceEn = 0;
let missingImageTitleZh = 0;
let usedMissingImageTitleZh = 0;
const usedImageIds = new Set();

for (const metaPath of walk(storiesDir)) {
  const dir = path.dirname(metaPath);
  const id = path.basename(dir);
  let meta;
  try { meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')); }
  catch (error) {
    issues.push(`${id}: meta.json 无法解析 (${error.message})`);
    continue;
  }
  const zh = readText(path.join(dir, 'zh.md'));
  const en = readText(path.join(dir, 'en.md'));
  const zhCount = countZh(zh);
  const enCount = countEn(en);

  if (!meta.id || (!meta.id.endsWith(`-${id}`) && meta.id !== id)) {
    issues.push(`${id}: meta.id 与目录名不一致 (${meta.id})`);
  }
  if (!DOORS.includes(meta.door)) issues.push(`${id}: door 非法 (${meta.door})`);
  else doorCounts[meta.door] += 1;
  if (!CULTURES.includes(meta.culture)) issues.push(`${id}: culture 非法 (${meta.culture})`);
  else cultureCounts[meta.culture] += 1;
  if (!ERAS.includes(meta.era)) issues.push(`${id}: era 非法 (${meta.era})`);
  else eraCounts[meta.era] += 1;
  if (!FORMS.includes(meta.form)) issues.push(`${id}: form 非法 (${meta.form})`);
  else formCounts[meta.form] += 1;
  if (!['romantic', 'family', 'friendship', 'devotion', 'homeland', 'self'].includes(meta.bond)) {
    issues.push(`${id}: bond 非法 (${meta.bond})`);
  } else bondCounts[meta.bond] += 1;
  if (!SOURCE_TYPES.includes(meta.source_type)) issues.push(`${id}: source_type 非法 (${meta.source_type})`);

  if (!String(meta.summary_zh || '').trim()) { missingSummaryZh += 1; warnings.push(`${id}: 缺少 summary_zh`); }
  if (!String(meta.summary_en || '').trim()) { missingSummaryEn += 1; warnings.push(`${id}: 缺少 summary_en`); }
  if (!String(meta.place_en || '').trim()) { missingPlaceEn += 1; warnings.push(`${id}: 缺少 place_en`); }

  if (meta.status !== 'published') issues.push(`${id}: 未发布 (${meta.status})`);
  if (!meta.published_at) issues.push(`${id}: 缺少 published_at`);
  if (!meta.title_zh) issues.push(`${id}: 缺少 title_zh`);
  if (!meta.title_en) warnings.push(`${id}: 缺少 title_en`);
  if (!zh.trim()) issues.push(`${id}: 缺少中文正文`);
  if (!en.trim()) issues.push(`${id}: 缺少英文正文`);
  if (!Array.isArray(meta.motifs) || meta.motifs.length < 1) issues.push(`${id}: 缺少 motifs`);

  const sources = Array.isArray(meta.sources) ? meta.sources : [];
  if (sources.length < 3) warnings.push(`${id}: 来源少于 3 条 (${sources.length})——只作材料密度提示，不阻断`);
  if (!sources.length) issues.push(`${id}: 缺少可核查来源`);
  if (!sources.some((s) => s.primary)) issues.push(`${id}: 缺少 primary 来源`);
  const isAcademic = (s) => {
    const citation = s.citation || '';
    if (academicPattern.test(citation)) return true;
    // 许多学术专著的书目只写作者、书名、出版社与年份，不含 “Press/University”。
    if (/[《》]|研究|年表|文学馆|社会科学院|研究院|研究所/.test(citation)) return true;
    return citation.length > 25 && (
      /\b(1[5-9]\d{2}|20\d{2})\b/.test(citation) ||
      /^[A-Z][^,]{1,},\s/.test(citation) ||
      /[《》]/.test(citation) ||
      /(研究|年表|文学馆|社会科学院|heritage|Museum|Library|Archive)/i.test(citation)
    );
  };
  if (!sources.some((s) => s.primary === false && isAcademic(s))) {
    warnings.push(`${id}: 未识别到独立学术/机构来源——编辑复核，不阻断`);
  }
  for (const s of sources) {
    if (!SOURCE_TYPES.includes(s.type)) issues.push(`${id}: 来源类型非法 (${s.type})`);
    if (!s.citation || s.citation.length < 8) issues.push(`${id}: 来源 citation 过短`);
    sourceTypeCounts[s.type] = (sourceTypeCounts[s.type] || 0) + 1;
  }

  const imageIdsForStory = Array.isArray(meta.image_ids) ? meta.image_ids : [];
  if (imageIdsForStory.length < 2) warnings.push(`${id}: 图片少于 2 张 (${imageIdsForStory.length})——视觉材料提示，不阻断`);
  if (!imageIdsForStory.length) warnings.push(`${id}: 暂无配图——可后补，不阻断`);
  for (const imageId of imageIdsForStory) {
    if (!imageIds.has(imageId)) issues.push(`${id}: 图片不在图池中 (${imageId})`);
    usedImageIds.add(imageId);
    const image = imageRecords.get(imageId);
    if (image && !String(image.title_zh || '').trim()) usedMissingImageTitleZh += 1;
  }

  if (meta.sensitivity === 'content_note' && !(meta.content_note_zh || '').trim() && !(meta.content_note_en || '').trim()) {
    issues.push(`${id}: content_note 缺少提示`);
  }

  if (zhCount < 1400) warnings.push(`${id}: 中文 ${zhCount} 字 < 1400`);
  if (enCount < 900) warnings.push(`${id}: 英文 ${enCount} 词 < 900`);

  rows.push({
    id: `${meta.door}/${id}`,
    door: meta.door,
    culture: meta.culture,
    era: meta.era,
    form: meta.form,
    bond: meta.bond,
    zh: zhCount,
    en: enCount,
    sources: sources.length,
    images: imageIdsForStory.length,
    motifs: Array.isArray(meta.motifs) ? meta.motifs.length : 0,
    motif_keys: Array.isArray(meta.motifs) ? meta.motifs : [],
    title: meta.title_zh,
  });
}

const minStories = Number(process.env.MIN_STORIES || 0);
if (minStories && rows.length < minStories) issues.push(`故事总数 ${rows.length} < ${minStories}`);

const strictLengthIssues = rows.filter((r) => r.zh < 1400 || r.en < 900);
if (strictLength && strictLengthIssues.length) {
  for (const r of strictLengthIssues) issues.push(`${r.id}: 长度未达发布门槛 (${r.zh} 字 / ${r.en} 词)`);
}

const imageList = [...imageRecords.values()];
missingImageTitleZh = imageList.filter((image) => !String(image.title_zh || '').trim()).length;
const orphanImages = imageList.filter((image) => !Array.isArray(image.story_refs) || image.story_refs.length === 0);
const unownedImages = orphanImages.filter((image) => !image.archive_only);
const imageRefs = new Set(imageList.flatMap((image) => Array.isArray(image.story_refs) ? image.story_refs : []));
const missingCreator = imageList.filter((image) => !String(image.creator || '').trim() && image.creator_status !== 'unidentified').length;
const unidentifiedCreator = imageList.filter((image) => image.creator_status === 'unidentified').length;
const namedCreator = imageList.filter((image) => image.creator_status === 'recorded' && !/^unidentified/i.test(String(image.creator || ''))).length;
const anonymousAttribution = imageList.filter((image) => image.creator_status === 'recorded' && /^unidentified/i.test(String(image.creator || ''))).length;
const withMuseum = imageList.filter((image) => String(image.museum || '').trim()).length;
const withAccession = imageList.filter((image) => String(image.accession_number || '').trim()).length;
const duplicateImageUrls = imageList.length - new Set(imageList.map((image) => image.source_url)).size;
const motifReferences = rows.reduce((sum, row) => sum + (row.motifs || 0), 0);
const uniqueMotifs = new Set(rows.flatMap((row) => row.motif_keys || [])).size;

if (missingImageTitleZh) issues.push(`图片缺 title_zh：${missingImageTitleZh} 张`);
if (usedMissingImageTitleZh) issues.push(`在用图片缺 title_zh：${usedMissingImageTitleZh} 张`);
if (unownedImages.length) issues.push(`图片既无故事引用也未标 archive_only：${unownedImages.length} 张`);
if (duplicateImageUrls) issues.push(`图片 source_url 重复：${duplicateImageUrls} 条`);
if (missingPlaceEn) issues.push(`故事缺 place_en：${missingPlaceEn} 篇`);

const avg = (key) => rows.length ? Math.round(rows.reduce((sum, r) => sum + r[key], 0) / rows.length) : 0;
const summary = {
  version: reportVersion,
  generated_at: new Date().toISOString(),
  total: rows.length,
  published: rows.filter((r) => r.title).length,
  min_required: minStories || null,
  average_zh: avg('zh'),
  average_en: avg('en'),
  under_1400_zh: rows.filter((r) => r.zh < 1400).length,
  under_900_en: rows.filter((r) => r.en < 900).length,
  doors: doorCounts,
  cultures: cultureCounts,
  eras: eraCounts,
  forms: formCounts,
  bonds: bondCounts,
  source_types: sourceTypeCounts,
  images: {
    total: imageList.length,
    in_use: imageList.filter((image) => Array.isArray(image.story_refs) && image.story_refs.length > 0).length,
    archive_only: imageList.filter((image) => image.archive_only).length,
    used: imageRefs.size,
    orphan: orphanImages.length,
    unowned: unownedImages.length,
    missing_title_zh: missingImageTitleZh,
    used_missing_title_zh: usedMissingImageTitleZh,
    missing_creator: missingCreator,
    unidentified_creator: unidentifiedCreator,
    named_creator: namedCreator,
    anonymous_attribution: anonymousAttribution,
    with_museum: withMuseum,
    with_accession: withAccession,
    duplicate_source_urls: duplicateImageUrls,
  },
  motifs: {
    references: motifReferences,
    unique: uniqueMotifs,
  },
  missing_summary_zh: missingSummaryZh,
  missing_summary_en: missingSummaryEn,
  missing_place_en: missingPlaceEn,
  issues,
  warnings,
  stories: rows.sort((a, b) => a.id.localeCompare(b.id)),
};

fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(path.join(reportDir, 'coverage-v1.json'), `${JSON.stringify(summary, null, 2)}\n`);

const md = [
  `# 山有木 ${reportVersion} 内容质量报告`,
  '',
  `生成时间：${summary.generated_at}`,
  `故事总数：**${summary.total}**（v2.1 不设固定总数，按材料自然饱和）`,
  `中文均长：${summary.average_zh} 字；英文均长：${summary.average_en} 词`,
  `中文 <1400：${summary.under_1400_zh} 篇；英文 <900：${summary.under_900_en} 篇`,
  `双语元数据缺项：summary_zh ${summary.missing_summary_zh} / summary_en ${summary.missing_summary_en} / place_en ${summary.missing_place_en}`,
  `图片：${summary.images.total} 张；在用 ${summary.images.in_use} 张；档案图 ${summary.images.archive_only} 张；未挂故事 ${summary.images.orphan} 张；缺 title_zh ${summary.images.missing_title_zh} 张（在用 ${summary.images.used_missing_title_zh} 张）；来源 URL 重复 ${summary.images.duplicate_source_urls} 条；具名作者 ${summary.images.named_creator} 张；馆藏匿名著录 ${summary.images.anonymous_attribution} 张；馆藏著录作者未详 ${summary.images.unidentified_creator} 张；漏记作者 ${summary.images.missing_creator} 张；馆藏字段 ${summary.images.with_museum} 张；入藏号 ${summary.images.with_accession} 张`,
  `Motif：${summary.motifs.references} 次引用 / ${summary.motifs.unique} 个唯一值`,
  '',
  '## 门槛',
  '',
  `- 硬性 issue：**${issues.length}**`,
  `- 长度 warning：**${warnings.length}**`,
  '',
  '## 四门分布',
  '',
  ...DOORS.map((d) => `- ${d}: ${doorCounts[d]}`),
  '',
  '## 地域分布',
  '',
  ...CULTURES.map((c) => `- ${c}: ${cultureCounts[c]}`),
  '',
  '## 形式与关系',
  '',
  ...FORMS.map((f) => `- ${f}: ${formCounts[f]}`),
  ...Object.entries(bondCounts).map(([b, count]) => `- ${b}: ${count}`),
  '',
  issues.length ? '## 硬性问题\n\n' + issues.map((i) => `- ${i}`).join('\n') : '## 硬性问题\n\n无。',
  '',
  warnings.length ? '## 待补项\n\n' + warnings.slice(0, 240).map((w) => `- ${w}`).join('\n') : '',
  '',
].join('\n');
fs.writeFileSync(path.join(reportDir, 'quality-report.md'), md);

console.log(`stories ${rows.length}${minStories ? `/${minStories}` : ''}; issues ${issues.length}; warnings ${warnings.length}`);
console.log(`zh avg ${summary.average_zh}, en avg ${summary.average_en}; under1400 ${summary.under_1400_zh}, under900 ${summary.under_900_en}`);
if (issues.length) {
  for (const issue of issues.slice(0, 80)) console.error(`ERROR ${issue}`);
  if (issues.length > 80) console.error(`... and ${issues.length - 80} more`);
  process.exit(1);
}
console.log('quality gate passed');
