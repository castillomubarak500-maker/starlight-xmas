// Starlight Letter · Themes, Presets, Blind-Box Fortunes, Songs & Cover Registry
// 100% Original Configuration (MIT)
export const PRESETS = [
  {
    id: 'silver-snow',
    name: '银蓝落雪',
    en: 'Silver Snow',
    swatch: ['#070d18', '#b8d4f4', '#e8f4ff'],
    bgTop: '#020409',
    bgBottom: '#081220',
    fogColor: '#050b16',
    bodyColor: '#c4dcf6',
    accentColor: '#fff4dc',
    lightColor: '#ffffff',
    ribbonColor: '#e4f0ff',
    topperColor: '#f5fbff',
    groundColor: '#a6c6ea',
    snowColor: '#eef6ff',
    baubleColors: ['#c82436', '#e2b858', '#d43040'],
    auroraOpacity: 0.0,
    topper: 'star',
    shape: 'classic',
    ornaments: 65,
    pointSize: 96,
    brightness: 108,
    glow: 58,
    ribbon: true,
    ribbonWidth: 90,
    ribbonLoops: 5.8,
    ribbonGlow: 92,
    topperSize: 96,
    topperGlow: 95,
    speed: 100,
    rotate: true
  },
  {
    id: 'pink-gold',
    name: '粉金星光',
    en: 'Pink Gold',
    swatch: ['#120814', '#f4a8c8', '#ffe0a8'],
    bgTop: '#07030a',
    bgBottom: '#1a0a18',
    fogColor: '#110612',
    bodyColor: '#f6a8c6',
    accentColor: '#ffe0a2',
    lightColor: '#fff5e0',
    ribbonColor: '#ffd898',
    topperColor: '#ffe2ad',
    groundColor: '#e8a2bc',
    snowColor: '#ffedf4',
    baubleColors: ['#ffd27d', '#ff85b3', '#fff0d6'],
    auroraOpacity: 0.08,
    topper: 'heart',
    shape: 'classic',
    ornaments: 72,
    pointSize: 104,
    brightness: 108,
    glow: 76,
    ribbon: true,
    ribbonWidth: 108,
    ribbonLoops: 5.2,
    ribbonGlow: 112,
    topperSize: 105,
    topperGlow: 115,
    speed: 100,
    rotate: true
  },
  {
    id: 'aurora-pine',
    name: '极光松林',
    en: 'Aurora Pine',
    swatch: ['#041214', '#58e2be', '#ffd98a'],
    bgTop: '#02080d',
    bgBottom: '#071c22',
    fogColor: '#041218',
    bodyColor: '#6be6c2',
    accentColor: '#ffe092',
    lightColor: '#dcfff4',
    ribbonColor: '#ffe29c',
    topperColor: '#ffeaad',
    groundColor: '#66cbb8',
    snowColor: '#e6fffa',
    baubleColors: ['#ffd166', '#4ce0b3', '#ff758f'],
    auroraOpacity: 0.72,
    topper: 'star',
    shape: 'fir',
    ornaments: 68,
    pointSize: 100,
    brightness: 106,
    glow: 74,
    ribbon: true,
    ribbonWidth: 96,
    ribbonLoops: 5.0,
    ribbonGlow: 104,
    topperSize: 104,
    topperGlow: 112,
    speed: 100,
    rotate: true
  },
  {
    id: 'hearth-crimson',
    name: '暖炉红金',
    en: 'Hearth Gold',
    swatch: ['#160609', '#f0b858', '#d43a44'],
    bgTop: '#0b0305',
    bgBottom: '#220b0d',
    fogColor: '#160608',
    bodyColor: '#d9a452',
    accentColor: '#ffefc2',
    lightColor: '#fff2cc',
    ribbonColor: '#ffcf70',
    topperColor: '#ffe599',
    groundColor: '#d89b52',
    snowColor: '#fff5e4',
    baubleColors: ['#d62839', '#f4c563', '#fff0c2'],
    auroraOpacity: 0.0,
    topper: 'star',
    shape: 'fir',
    ornaments: 70,
    pointSize: 102,
    brightness: 108,
    glow: 72,
    ribbon: true,
    ribbonWidth: 104,
    ribbonLoops: 5.4,
    ribbonGlow: 108,
    topperSize: 104,
    topperGlow: 112,
    speed: 100,
    rotate: true
  }
];

