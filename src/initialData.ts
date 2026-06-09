import { Dog, Task, HealthLog, ActivityLog, TeamMember, UserProfile, NotificationSettings } from './types';

// Let's pre-define some dog details
export const INITIAL_DOGS: Dog[] = [
  {
    id: 'dog_1',
    name: '豆豆',
    status: '健康',
    breed: '金毛',
    birthday: '2021-05-20',
    gender: '公',
    weight: 28.5,
    remarks: '非常活泼，喜欢球类运动，对鸡肉过敏。',
    image: '/images/dog_golden.svg',
    isFavorite: true,
    dailyTasks: [],
    healthLogs: [],
    growthPhotos: [
      '/images/dog_shiba.svg',
      '/images/dog_golden.svg'
    ]
  },
  {
    id: 'dog_2',
    name: '贝拉',
    status: '生病',
    breed: '柴犬',
    birthday: '2022-08-10',
    gender: '母',
    weight: 10.2,
    remarks: '性格温顺，近期对花粉有轻微过敏，进餐时需要配合益生菌服用。',
    image: '/images/dog_shiba.svg',
    isFavorite: false,
    dailyTasks: [],
    healthLogs: [],
    growthPhotos: [
      '/images/dog_shiba.svg'
    ]
  },
  {
    id: 'dog_3',
    name: '巧克力',
    status: '已售出',
    breed: '柯基',
    birthday: '2020-03-15',
    gender: '公',
    weight: 12.8,
    remarks: '活泼好动，喜欢贴贴。已被江北陈先生家庭幸福收养，定期返图显示其状态极佳！',
    image: '/images/dog_corgi.svg',
    isFavorite: false,
    dailyTasks: [],
    healthLogs: [],
    growthPhotos: []
  },
  {
    id: 'dog_4',
    name: '大壮',
    status: '健康',
    breed: '拉布拉多',
    birthday: '2019-11-22',
    gender: '公',
    weight: 32.4,
    remarks: '非常温顺和乖巧，已通过基本服从性训练，擅长做看护伴侣。',
    image: '/images/dog_labrador.svg',
    isFavorite: true,
    dailyTasks: [],
    healthLogs: [],
    growthPhotos: []
  },
  {
    id: 'dog_5',
    name: '球球',
    status: '健康',
    breed: '法斗',
    birthday: '2023-01-05',
    gender: '公',
    weight: 11.5,
    remarks: '贪吃好睡，特别爱凑热闹。健康状态极佳，毛发光亮。',
    image: '/images/dog_french_bulldog.svg',
    isFavorite: false,
    dailyTasks: [],
    healthLogs: [],
    growthPhotos: []
  },
  {
    id: 'dog_6',
    name: '皮皮',
    status: '生病',
    breed: '比格犬',
    birthday: '2022-12-01',
    gender: '公',
    weight: 13.5,
    remarks: '精力极其旺盛。目前由于左后腿轻微扭伤正在静养，并每日配合热敷。',
    image: '/images/dog_beagle.svg',
    isFavorite: false,
    dailyTasks: [],
    healthLogs: [],
    growthPhotos: []
  },
  {
    id: 'dog_7',
    name: '大白',
    status: '健康',
    breed: '萨摩耶',
    birthday: '2021-06-18',
    gender: '母',
    weight: 22.0,
    remarks: '标准的微笑天使。喜欢拍照，极其亲人，目前作为展示明星。',
    image: '/images/dog_samoyed.svg',
    isFavorite: true,
    dailyTasks: [],
    healthLogs: [],
    growthPhotos: []
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task_1',
    title: '喂食',
    time: '08:00 AM',
    frequency: '每日',
    isCompleted: false,
    type: 'feed',
    dogId: 'dog_1',
    dogName: '豆豆'
  },
  {
    id: 'task_2',
    title: '换尿布',
    time: '14:00 PM',
    frequency: '临时',
    isCompleted: false,
    type: 'clean',
    dogId: 'dog_2',
    dogName: '贝拉'
  },
  {
    id: 'task_3',
    title: '洗澡',
    time: '周六 10:00',
    frequency: '每周',
    isCompleted: false,
    type: 'care',
    dogId: 'dog_4',
    dogName: '大壮'
  },
  {
    id: 'task_4',
    title: '早投喂',
    time: '07:30',
    remarks: '早餐多加点蛋黄补充营养',
    frequency: '每日',
    isCompleted: false,
    type: 'feed',
    dogId: 'dog_1',
    dogName: '豆豆'
  },
  {
    id: 'task_5',
    title: '猫砂盆清理',
    time: '08:00',
    frequency: '每日',
    isCompleted: true,
    type: 'clean',
    dogId: 'dog_2',
    dogName: '贝拉'
  },
  {
    id: 'task_6',
    title: '户外遛狗',
    time: '15:30',
    frequency: '每日',
    isCompleted: false,
    type: 'exercise',
    dogId: 'dog_1',
    dogName: '豆豆'
  },
  {
    id: 'task_7',
    title: '洗澡美容',
    time: '13:00',
    frequency: '每日',
    isCompleted: true,
    type: 'care',
    dogId: 'dog_7',
    dogName: '大白'
  },
  {
    id: 'task_8',
    title: '常规疫苗接种 (DHPP)',
    time: '10:00 AM',
    frequency: '临时',
    isCompleted: false,
    type: 'care',
    dogId: 'dog_1',
    dogName: '豆豆'
  }
];

