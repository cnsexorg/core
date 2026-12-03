import type { DoorKey } from './types';
import motifFallbackZh from '../data/motif-zh-cache.json';

const fallbackZh = motifFallbackZh as Record<string, string | null>;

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

export type MotifEntry = {
  key: string;
  zh: string;
  en: string;
  aliases?: string[];
};

/**
 * Curated display vocabulary. Raw `meta.json` motifs are free-form editorial
 * slugs; only entries with a canonical label are shown on story pages, so a
 * Chinese page can never leak an English fallback such as `horse`.
 */
export const motifRegistry: MotifEntry[] = [
  { key: 'marriage', zh: '婚姻', en: 'Marriage', aliases: ['arranged marriage', 'arranged-marriage', 'forced marriage', 'forced-marriage', 'remarriage', 'betrothal', 'wedding', 'elopement', 'divorce', 'annulment'] },
  { key: 'first-sight', zh: '初见', en: 'First Sight', aliases: ['first sight', 'love at first sight'] },
  { key: 'letters', zh: '书信', en: 'Letters', aliases: ['letter', 'letters home', 'note', 'manuscript', 'books', 'book', 'prayer book'] },
  { key: 'war', zh: '战争', en: 'War', aliases: ['battle', 'siege', 'duel', 'revolution', 'empire', 'founding'] },
  { key: 'exile', zh: '流亡', en: 'Exile', aliases: ['banishment', 'displacement'] },
  { key: 'return', zh: '归返', en: 'Return', aliases: ['reunion', 'homecoming'] },
  { key: 'river', zh: '河', en: 'River', aliases: ['stream', 'bank'] },
  { key: 'sea', zh: '海', en: 'Sea', aliases: ['ocean', 'ship', 'boat', 'oar', 'island', 'harbor', 'harbour'] },
  { key: 'death', zh: '死亡', en: 'Death', aliases: ['funeral', 'pyre', 'execution', 'murder', 'suicide'] },
  { key: 'tomb', zh: '墓', en: 'Tomb', aliases: ['grave', 'cemetery', 'burial'] },
  { key: 'memory', zh: '记忆', en: 'Memory', aliases: ['remembrance', 'nostalgia'] },
  { key: 'garden', zh: '花园', en: 'Garden', aliases: ['orchard', 'courtyard garden'] },
  { key: 'weaving', zh: '织作', en: 'Weaving', aliases: ['loom', 'spinning', 'embroidery'] },
  { key: 'school', zh: '学堂', en: 'School', aliases: ['academy', 'classroom'] },
  { key: 'desert', zh: '荒野', en: 'Desert', aliases: ['waste', 'wilderness'] },
  { key: 'forbidden-love', zh: '禁忌之爱', en: 'Forbidden Love' },
  { key: 'poetry', zh: '诗', en: 'Poetry', aliases: ['verses', 'verse', 'poem', 'poems'] },
  { key: 'child', zh: '孩子', en: 'Child', aliases: ['children', 'son', 'sons', 'daughter'] },
  { key: 'farewell', zh: '告别', en: 'Farewell', aliases: ['parting', 'departure', 'separation', 'absence'] },
  { key: 'enslavement', zh: '被掳为奴', en: 'Enslavement', aliases: ['slavery', 'captivity', 'prison', 'servant'] },
  { key: 'underworld', zh: '冥界', en: 'Underworld', aliases: ['hell', 'land of the dead'] },
  { key: 'music', zh: '音乐', en: 'Music', aliases: ['song', 'melody', 'lament'] },
  { key: 'looking-back', zh: '回头', en: 'Looking Back' },
  { key: 'snake', zh: '蛇', en: 'Snake', aliases: ['serpent', 'naga'] },
  { key: 'second-death', zh: '第二次死亡', en: 'Second Death' },
  { key: 'cave', zh: '山洞', en: 'Cave', aliases: ['grotto'] },
  { key: 'curse', zh: '诅咒', en: 'Curse', aliases: ['spell', 'hex'] },
  { key: 'bow', zh: '弓', en: 'Bow', aliases: ['arrow'] },
  { key: 'abduction', zh: '劫走', en: 'Abduction', aliases: ['kidnapping', 'rape'] },
  { key: 'vow', zh: '誓言', en: 'Vow', aliases: ['oath', 'promise', 'pledge'] },
  { key: 'wall', zh: '墙', en: 'Wall', aliases: ['walls', 'fortress', 'tower'] },
  { key: 'veil', zh: '面纱', en: 'Veil' },
  { key: 'lioness', zh: '母狮', en: 'Lioness' },
  { key: 'mulberry', zh: '桑树', en: 'Mulberry' },
  { key: 'sword', zh: '剑', en: 'Sword', aliases: ['blade', 'dagger'] },
  { key: 'night', zh: '夜', en: 'Night', aliases: ['darkness', 'midnight'] },
  { key: 'golden-fleece', zh: '金羊毛', en: 'Golden Fleece' },
  { key: 'fire', zh: '火', en: 'Fire', aliases: ['flame', 'pyre'] },
  { key: 'queen', zh: '女王', en: 'Queen', aliases: ['king', 'princess', 'emperor', 'empress'] },
  { key: 'palace', zh: '宫殿', en: 'Palace', aliases: ['court', 'throne', 'kingdom', 'kingship', 'regent', 'harem'] },
  { key: 'power', zh: '权力', en: 'Power', aliases: ['alliance', 'inheritance', 'will', 'genealogy', 'name', 'seal'] },
  { key: 'dream', zh: '梦', en: 'Dream', aliases: ['vision', 'prophecy'] },
  { key: 'jealousy', zh: '嫉妒', en: 'Jealousy', aliases: ['envy', 'rivalry'] },
  { key: 'water', zh: '水', en: 'Water', aliases: ['well', 'lake', 'rain', 'flood', 'storm', 'hurricane'] },
  { key: 'mountain', zh: '山', en: 'Mountain', aliases: ['hill', 'peak'] },
  { key: 'forest', zh: '森林', en: 'Forest', aliases: ['woods', 'tree', 'pine', 'bamboo'] },
  { key: 'grief', zh: '哀恸', en: 'Grief', aliases: ['mourning', 'loss', 'sorrow'] },
  { key: 'portrait', zh: '画像', en: 'Portrait', aliases: ['painting', 'statue', 'image'] },
  { key: 'recognition', zh: '认出', en: 'Recognition', aliases: ['disguise', 'reveal'] },
  { key: 'devotion', zh: '忠贞', en: 'Devotion', aliases: ['faithfulness', 'loyalty'] },
  { key: 'travel', zh: '行旅', en: 'Travel', aliases: ['journey', 'road', 'post road', 'train', 'carriage', 'camp', 'flight', 'escape', 'quest'] },
  { key: 'rain', zh: '雨', en: 'Rain', aliases: ['monsoon'] },
  { key: 'snow', zh: '雪', en: 'Snow', aliases: ['winter', 'ice'] },
  { key: 'storm', zh: '风暴', en: 'Storm', aliases: ['tempest', 'hurricane'] },
  { key: 'secret', zh: '秘密', en: 'Secret', aliases: ['rumour', 'scandal'] },
  { key: 'gold', zh: '黄金', en: 'Gold', aliases: ['treasure', 'jade'] },
  { key: 'beauty', zh: '美', en: 'Beauty', aliases: ['beautiful'] },
  { key: 'ball', zh: '舞会', en: 'Ball', aliases: ['dance', 'feast'] },
  { key: 'mirror', zh: '镜', en: 'Mirror', aliases: ['reflection'] },
  { key: 'family', zh: '家庭', en: 'Family', aliases: ['mother', 'wife', 'brothers', 'stepmother', 'ancestors', 'bride'] },
  { key: 'comb', zh: '梳', en: 'Comb', aliases: ['hair', 'hairpin'] },
  { key: 'ring', zh: '戒指', en: 'Ring', aliases: ['brooch', 'jewel'] },
  { key: 'illness', zh: '疾病', en: 'Illness', aliases: ['sickness', 'plague', 'medicine'] },
  { key: 'chariot', zh: '车驾', en: 'Chariot', aliases: ['cart', 'wagon'] },
  { key: 'revenge', zh: '复仇', en: 'Revenge', aliases: ['vengeance'] },
  { key: 'flute', zh: '笛', en: 'Flute', aliases: ['pipe', 'lyre', 'qin'] },
  { key: 'border', zh: '边界', en: 'Border', aliases: ['frontier', 'partition'] },
  { key: 'friendship', zh: '友谊', en: 'Friendship', aliases: ['friends'] },
  { key: 'volcano', zh: '火山', en: 'Volcano', aliases: ['eruption'] },
  { key: 'betrayal', zh: '背叛', en: 'Betrayal', aliases: ['treason'] },
  { key: 'bridge', zh: '桥', en: 'Bridge', aliases: ['crossing', 'ford'] },
  { key: 'city', zh: '城市', en: 'City', aliases: ['village', 'town', 'venice', 'station'] },
  { key: 'sacrifice', zh: '牺牲', en: 'Sacrifice', aliases: ['offering', 'ritual'] },
  { key: 'sky', zh: '天空', en: 'Sky', aliases: ['sun', 'moon', 'star', 'rainbow', 'spring'] },
  { key: 'kiss', zh: '吻', en: 'Kiss', aliases: ['embrace'] },
  { key: 'pursuit', zh: '追逐', en: 'Pursuit', aliases: ['chase', 'race'] },
  { key: 'umbrella', zh: '伞', en: 'Umbrella' },
  { key: 'lamp', zh: '灯', en: 'Lamp', aliases: ['lantern', 'candle'] },
  { key: 'waiting', zh: '等待', en: 'Waiting' },
  { key: 'monastery', zh: '修道院', en: 'Monastery', aliases: ['convent', 'hermitage', 'church', 'mosque', 'temple', 'shrine'] },
  { key: 'peace', zh: '和平', en: 'Peace', aliases: ['reconciliation'] },
  { key: 'boon', zh: '恩赐', en: 'Boon', aliases: ['blessing', 'gift'] },
  { key: 'rescue', zh: '营救', en: 'Rescue', aliases: ['savior', 'deliverance'] },
  { key: 'tower', zh: '塔', en: 'Tower', aliases: ['turret', 'balcony', 'window'] },
  { key: 'inheritance', zh: '继承', en: 'Inheritance', aliases: ['legacy', 'heir'] },
  { key: 'mask', zh: '面具', en: 'Mask', aliases: ['veil', 'disguise'] },
  { key: 'poet', zh: '诗人', en: 'Poet', aliases: ['writers', 'writer', 'minstrel', 'griot', 'courtesan'] },
  { key: 'shrine', zh: '神龛', en: 'Shrine', aliases: ['altar', 'incense', 'prayer'] },
  { key: 'feather', zh: '羽毛', en: 'Feather', aliases: ['bird', 'swan'] },
  { key: 'fish', zh: '鱼', en: 'Fish', aliases: ['whale'] },
  { key: 'magic', zh: '魔法', en: 'Magic', aliases: ['sorcery', 'miracle'] },
  { key: 'resurrection', zh: '复活', en: 'Resurrection', aliases: ['rebirth'] },
  { key: 'minstrel', zh: '吟游', en: 'Minstrel', aliases: ['bard', 'singer'] },
  { key: 'farm', zh: '田园', en: 'Farm', aliases: ['field', 'harvest'] },
  { key: 'examination', zh: '考试', en: 'Examination', aliases: ['exam', 'test', 'trial'] },
  { key: 'slavery', zh: '奴役', en: 'Slavery', aliases: ['enslavement', 'bondage'] },
  { key: 'naga', zh: '那伽', en: 'Naga' },
  { key: 'road', zh: '道路', en: 'Road', aliases: ['path', 'route'] },
  { key: 'robe', zh: '衣袍', en: 'Robe', aliases: ['clothes', 'dress', 'hat', 'garment'] },
  { key: 'hairpin', zh: '发簪', en: 'Hairpin', aliases: ['hair', 'comb'] },
  { key: 'jade', zh: '玉', en: 'Jade' },
  { key: 'ruins', zh: '废墟', en: 'Ruins', aliases: ['remains', 'excavation'] },
  { key: 'language', zh: '语言', en: 'Language', aliases: ['translation', 'script'] },
  { key: 'land', zh: '土地', en: 'Land', aliases: ['homeland', 'territory'] },
  { key: 'ghost', zh: '鬼魂', en: 'Ghost', aliases: ['spirit', 'apparition'] },
  { key: 'kingship', zh: '王权', en: 'Kingship', aliases: ['sovereignty'] },
  { key: 'krishna', zh: '黑天', en: 'Krishna' },
  { key: 'note', zh: '札记', en: 'Note', aliases: ['diary', 'journal'] },
  { key: 'counsel', zh: '劝谏', en: 'Counsel', aliases: ['advice', 'wisdom'] },
  { key: 'transformation', zh: '变形', en: 'Transformation', aliases: ['metamorphosis'] },
  { key: 'desire', zh: '欲望', en: 'Desire', aliases: ['longing', 'passion'] },
  { key: 'debt', zh: '债务', en: 'Debt', aliases: ['loan', 'bond'] },
  { key: 'bride', zh: '新娘', en: 'Bride', aliases: ['bridegroom', 'groom'] },
  { key: 'choice', zh: '选择', en: 'Choice', aliases: ['decision'] },
  { key: 'battle', zh: '战斗', en: 'Battle', aliases: ['fight', 'combat'] },
  { key: 'tears', zh: '眼泪', en: 'Tears', aliases: ['weeping'] },
  { key: 'wine', zh: '酒', en: 'Wine', aliases: ['cup', 'drink'] },
  { key: 'ancestors', zh: '祖先', en: 'Ancestors', aliases: ['lineage'] },
  { key: 'wisdom', zh: '智慧', en: 'Wisdom', aliases: ['knowledge'] },
  { key: 'statue', zh: '雕像', en: 'Statue', aliases: ['idol', 'sculpture'] },
  { key: 'butterfly', zh: '蝴蝶', en: 'Butterfly' },
  { key: 'boar', zh: '野猪', en: 'Boar' },
  { key: 'courtesan', zh: '歌伎', en: 'Courtesan', aliases: ['hetaira', 'courtesan-poet'] },
  { key: 'harem', zh: '后宫', en: 'Harem', aliases: ['zenana', 'seraglio'] },
  { key: 'eunuch', zh: '宦官', en: 'Eunuch' },
  { key: 'lotus', zh: '莲', en: 'Lotus' },
  { key: 'oracle', zh: '神谕', en: 'Oracle', aliases: ['divination'] },
  { key: 'plague', zh: '瘟疫', en: 'Plague', aliases: ['pestilence'] },
  { key: 'printing', zh: '印刷', en: 'Printing', aliases: ['press', 'book'] },
  { key: 'railway', zh: '铁路', en: 'Railway', aliases: ['train', 'station'] },
  { key: 'photography', zh: '摄影', en: 'Photography', aliases: ['photograph', 'camera'] },
  { key: 'archive', zh: '档案', en: 'Archive', aliases: ['record', 'document'] },
];