export const COVERS = [
  {
    id: 'moonlit-deer',
    name: '月夜鹿影',
    en: 'Moonlit Deer',
    file: 'assets/covers/moonlit-deer.webp',
    paperBg: '#f6f2ea',
    matColor: '#172338',
    foilColor: '#e9cfa0',
    accent: '#9cc4ec',
    snowTint: '#edf6ff'
  },
  {
    id: 'aurora-forest',
    name: '极光雪林',
    en: 'Aurora Forest',
    file: 'assets/covers/aurora-forest.webp',
    paperBg: '#f5f1e8',
    matColor: '#102424',
    foilColor: '#ebd09a',
    accent: '#6fe2c4',
    snowTint: '#e9fff9'
  },
  {
    id: 'hearth-workshop',
    name: '暖炉工坊',
    en: 'Hearth Workshop',
    file: 'assets/covers/hearth-workshop.webp',
    paperBg: '#f8f2e8',
    matColor: '#361319',
    foilColor: '#f1cf86',
    accent: '#f0b860',
    snowTint: '#fff5e6'
  },
  {
    id: 'starlight-town',
    name: '星雪小镇',
    en: 'Starlight Town',
    file: 'assets/covers/starlight-town.webp',
    paperBg: '#f6f1e9',
    matColor: '#132136',
    foilColor: '#edd094',
    accent: '#f4c978',
    snowTint: '#fff8ea'
  }
];

export const DEFAULT_CARD = {
  cover: 'moonlit-deer',
  recipient: '亲爱的你',
  title: '冬日星光来信',
  message: '在岁末初雪飘落的夜晚，把这棵由星尘点亮的圣诞树送给你。愿新的一年，温柔常伴，所有微小而炽热的心愿，都在不远处闪闪发光。',
  sender: '想见你的朋友',
  date: '2026-12-25'
};

export const DEFAULT_WISHES = [
  { id: 'w-1', text: '愿平安喜乐，万事顺遂', author: '星光邮差', color: '#ffe09c' },
  { id: 'w-2', text: '今年冬天也要一起看初雪', author: '冬日来信', color: '#b8e0ff' },
  { id: 'w-3', text: '所有奔赴山海的梦想都发光', author: '守星人', color: '#ffc2d9' }
];

