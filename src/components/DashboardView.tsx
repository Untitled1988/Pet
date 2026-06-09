import React, { useState } from 'react';
import { 
  Users, 
  Calendar, 
  AlertTriangle, 
  TrendingUp, 
  ExternalLink, 
  ChevronRight, 
  CheckCircle, 
  Smartphone,
  Hospital,
  Activity,
  History,
  CheckSquare,
  Clock,
  Heart,
  UserCheck
} from 'lucide-react';
import { Dog, Task, ActivityLog, UserProfile } from '../types';

interface DashboardViewProps {
  dogs: Dog[];
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  activityLogs: ActivityLog[];
  user: UserProfile;
  setActiveView: (view: 'dashboard' | 'dogs' | 'tasks' | 'health' | 'settings') => void;
  setSelectedDogId: (id: string | null) => void;
}

export default function DashboardView({ 
  dogs, 
  tasks, 
  setTasks, 
  activityLogs, 
  user, 
  setActiveView,
  setSelectedDogId 
}: DashboardViewProps) {
  const [showAiBriefModal, setShowAiBriefModal] = useState(false);
  const [aiBriefingText, setAiBriefingText] = useState('');
  const [isAiBriefLoading, setIsAiBriefLoading] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);

  // Stats calculation
  const totalPets = dogs.length;
  const activePets = dogs.filter(d => d.status === '健康').length;
  const sickPets = dogs.filter(d => d.status === '生病').length;
  const soldPets = dogs.filter(d => d.status === '已售出').length;

  const todayTasks = tasks;
  const completedTasksCount = todayTasks.filter(t => t.isCompleted).length;
  const totalTasksCount = todayTasks.length;
  const completedPercentage = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  // Toggle checklist tasks
  const handleToggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, isCompleted: !t.isCompleted };
      }
      return t;
    }));
  };

  // Recently added dogs list (limit 4)
  const recentDogs = dogs.slice(0, 4);

  // Fetch quick operational AI briefing
  const fetchAiBriefing = async () => {
    setShowAiBriefModal(true);
    setIsAiBriefLoading(true);
    setAiBriefingText('');
    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `我目前有 ${totalPets} 只狗狗，健康状态正常的是 ${activePets} 只，有 ${sickPets} 只处于生病警戒状态。今天日常打理管理任务的总完成度为 ${completedPercentage}%。请以一个资深专业、亲切温暖的“繁育专家老陈”的管理诊断身份，结合当前的这几项指标做出一段150字以内的简明提醒短评。重点指导：健康看护与代办推进。字数千万不要多，语气要亲切懂行。`
        })
      });
      const data = await response.json();
      if (data.error) {
        setAiBriefingText(`大模型云端评估受阻: ${data.error}`);
      } else {
        setAiBriefingText(data.text || '暂无精细化诊断，维持正常运作路线！');
      }
    } catch (err: any) {
      console.error(err);
      setAiBriefingText('大模型服务器连接失败，请确保本地 Express + Vite 前后端正常工作、GEMINI_API_KEY 已配置完备。');
    } finally {
      setIsAiBriefLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12 select-none">
      {/* Welcome Block */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl card-shadow border border-[#bacac5]/20">
        <div>
          <h2 className="text-3xl font-headline font-bold text-[#161d1b]">
            你好，{user.name} 👋
          </h2>
          <p className="text-[#3c4a46] text-base mt-1.5 opacity-90">
            今天是个好日子，你的宠物伙伴和日常打理任务正在等着你。
          </p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={fetchAiBriefing}
            className="w-full md:w-auto bg-[#006b5f] text-white px-5 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md hover:bg-[#005047] active:scale-95 transition-all text-sm cursor-pointer"
          >
            <Activity className="w-4 h-4 text-emerald-300 animate-pulse" />
            <span>AI 经营与育种诊断</span>
          </button>
        </div>
      </section>

      {/* Stats Cards Dashboard Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Pets */}
        <div className="bg-white p-5 rounded-2xl card-shadow border border-[#bacac5]/15 card-shadow-hover transition-all flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div className="p-2.5 bg-[#2dd4bf]/20 rounded-xl text-[#006b5f]">
              <Users className="w-5 h-5 fill-current" />
            </div>
            <span className="text-xs bg-[#2dd4bf]/25 text-[#00574d] px-2 py-0.5 rounded-full font-bold">目前在档</span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#3c4a46] opacity-80">总入库宠物数量</h4>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-headline font-extrabold text-[#161d1b]">{totalPets}</span>
              <span className="text-xs text-[#3c4a46] font-medium">只</span>
            </div>
          </div>
          <div className="flex gap-4 text-xs font-semibold text-[#3c4a46]/90 border-t border-[#bacac5]/10 pt-2">
            <span className="text-[#006b5f]">在场活跃: {activePets + sickPets}</span>
            <span>已办理售出: {soldPets}</span>
          </div>
        </div>

        {/* Pending Tasks Progress */}
        <div className="bg-white p-5 rounded-2xl card-shadow border border-[#bacac5]/15 card-shadow-hover transition-all flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div className="p-2.5 bg-[#fd933d]/15 rounded-xl text-[#944a00]">
              <CheckSquare className="w-5 h-5" />
            </div>
            <span className="text-xs bg-[#fd933d]/20 text-[#693300] px-2 py-0.5 rounded-full font-bold">代办事项</span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#3c4a46] opacity-80">今日代办清扫/投喂</h4>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-headline font-extrabold text-[#161d1b]">{totalTasksCount - completedTasksCount}</span>
              <span className="text-xs text-[#3c4a46] font-medium">项未完成</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold text-[#3c4a46]">
              <span>任务完成率</span>
              <span>{completedPercentage}%</span>
            </div>
            <div className="w-full bg-[#eef5f2] h-2 rounded-full overflow-hidden">
              <div 
                className="bg-[#2dd4bf] h-full rounded-full transition-all duration-500" 
                style={{ width: `${completedPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Health Alert Warnings */}
        <div className="bg-white p-5 rounded-2xl card-shadow border-l-4 border-[#ba1a1a] border-y border-r border-[#bacac5]/15 card-shadow-hover transition-all flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div className="p-2.5 bg-[#ba1a1a]/10 text-[#ba1a1a] rounded-xl">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <span className="text-xs bg-[#ba1a1a]/15 text-[#ba1a1a] px-2.5 py-0.5 rounded-full font-bold animate-pulse">紧急提醒</span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#3c4a46] opacity-80">健康预警关注</h4>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-headline font-extrabold text-[#ba1a1a]">{sickPets}</span>
              <span className="text-xs text-[#3c4a46] font-medium">只狗狗面临异常状态</span>
            </div>
          </div>
          <p className="text-[11px] text-[#ba1a1a] font-bold bg-[#ba1a1a]/5 p-1 rounded text-center">
            预计 2 小时内需配合益生菌服药
          </p>
        </div>

        {/* Weekly Activities mini graph */}
        <div className="bg-white p-5 rounded-2xl card-shadow border border-[#bacac5]/15 card-shadow-hover transition-all flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div className="p-2.5 bg-[#ffac5a]/20 text-[#8d4f00] rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-xs text-[#006b5f] font-bold flex items-center gap-1">
              +15% 📈
            </span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#3c4a46] opacity-80">本周活跃度指数</h4>
            <div className="mt-2 h-10 flex items-end gap-1.5 px-1">
              <div className="bg-[#2dd4bf]/40 w-full h-[40%] rounded-t-sm hover:bg-[#2dd4bf] transition-colors" title="周一"></div>
              <div className="bg-[#2dd4bf]/40 w-full h-[60%] rounded-t-sm hover:bg-[#2dd4bf] transition-colors" title="周二"></div>
              <div className="bg-[#2dd4bf]/60 w-full h-[85%] rounded-t-sm hover:bg-[#2dd4bf] transition-colors" title="周三"></div>
              <div className="bg-[#006b5f] w-full h-[50%] rounded-t-sm hover:bg-[#006b5f] transition-colors shadow-sm" title="周四 (今日)"></div>
              <div className="bg-[#2dd4bf]/40 w-full h-[70%] rounded-t-sm hover:bg-[#2dd4bf] transition-colors" title="周五"></div>
              <div className="bg-[#2dd4bf]/70 w-full h-[95%] rounded-t-sm hover:bg-[#2dd4bf] transition-colors" title="周六"></div>
              <div className="bg-[#2dd4bf]/50 w-full h-[65%] rounded-t-sm hover:bg-[#2dd4bf] transition-colors" title="周日"></div>
            </div>
          </div>
          <p className="text-[10px] text-center text-[#3c4a46] font-semibold opacity-75">
            日均宠物运动达标率持续增长
          </p>
        </div>
      </section>

      {/* Main Grid Content - Columns layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Grid: Recently added dogs (8 columns) */}
        <section className="lg:col-span-8 space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-lg font-headline font-bold text-[#161d1b]">
              最近入库的爱犬
            </h3>
            <button 
              onClick={() => setActiveView('dogs')}
              className="text-[#006b5f] hover:text-[#005047] font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>查看全部狗狗</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentDogs.map(dog => (
              <div 
                key={dog.id} 
                className="bg-white p-4.5 rounded-2xl card-shadow flex items-center gap-4 interactive-shadow border border-[#bacac5]/10 group transition-all"
              >
                <div className="h-16 w-16 rounded-full overflow-hidden shrink-0 border-2 border-[#2dd4bf]/30 group-hover:border-[#2dd4bf] transition-all duration-300">
                  <img 
                    alt={dog.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                    src={dog.image} 
                  />
                </div>
                <div className="flex-grow min-w-0">
                  <div className="flex items-center gap-2">
                    <h5 className="font-headline font-bold text-[#161d1b] truncate">{dog.name}</h5>
                    <Heart className={`w-3.5 h-3.5 ${dog.isFavorite ? 'fill-[#ba1a1a] stroke-[#ba1a1a]' : 'text-gray-300'}`} />
                  </div>
                  <p className="text-[#3c4a46] text-xs mt-1 truncate">
                    {dog.breed} • {dog.gender} • {2026 - parseInt(dog.birthday.split('-')[0])}岁 
                  </p>
                  <div className="mt-2.5">
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                      dog.status === '健康' 
                        ? 'bg-[#2dd4bf]/10 text-[#00574d] border-[#2dd4bf]/20'
                        : dog.status === '生病'
                        ? 'bg-[#ba1a1a]/10 text-[#ba1a1a] border-[#ba1a1a]/15'
                        : 'bg-[#bacac5]/10 text-gray-500 border-[#bacac5]/20'
                    }`}>
                      健康状态: {dog.status}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setSelectedDogId(dog.id);
                    setActiveView('dogs');
                  }}
                  className="text-[#3c4a46] hover:text-[#006b5f] transition-colors cursor-pointer p-1 rounded-full hover:bg-[#eef5f2]"
                  title="查看详情"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Right Grid: Pending Checklist & Contacts (4 columns) */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <h3 className="text-lg font-headline font-bold text-[#161d1b]">
                今日带办清册
              </h3>
              <span className="text-xs text-[#3c4a46] font-bold bg-[#eef5f2] px-2.5 py-1 rounded-lg">
                {completedTasksCount}/{totalTasksCount} 完成
              </span>
            </div>

            <div className="bg-white rounded-2xl card-shadow border border-[#bacac5]/15 overflow-hidden divide-y divide-[#bacac5]/15">
              {todayTasks.slice(0, 5).map(task => (
                <div 
                  key={task.id} 
                  className="p-4 flex gap-3.5 items-start bg-white hover:bg-[#f4fbf8] transition-colors cursor-pointer"
                  onClick={() => handleToggleTask(task.id)}
                >
                  <input 
                    type="checkbox"
                    checked={task.isCompleted}
                    onChange={() => {}} // toggled on wrapper click
                    className="mt-1 rounded text-[#006b5f] focus:ring-[#006b5f] h-4.5 w-4.5 border-gray-300 cursor-pointer"
                  />
                  <div className="flex-grow">
                    <p className={`font-semibold text-sm text-[#161d1b] transition-all ${task.isCompleted ? 'line-through opacity-50' : ''}`}>
                      {task.dogName} {task.title}
                    </p>
                    <p className={`text-xs text-[#3c4a46] mt-0.5 ${task.isCompleted ? 'line-through opacity-40' : 'opacity-80'}`}>
                      {task.time} · {task.frequency}
                    </p>
                  </div>
                </div>
              ))}
              {todayTasks.length === 0 && (
                <div className="p-8 text-center text-xs text-[#3c4a46] opacity-70">
                  今天暂无规划的常规管理任务
                </div>
              )}
            </div>
          </div>

          {/* Emergency Alert Button */}
          <button 
            onClick={() => setShowEmergencyModal(true)}
            className="w-full bg-[#fddbc5] text-[#713700] hover:bg-[#fd933d]/25 border border-[#fd933d]/30 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm active:scale-98 transition-all cursor-pointer"
          >
            <Activity className="w-5 h-5 text-[#944a00]" />
            <span className="text-sm">紧急医疗及外援联络</span>
          </button>
        </section>
      </div>

      {/* System Activity Timeline Logs */}
      <section className="bg-[#eef5f2]/50 p-6 rounded-2xl border border-[#bacac5]/35">
        <div className="flex items-center gap-2 mb-6">
          <History className="w-5 h-5 text-[#006b5f]" />
          <h3 className="font-headline font-extrabold text-lg text-[#006b5f]">
            最近系统动态记录 Rails
          </h3>
        </div>
        
        <div className="space-y-6 relative ml-1.5">
          {/* Vertical Timeline axis line */}
          <div className="absolute left-3.5 top-2 bottom-2 w-[1.5px] bg-[#bacac5]/40"></div>

          {activityLogs.map((log) => (
            <div key={log.id} className="flex gap-4 items-start relative pl-8 group">
              {/* Dot badge */}
              <div className={`absolute left-0 top-1 w-7.5 h-7.5 rounded-full border-2 border-white flex items-center justify-center text-white z-10 transition-transform duration-300 group-hover:scale-110 ${
                log.type === 'system' ? 'bg-[#006b5f]' : log.type === 'adopt' ? 'bg-[#944a00]' : 'bg-[#8d4f00]'
              }`}>
                <span className="text-[10px] font-extrabold">✓</span>
              </div>
              <div className="flex flex-col md:flex-row md:items-center justify-between flex-grow gap-2">
                <div>
                  <p className="text-sm text-[#161d1b]">
                    <strong className="text-[#006b5f] font-bold">{log.operator}</strong> {log.action}
                  </p>
                  <p className="text-xs text-[#3c4a46] opacity-75 mt-0.5">{log.time}</p>
                </div>
                {log.statusTag && (
                  <span className="self-start md:self-auto bg-[#ffdcc5] text-[#713700] text-[10px] px-2.5 py-0.5 rounded-full font-bold border border-[#fd933d]/30">
                    {log.statusTag}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AI Breeds and Operational Dashboard Consulting Modal */}
      {showAiBriefModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-gray-100 shadow-2xl relative animate-scale-up">
            <h3 className="text-lg font-headline font-bold text-[#006b5f] mb-3.5 flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#2dd4bf] animate-pulse" />
              <span>AI 宠舍经营与孕护双料评估板</span>
            </h3>
            
            {isAiBriefLoading ? (
              <div className="flex flex-col items-center justify-center py-10 space-y-3.5">
                <div className="w-10 h-10 border-4 border-[#2dd4bf] border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs text-gray-500 font-semibold animate-pulse">老陈的 AI 智脑专家正在评估数据指标，请稍候...</p>
              </div>
            ) : (
              <div className="space-y-4 text-xs text-[#3c4a46] leading-relaxed">
                <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-200/45 text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
                  {aiBriefingText}
                </div>
                <p className="text-[10px] text-gray-400 text-center">
                  * 本评测意见基于实况数据，由大语言模型 Gemini 3.5 智能演算输出 *
                </p>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button 
                onClick={() => setShowAiBriefModal(false)}
                className="bg-[#006b5f] text-white px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-[#005047] active:scale-95 transition-all cursor-pointer"
              >
                我知道了
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Contact Modal Popup */}
      {showEmergencyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-gray-100 shadow-2xl relative animate-scale-up">
            <h3 className="text-lg font-headline font-bold text-red-700 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600 animate-pulse" />
              <span>合作宠物医院与绿色转诊</span>
            </h3>
            <div className="space-y-3.5 text-xs text-gray-600 leading-relaxed">
              <p className="font-semibold text-gray-800">
                如果遇到在养宠物紧急重症、吞入危险异物或有生命危险，请直接电话联络合作急诊或绿色送诊医院：
              </p>
              <div className="space-y-2.5 bg-red-50 p-3 rounded-xl border border-red-200">
                <div className="flex justify-between items-center text-red-950">
                  <span className="font-bold">1. 旗舰康诺宠物医院 (绿通诊区分机)</span>
                  <span className="font-mono font-bold">139-4455-8899</span>
                </div>
                <div className="flex justify-between items-center text-red-950">
                  <span className="font-bold">2. 24小时青山生化动保中心</span>
                  <span className="font-mono font-bold">400-820-5599</span>
                </div>
                <div className="flex justify-between items-center text-red-950">
                  <span className="font-bold">3. 萌宠繁育联合服务站</span>
                  <span className="font-mono font-bold">021-9988-7766</span>
                </div>
              </div>
              <p className="bg-gray-50 p-2 rounded border border-gray-200 text-[11px] opacity-95">
                <strong>绿色就诊提示:</strong> 已绑定宠舍合作身份，享无需预约、24小时随时接诊绿通权。
              </p>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button 
                onClick={() => setShowEmergencyModal(false)}
                className="bg-red-700 text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-red-800 active:scale-95 transition-all cursor-pointer"
              >
                我知道了
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
