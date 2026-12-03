#!/usr/bin/env node
/**
 * 山有木 v1.0 内容与资产质量门禁。
 *
 * 用法（在站点工作区根目录）：
 *   node core/scripts/quality-check.mjs
 *   node core/scripts/quality-check.mjs --strict   # 同时强制 1400 字 / 900 词
 *
 * 退出码 1 表示硬性门槛未通过；长度在默认模式下只报告、不阻断，
 * 便于历史存量逐步达标；发布里程碑使用 --strict。
 */
import fs from 'node:fs';
import path from 'node:path';

const args = new Set(process.argv.slice(2));
const strictLength = args.has('--strict');
const root = process.cwd();
const contentDir = path.resolve(root, process.env.CONTENT_DIR || 'poignant-love-stories');
const imagesDir = path.resolve(root, process.env.IMAGES_DIR || 'images');
const storiesDir = path.join(contentDir, 'stories');
const reportDir = path.join(root, 'reports');

const DOORS = ['love', 'vows', 'parting', 'memory'];
const CULTURES = [
  'china', 'europe', 'middle-east-persia', 'south-asia', 'east-asia', 'africa',
  'americas', 'southeast-asia', 'caucasus-central-asia', 'pacific', 'caribbean',
];
const ERAS = ['ancient', 'medieval', 'early-modern', 'modern', 'contemporary'];
const FORMS = ['myth', 'epic', 'folktale', 'drama', 'poetry', 'novel', 'letter', 'history'];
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
const imageFile = path.join(imagesDir, 'data', 'images.jsonl');
if (fs.existsSync(imageFile)) {
  for (const line of fs.readFileSync(imageFile, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try { imageIds.add(JSON.parse(line).id); } catch { /* ignore malformed line, reported below */ }
  }
}

const issues = [];
const warnings = [];
const rows = [];
const doorCounts = Object.fromEntries(DOORS.map((d) => [d, 0]));
const cultureCounts = Object.fromEntries(CULTURES.map((c) => [c, 0]));
const eraCounts = Object.fromEntries(ERAS.map((e) => [e, 0]));
const sourceTypeCounts = Object.fromEntries(SOURCE_TYPES.map((t) => [t, 0]));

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
  if (!SOURCE_TYPES.includes(meta.source_type)) issues.push(`${id}: source_type 非法 (${meta.source_type})`);

  if (meta.status !== 'published') issues.push(`${id}: 未发布 (${meta.status})`);
  if (!meta.published_at) issues.push(`${id}: 缺少 published_at`);
  if (!meta.title_zh) issues.push(`${id}: 缺少 title_zh`);
  if (!meta.title_en) warnings.push(`${id}: 缺少 title_en`);
  if (!zh.trim()) issues.push(`${id}: 缺少中文正文`);
  if (!en.trim()) issues.push(`${id}: 缺少英文正文`);
  if (!Array.isArray(meta.motifs) || meta.motifs.length < 1) issues.push(`${id}: 缺少 motifs`);

  const sources = Array.isArray(meta.sources) ? meta.sources : [];
  if (sources.length < 3) issues.push(`${id}: 来源少于 3 条 (${sources.length})`);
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
    issues.push(`${id}: 缺少可识别的独立学术来源`);
  }
  for (const s of sources) {
    if (!SOURCE_TYPES.includes(s.type)) issues.push(`${id}: 来源类型非法 (${s.type})`);
    if (!s.citation || s.citation.length < 8) issues.push(`${id}: 来源 citation 过短`);
    sourceTypeCounts[s.type] = (sourceTypeCounts[s.type] || 0) + 1;
  }

  const imageIdsForStory = Array.isArray(meta.image_ids) ? meta.image_ids : [];
  if (imageIdsForStory.length < 2) issues.push(`${id}: 图片少于 2 张 (${imageIdsForStory.length})`);
  for (const imageId of imageIdsForStory) {
    if (!imageIds.has(imageId)) issues.push(`${id}: 图片不在图池中 (${imageId})`);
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
    zh: zhCount,
    en: enCount,
    sources: sources.length,
    images: imageIdsForStory.length,
    title: meta.title_zh,
  });
}

const minStories = Number(process.env.MIN_STORIES || 358);
if (rows.length < minStories) issues.push(`故事总数 ${rows.length} < ${minStories}`);

const strictLengthIssues = rows.filter((r) => r.zh < 1400 || r.en < 900);
if (strictLength && strictLengthIssues.length) {
  for (const r of strictLengthIssues) issues.push(`${r.id}: 长度未达发布门槛 (${r.zh} 字 / ${r.en} 词)`);
}

const avg = (key) => rows.length ? Math.round(rows.reduce((sum, r) => sum + r[key], 0) / rows.length) : 0;
const summary = {
  version: 'v1.0',
  generated_at: new Date().toISOString(),
  total: rows.length,
  published: rows.filter((r) => r.title).length,
  min_required: minStories,
  average_zh: avg('zh'),
  average_en: avg('en'),
  under_1400_zh: rows.filter((r) => r.zh < 1400).length,
  under_900_en: rows.filter((r) => r.en < 900).length,
  doors: doorCounts,
  cultures: cultureCounts,
  eras: eraCounts,
  source_types: sourceTypeCounts,
  issues,
  warnings,
  stories: rows.sort((a, b) => a.id.localeCompare(b.id)),
};

fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(path.join(reportDir, 'coverage-v1.json'), `${JSON.stringify(summary, null, 2)}\n`);

const md = [
  '# 山有木 v1.0 内容质量报告',
  '',
  `生成时间：${summary.generated_at}`,
  `故事总数：**${summary.total}**（目标 ${minStories}）`,
  `中文均长：${summary.average_zh} 字；英文均长：${summary.average_en} 词`,
  `中文 <1400：${summary.under_1400_zh} 篇；英文 <900：${summary.under_900_en} 篇`,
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
  issues.length ? '## 硬性问题\n\n' + issues.map((i) => `- ${i}`).join('\n') : '## 硬性问题\n\n无。',
  '',
  warnings.length ? '## 待补长度\n\n' + warnings.slice(0, 200).map((w) => `- ${w}`).join('\n') : '',
  '',
].join('\n');
fs.writeFileSync(path.join(reportDir, 'quality-report.md'), md);

console.log(`stories ${rows.length}/${minStories}; issues ${issues.length}; warnings ${warnings.length}`);
console.log(`zh avg ${summary.average_zh}, en avg ${summary.average_en}; under1400 ${summary.under_1400_zh}, under900 ${summary.under_900_en}`);
if (issues.length) {
  for (const issue of issues.slice(0, 80)) console.error(`ERROR ${issue}`);
  if (issues.length > 80) console.error(`... and ${issues.length - 80} more`);
  process.exit(1);
}
console.log('quality gate passed');