export const FORTUNES = [
  { rarity: 'SSR', tag: '极光特签', title: '星河偏爱', body: '这一年的好消息正在加速派送，你最在意的那件事会有温柔回响。', lucky: '热红酒 · 银星' },
  { rarity: 'SSR', tag: '极光特签', title: '雪夜重逢', body: '意想不到的温暖相遇近在眼前，记得对世界保持松弛和好奇。', lucky: '烤栗子 · 极光绿' },
  { rarity: 'SSR', tag: '极光特签', title: '金铃报喜', body: '沉寂已久的努力正悄悄发芽，冬至之后步步生花、事事顺意。', lucky: '肉桂拿铁 · 鎏金' },
  { rarity: 'SR', tag: '星光上签', title: '松间暖炉', body: '节奏不必太赶，把喜欢的小事认真做好，好运会自动向你靠拢。', lucky: '毛绒围巾 · 琥珀橙' },
  { rarity: 'SR', tag: '星光上签', title: '雪落满枝', body: '一场久违的灵感会在安静的夜晚造访，记下它，它会带你走很远。', lucky: '手写卡片 · 冰川蓝' },
  { rarity: 'SR', tag: '星光上签', title: '月色满杯', body: '旧的烦恼随今年最后一场雪化掉，轻装上阵，新章更好看。', lucky: '姜饼人 · 奶油白' },
  { rarity: 'SR', tag: '星光上签', title: '微光成束', body: '你随手送出的一次善意，正在绕一个温柔的圈回到你身边。', lucky: '焦糖布丁 · 玫瑰金' },
  { rarity: 'SR', tag: '星光上签', title: '冬日晴空', body: '适合大胆迈出一直犹豫的那一小步，风向已经站到你这边。', lucky: '松木香薰 · 黛青' },
  { rarity: 'R', tag: '冬日吉签', title: '软雪轻响', body: '今天宜早睡、宜听一首老歌、宜吃一口热乎甜点，犒劳认真生活的自己。', lucky: '热可可 · 暖棕' },
  { rarity: 'R', tag: '冬日吉签', title: '平安顺遂', body: '细水长流的安稳本身就是顶级的浪漫，祝你三餐四季都妥帖。', lucky: '苹果派 · 绯红' },
  { rarity: 'R', tag: '冬日吉签', title: '霜花映窗', body: '给许久未联系的老朋友发一句圣诞快乐吧，对方也在等你的消息。', lucky: '薄荷糖 · 月白' },
  { rarity: 'R', tag: '冬日吉签', title: '小确幸满格', body: '接下来七天会有三次让你嘴角上扬的巧合，记得签收这份甜度。', lucky: '草莓蛋糕 · 樱粉' },
  { rarity: 'R', tag: '冬日吉签', title: '灯火可亲', body: '推开门总有暖光照着归途，爱你的人都在认真祝福你。', lucky: '香草蜡烛 · 浅金' },
  { rarity: 'R', tag: '冬日吉签', title: '星尘落肩', body: '不必和任何人比较进度，你正在自己的时区里闪闪发光。', lucky: '蓝莓司康 · 星空紫' }
];

// Public-domain traditional Christmas melodies (MIDI note, beats)
export const SONGS = [
  {
    id: 'jingle',
    name: '铃儿响叮当',
    bpm: 138,
    notes: [
      [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2],
      [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
      [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
      [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2],
      [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
      [79, 1], [79, 1], [77, 1], [74, 1], [72, 4]
    ]
  },
  {
    id: 'silent',
    name: '平安夜',
    bpm: 86,
    notes: [
      [79, 1.5], [81, 0.5], [79, 1], [76, 3],
      [79, 1.5], [81, 0.5], [79, 1], [76, 3],
      [86, 2], [86, 1], [83, 3],
      [84, 2], [84, 1], [79, 3],
      [81, 2], [81, 1], [84, 1.5], [83, 0.5], [81, 1],
      [79, 1.5], [81, 0.5], [79, 1], [76, 3],
      [86, 2], [86, 1], [89, 1.5], [86, 0.5], [83, 1],
      [84, 3], [88, 3],
      [84, 1.5], [79, 0.5], [76, 1], [79, 1.5], [77, 0.5], [74, 1], [72, 4]
    ]
  },
  {
    id: 'merry',
    name: '祝你圣诞快乐',
    bpm: 132,
    notes: [
      [72, 1], [77, 1], [77, 0.5], [79, 0.5], [77, 0.5], [76, 0.5], [74, 1], [74, 1],
      [74, 1], [79, 1], [79, 0.5], [81, 0.5], [79, 0.5], [77, 0.5], [76, 1], [72, 1],
      [72, 1], [81, 1], [81, 0.5], [83, 0.5], [81, 0.5], [79, 0.5], [77, 1], [74, 1],
      [72, 0.5], [72, 0.5], [74, 1], [79, 1], [76, 1], [77, 3]
    ]
  }
];

export function getPreset(id) {
  return PRESETS.find(p => p.id === id) || PRESETS[0];
}

export function getCover(id) {
  return COVERS.find(c => c.id === id) || COVERS[0];
}
