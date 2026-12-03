import type { DoorKey } from './types';

export const doors = {
  love: {
    key: 'love',
    nameZh: '爱',
    nameEn: 'Love',
    domain: 'love.cnsex.org',
    accent: '#a33a2b',
    taglineZh: '心动与不确定',
    taglineEn: 'First sight, first doubt',
  },
  vows: {
    key: 'vows',
    nameZh: '誓',
    nameEn: 'Vows',
    domain: 'vows.cnsex.org',
    accent: '#9b7a3f',
    taglineZh: '承诺与代价',
    taglineEn: 'Promises and their price',
  },
  parting: {
    key: 'parting',
    nameZh: '离',
    nameEn: 'Parting',
    domain: 'parting.cnsex.org',
    accent: '#5b7185',
    taglineZh: '失去与挣脱',
    taglineEn: 'Loss and release',
  },
  memory: {
    key: 'memory',
    nameZh: '忆',
    nameEn: 'Memory',
    domain: 'memory.cnsex.org',
    accent: '#5f7358',
    taglineZh: '失去与记住',
    taglineEn: 'What remains',
  },
} as const;

export const doorKeys = Object.keys(doors) as DoorKey[];

export type Collection = {
  key: string;
  nameZh: string;
  nameEn: string;
  door: DoorKey;
};

export const collectionsByDoor: Record<DoorKey, Collection[]> = {
  love: [
    { key: 'first-sight', nameZh: '初见', nameEn: 'First Sight', door: 'love' },
    { key: 'secret-love', nameZh: '暗恋', nameEn: 'Secret Love', door: 'love' },
    { key: 'pursuit', nameZh: '追求', nameEn: 'Pursuit', door: 'love' },
    { key: 'forbidden', nameZh: '禁忌', nameEn: 'Forbidden', door: 'love' },
    { key: 'missed', nameZh: '错过', nameEn: 'Missed', door: 'love' },
    { key: 'kindred', nameZh: '知己', nameEn: 'Kindred', door: 'love' },
  ],
  vows: [
    { key: 'wedding', nameZh: '婚礼', nameEn: 'Wedding', door: 'vows' },
    { key: 'bride-price', nameZh: '聘礼与嫁妆', nameEn: 'Bride Price and Dowry', door: 'vows' },
    { key: 'family', nameZh: '家庭', nameEn: 'Family', door: 'vows' },
    { key: 'companionship', nameZh: '相守', nameEn: 'Companionship', door: 'vows' },
    { key: 'promise', nameZh: '承诺', nameEn: 'Promise', door: 'vows' },
    { key: 'betrayal', nameZh: '背叛', nameEn: 'Betrayal', door: 'vows' },
  ],
  parting: [
    { key: 'separation', nameZh: '分离', nameEn: 'Separation', door: 'parting' },
    { key: 'elopement', nameZh: '私奔', nameEn: 'Elopement', door: 'parting' },
    { key: 'divorce', nameZh: '离婚', nameEn: 'Divorce', door: 'parting' },
    { key: 'war', nameZh: '战争', nameEn: 'War', door: 'parting' },
    { key: 'migration', nameZh: '迁徙', nameEn: 'Migration', door: 'parting' },
    { key: 'leaving', nameZh: '出走', nameEn: 'Leaving', door: 'parting' },
  ],
  memory: [
    { key: 'mourning', nameZh: '悼亡', nameEn: 'Mourning', door: 'memory' },
    { key: 'relics', nameZh: '遗物', nameEn: 'Relics', door: 'memory' },
    { key: 'cemetery', nameZh: '墓园', nameEn: 'Cemetery', door: 'memory' },
    { key: 'descendants', nameZh: '后代', nameEn: 'Descendants', door: 'memory' },
    { key: 'legend', nameZh: '传说', nameEn: 'Legend', door: 'memory' },
    { key: 'homeland', nameZh: '故地', nameEn: 'Homeland', door: 'memory' },
  ],
};

