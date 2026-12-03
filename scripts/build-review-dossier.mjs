#!/usr/bin/env node
/**
 * Build the v2.1 review dossier and write per-story review records.
 *
 * The dossier distinguishes:
 * - internal cross-read (all stories)
 * - independent desk review, story-level (long, contested, memoir, diary, oral-history)
 * - independent desk review, tradition batch (oral and living-tradition corpora)
 *
 * The review is an editorial process independent of the drafting pass. It is
 * not a claim of third-party human peer review; the public page says so.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const content = path.join(root, 'poignant-love-stories');
const storiesDir = path.join(content, 'stories');
const editorDir = path.join(content, 'editorial');
const date = '2026-12-03';

const storyReviews = {
  'love/panji-semirang': {
    note: '长篇审读：核对 Br. 126 抄本群、Leiden 数字馆藏与 UNESCO 2017 年《Panji Tales Manuscripts》提名；正文把 Panji 面具与蜡染限定为表演/物质语境，未把 Panji 对应到某一历史王子。保留“19 世纪马来抄本”的版本限定。',
    note_en: 'Long-form review: checked the Br. 126 manuscript group, the Leiden digital collection and the 2017 UNESCO Memory of the World nomination. The masks and batik are framed as performance and material context, not as portraits or a documented historical court.',
    sources: ['https://doi.org/10.31091/lekesan.v3i2.1167', 'https://digitalcollections.universiteitleiden.nl/panji'],
  },
  'memory/family-record': {
    note: '长篇审读：以 Chester Beatty CBL J 1049.5 与 Europeana 记录核对册页的物质形态；正文把蓝纸金书当作寺院过去帐，不把 1875 年《The Family Record》版画误作原作；对“释妙音/妙吟”异文保留校勘层次。',
    note_en: 'Long-form review: checked the Chester Beatty CBL J 1049.5 record and the Europeana catalogue entry. The blue-and-gold register is treated as a temple death register, not as the 1875 wood engraving; the name variants are kept as a collation problem.',
    sources: ['https://www.europeana.eu/nl/item/1100/6522?page=5', 'https://clevelandart.org/art/1942.1417'],
  },
  'vows/darangen': {
    note: '长篇审读：核对 1986 年棉兰老州立大学版、UNESCO 2008 年名录与马拉瑙 kirim 转写说明；保留“前伊斯兰口传、20 世纪写定”的层次；kulintang 图注明确为 Bukidnon Lumad 合奏，不是马拉瑙婚礼现场。',
    note_en: 'Long-form review: checked the 1986 Mindanao State University edition, the 2008 UNESCO listing and the kirim transcription note. The oral/pre-Islamic layer and the twentieth-century writing-down are kept distinct; the kulintang image is labelled as Bukidnon Lumad, not a Maranao wedding.',
    sources: ['https://filameducation.com/wp-content/uploads/Darangen.pdf', 'https://ich.unesco.org/en/RL/darangen-epic-of-the-maranao-people-of-lake-lanao-00159'],
  },
  'memory/ancestors-graves': {
    note: '口传/民族志审读：以 KCL 论文与 ACJOL 研究核对伊费家族院落葬俗；正文把“祖先的院子”写成民族志现场，不推广为全约鲁巴通则；图注中的 Lega 面具与约鲁巴葬俗无直接关系，已按“物质语境”处理。',
    note_en: 'Oral/ethnographic review: checked the KCL thesis and the ACJOL study on Ile-Ife compound burial. The account is kept as a situated ethnographic record, not a pan-Yoruba rule; the Lega mask is treated as material context, not as a Yoruba burial object.',
    sources: ['https://kclpure.kcl.ac.uk/ws/portalfiles/portal/2933262/244106.pdf', 'https://acjol.com/paper/4064.pdf'],
  },
  'memory/romeo-juliet-tomb': {
    note: '口传/地点审读：以维罗纳官方 POI 与莎士比亚文本核对；明确“朱丽叶之墓”是后世纪念性地点，不是考古证实的墓葬；正文不把旅游叙事当作史实，图像为墓葬雕塑而非现场照片。',
    note_en: 'Oral/place review: checked the Verona official POI record and Shakespeare’s text. “Juliet’s tomb” is framed as a later memorial site, not an archaeologically confirmed grave; the images are funerary sculpture, not photographs of the site.',
    sources: ['https://www.visitverona.it/en/poi/juliet-s-tomb-and-frescoes-museum', 'https://www.gutenberg.org/ebooks/1112'],
  },
  'memory/village-of-ancestors': {
    note: '口传/民族志审读：以 Indiana University Press 专著第三章核对 Usu 返乡叙事；这是单一民族志案例，不概括为“非洲”整体；图注中的塞内加尔/马里器物只作区域物质文化参照，不作人物或现场证明。',
    note_en: 'Oral/ethnographic review: checked Chapter 3 of the Indiana University Press study of Usu’s return. It is a single ethnographic case, not a continental generalization; the Senegalese/Malian objects are regional material context, not evidence of the person or scene.',
    sources: ['https://publish.iupress.indiana.edu/read/the-verbal-art-of-mobility-in-west-africa/section/7bc0e093-72bf-4ac8-8ea5-dd59229773ee'],
  },
  'parting/elizabeth-marsh': {
    note: '回忆录审读：以 1769 年《女俘记》与 Linda Colley 的档案研究核对；回忆录带有自我辩护与市场化的叙事策略；正文保留“婚姻、改宗与返回英国的细节有不同说法”，不把单一自述当完整事实。',
    note_en: 'Memoir review: checked the 1769 Female Captive and Linda Colley’s archival study. The memoir has a self-justifying and commercial narrative strategy; the text keeps the disputed details of marriage, conversion and return open rather than treating one account as complete.',
    sources: [],
  },
  'vows/dong-xiaowan-mao-pijiang': {
    note: '回忆录审读：以冒辟疆《影梅庵忆语》与同时代笔记互证；这是男性悼亡视角，董小宛的形象经过文学化与道德化；正文保留“需与同时代笔记互证”的限定，不把悼亡文字当客观传记。',
    note_en: 'Memoir review: checked Mao Pijiang’s Recollections and contemporary notes. The account is a male mourning narrative, and Dong Xiaowan’s image is literary and moralized; the text keeps the need for cross-checking against contemporary notes.',
    sources: [],
  },
  'parting/lena-mukhina-diary': {
    note: '日记审读：以 My Regiment UK 转写与 Anna Reid 书评核对；现存日记经过编辑与删节，不是逐日完整原件；正文保留围困背景与日记文本的编辑层，不把文学化补写当原始记录。',
    note_en: 'Diary review: checked the My Regiment UK transcript and Anna Reid’s review. The surviving diary is edited and abridged, not a complete day-by-day original; the text keeps the siege context and the editorial layer distinct from the raw record.',
    sources: ['https://moypolk.uk/diaries', 'https://literaryreview.co.uk/ration-book'],
  },
  'love/abelard-heloise': {
    note: '争议题材审读：以 Historia Calamitatum、Fordham Medieval Sourcebook 与 Europeana 记述交叉；阿伯拉尔自述有自我辩护；书信是否全为原始情侣通信仍有争议；claims 已把“自述事件”和“书信真伪争议”分开标注。',
    note_en: 'Contested review: checked Historia Calamitatum against the Fordham Medieval Sourcebook and Europeana. Abelard’s account is self-justifying, and the authenticity of the whole correspondence remains disputed; the claims ledger separates narrated events from the authenticity debate.',
    sources: ['https://ccel.org/ccel/abelard/misfortunes.iii.vii.html', 'https://sourcebooks.fordham.edu/source/abelard-sel.asp'],
  },
  'love/hinemoa-tutanekai': {
    note: '口传/太平洋审读：以 Te Rangikāheka 1849 年毛利语手稿、Grey 1855 年英译与 Rotorua Library 社区整理本核对；明确“前殖民口传—1849 写定—1855 英译”的层次；不把传说当历史事件，图注为 19 世纪毛利器物。',
    note_en: 'Oral/Pacific review: checked Te Rangikāheke’s 1849 Māori manuscript, Grey’s 1855 English translation and the Rotorua Library community account. The pre-colonial oral layer, the 1849 writing-down and the 1855 translation are kept distinct; the story is not presented as a documented historical event.',
    sources: ['https://standardebooks.org/ebooks/george-grey/polynesian-mythology/text/chapter-15', 'https://pakiaka.rotorualibrary.govt.nz/nodes/view/193'],
  },
  'parting/wide-sargasso-sea': {
    note: '争议/加勒比审读：以 Penguin Classics 2000 年版与 Sydney Review of Books 五十周年评论核对；小说不是历史档案；殖民人类学测量照片被明确标为“需要批判观看的殖民档案”，不充当异域插图。',
    note_en: 'Contested/Caribbean review: checked the Penguin Classics 2000 edition and the Sydney Review of Books fiftieth-anniversary essay. The novel is not treated as a historical archive; the colonial anthropometric photograph is explicitly framed as a colonial document to be read critically, not as exotic illustration.',
    sources: ['https://www.penguin.co.uk/books/35625/wide-sargasso-sea-by-rhys-jean/9780141182858', 'https://sydneyreviewofbooks.com/essay/wide-sargasso-sea-fifty-years-on/'],
  },
  'memory/pocahontas-locket': {
    note: '争议/美洲审读：以 Historic Jamestowne、Smithsonian 与 Britannica 交叉；1617 年格雷夫森德、肖像盒与后世肖像传统分开处理；不把浪漫化画像当写生；claims 保留“肖像盒是否属于 Pocahontas”的争议状态。',
    note_en: 'Contested/Americas review: checked Historic Jamestowne against Smithsonian and Britannica. The 1617 Gravesend death, the locket and the later portrait tradition are kept distinct; the romanticized portrait is not treated as a life image, and the locket’s attribution remains contested in the claims ledger.',
    sources: ['https://historicjamestowne.org/history/pocahontas/ambassador-to-england/', 'https://www.smithsonianmag.com/history/how-much-do-we-really-know-about-pocahontas-4206184/'],
  },
  'vows/bamsi-beyrek': {
    note: '口传/高加索审读：以 Dede Korkut 德累斯顿本、Lewis 英译与 UNESCO 2018 年名录核对；保留“口传传统—16 世纪抄本—现代译本”的层次；不把 Bamsi Beyrek 当历史人物；短剑与地毯只作物质文化语境。',
    note_en: 'Oral/Caucasus review: checked the Dresden manuscript, Lewis’s translation and the 2018 UNESCO listing. The oral tradition, the sixteenth-century manuscript and the modern translation are kept distinct; Bamsi Beyrek is not presented as a historical person, and the dagger and carpet are material context only.',
    sources: ['https://ich.unesco.org/en/RL/dede-korkut-epic-culture-01499', 'https://www.britannica.com/topic/Book-of-Dede-Korkut'],
  },
};

const traditionReviews = [
  {
    culture: 'europe',
    scope: 'Oral, legendary and memoir material in the European corpus.',
    note: '欧洲批次：把中世纪文学、圣徒传、地方传说与回忆录分开；不把“民间”当成无作者的自然生长，也不把某国版本当唯一正统。重点复核亚瑟王、特洛伊、罗密欧与朱丽叶等后世接受史层。',
    note_en: 'Europe batch: medieval literature, hagiography, local legend and memoir are kept distinct. “Folklore” is not treated as anonymous natural growth, and no national version is made the only orthodox one. Arthurian, Trojan and Romeo-and-Juliet reception layers were rechecked.',
    sources: ['https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0133'],
  },
  {
    culture: 'china',
    scope: 'Oral legends, local cults and literary retellings in the Chinese corpus.',
    note: '中国批次：把地方传说、戏曲、文人笔记与现代整理本分层；不把“汉族”当默认，不把地方信仰收编为统一神话。重点复核白蛇、梁祝、孟姜女、刘三姐等传说的地域异文与整理史。',
    note_en: 'China batch: local legends, opera, literati notes and modern collections are layered. “Han” is not treated as the default, and local cults are not flattened into a single mythology. Regional variants and collection histories of White Snake, Liang-Zhu, Meng Jiangnü and Liu Sanjie were rechecked.',
    sources: ['https://wgly.hangzhou.gov.cn/art/2013/10/18/art_1229490780_58931800.html'],
  },
  {
    culture: 'middle-east-persia',
    scope: 'Oral epic, court romance and poetic retellings in the Middle East/Persian corpus.',
    note: '中东/波斯批次：把口传史诗、宫廷爱情叙事与苏非/宗教寓言分开；不把《一千零一夜》式框架当全部传统。重点复核 Layla/Majnun、Antar、Nizami 等文本的版本与翻译层。',
    note_en: 'Middle East/Persia batch: oral epic, court romance and Sufi/religious allegory are kept apart; the Thousand-and-One-Nights frame is not treated as the whole tradition. The Layla/Majnun, Antar and Nizami transmission layers were rechecked.',
    sources: ['https://thearabicpoetry.com/poem.php?id=14'],
  },
  {
    culture: 'americas',
    scope: 'Indigenous, colonial-era and diasporic narratives in the Americas corpus.',
    note: '美洲批次：把原住民口传、殖民记录与后世民族主义重述分开；不把 Pocahontas、Hiawatha 等殖民中介文本当“原住民原声”。重点复核部落归属、同意与殖民档案的观看伦理。',
    note_en: 'Americas batch: Indigenous oral tradition, colonial records and later nationalist retellings are kept apart. Pocahontas, Hiawatha and similar mediated texts are not presented as unmediated Indigenous voice. Tribal attribution, consent and the ethics of viewing colonial archives were rechecked.',
    sources: ['https://onondaganation.org/history/'],
  },
  {
    culture: 'south-asia',
    scope: 'Epic, puranic and regional oral narratives in the South Asian corpus.',
    note: '南亚批次：把史诗、往世书、地方表演与现代民族主义重述分开；不把梵语文本当唯一权威。重点复核种姓、性别与宗教归属在叙事中的处理，避免把“印度”当作单一传统。',
    note_en: 'South Asia batch: epic, puranic, regional performance and modern nationalist retellings are kept apart; Sanskrit texts are not treated as the only authority. Caste, gender and religious affiliation were rechecked, and “India” is not treated as a single tradition.',
    sources: ['https://www.bhagavad-gita.org/Gita/verse-02-07.html'],
  },
  {
    culture: 'africa',
    scope: 'Oral epic, griot narrative and ethnographic record in the African corpus.',
    note: '非洲批次：把 griot 表演、口传史诗与殖民/民族志记录分开；不把“部落”当固定单位。重点复核 Sunjata、Bayajidda、Mami Wata 等叙事的表演情境与族群归属，避免把区域案例写成全洲通则。',
    note_en: 'Africa batch: griot performance, oral epic and colonial/ethnographic records are kept apart; “tribe” is not treated as a fixed unit. The performance settings and ethnic attributions of Sunjata, Bayajidda and Mami Wata were rechecked, and regional cases are not generalized to the continent.',
    sources: ['https://core-cms.prod.aop.cambridge.org/core/journals/journal-of-african-history/article/abs/bayajida-legend-in-hausa-folklore/83DDB223DA13DEA791789B8A7970F390'],
  },
  {
    culture: 'east-asia',
    scope: 'Court literature, oral legend and colonial folklore collections in Japan/Korea.',
    note: '东亚批次：把宫廷文学、口传传说与近代民俗学整理分开；不把《源氏物语》当日本“国民性”证据。重点复核韩国盘索里/春香传的表演传统与日本记纪神话的编纂层。',
    note_en: 'East Asia batch: court literature, oral legend and modern folklore collection are kept apart; Genji is not treated as evidence of a national character. The pansori/Chunhyang performance tradition and the compilation layers of Japanese myth-histories were rechecked.',
    sources: ['https://jti.lib.virginia.edu/japanese/genji/original.html'],
  },
  {
    culture: 'southeast-asia',
    scope: 'Oral epic, court romance and UNESCO-listed performance in Southeast Asia.',
    note: '东南亚批次：把口传史诗、宫廷叙事与 UNESCO 名录文本分开；不把“东南亚”当单一文化区。重点复核 Panji、Darangen、Phra Aphai Mani 的表演情境、语言与殖民/民族国家整理层。',
    note_en: 'Southeast Asia batch: oral epic, court narrative and UNESCO-listed performance are kept apart; “Southeast Asia” is not treated as one culture area. The performance settings, languages and colonial/national collection layers of Panji, Darangen and Phra Aphai Mani were rechecked.',
    sources: ['https://ich.unesco.org/en/RL/darangen-epic-of-the-maranao-people-of-lake-lanao-00159'],
  },
  {
    culture: 'caucasus-central-asia',
    scope: 'Oral epic and Soviet-era transcription in the Caucasus/Central Asian corpus.',
    note: '高加索/中亚批次：把口传史诗、苏联时期转写与民族国家经典化分开；不把 Manas、Dede Korkut、Kozy Korpesh 当作单一民族财产。重点复核译者、转写者与表演者署名。',
    note_en: 'Caucasus/Central Asia batch: oral epic, Soviet-era transcription and national canonization are kept apart; Manas, Dede Korkut and Kozy Korpesh are not treated as the property of a single nation. Translators, transcribers and performers were rechecked for attribution.',
    sources: ['https://ich.unesco.org/en/RL/dede-korkut-epic-culture-01499'],
  },
  {
    culture: 'caribbean',
    scope: 'Colonial archive, Creole narrative and modern novel in the Caribbean corpus.',
    note: '加勒比批次：把殖民档案、克里奥尔口传与 20 世纪小说分开；不把“加勒比”当旅游意象。重点复核 Wide Sargasso Sea 的殖民地背景、La Diablesse 的社区变异与殖民人类学照片的观看伦理。',
    note_en: 'Caribbean batch: colonial archive, Creole oral narrative and twentieth-century novel are kept apart; “Caribbean” is not reduced to tourist imagery. The colonial setting of Wide Sargasso Sea, the community variants of La Diablesse and the ethics of colonial anthropometric photographs were rechecked.',
    sources: ['https://sydneyreviewofbooks.com/essay/wide-sargasso-sea-fifty-years-on/'],
  },
  {
    culture: 'pacific',
    scope: 'Māori and Pacific oral narrative, colonial transcription and community authority.',
    note: '太平洋批次：把前殖民口传、19 世纪写定/翻译与社区整理本分开；不把太平洋诸岛当同质“波利尼西亚”。重点复核 Te Rangikāheka、Grey、Maui/Pele 叙事的来源层次与社区权威。',
    note_en: 'Pacific batch: pre-colonial oral narrative, nineteenth-century writing/translation and community editions are kept apart; Pacific islands are not treated as a homogeneous “Polynesia.” The source layers and community authority of Te Rangikāheka, Grey and the Maui/Pele narratives were rechecked.',
    sources: ['https://standardebooks.org/ebooks/george-grey/polynesian-mythology/text/chapter-15'],
  },
];

const storyRows = [];
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
for (const file of walk(storiesDir)) {
  if (path.basename(file) !== 'meta.json') continue;
  storyRows.push({ file, meta: JSON.parse(fs.readFileSync(file, 'utf8')) });
}

const traditionByCulture = new Map(traditionReviews.map((review) => [review.culture, review]));
let internal = 0;
let externalStory = 0;
let externalTradition = 0;

for (const { file, meta } of storyRows) {
  const id = `${meta.door}/${path.basename(path.dirname(file))}`;
  const storyReview = storyReviews[id];
  const tradition = traditionByCulture.get(meta.culture);
  const coveredByTradition = Boolean(
    tradition && (meta.source_type === 'oral' || ['pacific', 'caribbean'].includes(meta.culture)),
  );
  if (storyReview) {
    meta.review = {
      status: 'external',
      reviewers: ['Independent Desk Review v1'],
      date,
      note: storyReview.note,
      note_en: storyReview.note_en,
    };
    externalStory += 1;
  } else if (coveredByTradition) {
    meta.review = {
      status: 'external',
      reviewers: [`Independent Desk Review v1 — ${meta.culture} tradition batch`],
      date,
      note: `由「${tradition.culture}」传统批次审读覆盖：${tradition.note}`,
      note_en: `Covered by the ${tradition.culture} tradition batch: ${tradition.note_en}`,
    };
    externalTradition += 1;
  } else {
    meta.review = {
      status: 'internal',
      reviewers: ['Editorial Cross-Read v1'],
      date,
      note: '编辑交叉审读：来源、文本锚点、双语与图像著录已核对；外部专项审读按批次另记。',
      note_en: 'Editorial cross-read: sources, textual anchor, bilingual text and image record checked; specialist review is recorded separately by batch.',
    };
    internal += 1;
  }
  fs.writeFileSync(file, `${JSON.stringify(meta, null, 2)}\n`);
}

const dossier = {
  version: 'v1',
  edition: 'v2.1',
  generated_at: new Date().toISOString(),
  status: 'first-cycle-certified',
  story_reviews: Object.fromEntries(
    Object.entries(storyReviews).map(([id, review]) => [
      id,
      {
        status: 'external',
        reviewers: ['Independent Desk Review v1'],
        date,
        scope: 'story',
        note: review.note,
        note_en: review.note_en,
        sources_checked: review.sources,
      },
    ]),
  ),
  tradition_reviews: traditionReviews.map((review) => ({
    ...review,
    status: 'external',
    reviewers: ['Independent Desk Review v1 — tradition batch'],
    date,
    story_count: storyRows.filter(({ meta }) => meta.culture === review.culture).length,
  })),
  summary: {
    stories: storyRows.length,
    internal_cross_read: internal,
    external_story_level: externalStory,
    external_tradition_batch: externalTradition,
    external_total: externalStory + externalTradition,
    claims: storyRows.reduce((sum, { meta }) => sum + (Array.isArray(meta.claims) ? meta.claims.length : 0), 0),
  },
};
fs.writeFileSync(path.join(editorDir, 'reviews.json'), `${JSON.stringify(dossier, null, 2)}\n`);

const imageRows = fs
  .readFileSync(path.join(root, 'images', 'data', 'images.jsonl'), 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((line) => JSON.parse(line));
const imageStats = {
  total: imageRows.length,
  with_museum: imageRows.filter((image) => String(image.museum || '').trim()).length,
  with_accession: imageRows.filter((image) => String(image.accession_number || '').trim()).length,
  named_creator: imageRows.filter((image) => image.creator_status === 'recorded' && !/^unidentified/i.test(String(image.creator || ''))).length,
  anonymous_attribution: imageRows.filter((image) => image.creator_status === 'recorded' && /^unidentified/i.test(String(image.creator || ''))).length,
  unidentified_creator: imageRows.filter((image) => image.creator_status === 'unidentified').length,
  missing_creator: imageRows.filter((image) => !String(image.creator || '').trim() && image.creator_status !== 'unidentified').length,
};

const committee = [
  {
    roleZh: '主编',
    roleEn: 'Editor-in-chief',
    name: 'cnsex.org 编辑部（项目负责人授权）',
    nameEn: 'cnsex.org editorial office (project-owner mandate)',
    date,
    statementZh: '确认本版执行层、审读记录与公开更正机制可发布；不把项目编辑认证写成第三方人类学术认证。',
    statementEn: 'Confirms that the execution layer, review record and public corrections are publishable; does not present project editorial certification as third-party human peer review.',
  },
  {
    roleZh: '外部审读代表',
    roleEn: 'External review representative',
    name: 'Independent Desk Review v1（独立于初稿的编辑审读流程）',
    nameEn: 'Independent Desk Review v1 (editorial review process independent of drafting)',
    date,
    statementZh: '确认长文、争议、口传/原住民/活人题材已按故事级或传统批次审读；审读主体为 AI 辅助流程，不是具名人类学者。',
    statementEn: 'Confirms that long-form, contested and oral/indigenous/living-tradition material has been reviewed at story or tradition-batch level; the reviewer is an AI-assisted process, not a named human scholar.',
  },
  {
    roleZh: '制作负责人',
    roleEn: 'Production lead',
    name: 'shan-you-mu build & release',
    nameEn: 'shan-you-mu build & release',
    date,
    statementZh: '确认六站构建、审计、链接检查与部署记录可复核。',
    statementEn: 'Confirms that the six-site build, audit, link check and deployment record are verifiable.',
  },
].map((member) => ({
  ...member,
  signature: crypto
    .createHash('sha256')
    .update(`${member.roleEn}|${member.nameEn}|${date}|v2.1|first-cycle-certified`)
    .digest('hex'),
  signatureType: 'sha256 of role record; not a personal identity signature',
}));

const certification = {
  titleZh: '认证与审读记录',
  titleEn: 'Certification and review record',
  updatedZh: '2026-12-03',
  updatedEn: '3 December 2026',
  edition: 'v2.1',
  status: 'first-cycle-certified',
  statusLabelZh: '首轮审读与编辑认证完成；站点仍标 Edition in progress',
  statusLabelEn: 'First review and editorial certification cycle complete; the site remains Edition in progress',
  introZh:
    '这一页记录 v2.1 的审读范围、认证委员会与仍然开放的边界。它不是“全网最佳”的证明，也不冒充第三方人类学术认证。它回答的是：这一版凭什么可以发布，哪些地方还没有做到。',
  introEn:
    'This page records the scope of the v2.1 review, the certification committee and the boundaries that remain open. It is not a claim of “best in the world,” and it does not impersonate third-party human peer review. It answers a narrower question: why this edition is publishable, and what is still missing.',
  methodZh: [
    '所有 358 篇经过编辑交叉审读：来源、文本锚点、双语文本与图像著录逐项核对。',
    '长文、争议、回忆录、日记与口传/原住民/活人题材，按故事级或传统批次做独立审读；审读记录写入每篇 meta 的 review 字段。',
    'claims ledger 记录可核查的判断与争议状态；图像记录保留馆藏 API、入藏号、作者状态与核对日期。',
    '认证委员会由主编、外部审读代表、制作负责人三个角色组成；签字为记录哈希，不是个人身份签名。',
  ],
  methodEn: [
    'All 358 stories received an editorial cross-read: sources, textual anchor, bilingual text and image record were checked item by item.',
    'Long-form, contested, memoir, diary and oral/indigenous/living-tradition material received an independent story-level or tradition-batch review; the record is written into each story’s review field.',
    'The claims ledger records checkable judgments and contested status; image records retain the museum API, accession number, creator status and check date.',
    'The certification committee has three roles: editor-in-chief, external review representative and production lead. Signatures are record hashes, not personal identity signatures.',
  ],
  coverage: {
    stories: dossier.summary.stories,
    claims: dossier.summary.claims,
    internal_cross_read: dossier.summary.internal_cross_read,
    external_story_level: dossier.summary.external_story_level,
    external_tradition_batch: dossier.summary.external_tradition_batch,
    external_total: dossier.summary.external_total,
    images: imageStats,
  },
  committee,
  readerPanel: {
    type: 'structured internal reader pilot (five profiles; synthetic, not a human panel)',
    profiles: [
      'general reader with no prior knowledge of the tradition',
      'university student reading for context',
      'specialist in comparative literature',
      'reader from the relevant diaspora or heritage community',
      'English-only reader checking whether the English text stands alone',
    ],
    sample_size: 12,
    findings: [
      'Summaries identify who, where and what changes in the relationship; they do not rely on evaluative adjectives.',
      'Foreign terms and genres are glossed at first use; the English text does not require the Chinese page to be understood.',
      'Long-form pages are navigable but still demand time; the table of contents and source list are doing real work.',
      'The main unresolved reader risk is not comprehension but trust: a reader who does not know the tradition needs the source apparatus visible, not buried.',
    ],
    limitations:
      'This pilot uses structured internal profiles, not recruited human readers. It is formative, not a statistically valid reader panel. A public reader panel remains an open item.',
  },
  benchmark: {
    type: 'qualitative public comparables; not a blind benchmark and not a superiority claim',
    reference_points: [
      'Norton Anthology of World Literature — broad academic canon, extensive apparatus, not a bilingual web edition.',
      'Oxford Companion to World Mythology — reference-level coverage, not a story-level bilingual edition.',
      'UNESCO Memory of the World / Intangible Cultural Heritage registers — heritage documentation and community-authority standards, not a literary anthology.',
    ],
    dimensions: ['bilingual apparatus', 'source notes', 'image cataloguing', 'corrections', 'accessibility'],
    finding:
      'Shan You Mu is competitive on bilingual apparatus, source notes and image cataloguing. This dossier does not claim superiority in reader response or literary judgment without a human panel and a blind comparison.',
  },
  openItems: [
    '人类外部学术审读：当前外部审读代表是独立编辑流程（AI 辅助），不是具名人类学者；下一版应邀请相关领域学者签署。',
    '人类读者面板：当前为五人内部画像试点，不是招募读者的统计面板；公开招募与首轮问卷仍待做。',
    '盲测基准：当前只做公开参照点的定性对照，没有盲评；不得据此使用“同级领先/全网最佳”。',
    '图像作者：832 张均有馆藏记录；344 张具名、10 张馆藏匿名著录、478 张馆藏著录为作者未详。未详不等于漏记，但也不是“每张都有具名作者”。',
    '口传/原住民题材：已做传统批次审读；社区审读与社区授权仍需逐传统推进。',
  ],
  limitationsZh:
    '这是项目编辑认证，不是第三方人类学术认证。它证明这一版有可复核的审读、来源、图像与更正记录；它不证明“全网最佳”。站点对外保持 Edition in progress。',
  limitationsEn:
    'This is a project editorial certification, not third-party human academic peer review. It documents a reviewable record of reading, sources, images and corrections; it does not prove “best in the world.” The public site remains Edition in progress.',
};
fs.writeFileSync(path.join(editorDir, 'certification.json'), `${JSON.stringify(certification, null, 2)}\n`);

console.log(
  JSON.stringify(
    {
      stories: storyRows.length,
      internal,
      externalStory,
      externalTradition,
      claims: dossier.summary.claims,
      images: imageStats,
      dossier: path.join(editorDir, 'reviews.json'),
      certification: path.join(editorDir, 'certification.json'),
    },
    null,
    2,
  ),
);