export const INITIAL_HEALTH_LOGS: HealthLog[] = [
  {
    id: 'log_1',
    title: '常规五联疫苗接种',
    date: '2023-11-15',
    type: '疫苗记录',
    dogId: 'dog_1',
    dogName: '汪汪',
    dogBreed: 'Golden Retriever',
    details: '完成了年度犬五联疫苗与狂犬疫苗接种。接种后精神状态良好，进食正常。下次加强接种建议在2024年10月底进行。',
    hospital: '康诺专业宠物医院（合作机构）',
    doctor: '主理人 老陈',
    attachments: ['/images/attachment.svg']
  },
  {
    id: 'log_2',
    title: '轻微腹泻调理记录',
    date: '2023-08-22',
    type: '医疗诊断',
    dogId: 'dog_2',
    dogName: '贝拉',
    dogBreed: '柴犬',
    details: '可能由于食物更换或吃草引起。已经配合禁食12小时，并喂食了宠物大宗专用益生菌半袋。备注：需持续观察便便形态。',
    hospital: '居家护理/自助药箱',
    doctor: '助理 丽丽'
  },
  {
    id: 'log_3',
    title: '秋季日常繁育体检',
    date: '2023-10-15',
    type: '常规体检',
    dogId: 'dog_6',
    dogName: '酷栗',
    dogBreed: 'French Bulldog',
    details: '进行了标准多项体核指标、体重、皮毛成色和关节活动度筛查。除扭伤恢复期外各项骨骼发育基本正常。',
    stats: {
      weight: '12.5kg',
      temperature: '38.2°C',
      heartRate: '92bpm',
      healthStatus: '健康'
    }
  },
  {
    id: 'log_4',
    title: '换粮应激肠胃调理',
    date: '2023-09-28',
    type: '医疗诊断',
    dogId: 'dog_1',
    dogName: '豆豆',
    dogBreed: 'Poodle',
    details: '由于由幼犬粮转换成犬粮导致的胃肠应激，已开具活性益生菌和肠胃处方湿粮进行过渡。观察48小时，未见便血。',
    attachments: ['/images/attachment.svg'],
    tags: ['补充剂：益生菌', '饮食建议：成犬温水泡粮']
  }
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'act_1',
    operator: '系统',
    action: '自动完成了每日数据备份。',
    time: '10分钟前',
    type: 'system'
  },
  {
    id: 'act_2',
    operator: '哈利',
    action: '被客户 陈先生 成功认养并办理交接。',
    time: '45分钟前',
    statusTag: '交易成功',
    type: 'adopt'
  },
  {
    id: 'act_3',
    operator: '李雷',
    action: '添加了 2 只新的萨摩耶幼犬进入待选系统。',
    time: '2小时前',
    type: 'add_dog'
  }
];

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: 'm_1',
    name: '王小华',
    email: 'wang.xh@pawmanager.com',
    role: '高级宠物护理员',
    status: '在线',
    avatar: '/images/avatar_wang.svg'
  },
  {
    id: 'm_2',
    name: '张大强',
    email: 'zhang.dq@pawmanager.com',
    role: '销售与寄养管家',
    status: '离线',
    avatar: '/images/avatar_zhang.svg'
  }
];

export const DEFAULT_PROFILE: UserProfile = {
  name: '老陈（主理人）',
  phone: '13888888888',
  email: 'chen.owner@pawmanager.com',
  avatar: '/images/avatar_chen.svg',
  role: '超级管理员 / 资深繁育师'
};

export const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  wechat: true,
  sms: false,
  popup: true
};