export const allCollections: Collection[] = doorKeys.flatMap((door) => collectionsByDoor[door]);

export type Region = {
  key: string;
  nameZh: string;
  nameEn: string;
  introZh: string;
  introEn: string;
};

export const regions: Region[] = [
  {
    key: 'china',
    nameZh: '中国',
    nameEn: 'China',
    introZh: '从先秦到当代，中国故事里的爱情常与家族、礼法与文字传统纠缠在一起。',
    introEn: 'From the pre-Qin era to the present, love in Chinese stories is rarely separable from family, ritual, and the written tradition.',
  },
  {
    key: 'europe',
    nameZh: '欧洲',
    nameEn: 'Europe',
    introZh: '欧洲故事在宗教、宫廷与市民社会之间展开，爱情常被写成契约与越界的拉扯。',
    introEn: 'European stories unfold between church, court, and civic society, where love is often a tug between contract and transgression.',
  },
  {
    key: 'middle-east-persia',
    nameZh: '中东与波斯',
    nameEn: 'Middle East & Persia',
    introZh: '从阿拉伯半岛到波斯高原，诗歌与口传传统把爱情写成火焰、园圃与命运的相遇。',
    introEn: 'From the Arabian Peninsula to the Persian plateau, poetry and oral tradition render love as flame, garden, and fateful encounter.',
  },
  {
    key: 'south-asia',
    nameZh: '南亚',
    nameEn: 'South Asia',
    introZh: '南亚的史诗、戏剧与 devotional 传统，让爱情同时成为感官经验与神圣隐喻。',
    introEn: 'Epic, drama, and devotional traditions in South Asia make love at once sensory experience and sacred metaphor.',
  },
  {
    key: 'east-asia',
    nameZh: '东亚（中国以外）',
    nameEn: 'East Asia',
    introZh: '日本、朝鲜半岛与越南的故事，在汉文传统与本地口头文学之间形成自己的爱情语法。',
    introEn: 'Stories from Japan, the Korean peninsula, and Vietnam form their own grammar of love between the classical Chinese tradition and local oral literature.',
  },
  {
    key: 'africa',
    nameZh: '非洲',
    nameEn: 'Africa',
    introZh: '非洲大陆的婚姻、迁徙与口传故事，把爱情放在家族网络与土地记忆之中。',
    introEn: 'Marriage, migration, and oral narrative across the African continent place love within kinship networks and the memory of land.',
  },
  {
    key: 'americas',
    nameZh: '美洲',
    nameEn: 'Americas',
    introZh: '从原住民口传到移民文学，美洲的爱情故事常与拓殖、离散和重新命名有关。',
    introEn: 'From Indigenous oral traditions to migrant literature, love stories in the Americas are often entangled with colonization, diaspora, and renaming.',
  },
  {
    key: 'southeast-asia',
    nameZh: '东南亚',
    nameEn: 'Southeast Asia',
    introZh: '季风海路、上座部佛教与宫廷—村社秩序，把东南亚的爱情叙事写成诗体、唱本与司法案例，而不是单纯的私情。',
    introEn: 'Monsoon routes, Theravada Buddhism, and court–village order turn love in Southeast Asia into verse, performance, and legal case rather than private romance alone.',
  },
  {
    key: 'caucasus-central-asia',
    nameZh: '高加索与中亚',
    nameEn: 'Caucasus & Central Asia',
    introZh: '从黑海到天山，史诗、苏菲诗与山地盟约让爱情同时成为荣誉、款待与政治同盟的语言。',
    introEn: 'From the Black Sea to the Tien Shan, epic, Sufi verse, and mountain covenant make love a language of honour, hospitality, and political alliance.',
  },
  {
    key: 'pacific',
    nameZh: '太平洋',
    nameEn: 'The Pacific',
    introZh: '航海、口传与跨岛亲属网络把太平洋的爱情故事写成路线、族谱与联盟，而不是孤岛上的私情。',
    introEn: 'Voyaging, oral tradition, and cross-island kinship turn Pacific love stories into routes, genealogies, and alliances rather than private romance on a lone island.',
  },
  {
    key: 'caribbean',
    nameZh: '加勒比',
    nameEn: 'The Caribbean',
    introZh: '种植园、废奴、克里奥尔语与殖民婚姻法，让加勒比的爱情故事必须从财产与命名写起。',
    introEn: 'Plantations, emancipation, Creole languages, and colonial marriage law mean Caribbean love stories must begin with property and naming.',
  },
];