export const motifLabels: Record<string, { zh: string; en: string }> = Object.fromEntries(
  motifRegistry.map(({ key, zh, en }) => [key, { zh, en }]),
);

const motifAliasIndex = new Map<string, MotifEntry>();
const normalizeMotif = (value: string) => value.toLowerCase().trim().replace(/[_\s]+/g, '-');
for (const entry of motifRegistry) {
  motifAliasIndex.set(normalizeMotif(entry.key), entry);
  for (const alias of entry.aliases || []) {
    const key = normalizeMotif(alias);
    if (!motifAliasIndex.has(key)) motifAliasIndex.set(key, entry);
  }
}

export function getMotifEntry(raw: string): MotifEntry | undefined {
  return motifAliasIndex.get(normalizeMotif(raw));
}

export function getMotifLabel(raw: string, lang: 'zh' | 'en'): string {
  const entry = getMotifEntry(raw);
  if (entry) return entry[lang];
  const translated = fallbackZh[normalizeMotif(raw)];
  if (!translated) return '';
  if (lang === 'zh') return translated;
  return raw
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function getCollection(door: DoorKey, key: string): Collection | undefined {
  return collectionsByDoor[door].find((collection) => collection.key === key);
}

export function getRegion(key: string): Region | undefined {
  return regions.find((region) => region.key === key);
}
