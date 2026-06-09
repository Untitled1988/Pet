import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Tag, 
  ShieldAlert, 
  Activity, 
  Heart, 
  CheckCircle, 
  MapPin, 
  ExternalLink,
  PlusCircle,
  Plus,
  ArrowRight,
  Eye,
  Hospital
} from 'lucide-react';
import { HealthLog, Dog } from '../types';

interface HealthLogsViewProps {
  healthLogs: HealthLog[];
  setHealthLogs: React.Dispatch<React.SetStateAction<HealthLog[]>>;
  dogs: Dog[];
}

export default function HealthLogsView({ healthLogs, setHealthLogs, dogs }: HealthLogsViewProps) {
  const [activeTab, setActiveTab] = useState<'全部' | '疫苗记录' | '常规体检' | '医疗诊断'>('全部');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [filterDogId, setFilterDogId] = useState<string>('全部狗狗');
  const [showAddLogModal, setShowAddLogModal] = useState(false);

  // Form states to add health log
  const [logTitle, setLogTitle] = useState('');
  const [logDogId, setLogDogId] = useState('');
  const [logType, setLogType] = useState<'疫苗记录' | '常规体检' | '医疗诊断'>('常规体检');
  const [logDetails, setLogDetails] = useState('');
  const [logHospital, setLogHospital] = useState('康诺专业宠物医院（合作机构）');
  const [logDoctor, setLogDoctor] = useState('主理人 老陈');

  // Attachment image scale popup
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Filter logs logic
  const filteredLogs = healthLogs.filter(log => {
    const matchTab = activeTab === '全部' || log.type === activeTab;
    const matchDog = filterDogId === '全部狗狗' || log.dogId === filterDogId;
    const matchSearch = log.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        log.dogName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        log.dogBreed.toLowerCase().includes(searchTerm.toLowerCase());
    return matchTab && matchDog && matchSearch;
  });

  const selectedLog = healthLogs.find(l => l.id === selectedLogId) || filteredLogs[0];

  const handleAddLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logTitle || !logDogId) {
      alert('请填写诊断名并选定建档爱犬');
      return;
    }

    const dog = dogs.find(d => d.id === logDogId);
    if (!dog) return;

    const newLog: HealthLog = {
      id: `log_${Date.now()}`,
      title: logTitle,
      date: new Date().toISOString().split('T')[0],
      type: logType,
      dogId: dog.id,
      dogName: dog.name,
      dogBreed: dog.breed,
      details: logDetails || '狗狗一切基础生理机能完全正常，精力过剩。',
      hospital: logHospital,
      doctor: logDoctor,
      attachments: []
    };

    setHealthLogs(prev => [newLog, ...prev]);
    setShowAddLogModal(false);
    setSelectedLogId(newLog.id);

    // Reset forms
    setLogTitle('');
    setLogDetails('');
  };

  return (
    <div className="space-y-6 select-none animate-fade-in pb-12">
      {/* HeaderRow */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-[#161d1b]">诊疗与疫苗监测系统</h1>
          <p className="text-sm text-[#3c4a46] mt-1 opacity-90">追踪犬只体温、接种狂犬疫苗针、肠胃症状评估和门诊收据归档。</p>
        </div>
        <button
          onClick={() => {
            if (dogs.length === 0) {
              alert('当前没有录入任何狗狗档案，请进入“宠物列表”先登记至少一只狗狗吧。');
              return;
            }
            setLogTitle('');
            setLogDetails('');
            setLogDogId(dogs[0].id);
            setShowAddLogModal(true);
          }}
          className="bg-[#006b5f] text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-[#005047] active:scale-95 transition-all text-sm shadow-md cursor-pointer"
        >
          <PlusCircle className="w-5 h-5 animate-pulse" />
          <span>写诊断大本营日志</span>
        </button>
      </div>

      {/* Filter Options Bar */}
      <div className="bg-white p-4.5 rounded-2xl card-shadow border border-[#bacac5]/15 flex flex-col md:flex-row flex-wrap gap-4 justify-between items-center">
        {/* Toggle Types tabs */}
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar max-w-full shrink-0">
          {(['全部', '疫苗记录', '常规体检', '医疗诊断'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4.5 py-2 rounded-full text-xs font-bold transition-all relative shrink-0 ${
                activeTab === tab 
                  ? 'bg-[#2dd4bf] text-[#00574d] shadow-sm' 
                  : 'text-[#3c4a46] hover:bg-gray-100'
              }`}
            >
              {tab === '全部' ? '全部记录' : tab}
            </button>
          ))}
        </div>

        {/* Filter by Dog selector */}
        <div className="flex items-center gap-2 flex-grow min-w-[150px]">
          <span className="text-xs font-bold text-[#3c4a46]/70 uppercase">限定爱犬：</span>
          <select
            value={filterDogId}
            onChange={(e) => setFilterDogId(e.target.value)}
            className="bg-[#f4fbf8] border border-[#bacac5]/30 rounded-xl text-xs py-2 px-3 focus:ring-1 focus:ring-[#2dd4bf] text-[#161d1b] select-none text-left font-semibold cursor-pointer"
          >
            <option value="全部狗狗">全部狗狗 (不限)</option>
            {dogs.map(d => (
              <option key={d.id} value={d.id}>{d.name} ({d.breed})</option>
            ))}
          </select>
        </div>

        {/* Search issue bar */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="搜索疫苗、保健详情、记录人、状态..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-[#eef5f2] border-none text-xs rounded-full py-2.5 pl-10 pr-4 w-56 focus:ring-2 focus:ring-[#2dd4bf] font-medium text-[#161d1b]"
          />
        </div>
      </div>

      {/* Main timeline content column layouts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column: List of health records (7 columns) */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-lg font-headline font-bold text-[#161d1b] px-0.5">历史健康时间轴 Flow</h3>
          
          <div className="relative pl-8 space-y-5">
            <div className="absolute left-3 top-4 bottom-4 w-0.5 bg-[#bacac5]/40 rounded-full"></div>

            {filteredLogs.map(log => {
              const isSelected = selectedLog?.id === log.id;
              return (
                <div 
                  key={log.id}
                  onClick={() => setSelectedLogId(log.id)}
                  className={`relative cursor-pointer transition-all ${isSelected ? 'translate-x-[2px]' : ''}`}
                >
                  {/* Dot mark */}
                  <div className={`absolute -left-[29px] top-6 w-4 h-4 rounded-full border-2 border-white transition-all shadow-sm ${
                    isSelected ? 'bg-[#2dd4bf] scale-120' : 'bg-gray-300'
                  }`}></div>

                  <div className={`bg-white rounded-2xl card-shadow p-5 border transition-all ${
                    isSelected 
                      ? 'border-[#2dd4bf] ring-2 ring-[#2dd4bf]/10 bg-white' 
                      : 'border-[#bacac5]/15 hover:border-[#bacac5]/35 bg-white/80'
                  }`}>
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-[#eef5f2] text-[#006b5f] border border-[#2dd4bf]/20 px-2.5 py-0.5 rounded-full font-bold">
                          {log.dogName} ({log.dogBreed})
                        </span>
                        <span className={`text-[9px] px-2.5 py-0.5 rounded font-extrabold ${
                          log.type === '疫苗记录'
                            ? 'bg-rose-50 text-rose-700 font-bold border border-rose-100'
                            : log.type === '医疗诊断'
                            ? 'bg-amber-50 text-amber-700 font-bold border border-amber-100'
                            : 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-100'
                        }`}>
                          {log.type}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500 font-bold">{log.date}</span>
                    </div>

                    <h4 className="text-base font-extrabold text-[#161d1b] mt-3">{log.title}</h4>
                    <p className="text-xs text-[#3c4a46]/85 mt-2 line-clamp-2 leading-relaxed">
                      {log.details}
                    </p>

                    <div className="flex justify-between items-center mt-4.5 pt-3 border-t border-gray-100 text-[10px] text-gray-500 font-bold">
                      <span className="flex items-center gap-1">
                        <Hospital className="w-3.5 h-3.5 text-gray-400" />
                        {log.hospital || '合作诊所/自备药箱'} · {log.doctor || '主理人 老陈'}
                      </span>
                      <span className="text-[#006b5f] flex items-center gap-1 text-[11px] group">
                        查看完整诊断
                        <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredLogs.length === 0 && (
              <div className="p-12 text-center text-xs text-gray-400 bg-white rounded-2xl border border-dashed border-[#bacac5]/20">
                暂未找到匹配相应筛选条件的宠物诊断看护日志。
              </div>
            )}
          </div>
        </div>

        {/* Right column: Single health log active details page (5 columns) */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-lg font-headline font-bold text-[#161d1b] px-0.5">诊断日志详情看板</h3>

          {selectedLog ? (
            <div className="bg-white rounded-2xl card-shadow border border-[#bacac5]/20 p-6 space-y-6 sticky top-24">
              <div className="pb-4 border-b border-[#bacac5]/15 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold bg-[#eef5f2] text-[#006b5f] border border-[#2dd4bf]/20 px-3 py-0.5 rounded-full">
                    {selectedLog.dogName} ({selectedLog.dogBreed})
                  </span>
                  <span className="text-xs font-bold bg-[#ffdcc5] text-[#713700] border border-[#fd933d]/20 px-3 py-0.5 rounded-full">
                    {selectedLog.type}
                  </span>
                </div>
                <h4 className="text-xl font-headline font-extrabold text-[#161d1b] tracking-tight">{selectedLog.title}</h4>
                <p className="text-xs text-gray-500 font-bold">诊疗存档日期：{selectedLog.date}</p>
              </div>

              {/* Patient Basic Physiologic stats */}
              {selectedLog.stats && (
                <div className="grid grid-cols-3 gap-3 bg-[#eef5f2]/40 p-3 rounded-xl border border-[#2dd4bf]/15">
                  <div className="text-center">
                    <span className="text-[9px] text-[#3c4a46] block uppercase font-bold tracking-wider">体重</span>
                    <span className="text-sm font-extrabold text-[#006b5f] mt-0.5 block">{selectedLog.stats.weight || '暂无'}</span>
                  </div>
                  <div className="text-center border-x border-[#bacac5]/30">
                    <span className="text-[9px] text-[#3c4a46] block uppercase font-bold tracking-wider">体温</span>
                    <span className="text-sm font-extrabold text-[#006b5f] mt-0.5 block">{selectedLog.stats.temperature || '暂无'}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-[9px] text-[#3c4a46] block uppercase font-bold tracking-wider">心率</span>
                    <span className="text-sm font-extrabold text-[#006b5f] mt-0.5 block">{selectedLog.stats.heartRate || '暂无'}</span>
                  </div>
                </div>
              )}

              {/* Details of findings */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#161d1b] block">日常保健与观察详情：</span>
                <div className="bg-[#f4fbf8] border-l-4 border-l-[#006b5f] text-xs text-[#3c4a46] p-4.5 rounded-r-xl leading-relaxed whitespace-pre-wrap">
                  {selectedLog.details}
                </div>
              </div>

              {/* Hospital details */}
              <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-1.5 font-semibold">
                <p className="flex justify-between">
                  <span>处理场所/接种点：</span>
                  <span className="text-[#161d1b]">{selectedLog.hospital || '康诺专业宠物医院（合作机构）'}</span>
                </p>
                <p className="flex justify-between">
                  <span>主理人/经手医师：</span>
                  <span className="text-[#161d1b]">{selectedLog.doctor || '主理人 老陈'}</span>
                </p>
              </div>

              {/* Attachments (e.g., invoices, images) */}
              {selectedLog.attachments && selectedLog.attachments.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#161d1b] block">诊疗明细及门诊附件 ({selectedLog.attachments.length}张)</span>
                  <div className="flex gap-2 text-center flex-wrap pt-0.5">
                    {selectedLog.attachments.map((img, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => setPreviewImage(img)}
                        className="relative w-20 h-20 rounded-xl overflow-hidden shadow-sm border border-gray-200 cursor-pointer hover:brightness-90 transition-all group"
                      >
                        <img src={img} alt="附件照片" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                          <Eye className="w-4.5 h-4.5" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-gray-400 bg-white rounded-2xl border border-dashed border-[#bacac5]/20 shadow-sm">
              选定左侧的单条健康或疫苗日志，以打开高分辨率的诊断明细卡片。
            </div>
          )}
        </div>

      </div>

      {/* MODAL: ADD HEALTH LOG BRAND NEW */}
      {showAddLogModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form 
            onSubmit={handleAddLogSubmit}
            className="bg-white rounded-2xl p-6 max-w-sm w-full border border-gray-100 shadow-2xl relative animate-scale-up"
          >
            <h3 className="text-lg font-headline font-bold text-[#006b5f] mb-4 flex items-center gap-1.5">
              <FileText className="w-5 h-5 text-[#2dd4bf]" />
              <span>录入新健康档案/疫苗记录</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">诊疗题目 / 疫苗接种项： *</label>
                <input
                  type="text"
                  required
                  placeholder="如：豆豆 狂犬六联二针疫苗接种、术后伤口复查"
                  value={logTitle}
                  onChange={(e) => setLogTitle(e.target.value)}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">指配宠物 *</label>
                  <select
                    value={logDogId}
                    onChange={(e) => setLogDogId(e.target.value)}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f] text-[#161d1b] font-bold"
                  >
                    {dogs.map(d => (
                      <option key={d.id} value={d.id}>{d.name} ({d.breed})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">诊断分类</label>
                  <select
                    value={logType}
                    onChange={(e) => setLogType(e.target.value as '疫苗记录' | '常规体检' | '医疗诊断')}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f]"
                  >
                    <option value="常规体检">常规体检</option>
                    <option value="医疗诊断">医疗诊断 (病重/外伤)</option>
                    <option value="疫苗记录">疫苗记录 (打针/驱虫)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">经手/记录人</label>
                  <input
                    type="text"
                    value={logDoctor}
                    onChange={(e) => setLogDoctor(e.target.value)}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">接种点/机构/场所</label>
                  <input
                    type="text"
                    value={logHospital}
                    onChange={(e) => setLogHospital(e.target.value)}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">调理详情与养护配比： *</label>
                <textarea
                  required
                  placeholder="请输入接种的药剂名称、日常健康表现、或者换粮、应激的具体调护记录..."
                  value={logDetails}
                  onChange={(e) => setLogDetails(e.target.value)}
                  rows={3}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f]"
                ></textarea>
              </div>

            </div>

            <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setShowAddLogModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-500 rounded-xl hover:bg-gray-100"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#006b5f] text-white rounded-xl hover:bg-[#005047] transition-all shadow"
              >
                确认录入
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PICTURE ENLARGE BOX */}
      {previewImage && (
        <div 
          className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setPreviewImage(null)}
        >
          <img 
            src={previewImage} 
            alt="放大附件预览" 
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl animate-scale-up" 
          />
        </div>
      )}
    </div>
  );
}