export const seriesLabels: Record<string, { zh: string; en: string }> = {
  genji: { zh: '源氏物语环', en: 'The Genji Cycle' },
  troy: { zh: '特洛伊环', en: 'The Trojan Cycle' },
  arthurian: { zh: '亚瑟王环', en: 'The Arthurian Cycle' },
  mahabharata: { zh: '摩诃婆罗多环', en: 'The Mahabharata Cycle' },
  shahnameh: { zh: '列王纪环', en: 'The Shahnameh Cycle' },
  'journey-to-the-west': { zh: '西游环', en: 'The Journey to the West Cycle' },
};

export const seriesDescriptions: Record<string, { zh: string; en: string }> = {
  genji: {
    zh: '十二篇，按人物与季节的次序重排。它们不是《源氏物语》的缩写，而是从一部十一世纪物语里抽出的十二个位置：初见、禁忌、等待、婚礼、晚年、死亡与遗物。',
    en: 'Twelve episodes arranged by person and season. They are not a summary of The Tale of Genji but twelve positions cut from an eleventh-century narrative: first sight, prohibition, waiting, wedding, later years, death, and relic.',
  },
  troy: {
    zh: '特洛伊不是一座城，而是一组关于美、盟约、战争与归返的叙事。五篇从婚礼、私奔、城破、归来到考古，追问同一件事：谁有权力把一个人带走。',
    en: 'Troy is not a city but a set of narratives about beauty, oath, war, and return. Five pieces move from wedding to elopement, sack, homecoming, and archaeology, asking one question: who has the power to take a person away?',
  },
  arthurian: {
    zh: '亚瑟王传统里的忠诚与欲望。两篇，一篇写兰斯洛特与桂妮薇儿，一篇写特里斯坦与伊索尔德；它们都把“骑士之爱”写成制度内部的裂缝。',
    en: 'Loyalty and desire in the Arthurian tradition. Two pieces, one on Lancelot and Guinevere, one on Tristan and Isolde, both writing “courtly love” as a crack inside an institution.',
  },
  mahabharata: {
    zh: '三部《摩诃婆罗多》的边角：贡蒂的婚约、黑公主的选婿、五个丈夫的家。史诗里的爱情从不只是私事，它要穿过家族、战争与法。',
    en: 'Three edges of the Mahabharata: Kunti’s marriage, Draupadi’s swayamvara, and the house of five husbands. Love in the epic is never private; it must pass through family, war, and dharma.',
  },
  shahnameh: {
    zh: '《列王纪》里的两篇：扎尔与鲁达贝的相爱，以及鲁达贝的哀歌。它们把预言、家族、死亡与记忆放在同一条史诗线上。',
    en: 'Two pieces from the Shahnameh: the love of Zal and Rudabeh, and Rudabeh’s elegy. They place prophecy, family, death, and memory on the same epic line.',
  },
};

export const eras = [  { key: 'ancient', nameZh: '古代', nameEn: 'Ancient' },
  { key: 'medieval', nameZh: '中世纪', nameEn: 'Medieval' },
  { key: 'early-modern', nameZh: '近世', nameEn: 'Early Modern' },
  { key: 'modern', nameZh: '现代', nameEn: 'Modern' },
  { key: 'contemporary', nameZh: '当代', nameEn: 'Contemporary' },
] as const;

