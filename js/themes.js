(() => {
  'use strict';
  const S = (window.Starlight = window.Starlight || {});

  // 4 original cinematic winter atmosphere themes
  S.THEMES = {
    aurora: {
      id: 'aurora',
      name: '极光雪夜',
      badge: 'AURORA NIGHT',
      sky: ['#04091a', '#0a1c36', '#112a46'],
      aurora: ['rgba(74, 243, 198, 0.34)', 'rgba(104, 186, 255, 0.28)', 'rgba(167, 139, 250, 0.22)'],
      leaf: ['#7ef9d4', '#b9f3ff', '#ffe98a', '#ffffff'],
      ribbon: '#9ee8ff',
      ribbonGlow: '#5ce6d0',
      star: '#fff4b8',
      starGlow: '#7ef9d4',
      accent: '#7ef9d4',
      accentSoft: 'rgba(126, 249, 212, 0.20)',
      ground: 'rgba(126, 249, 212, 0.22)',
      fireworks: ['#7ef9d4', '#ffd86b', '#8cc8ff', '#ff9ad5', '#ffffff'],
      cardBg: ['#09172e', '#143252', '#1d4a64']
    },
    hearth: {
      id: 'hearth',
      name: '暖炉红金',
      badge: 'WARM HEARTH',
      sky: ['#16080c', '#2b1018', '#3c1b20'],
      aurora: ['rgba(255, 168, 76, 0.28)', 'rgba(235, 76, 84, 0.24)', 'rgba(255, 224, 138, 0.20)'],
      leaf: ['#ffe07d', '#ffb86b', '#ff7b7b', '#fff8e1'],
      ribbon: '#ffd46b',
      ribbonGlow: '#ff9642',
      star: '#fff3ba',
      starGlow: '#ffb84d',
      accent: '#ffd46b',
      accentSoft: 'rgba(255, 212, 107, 0.22)',
      ground: 'rgba(255, 192, 102, 0.24)',
      fireworks: ['#ffd86b', '#ff6b6b', '#ffad5c', '#fff4c8', '#ff9ec2'],
      cardBg: ['#240c14', '#4a1b24', '#692a2c']
    },
    sakura: {
      id: 'sakura',
      name: '粉雪梦境',
      badge: 'ROSE SNOW',
      sky: ['#12091f', '#24133a', '#3a1d4f'],
      aurora: ['rgba(255, 148, 206, 0.30)', 'rgba(196, 152, 255, 0.26)', 'rgba(255, 216, 150, 0.20)'],
      leaf: ['#ffb8dc', '#ffd9ec', '#ffe79c', '#fff6fb'],
      ribbon: '#ffc2e2',
      ribbonGlow: '#ff8cc8',
      star: '#fff2cc',
      starGlow: '#ff9ed4',
      accent: '#ffb8dc',
      accentSoft: 'rgba(255, 184, 220, 0.22)',
      ground: 'rgba(255, 178, 220, 0.24)',
      fireworks: ['#ff9ed4', '#ffe484', '#c9a6ff', '#ffffff', '#8ce8ff'],
      cardBg: ['#1f1033', '#3b1e54', '#5c2d6e']
    },
    pine: {
      id: 'pine',
      name: '星空松林',
      badge: 'PINE FOREST',
      sky: ['#051314', '#0b2626', '#163c38'],
      aurora: ['rgba(128, 238, 174, 0.28)', 'rgba(255, 218, 122, 0.22)', 'rgba(116, 216, 216, 0.22)'],
      leaf: ['#8ef0b2', '#ccf7c8', '#ffe37a', '#fffbe8'],
      ribbon: '#ffe28a',
      ribbonGlow: '#ffd15c',
      star: '#fff7c2',
      starGlow: '#ffe066',
      accent: '#ffe28a',
      accentSoft: 'rgba(255, 226, 138, 0.22)',
      ground: 'rgba(142, 240, 178, 0.20)',
      fireworks: ['#ffe28a', '#8ef0b2', '#ff7c7c', '#ffffff', '#94e4ff'],
      cardBg: ['#0b2220', '#163d36', '#23594a']
    }
  };

  S.THEME_ORDER = ['aurora', 'hearth', 'sakura', 'pine'];

  // 20 original Christmas blind-box fortune slips
  S.FORTUNES = [
    { rank: 'SSR 极光限定', title: '雪夜头等好运签', text: '所有没说出口的心愿，都会在这个冬天悄悄发芽，以最温柔的方式奔向你。', lucky: '热可可 · 金色星灯', color: '#7ef9d4' },
    { rank: 'SSR 极光限定', title: '暴富又开心签', text: '新岁钱包鼓鼓、日程松松，想见的人一约就到，想做的事一做就成。', lucky: '暖金铃铛 · 姜饼人', color: '#ffd86b' },
    { rank: 'SSR 极光限定', title: '浪漫降临签', text: '今年圣诞树最亮的那颗星落在你头顶，有人正悄悄把你放进明年的计划里。', lucky: '火漆信封 · 红围巾', color: '#ff9ed4' },
    { rank: 'SR 暖冬奇遇', title: '逢考必过上上签', text: '灵感像今夜的雪花一样源源不断，DDL 轻松通关，好消息接二连三。', lucky: '热红酒 · 肉桂卷', color: '#9ee8ff' },
    { rank: 'SR 暖冬奇遇', title: '顺风顺水签', text: '绕过的弯路都在为好风景铺垫，接下来只管大步向前，风雪为你让路。', lucky: '松果挂件 · 羊绒袜', color: '#a8f0c6' },
    { rank: 'SR 暖冬奇遇', title: '干饭不胖签', text: '火锅烤肉小蛋糕通通安排，快乐加满，热量自动清零，健康又轻盈。', lucky: '草莓奶油蛋糕', color: '#ffb8a2' },
    { rank: 'SR 暖冬奇遇', title: '睡个好觉签', text: '告别内耗和凌晨三点的胡思乱想，今夜好梦连连，醒来满血复活。', lucky: '雪松香薰 · 暖光灯', color: '#c7b8ff' },
    { rank: 'SR 暖冬奇遇', title: '贵人相助签', text: '卡壳的难题很快会迎来意想不到的转机，身边正藏着愿意拉你一把的好人。', lucky: '银蓝雪花徽章', color: '#8ad8ff' },
    { rank: 'R 冬日小确幸', title: '偶遇惊喜签', text: '这周会收到一份计划之外的小礼物或一句让人嘴角上扬的夸奖。', lucky: '烤红薯 · 焦糖布丁', color: '#ffe082' },
    { rank: 'R 冬日小确幸', title: '满格电量签', text: '无论天气多冷，你自带小太阳体质，照亮自己也温暖刚好路过的人。', lucky: '热拿铁 · 绒毛手套', color: '#ffad7a' },
    { rank: 'R 冬日小确幸', title: '心软有光签', text: '保持一点可爱与倔强，世界虽然喧闹，但总会偏爱认真生活的人。', lucky: '水晶雪球 · 星愿纸', color: '#b8e8ff' },
    { rank: 'R 冬日小确幸', title: '旧友重逢签', text: '很快会和许久未见的老朋友重新聊到停不下来，仿佛时光从未走远。', lucky: '手写明信片', color: '#ffd0e6' },
    { rank: 'SR 暖冬奇遇', title: '灵感大爆发签', text: '下一个绝妙点子就在散步或发呆时跳出来，记得立刻记在手机里！', lucky: '流星雨 · 钢笔', color: '#80f5d8' },
    { rank: 'R 冬日小确幸', title: '平安喜乐签', text: '不求事事轰轰烈烈，但愿岁岁平平安安，家人安康，灯火可亲。', lucky: '平安果 · 圣诞花环', color: '#ff8d8d' },
    { rank: 'SSR 极光限定', title: '星河偏爱签', text: '你已经走过最难的那段坡路，接下来是下坡看极光、一路满星辰。', lucky: '北极星吊坠', color: '#a5f3fc' },
    { rank: 'R 冬日小确幸', title: '说走就走签', text: '即将解锁一趟让人彻底放松的小旅行，拍出今年最满意的一张照片。', lucky: '胶片相机 · 车票', color: '#fde68a' }
  ];

  // Default seeded wishes hanging on the tree so first-time visitors can click them immediately
  S.DEFAULT_WISHES = [
    { text: '愿今年冬天所有遗憾都化作来年惊喜', author: '星光邮差' },
    { text: '平安喜乐，暴富不秃，天天开心！', author: '冬日守护者' },
    { text: '想和你一起看漫天烟花与第一场雪', author: '匿名心愿' }
  ];

  // 3 classic public-domain Christmas melodies (note MIDI / 0=rest, beats, bass MIDI)
  S.SONGS = [
    {
      id: 'jingle',
      name: '铃儿响叮当',
      bpm: 138,
      notes: [
        [76, 1, 60], [76, 1, 0], [76, 2, 64],
        [76, 1, 60], [76, 1, 0], [76, 2, 64],
        [76, 1, 60], [79, 1, 64], [72, 1.5, 67], [74, 0.5, 0], [76, 4, 60],
        [77, 1, 65], [77, 1, 0], [77, 1.5, 69], [77, 0.5, 0],
        [77, 1, 65], [76, 1, 64], [76, 1, 60], [76, 0.5, 0], [76, 0.5, 0],
        [76, 1, 62], [74, 1, 67], [74, 1, 62], [76, 1, 67], [74, 2, 67], [79, 2, 67],
        [76, 1, 60], [76, 1, 0], [76, 2, 64],
        [76, 1, 60], [76, 1, 0], [76, 2, 64],
        [76, 1, 60], [79, 1, 64], [72, 1.5, 67], [74, 0.5, 0], [76, 4, 60],
        [77, 1, 65], [77, 1, 0], [77, 1.5, 69], [77, 0.5, 0],
        [77, 1, 65], [76, 1, 64], [76, 1, 60], [76, 0.5, 0], [76, 0.5, 0],
        [79, 1, 67], [79, 1, 62], [77, 1, 67], [74, 1, 62], [72, 4, 60]
      ]
    },
    {
      id: 'silent',
      name: '平安夜',
      bpm: 92,
      notes: [
        [79, 1.5, 60], [81, 0.5, 64], [79, 1, 67], [76, 3, 60],
        [79, 1.5, 60], [81, 0.5, 64], [79, 1, 67], [76, 3, 60],
        [86, 2, 67], [86, 1, 62], [83, 3, 67],
        [84, 2, 60], [84, 1, 64], [79, 3, 60],
        [81, 2, 65], [81, 1, 69], [84, 1.5, 65], [83, 0.5, 0], [81, 1, 69],
        [79, 1.5, 60], [81, 0.5, 64], [79, 1, 67], [76, 3, 60],
        [86, 2, 67], [86, 1, 62], [89, 1.5, 67], [86, 0.5, 0], [83, 1, 62],
        [84, 3, 60], [88, 3, 64],
        [84, 1.5, 60], [79, 0.5, 64], [76, 1, 67], [79, 1.5, 67], [77, 0.5, 62], [74, 1, 67],
        [72, 6, 60]
      ]
    },
    {
      id: 'merry',
      name: '祝你圣诞快乐',
      bpm: 132,
      notes: [
        [74, 1, 62],
        [79, 1, 67], [79, 0.5, 0], [81, 0.5, 0], [79, 0.5, 62], [78, 0.5, 0],
        [76, 1, 64], [76, 1, 0], [76, 1, 60],
        [81, 1, 69], [81, 0.5, 0], [83, 0.5, 0], [81, 0.5, 64], [79, 0.5, 0],
        [78, 1, 62], [74, 1, 0], [74, 1, 62],
        [83, 1, 67], [83, 0.5, 0], [84, 0.5, 0], [83, 0.5, 67], [81, 0.5, 0],
        [79, 1, 60], [76, 1, 64], [74, 0.5, 62], [74, 0.5, 0],
        [76, 1, 60], [81, 1, 62], [78, 1, 66], [79, 2, 67], [74, 1, 62],
        [79, 1, 67], [79, 1, 62], [79, 1, 67], [78, 2, 66], [78, 1, 62],
        [79, 1, 64], [78, 1, 66], [76, 1, 64], [74, 2, 62], [81, 1, 69],
        [83, 1, 67], [81, 1, 66], [79, 1, 64], [86, 1, 62], [74, 1, 62], [74, 0.5, 62], [74, 0.5, 0],
        [76, 1, 60], [81, 1, 62], [78, 1, 66], [79, 3, 67]
      ]
    }
  ];

  S.DEFAULT_STATE = {
    theme: 'aurora',
    song: 'jingle',
    title: '星光圣诞 · 冬日来信',
    recipient: '',
    sender: '星光邮差',
    message: '愿漫天星光与今夜的雪，\n落成你新一年的好运与温柔。\n圣诞快乐！',
    date: '2026-12-25',
    wishes: S.DEFAULT_WISHES.slice()
  };
})();
