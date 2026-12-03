#!/usr/bin/env node
/**
 * 山有木 v2.1 编辑审计。
 *
 * 这份脚本不做“配额验收”。它把现有材料摊开：篇幅形态、来源密度、
 * 双语是否相称、图片是否有交代、分类是否需要复核，以及编辑层还缺什么。
 * 长度只用于工作分级，不作为质量分数。
 *
 * 用法（在站点工作区根目录）：
 *   node core/scripts/editorial-audit.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', '..');
const contentDir = path.resolve(root, process.env.CONTENT_DIR || 'poignant-love-stories');
const imagesDir = path.resolve(root, process.env.IMAGES_DIR || 'images');
const storiesDir = path.join(contentDir, 'stories');
const reportDir = path.join(root, 'reports');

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
function pct(n, d) {
  return d ? Math.round((n / d) * 1000) / 10 : 0;
}

const languageFamilyRules = [
  [/^(汉语|中文|现代汉语|汉语（文言）|汉语（文言\/白话，视版本）)/, '汉语'],
  [/^(日语|现代日语|日语（古典日语）)/, '日语'],
  [/^(英语|英文)/, '英语'],
  [/^(法语)/, '法语'],
  [/^(德语)/, '德语'],
  [/^(西班牙语)/, '西班牙语'],
  [/^(葡萄牙语)/, '葡萄牙语'],
  [/^(意大利语)/, '意大利语'],
  [/^(拉丁语)/, '拉丁语'],
  [/^(古希腊语)/, '古希腊语'],
  [/^(梵语)/, '梵语'],
  [/^(波斯语)/, '波斯语'],
  [/^(阿拉伯语)/, '阿拉伯语'],
  [/^(希伯来语)/, '希伯来语'],
  [/^(俄语)/, '俄语'],
  [/^(哈萨克语)/, '哈萨克语'],
  [/^(格鲁吉亚语)/, '格鲁吉亚语'],
  [/^(毛利语)/, '毛利语'],
  [/^(夏威夷语)/, '夏威夷语'],
  [/^(克丘亚语)/, '克丘亚语'],
  [/^(高棉语)/, '高棉语'],
  [/^(泰语)/, '泰语'],
  [/^(马来语)/, '马来语'],
  [/^(韩语)/, '韩语'],
  [/^(土耳其语)/, '土耳其语'],
  [/^(阿卡德语)/, '阿卡德语'],
  [/^(约鲁巴语)/, '约鲁巴语'],
  [/^(豪萨语)/, '豪萨语'],
  [/^(曼丁哥语)/, '曼丁哥语'],
  [/^(拉贾斯坦语)/, '拉贾斯坦语'],
  [/^(原住民语言)/, '原住民语言'],
  [/^(多种语言)/, '多种语言'],
];
function languageFamily(label = '') {
  const text = String(label).trim();
  for (const [pattern, family] of languageFamilyRules) if (pattern.test(text)) return family;
  return text || '未标注';
}

const imageRecords = new Map();
const imageFile = path.join(imagesDir, 'data', 'images.jsonl');
if (fs.existsSync(imageFile)) {
  for (const line of fs.readFileSync(imageFile, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try {
      const record = JSON.parse(line);
      imageRecords.set(record.id, record);
    } catch { /* reported by quality-check */ }
  }
}

const imageList = [...imageRecords.values()];
const imageStats = {
  total: imageList.length,
  with_museum: imageList.filter((image) => String(image.museum || '').trim()).length,
  with_accession: imageList.filter((image) => String(image.accession_number || '').trim()).length,
  named_creator: imageList.filter((image) => image.creator_status === 'recorded' && !/^unidentified/i.test(String(image.creator || ''))).length,
  anonymous_attribution: imageList.filter((image) => image.creator_status === 'recorded' && /^unidentified/i.test(String(image.creator || ''))).length,
  unidentified_creator: imageList.filter((image) => image.creator_status === 'unidentified').length,
  missing_creator: imageList.filter((image) => !String(image.creator || '').trim() && image.creator_status !== 'unidentified').length,
};

