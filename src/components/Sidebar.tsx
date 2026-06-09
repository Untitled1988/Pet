import React from 'react';
import { 
  LayoutDashboard, 
  PawPrint, 
  ClipboardList, 
  HeartPulse, 
  Settings, 
  Info, 
  PlusCircle 
} from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  activeView: 'dashboard' | 'dogs' | 'tasks' | 'health' | 'settings';
  setActiveView: (view: 'dashboard' | 'dogs' | 'tasks' | 'health' | 'settings') => void;
  user: UserProfile;
  onAddNewDogClick: () => void;
}

export default function Sidebar({ activeView, setActiveView, user, onAddNewDogClick }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: '仪表盘', icon: LayoutDashboard },
    { id: 'dogs', name: '狗狗列表', icon: PawPrint },
    { id: 'tasks', name: '任务概览', icon: ClipboardList },
    { id: 'health', name: '健康日志', icon: HeartPulse },
    { id: 'settings', name: '系统设置', icon: Settings },
  ] as const;

  return (
    <>
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex flex-col p-5 gap-4 fixed left-0 top-0 h-screen w-72 border-r border-[#bacac5]/45 bg-[#eef5f2] z-40 select-none">
        <div className="px-2 py-4 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#2dd4bf] rounded-xl flex items-center justify-center text-[#00574d] shadow-sm transform hover:scale-105 transition-all">
              <PawPrint className="w-6 h-6 fill-current animate-pulse" />
            </div>
            <div>
              <span className="text-2xl font-headline font-extrabold text-[#006b5f] block tracking-tight">PawManager</span>
              <span className="text-[10px] font-semibold text-[#3c4a46] tracking-wider uppercase opacity-75">宠管家专业管理系统</span>
            </div>
          </div>
        </div>

        {/* User Card */}
        <div className="flex items-center gap-3 px-3 py-3 mb-4 bg-white/75 backdrop-blur-md rounded-xl card-shadow border border-[#bacac5]/20 hover:border-[#2dd4bf]/40 transition-colors">
          <img 
            alt={user.name} 
            className="w-12 h-12 rounded-full border-2 border-[#2dd4bf]" 
            src={user.avatar} 
          />
          <div className="flex flex-col overflow-hidden">
            <span className="font-bold text-[#161d1b] truncate">{user.name}</span>
            <span className="text-xs text-[#3c4a46] opacity-80 truncate">{user.role}</span>
          </div>
        </div>

        {/* Navigation Map */}
        <nav className="flex flex-col gap-1.5 flex-grow overflow-y-auto no-scrollbar">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer active:scale-98 text-left ${
                  isActive 
                    ? 'bg-[#2dd4bf] text-[#00574d] font-bold shadow-sm font-sans' 
                    : 'text-[#3c4a46] hover:bg-[#e2eae7] font-medium'
                }`}
              >
                <IconComponent className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
                <span className="text-sm tracking-wide">{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="mt-auto pt-3 border-t border-[#bacac5]/30 flex flex-col gap-2">
          <button 
            onClick={onAddNewDogClick}
            className="bg-[#006b5f] text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md hover:bg-[#005047] transition-all cursor-pointer active:scale-95"
          >
            <PlusCircle className="w-5 h-5" />
            <span>添加新成员</span>
          </button>
          
          <button 
            onClick={() => setActiveView('settings')}
            className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer text-left ${
              activeView === 'settings' 
                ? 'bg-white text-[#006b5f] font-bold shadow-sm' 
                : 'text-[#3c4a46] hover:bg-[#e2eae7]'
            }`}
          >
            <Info className="w-5 h-5" />
            <span className="text-xs font-semibold tracking-wide">帮助中心</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar Layout */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-[#bacac5]/30 z-50 flex justify-around items-center h-16 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 px-3 rounded-lg transition-transform duration-150 ${
                isActive ? 'text-[#006b5f] font-bold scale-105' : 'text-[#3c4a46]'
              }`}
            >
              <IconComponent className={`w-5 h-5 ${isActive ? 'stroke-[2.2px] fill-[#2dd4bf]/20' : 'stroke-[1.8px]'}`} />
              <span className="text-[10px] tracking-wide mt-0.5">{item.name.replace('系统', '')}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
