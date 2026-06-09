import React, { useState } from 'react';
import { 
  CheckSquare, 
  Clock, 
  Sun, 
  CloudSun, 
  Moon, 
  Award, 
  CheckCircle2, 
  Calendar,
  AlertCircle,
  Plus
} from 'lucide-react';
import { Task } from '../types';

interface TasksOverviewViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

export default function TasksOverviewView({ tasks, setTasks }: TasksOverviewViewProps) {
  const [selectedDay, setSelectedDay] = useState<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'>('Thu');

  const daysOfWeek: { label: string; key: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'; date: string; isToday?: boolean }[] = [
    { label: '周一', key: 'Mon', date: '6-8' },
    { label: '周二', key: 'Tue', date: '6-9' },
    { label: '周三', key: 'Wed', date: '6-10' },
    { label: '周四', key: 'Thu', date: '6-11', isToday: true },
    { label: '周五', key: 'Fri', date: '6-12' },
    { label: '周六', key: 'Sat', date: '6-13' },
    { label: '周日', key: 'Sun', date: '6-14' },
  ];

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.isCompleted).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Group tasks into Morning, Afternoon, Evening
  const getPeriod = (timeStr: string): 'morning' | 'afternoon' | 'evening' => {
    const cleanTime = timeStr.toLowerCase();
    
    // Check for explicit markers
    if (cleanTime.includes('am')) return 'morning';
    if (cleanTime.includes('pm')) {
      const hourPart = parseInt(cleanTime.replace(/[^\d]/g, '')) || 12;
      return hourPart >= 6 && hourPart !== 12 ? 'evening' : 'afternoon';
    }

    // Try parsing standard HH:MM
    const match = cleanTime.match(/(\d{1,2}):(\d{2})/);
    if (match) {
      const hour = parseInt(match[1]);
      if (hour < 12) return 'morning';
      if (hour < 18) return 'afternoon';
      return 'evening';
    }

    return 'morning'; // fallback
  };

  const morningTasks = tasks.filter(t => getPeriod(t.time) === 'morning');
  const afternoonTasks = tasks.filter(t => getPeriod(t.time) === 'afternoon');
  const eveningTasks = tasks.filter(t => getPeriod(t.time) === 'evening');

  const handleToggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  return (
    <div className="space-y-8 select-none animate-fade-in pb-12">
      {/* Header section with horizontal Calendar timeline */}
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-[#161d1b]">日常任务流概览</h1>
          <p className="text-sm text-[#3c4a46] mt-1 opacity-90">规划每日喂食、洗澡美容、户外遛狗与日常补钙保健安排等。</p>
        </div>

        {/* Horizontal Calendar view */}
        <div className="bg-white p-4.5 rounded-2xl card-shadow border border-[#bacac5]/15 flex justify-between items-center overflow-x-auto no-scrollbar gap-4">
          <div className="flex gap-2.5 flex-grow justify-around">
            {daysOfWeek.map((day) => (
              <button
                key={day.key}
                onClick={() => setSelectedDay(day.key)}
                className={`py-3 px-4.5 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer min-w-[70px] ${
                  selectedDay === day.key
                    ? 'bg-[#2dd4bf] text-[#00574d] font-bold shadow-md transform scale-103'
                    : 'text-[#3c4a46] hover:bg-[#eef5f2]'
                }`}
              >
                <span className="text-[10px] tracking-wider uppercase opacity-85 font-semibold">{day.label}</span>
                <span className="text-base font-headline font-semibold mt-1">{day.date}</span>
                {day.isToday && (
                  <span className={`w-1.5 h-1.5 rounded-full mt-1 ${selectedDay === day.key ? 'bg-[#00574d]' : 'bg-[#2dd4bf]'}`}></span>
                )}
              </button>
            ))}
          </div>
          <div className="shrink-0 border-l border-[#bacac5]/20 pl-4 flex items-center gap-2 text-xs font-bold text-[#006b5f] bg-[#eef5f2]/60 hover:bg-[#eef5f2] py-3.5 px-4 rounded-xl cursor-not-allowed">
            <Calendar className="w-4 h-4" />
            <span>选定日期排程</span>
          </div>
        </div>
      </section>

      {/* Main timeline grids container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Tasks Timeline Columns (8 columns) */}
        <div className="lg:col-span-8 space-y-6">
          <h3 className="text-lg font-headline font-bold text-[#161d1b] px-0.5">今天任务时间轴 (分流段)</h3>
          
          {/* Section: Morning */}
          <div className="bg-white p-5 rounded-2xl card-shadow border border-[#bacac5]/10 space-y-4">
            <div className="flex items-center gap-2 pb-1 border-b border-b-gray-100">
              <Sun className="w-5 h-5 text-amber-500" />
              <h4 className="text-sm font-bold text-[#161d1b]">早盘常规任务流 (06:00 - 12:00)</h4>
              <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200/50 px-2 py-0.5 rounded-full font-bold ml-auto">
                {morningTasks.filter(t => t.isCompleted).length}/{morningTasks.length} 完成
              </span>
            </div>

            <div className="divide-y divide-[#bacac5]/15">
              {morningTasks.map(task => (
                <div 
                  key={task.id} 
                  className="py-3.5 flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={task.isCompleted}
                      onChange={() => handleToggleTask(task.id)}
                      className="mt-1 w-4.5 h-4.5 rounded text-[#006b5f] focus:ring-[#006b5f] border-gray-300 cursor-pointer"
                    />
                    <div>
                      <h5 className={`font-semibold text-sm text-[#161d1b] ${task.isCompleted ? 'line-through opacity-50' : ''}`}>
                        {task.dogName} • {task.title}
                      </h5>
                      <p className="text-xs text-[#3c4a46] opacity-75 flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>安排时间: {task.time}</span>
                        {task.remarks && (
                          <span className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                            注：{task.remarks}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                    task.type === 'feed'
                      ? 'bg-[#eef5f2] text-[#006b5f] border-[#2dd4bf]/20'
                      : task.type === 'clean'
                      ? 'bg-[#ffac5a]/10 text-[#8d4f00] border-[#ffac5a]/20'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200/50'
                  }`}>
                    {task.type === 'feed' ? '喂饲' : task.type === 'clean' ? '卫生大扫除' : '专看医疗护理'}
                  </span>
                </div>
              ))}
              {morningTasks.length === 0 && (
                <p className="text-xs text-[#3c4a46]/70 italic pt-4">早盘期间未规划日常任务</p>
              )}
            </div>
          </div>

          {/* Section: Afternoon */}
          <div className="bg-white p-5 rounded-2xl card-shadow border border-[#bacac5]/10 space-y-4">
            <div className="flex items-center gap-2 pb-1 border-b border-b-gray-100">
              <CloudSun className="w-5 h-5 text-sky-500" />
              <h4 className="text-sm font-bold text-[#161d1b]">中盘下午任务流 (12:00 - 18:00)</h4>
              <span className="text-[10px] bg-sky-50 text-sky-700 border border-sky-250 px-2 py-0.5 rounded-full font-bold ml-auto">
                {afternoonTasks.filter(t => t.isCompleted).length}/{afternoonTasks.length} 完成
              </span>
            </div>

            <div className="divide-y divide-[#bacac5]/15">
              {afternoonTasks.map(task => (
                <div 
                  key={task.id} 
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <input
                      type="checkbox"
                      checked={task.isCompleted}
                      onChange={() => handleToggleTask(task.id)}
                      className="mt-1 w-4.5 h-4.5 rounded text-[#006b5f] focus:ring-[#006b5f] border-gray-300 cursor-pointer"
                    />
                    <div>
                      <h5 className={`font-semibold text-sm text-[#161d1b] ${task.isCompleted ? 'line-through opacity-50' : ''}`}>
                        {task.dogName} • {task.title}
                      </h5>
                      <p className="text-xs text-[#3c4a46] opacity-75 flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>安排时间: {task.time}</span>
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                    task.type === 'clean'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}>
                    {task.type === 'clean' ? '卫生大扫除' : '专属日常遛弯'}
                  </span>
                </div>
              ))}
              {afternoonTasks.length === 0 && (
                <p className="text-xs text-[#3c4a46]/70 italic pt-4">中盘下午期间未规划常规任务</p>
              )}
            </div>
          </div>

          {/* Section: Evening */}
          <div className="bg-white p-5 rounded-2xl card-shadow border border-[#bacac5]/10 space-y-4">
            <div className="flex items-center gap-2 pb-1 border-b border-b-gray-100">
              <Moon className="w-5 h-5 text-indigo-500" />
              <h4 className="text-sm font-bold text-[#161d1b]">晚盘夜间静休看护 (18:00 - 24:00)</h4>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200/55 px-2 py-0.5 rounded-full font-bold ml-auto">
                {eveningTasks.filter(t => t.isCompleted).length}/{eveningTasks.length} 完成
              </span>
            </div>

            <div className="divide-y divide-[#bacac5]/15">
              {eveningTasks.map(task => (
                <div 
                  key={task.id} 
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <input
                      type="checkbox"
                      checked={task.isCompleted}
                      onChange={() => handleToggleTask(task.id)}
                      className="mt-1 w-4.5 h-4.5 rounded text-[#006b5f] focus:ring-[#006b5f] border-gray-300 cursor-pointer"
                    />
                    <div>
                      <h5 className={`font-semibold text-sm text-[#161d1b] ${task.isCompleted ? 'line-through opacity-50' : ''}`}>
                        {task.dogName} • {task.title}
                      </h5>
                      <p className="text-xs text-[#3c4a46] opacity-75 flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>安排时间: {task.time}</span>
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-[#eef5f2] text-[#006b5f] border border-[#2dd4bf]/20">
                    晚上给药喂水
                  </span>
                </div>
              ))}
              {eveningTasks.length === 0 && (
                <p className="text-xs text-center text-[#3c4a46]/60 p-4 bg-gray-50/50 rounded-xl border border-dashed border-[#bacac5]/20">
                  晚盘夜间暂定静音无侵入照料，给狗狗创造宁静的睡眠环境 💤
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Process Circle chart (4 columns) */}
        <div className="lg:col-span-4 space-y-6">
          <h3 className="text-lg font-headline font-bold text-[#161d1b] px-0.5">打理打卡执行进度</h3>

          {/* Performance tracker */}
          <div className="bg-white p-5 rounded-2xl card-shadow border border-[#bacac5]/15 space-y-4">
            <h4 className="text-sm font-bold text-[#161d1b]">今日打理总进度指标</h4>
            
            <div className="flex flex-col items-center justify-center py-4">
              <div className="relative w-28 h-28 flex items-center justify-center">
                
                {/* SVG circular progress wheel */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="56"
                    cy="56"
                    r="46"
                    className="stroke-[#eef5f2] stroke-[8px] fill-none"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r="46"
                    className="stroke-[#006b5f] stroke-[8.5px] fill-none transition-all duration-500"
                    strokeDasharray={289}
                    strokeDashoffset={289 - (289 * progressPercent) / 100}
                    strokeLinecap="round"
                  />
                </svg>

                <div className="absolute text-center">
                  <span className="text-2xl font-headline font-extrabold text-[#161d1b]">{progressPercent}%</span>
                  <p className="text-[9px] text-[#3c4a46] font-bold mt-0.5">已成{completedTasks}/{totalTasks}项</p>
                </div>
              </div>
            </div>

            <div className="bg-[#eef5f2]/60 p-3 rounded-xl border border-[#2dd4bf]/20 flex gap-2.5 items-start">
              <Award className="w-5 h-5 text-[#006b5f] shrink-0 mt-0.5" />
              <div className="text-xs text-[#3c4a46] leading-relaxed">
                <strong>日常养护进展：</strong>
                {progressPercent === 100 
                  ? '太棒了！今天你完成了狗狗的全部日常清理、营养喂食和打理！' 
                  : '继续加油！按计划逐步清理和投喂，保障爱犬们生活在最干净舒适的温床中。'}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