export const motifLabels: Record<string, { zh: string; en: string }> = {
  marriage: { zh: '婚姻', en: 'Marriage' },
  letters: { zh: '书信', en: 'Letters' },
  war: { zh: '战争', en: 'War' },
  exile: { zh: '流亡', en: 'Exile' },
  'first-sight': { zh: '初见', en: 'First Sight' },
  river: { zh: '河', en: 'River' },
  death: { zh: '死亡', en: 'Death' },
  tomb: { zh: '墓', en: 'Tomb' },
  return: { zh: '归返', en: 'Return' },
  memory: { zh: '记忆', en: 'Memory' },
  wedding: { zh: '婚礼', en: 'Wedding' },
  garden: { zh: '花园', en: 'Garden' },
  'milky-way': { zh: '银河', en: 'Milky Way' },
  weaving: { zh: '织作', en: 'Weaving' },
  cowherd: { zh: '牧牛', en: 'Cowherd' },
  'magpie-bridge': { zh: '鹊桥', en: 'Magpie Bridge' },
  'annual-meeting': { zh: '一年一会', en: 'Annual Meeting' },
  school: { zh: '学堂', en: 'School' },
  madness: { zh: '疯狂', en: 'Madness' },
  desert: { zh: '荒野', en: 'Desert' },
  'forbidden-love': { zh: '禁忌之爱', en: 'Forbidden Love' },
  verses: { zh: '诗行', en: 'Verses' },
  grave: { zh: '坟墓', en: 'Grave' },
  walls: { zh: '城墙', en: 'Walls' },
  helmet: { zh: '头盔', en: 'Helmet' },
  child: { zh: '孩子', en: 'Child' },
  war: { zh: '战争', en: 'War' },
  farewell: { zh: '告别', en: 'Farewell' },
  enslavement: { zh: '被掳为奴', en: 'Enslavement' },
  underworld: { zh: '冥界', en: 'Underworld' },
  music: { zh: '音乐', en: 'Music' },
  'looking-back': { zh: '回头', en: 'Looking Back' },
  snake: { zh: '蛇', en: 'Snake' },
  'second-death': { zh: '第二次死亡', en: 'Second Death' },
  memory: { zh: '记忆', en: 'Memory' },
  cave: { zh: '山洞', en: 'Cave' },
  marriage: { zh: '婚姻', en: 'Marriage' },
  departure: { zh: '离去', en: 'Departure' },
  pyre: { zh: '火葬堆', en: 'Pyre' },
  curse: { zh: '诅咒', en: 'Curse' },
  empire: { zh: '帝国', en: 'Empire' },
  bow: { zh: '弓', en: 'Bow' },
  'fire-ordeal': { zh: '火的考验', en: 'Trial by Fire' },
  exile: { zh: '流放', en: 'Exile' },
  abduction: { zh: '劫走', en: 'Abduction' },
  vow: { zh: '誓言', en: 'Vow' },
  return: { zh: '归返', en: 'Return' },
  wall: { zh: '墙', en: 'Wall' },
  veil: { zh: '面纱', en: 'Veil' },
  lioness: { zh: '母狮', en: 'Lioness' },
  mulberry: { zh: '桑树', en: 'Mulberry' },
  sword: { zh: '剑', en: 'Sword' },
  night: { zh: '夜', en: 'Night' },
  'golden-fleece': { zh: '金羊毛', en: 'Golden Fleece' },
  children: { zh: '孩子', en: 'Children' },
  fire: { zh: '火', en: 'Fire' },
};

export function getMotifLabel(key: string, lang: 'zh' | 'en'): string {
  const label = motifLabels[key];
  return label ? label[lang] : key;
}

export function getCollection(door: DoorKey, key: string): Collection | undefined {
  return collectionsByDoor[door].find((collection) => collection.key === key);
}

export function getRegion(key: string): Region | undefined {
  return regions.find((region) => region.key === key);
}