const rows = [];
for (const metaPath of walk(storiesDir)) {
  const dir = path.dirname(metaPath);
  const slug = path.basename(dir);
  let meta;
  try { meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')); }
  catch { continue; }
  const zh = readText(path.join(dir, 'zh.md'));
  const en = readText(path.join(dir, 'en.md'));
  const zhCount = countZh(zh);
  const enCount = countEn(en);
  const sources = Array.isArray(meta.sources) ? meta.sources : [];
  const imageIds = Array.isArray(meta.image_ids) ? meta.image_ids : [];
  const images = imageIds.map((id) => imageRecords.get(id)).filter(Boolean);
  const missingCreator = images.filter((image) => !String(image.creator || '').trim() && image.creator_status !== 'unidentified').length;
  const unidentifiedCreator = images.filter((image) => image.creator_status === 'unidentified').length;
  const editorialForm = zhCount > 2600 || enCount > 1600 ? 'long' : zhCount <= 1700 && enCount <= 950 ? 'short' : 'standard';
  const flags = [];
  if (sources.length < 3) flags.push('thin-sources');
  if (!sources.some((source) => source.primary)) flags.push('no-primary');
  if (!imageIds.length) flags.push('no-image');
  if (images.length < 2) flags.push('thin-images');
  if (missingCreator) flags.push('image-creator-missing');
  if (zhCount && enCount && (enCount / zhCount < 0.45 || enCount / zhCount > 0.95)) flags.push('bilingual-ratio');
  if (!meta.editorial_note && meta.culture === 'americas' && /英国|越南/.test(String(meta.place || ''))) flags.push('culture-review');
  if (!meta.editorial_note && ['memoir', 'oral'].includes(meta.source_type) && meta.form === 'history') flags.push('form-review');
  if (!meta.editorial_note && /档案|日记|回忆|口述|书信|信$/.test(String(meta.title_zh || '')) && meta.form === 'history') flags.push('form-review');
  rows.push({
    id: `${meta.door}/${slug}`,
    slug,
    titleZh: meta.title_zh,
    titleEn: meta.title_en,
    door: meta.door,
    collection: meta.collection,
    culture: meta.culture,
    country: meta.country || '',
    place: meta.place || '',
    era: meta.era,
    bond: meta.bond,
    form: meta.form,
    sourceType: meta.source_type,
    editorialForm,
    language: meta.original_language || '',
    languageFamily: languageFamily(meta.original_language),
    zh: zhCount,
    en: enCount,
    sources: sources.length,
    primarySources: sources.filter((source) => source.primary).length,
    images: imageIds.length,
    missingCreator,
    unidentifiedCreator,
    flags,
  });
}

const total = rows.length;
const sums = rows.reduce((acc, row) => {
  acc.zh += row.zh; acc.en += row.en; acc.sources += row.sources; acc.images += row.images;
  return acc;
}, { zh: 0, en: 0, sources: 0, images: 0 });

function countBy(key) {
  const map = new Map();
  for (const row of rows) map.set(row[key], (map.get(row[key]) || 0) + 1);
  return Object.fromEntries([...map.entries()].sort((a, b) => b[1] - a[1]));
}

const editorialCounts = {};
for (const file of fs.readdirSync(path.join(contentDir, 'editorial')).filter((name) => name.endsWith('.json'))) {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(contentDir, 'editorial', file), 'utf8'));
    editorialCounts[file.replace(/\.json$/, '')] = Array.isArray(data) ? data.length : 1;
  } catch {
    editorialCounts[file.replace(/\.json$/, '')] = 'unreadable';
  }
}

const summary = {
  version: 'v2.1',
  generated_at: new Date().toISOString(),
  total,
  average_zh: total ? Math.round(sums.zh / total) : 0,
  average_en: total ? Math.round(sums.en / total) : 0,
  average_sources: total ? Math.round((sums.sources / total) * 100) / 100 : 0,
  average_images: total ? Math.round((sums.images / total) * 100) / 100 : 0,
  missing_creator: imageStats.missing_creator,
  unidentified_creator: imageStats.unidentified_creator,
  image_records: imageStats,
  under_1400_zh: rows.filter((row) => row.zh < 1400).length,
  under_900_en: rows.filter((row) => row.en < 900).length,
  editorial_forms: countBy('editorialForm'),
  doors: countBy('door'),
  cultures: countBy('culture'),
  eras: countBy('era'),
  bonds: countBy('bond'),
  forms: countBy('form'),
  languages: countBy('languageFamily'),
  flags: Object.fromEntries([...new Set(rows.flatMap((row) => row.flags))].map((flag) => [flag, rows.filter((row) => row.flags.includes(flag)).length])),
  editorial_layer: editorialCounts,
  stories: rows,
};

fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(path.join(reportDir, 'editorial-audit.json'), `${JSON.stringify(summary, null, 2)}\n`);

const flagRows = (flag) => rows.filter((row) => row.flags.includes(flag));
const table = (items, columns) => {
  if (!items.length) return '无。';
  const head = `| ${columns.map((column) => column.label).join(' | ')} |`;
  const rule = `| ${columns.map(() => '---').join(' | ')} |`;
  return [head, rule, ...items.slice(0, 80).map((row) => `| ${columns.map((column) => column.value(row)).join(' | ')} |`)].join('\n');
};

const md = [
  '# 山有木 v2.1 编辑审计',
  '',
  `生成时间：${summary.generated_at}`,
  '',
  '这份审计不设篇数、字数或来源条数门槛。它只回答：材料是否足够，双语是否相称，图与文是否交代清楚，分类是否需要复核。',
  '',
  '## 总览',
  '',
  `- 故事：**${total}** 篇`,
  `- 中文均长：**${summary.average_zh}** 字；英文均长：**${summary.average_en}** 词`,
  `- 篇均来源：**${summary.average_sources}** 条；篇均图片：**${summary.average_images}** 张`,
  `- 图片：${summary.image_records.total} 张；具名作者 ${summary.image_records.named_creator} 张；馆藏匿名著录 ${summary.image_records.anonymous_attribution} 张；馆藏著录作者未详 ${summary.image_records.unidentified_creator} 张；漏记 ${summary.image_records.missing_creator} 张；馆藏字段 ${summary.image_records.with_museum} 张；入藏号 ${summary.image_records.with_accession} 张`,
  `- 中文 <1400：**${summary.under_1400_zh}** 篇；英文 <900：**${summary.under_900_en}** 篇（仅诊断，不作门槛）`,
  `- 篇幅形态：short ${summary.editorial_forms.short || 0} / standard ${summary.editorial_forms.standard || 0} / long ${summary.editorial_forms.long || 0}`,
  '',
  '## 需要编辑判断的项',
  '',
  ...Object.entries(summary.flags).map(([flag, count]) => `- ${flag}: **${count}** 篇`),
  '',
  '### 来源偏薄',
  '',
  table(flagRows('thin-sources'), [
    { label: '故事', value: (row) => row.id },
    { label: '来源', value: (row) => row.sources },
    { label: '图片', value: (row) => row.images },
  ]),
  '',
  '### 双语比例异常',
  '',
  table(flagRows('bilingual-ratio'), [
    { label: '故事', value: (row) => row.id },
    { label: '中文', value: (row) => row.zh },
    { label: '英文', value: (row) => row.en },
    { label: '英/中', value: (row) => row.zh ? Math.round((row.en / row.zh) * 100) / 100 : '' },
  ]),
  '',
  '### 分类复核候选',
  '',
  table(flagRows('culture-review').concat(flagRows('form-review')), [
    { label: '故事', value: (row) => row.id },
    { label: '现有分类', value: (row) => `${row.culture} / ${row.form} / ${row.sourceType}` },
    { label: '地点', value: (row) => row.place },
    { label: '标记', value: (row) => row.flags.join(', ') },
  ]),
  '',
  '### 图片 creator 缺口',
  '',
  table(flagRows('image-creator-missing'), [
    { label: '故事', value: (row) => row.id },
    { label: '在用图片', value: (row) => row.images },
    { label: '缺 creator', value: (row) => row.missingCreator },
  ]),
  '',
  '## 语言族',
  '',
  ...Object.entries(summary.languages).map(([name, count]) => `- ${name}: ${count}`),
  '',
  '## 编辑层',
  '',
  ...Object.entries(editorialCounts).map(([name, count]) => `- ${name}: ${count}`),
  '',
  '## 说明',
  '',
  '- `editorialForm` 只是工作分级：short 便于快读，standard 是主体，long 需要独立信息增量；它不是质量分。',
  '- `culture-review` 不等于错误。有些故事写的是“英国/越南现场里的美洲关系”，保留原分类并在正文里说明。',
  '- `form-review` 只提示“文本形态可能比 form 字段更具体”，是否改分类由编辑判断。',
  '',
].join('\n');
fs.writeFileSync(path.join(reportDir, 'editorial-audit.md'), md);

console.log(`audit ${total} stories; avg zh ${summary.average_zh}, en ${summary.average_en}; flags ${JSON.stringify(summary.flags)}`);
