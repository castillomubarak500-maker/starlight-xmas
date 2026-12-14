// Starlight Letter · Cinema-Grade Themes, Presets, Blind-Box Fortunes, Songs & Cover Registry
// 100% Original Configuration (MIT)
export const PRESETS = [
  {
    id: 'silver-snow',
    name: '银蓝落雪',
    en: 'Silver Snow',
    swatch: ['#04060b', '#c6e0f8', '#f6fbff'],
    bgTop: '#020306',
    bgBottom: '#070e18',
    hazeColor: '#4e6886',
    hazeOpacity: 0.26,
    deepCoreColor: '#365880',
    bodyColor: '#cde4fb',
    accentColor: '#f5fbff',
    lightColor: '#ffffff',
    ribbonColor: '#dff0ff',
    topperColor: '#eaf6ff',
    groundColor: '#b8d3ec',
    snowColor: '#eef5fc',
    baubleColors: ['#b81d2c', '#d8a846'],
    auroraOpacity: 0.0,
    topper: 'star',
    shape: 'classic',
    ornaments: 52,
    pointSize: 96,
    brightness: 108,
    glow: 62,
    ribbon: true,
    ribbonWidth: 100,
    ribbonLoops: 5.8,
    ribbonGlow: 96,
    topperSize: 96,
    topperGlow: 95,
    speed: 100,
    rotate: true
  },
  {
    id: 'pink-gold',
    name: '粉金星光',
    en: 'Pink Gold',
    swatch: ['#0c050d', '#f4acc8', '#ffe4b0'],
    bgTop: '#050207',
    bgBottom: '#160916',
    hazeColor: '#7a4264',
    hazeOpacity: 0.28,
    deepCoreColor: '#703252',
    bodyColor: '#f5b0cd',
    accentColor: '#ffe6b8',
    lightColor: '#fff9ec',
    ribbonColor: '#ffe0aa',
    topperColor: '#ffe8bc',
    groundColor: '#e4a4c0',
    snowColor: '#fff0f6',
    baubleColors: ['#e4b45c', '#e66c96'],
    auroraOpacity: 0.08,
    topper: 'heart',
    shape: 'classic',
    ornaments: 56,
    pointSize: 86,
    brightness: 104,
    glow: 58,
    ribbon: true,
    ribbonWidth: 88,
    ribbonLoops: 5.5,
    ribbonGlow: 92,
    topperSize: 92,
    topperGlow: 92,
    speed: 100,
    rotate: true
  },
  {
    id: 'aurora-pine',
    name: '极光松林',
    en: 'Aurora Pine',
    swatch: ['#030d10', '#58dfc0', '#ffe09c'],
    bgTop: '#02060a',
    bgBottom: '#06181e',
    hazeColor: '#246664',
    hazeOpacity: 0.24,
    deepCoreColor: '#194e4c',
    bodyColor: '#7be8cb',
    accentColor: '#ffe8a8',
    lightColor: '#ecfff9',
    ribbonColor: '#ffe4a2',
    topperColor: '#ffefc2',
    groundColor: '#72c8b8',
    snowColor: '#e8fffa',
    baubleColors: ['#e5b654', '#c92e42'],
    auroraOpacity: 0.64,
    topper: 'star',
    shape: 'fir',
    ornaments: 52,
    pointSize: 84,
    brightness: 102,
    glow: 56,
    ribbon: true,
    ribbonWidth: 84,
    ribbonLoops: 5.4,
    ribbonGlow: 88,
    topperSize: 90,
    topperGlow: 90,
    speed: 100,
    rotate: true
  },
  {
    id: 'hearth-crimson',
    name: '暖炉红金',
    en: 'Hearth Gold',
    swatch: ['#100406', '#e8b65e', '#c62c38'],
    bgTop: '#070203',
    bgBottom: '#1c080a',
    hazeColor: '#7a3428',
    hazeOpacity: 0.25,
    deepCoreColor: '#5c281c',
    bodyColor: '#dfaf5e',
    accentColor: '#fff2cc',
    lightColor: '#fff8e2',
    ribbonColor: '#ffd480',
    topperColor: '#ffeab0',
    groundColor: '#d29c56',
    snowColor: '#fff5e4',
    baubleColors: ['#c21f2e', '#ebc064'],
    auroraOpacity: 0.0,
    topper: 'star',
    shape: 'fir',
    ornaments: 54,
    pointSize: 84,
    brightness: 104,
    glow: 56,
    ribbon: true,
    ribbonWidth: 86,
    ribbonLoops: 5.6,
    ribbonGlow: 90,
    topperSize: 90,
    topperGlow: 90,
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
    matColor: '#141f32',
    foilColor: '#ebd09a',
    accent: '#9cc4ec',
    snowTint: '#edf6ff'
  },
  {
    id: 'aurora-forest',
    name: '极光雪林',
    en: 'Aurora Forest',
    file: 'assets/covers/aurora-forest.webp',
    paperBg: '#f5f1e8',
    matColor: '#0e2222',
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
    matColor: '#301016',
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
    matColor: '#111e32',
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
  { id: 'w-1', text: '愿平安喜乐，万事顺遂', author: '星光邮差', color: '#ffe8b4' },
  { id: 'w-2', text: '今年冬天也要一起看初雪', author: '冬日来信', color: '#d4ecff' },
  { id: 'w-3', text: '所有奔赴山海的梦想都发光', author: '守星人', color: '#ffd4e4' }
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
