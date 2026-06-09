import React, { useState } from 'react';
import { 
  User, 
  Settings, 
  Bell, 
  Trash2, 
  Plus, 
  Users, 
  ShieldAlert, 
  Check, 
  CheckCircle,
  HelpCircle,
  Mail,
  Smartphone
} from 'lucide-react';
import { UserProfile, NotificationSettings } from '../types';

interface SettingsViewProps {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  notifications: NotificationSettings;
  setNotifications: React.Dispatch<React.SetStateAction<NotificationSettings>>;
  onResetSystem: () => void;
  onAddActivityLog: (operator: string, action: string, type: 'system' | 'adopt' | 'add_dog') => void;
}

export default function SettingsView({
  user,
  setUser,
  notifications,
  setNotifications,
  onResetSystem,
  onAddActivityLog
}: SettingsViewProps) {
  // Local profile states
  const [nameInput, setNameInput] = useState(user.name);
  const [phoneInput, setPhoneInput] = useState(user.phone);
  const [emailInput, setEmailInput] = useState(user.email);
  const [avatarInput, setAvatarInput] = useState(user.avatar);
  const [isSaved, setIsSaved] = useState(false);
  const [directKeyInput, setDirectKeyInput] = useState(localStorage.getItem("DEEPSEEK_DIRECT_API_KEY") || "");

  // Submit profile edits
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUser({
      name: nameInput,
      phone: phoneInput,
      email: emailInput,
      avatar: avatarInput,
      role: user.role
    });

    if (directKeyInput.trim()) {
      localStorage.setItem("DEEPSEEK_DIRECT_API_KEY", directKeyInput.trim());
    } else {
      localStorage.removeItem("DEEPSEEK_DIRECT_API_KEY");
    }

    setIsSaved(true);
    onAddActivityLog('系统', `修改了管理员个人参数与智脑智达密钥。`, 'system');
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-8 select-none animate-fade-in pb-12">
      <div>
        <h1 className="text-3xl font-headline font-bold text-[#161d1b]">后台与偏好设置</h1>
        <p className="text-sm text-[#3c4a46] mt-1 opacity-90">修改看护管理员个人帐号，调整微信自动提示，给多位协作护理员授权。</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left main settings panels (7 columns) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Admin profile setup card */}
          <form 
            onSubmit={handleProfileSubmit}
            className="bg-white p-6 rounded-2xl card-shadow border border-[#bacac5]/15 space-y-5"
          >
            <h3 className="text-base font-headline font-semibold text-[#161d1b] flex items-center gap-2 pb-2 border-b border-gray-100">
              <User className="w-5 h-5 text-[#006b5f]" />
              <span>当前管理员帐户资质编辑</span>
            </h3>

            <div className="flex flex-col sm:flex-row gap-5 items-center">
              <img 
                src={avatarInput} 
                alt="管理员照片" 
                className="w-20 h-20 rounded-full object-cover border-2 border-[#2dd4bf] shadow-sm shrink-0" 
              />
              <div className="space-y-1 flex-grow w-full">
                <label className="text-[10px] font-bold text-gray-500 uppercase">自选头像 URL (Hotlink)</label>
                <input 
                  type="url"
                  value={avatarInput}
                  onChange={(e) => setAvatarInput(e.target.value)}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:outline-none focus:ring-1 focus:ring-[#2dd4bf] font-medium" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">姓名 / Username *</label>
                <input 
                  type="text" 
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-[#2dd4bf] text-[#161d1b] font-bold" 
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">系统授权身份 / Role</label>
                <input 
                  type="text" 
                  disabled
                  value={user.role}
                  className="w-full bg-gray-50 border-gray-200 text-gray-400 rounded-xl text-xs py-2.5 px-3 cursor-not-allowed font-medium" 
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">联络微信/手机号码 Phone</label>
                <input 
                  type="text" 
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2.5 px-3 focus:outline-none" 
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">常用邮箱 Email</label>
                <input 
                  type="email" 
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2.5 px-3 focus:outline-none" 
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2 items-center">
              {isSaved && (
                <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded border border-emerald-100">
                  <CheckCircle className="w-3.5 h-3.5" />
                  保存成功，已应用至全局导航！
                </span>
              )}
              <button 
                type="submit"
                className="bg-[#006b5f] text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-[#005047] active:scale-95 transition-all shadow cursor-pointer"
              >
                保存资料修改
              </button>
            </div>
          </form>

          {/* Autonotifications Toggles */}
          <div className="bg-white p-6 rounded-2xl card-shadow border border-[#bacac5]/15 space-y-4">
            <h3 className="text-base font-headline font-semibold text-[#161d1b] flex items-center gap-2 pb-2 border-b border-gray-100">
              <Bell className="w-5 h-5 text-[#944a00]" />
              <span>智能异常预警提醒分发</span>
            </h3>

            <p className="text-xs text-[#3c4a46] opacity-85 leading-relaxed">
              开启以下通道后，当遇到在场狗狗“体温大于39.5度异常”、“连续腹泻三次”、“两小时内未分配喂水”等紧急任务警报，系统将自动发信：
            </p>

            <div className="space-y-3.5 pt-1 text-xs">
              <label className="flex items-center gap-3 bg-gray-50/50 hover:bg-gray-50 p-3 rounded-xl border border-gray-100 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={notifications.wechat}
                  onChange={() => setNotifications(prev => ({ ...prev, wechat: !prev.wechat }))}
                  className="rounded text-[#006b5f] focus:ring-[#006b5f] h-4.5 w-4.5 border-gray-300 cursor-pointer"
                />
                <div>
                  <span className="font-bold text-[#161d1b] block">1. 微信模板消息触达 (WeChat Notification)</span>
                  <span className="text-[10px] text-[#3c4a46] opacity-85 mt-0.5">绑定 “宠管家系统” 小程序后，直接免费向绑定护理员下发卡片。</span>
                </div>
              </label>

              <label className="flex items-center gap-3 bg-gray-50/50 hover:bg-gray-50 p-3 rounded-xl border border-gray-100 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={notifications.sms}
                  onChange={() => setNotifications(prev => ({ ...prev, sms: !prev.sms }))}
                  className="rounded text-[#006b5f] focus:ring-[#006b5f] h-4.5 w-4.5 border-gray-300 cursor-pointer"
                />
                <div>
                  <span className="font-bold text-[#161d1b] block">2. 手机短信紧急派单 (SMS Dispatch)</span>
                  <span className="text-[10px] text-[#3c4a46] opacity-85 mt-0.5">夜间 22:00 仍未完成的投喂洗澡任务，直接自动向负责人呼叫。</span>
                </div>
              </label>

              <label className="flex items-center gap-3 bg-gray-50/50 hover:bg-gray-50 p-3 rounded-xl border border-gray-100 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={notifications.popup}
                  onChange={() => setNotifications(prev => ({ ...prev, popup: !prev.popup }))}
                  className="rounded text-[#006b5f] focus:ring-[#006b5f] h-4.5 w-4.5 border-gray-300 cursor-pointer"
                />
                <div>
                  <span className="font-bold text-[#161d1b] block">3. 浏览器弹窗提示 (Browser Push)</span>
                  <span className="text-[10px] text-[#3c4a46] opacity-85 mt-0.5">前台电脑处于活跃态时，以轻量级警报音效直接弹出右上角卡。</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right column settings panels (5 columns) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* AI Advisor Configuration */}
          <div className="bg-white p-5 rounded-2xl card-shadow border border-[#bacac5]/15 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[#bacac5]/10">
              <h4 className="text-sm font-bold text-[#161d1b] flex items-center gap-1.5">
                <Settings className="w-4.5 h-4.5 text-[#006b5f]" />
                <span>AI 宠物管家专属智脑配置</span>
              </h4>
              <span className="text-[10px] font-bold bg-[#2dd4bf]/20 text-[#00574d] px-2 py-0.5 rounded-full animate-pulse">
                智能容灾就绪
              </span>
            </div>

            <div className="space-y-3.5 text-xs text-[#3c4a46] leading-relaxed">
              <p>
                本系统默认通过后端网关无缝接入 <strong>DeepSeek API</strong> 智能引擎。
              </p>
              
              <div className="bg-[#f4fbf8] p-3 rounded-xl border border-[#2dd4bf]/20 space-y-2">
                <div className="flex justify-between text-[10px] font-bold text-gray-500">
                  <span>模型引擎</span>
                  <span className="text-[#006b5f]">deepseek-chat</span>
                </div>
                <div className="flex justify-between text-[10px] font-bold text-gray-500">
                  <span>运行环境</span>
                  <span className="text-[#006b5f]">自动模式 (网关/端对端备份)</span>
                </div>
                <div className="flex justify-between text-[10px] font-bold text-gray-500">
                  <span>预设人格</span>
                  <span className="text-[#006b5f]">老陈繁育/销售专属顾问</span>
                </div>
              </div>

              {/* Vercel Static deployment resolution input */}
              <div className="space-y-1.5 pt-1.5 border-t border-dashed border-[#bacac5]/20">
                <label className="font-bold text-[#161d1b] block">
                  Vercel 部署 / 浏览器直通 DeepSeek 秘钥 (可选)
                </label>
                <p className="text-[10px] text-gray-500 leading-normal">
                  如果您将系统部署至 **Vercel** 静态平台或遇到了“大模型服务器连接失败”，请在此填入您的 DeepSeek API 金钥 (以 sk- 开头)。系统将自动切换为安全端到端浏览器直接连线，直达官方接口，完美解决网络与环境阻隔！
                </p>
                <input 
                  type="password"
                  placeholder="请输入您的 sk- 秘钥 (数据仅存储于您本地的浏览器中)"
                  value={directKeyInput}
                  onChange={(e) => setDirectKeyInput(e.target.value)}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:outline-none focus:ring-1 focus:ring-[#006b5f] font-mono text-[#161d1b]"
                />
                {directKeyInput && (
                  <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                    <Check className="w-3 h-3" /> 已激活端对端直通托管模式！
                  </p>
                )}
              </div>

              <p className="text-[11px] bg-amber-50 p-2.5 rounded border border-amber-200 text-amber-800 font-medium">
                <strong>智能提醒:</strong> 您的所有狗狗列表将支持【一键创作营销朋友圈文案】与【AI 生育/诊断学评估】，随时在狗狗详情页唤醒使用。
              </p>
            </div>
          </div>

          {/* Danger zone panel recovery */}
          <div className="bg-[#ffdad6]/20 border border-[#error-border] p-5 rounded-2xl border border-red-200/50 space-y-4">
            <h4 className="text-sm font-headline font-semibold text-red-800 flex items-center gap-2 pb-1 border-b border-red-200/30">
              <ShieldAlert className="w-5 h-5 text-red-600 animate-pulse" />
              <span>系统备份与高级恢复区</span>
            </h4>

            <p className="text-[11px] text-gray-600 leading-relaxed">
              如果因为测试中录入了大量无效数据引发异常，可点击此按钮强制清空本地缓存，将爱犬、任务组重新同步回出厂设置。
            </p>

            <button
              onClick={() => {
                if (confirm('警告！这会删除你录入的全部非默认狗狗与诊断日志改动，恢复最开始出厂状态。您确认重装偏好设置吗？')) {
                  onResetSystem();
                }
              }}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs shadow transition-all active:scale-98 cursor-pointer"
            >
              一键强制格式化/恢复默认数据
            </button>
            <p className="text-[9px] text-gray-400 text-center opacity-80">
              *此重置操作会立即保存至本地游览器缓存 `localStorage`
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
