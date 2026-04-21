export type ExhibitVariant = 'garen' | 'kindred' | 'diana' | 'wuying';

export type HeroExhibit = {
  id: string;
  name: string;
  title: string;
  role: string;
  keywords: string[];
  description: string;
  quote: string;
  image: string;
  themeColor: string;
  lightColor: string;
  position: [number, number, number];
  variant: ExhibitVariant;
  modelPath?: string;
  modelRotationY?: number;
  modelOffsetX?: number;
  modelOffsetZ?: number;
  modelHeight?: number;
  animationClip?: string;
};

export const heroData: HeroExhibit[] = [
  {
    id: 'kindred',
    name: '千珏',
    title: 'DRX 主题雕塑',
    role: '打野',
    keywords: ['灵体', '双生', '面具', '追猎', '空灵'],
    description: '后排左侧展台，采用本地千珏 glb 模型，整体氛围偏冷白与浅蓝，强调灵体感和神秘追猎气质。',
    quote: '“所有人，最终都会遇见我们。”',
    image: '/images/kindred.jpg',
    themeColor: '#d9f3ff',
    lightColor: '#8fe8ff',
    position: [3.4, 0, -4.8],
    variant: 'kindred',
    modelPath: '/models/kindred.glb',
    modelRotationY: 0,
    modelOffsetX: 0,
    modelOffsetZ: 0,
    modelHeight: 3.7,
    animationClip: 'Idle_Loop',
  },
  {
    id: 'diana',
    name: '黛安娜',
    title: '女帝',
    role: '战士 / 法师',
    keywords: ['月辉', '权柄', '冷艳', '弯月', '高贵'],
    description: '后排右侧展台，采用女帝黛安娜 glb 模型，通过冷白金色聚光营造月相与权柄感。',
    quote: '“月光会照亮真正的道路。”',
    image: '/images/diana.jpg',
    themeColor: '#e7e2ff',
    lightColor: '#c7bbff',
    position: [-3.4, 0, -4.8],
    variant: 'diana',
    modelPath: '/models/diana.glb',
    modelRotationY: 0,
    modelOffsetX: 0,
    modelOffsetZ: 0,
    modelHeight: 3.9,
    animationClip: 'Idle1',
  },
  {
    id: 'garen',
    name: '盖伦',
    title: '企鹅 盖伦',
    role: '战士 / 坦克',
    keywords: ['德玛西亚', '巨剑', '荣耀', '先锋', '守护'],
    description: '前排左侧展台，采用企鹅盖伦 glb 模型。该素材存在最佳展示角度，因此保留其可完整显示的方向来表现造型。',
    quote: '“人在塔在。”',
    image: '/images/garen.jpg',
    themeColor: '#c9d9f2',
    lightColor: '#9fc8ff',
    position: [6.5, 0, 5.6],
    variant: 'garen',
    modelPath: '/models/garen.glb',
    modelRotationY: 0,
    modelOffsetX: 0.56,
    modelOffsetZ: -0.2,
    modelHeight: 4.8,
    animationClip: 'Idle1_Base',
  },
  {
    id: 'wuying',
    name: '无影',
    title: '玉剑传说',
    role: '刺客 / 战士',
    keywords: ['玉剑', '流光', '锋锐', '迅捷', '仙侠'],
    description: '前排右侧展台，采用玉剑传说无影 glb 模型，整体偏冷青与银白，强调仙侠剑意和轻灵速度感。',
    quote: '“剑光所至，身影已逝。”',
    image: '/images/wuying.jpg',
    themeColor: '#d5f0ef',
    lightColor: '#94e2da',
    position: [-6.5, 0, 5.6],
    variant: 'wuying',
    modelPath: '/models/wuying.glb',
    modelRotationY: 0,
    modelOffsetX: 0,
    modelOffsetZ: 0,
    modelHeight: 3.9,
    animationClip: 'Idle1',
  },
];
