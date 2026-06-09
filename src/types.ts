export interface Task {
  id: string;
  title: string;
  time: string;
  frequency: '每日' | '每周' | '临时';
  remarks?: string;
  isCompleted: boolean;
  type: 'feed' | 'clean' | 'care' | 'exercise' | 'other';
  dogId: string;
  dogName: string;
}

export interface HealthLog {
  id: string;
  title: string;
  date: string;
  type: '疫苗记录' | '常规体检' | '医疗诊断';
  dogId: string;
  dogName: string;
  dogBreed: string;
  details: string;
  hospital?: string;
  doctor?: string;
  stats?: {
    weight?: string;
    temperature?: string;
    heartRate?: string;
    healthStatus?: '健康' | '生病' | '已售出' | '观察中' | string;
  };
  attachments?: string[];
  tags?: string[];
}

export interface Dog {
  id: string;
  name: string;
  status: '健康' | '生病' | '已售出';
  breed: string;
  birthday: string;
  gender: '公' | '母';
  weight: number;
  remarks: string;
  image: string;
  isFavorite: boolean;
  dailyTasks: Task[];
  healthLogs: HealthLog[];
  growthPhotos: string[];
}

export interface ActivityLog {
  id: string;
  operator: string;
  action: string;
  time: string; // duration ago, e.g., '10分钟前'
  statusTag?: string;
  type: 'system' | 'adopt' | 'add_dog';
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  avatar: string;
  role: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: '在线' | '离线';
  avatar: string;
}

export interface NotificationSettings {
  wechat: boolean;
  sms: boolean;
  popup: boolean;
}
