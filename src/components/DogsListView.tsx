import React, { useState } from 'react';
import { 
  PlusCircle, 
  Search, 
  Heart, 
  Check, 
  Trash2, 
  Edit3, 
  Camera, 
  ArrowLeft,
  Calendar,
  Grid,
  List,
  User,
  Activity,
  Plus,
  AlertCircle,
  FileText,
  Clock,
  Briefcase,
  ClipboardList,
  Sparkles,
  Copy
} from 'lucide-react';
import { Dog, Task, HealthLog } from '../types';

interface DogsListViewProps {
  dogs: Dog[];
  setDogs: React.Dispatch<React.SetStateAction<Dog[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  healthLogs: HealthLog[];
  setHealthLogs: React.Dispatch<React.SetStateAction<HealthLog[]>>;
  selectedDogId: string | null;
  setSelectedDogId: (id: string | null) => void;
  onAddActivityLog: (operator: string, action: string, type: 'system' | 'adopt' | 'add_dog') => void;
}

export default function DogsListView({
  dogs,
  setDogs,
  tasks,
  setTasks,
  healthLogs,
  setHealthLogs,
  selectedDogId,
  setSelectedDogId,
  onAddActivityLog
}: DogsListViewProps) {
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'全部' | '健康' | '生病' | '已售出'>('全部');
  const [breedFilter, setBreedFilter] = useState('全部品种');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Modals state
  const [showAddDogModal, setShowAddDogModal] = useState(false);
  const [showEditDogModal, setShowEditDogModal] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showAddHealthLogModal, setShowAddHealthLogModal] = useState(false);

  // New dog form states
  const [newDogName, setNewDogName] = useState('');
  const [newDogBreed, setNewDogBreed] = useState('金毛');
  const [newDogBirthday, setNewDogBirthday] = useState('2023-05-15');
  const [newDogGender, setNewDogGender] = useState<'公' | '母'>('公');
  const [newDogWeight, setNewDogWeight] = useState(15.0);
  const [newDogStatus, setNewDogStatus] = useState<'健康' | '生病' | '已售出'>('健康');
  const [newDogRemarks, setNewDogRemarks] = useState('');
  const [newDogImage, setNewDogImage] = useState('https://lh3.googleusercontent.com/aida-public/AB6AXuAxNFqBdbZ02A5JOpV0VQoJSENyLg9wzS7WbovXpKr-dVhIOI3ybWBg4zVjlzIbAR5LwrY-kclQNqmy3Zs7A20W29zeNJJ5CRIuXgTWsj79xrZxNo7CJRAsfCdaj4WnfF6rssbxvHKZaH2xXBelpgyFQTNN4XI4TZLbe2zFgvplkzh1R9pAXhDAGh7yEPFB0Xhh7-MgaN_3KuUfWep9BT-yIiqF0PNL9OwfyQ3YJflXlxaS9YrSddipjtjuesS2YYlKfB5t6kv2PUM');

  // New Task form states for profile tab
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('08:00');
  const [newTaskFreq, setNewTaskFreq] = useState<'每日' | '每周' | '临时'>('每日');
  const [newTaskType, setNewTaskType] = useState<'feed' | 'clean' | 'care' | 'exercise'>('feed');

  // New Health log states for profile tab
  const [newLogTitle, setNewLogTitle] = useState('');
  const [newLogType, setNewLogType] = useState<'疫苗记录' | '常规体检' | '医疗诊断'>('常规体检');
  const [newLogDetails, setNewLogDetails] = useState('');
  const [newLogWeight, setNewLogWeight] = useState('');
  const [newLogTemp, setNewLogTemp] = useState('');
  const [newLogHeart, setNewLogHeart] = useState('');

  // Active detail page tab
  const [profileTab, setProfileTab] = useState<'tasks' | 'health' | 'gallery'>('tasks');

  // AI Assistant session states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [aiResultType, setAiResultType] = useState<'marketing' | 'health' | null>(null);

  const handleGenerateAiMarketing = async () => {
    if (!selectedDog) return;
    setAiLoading(true);
    setAiResultType('marketing');
    setAiResult('');
    try {
      const response = await fetch('/api/gemini/post-writer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dogName: selectedDog.name,
          breed: selectedDog.breed,
          gender: selectedDog.gender,
          age: selectedDog.birthday,
          weight: selectedDog.weight,
          remarks: selectedDog.remarks,
          status: selectedDog.status
        })
      });
      const data = await response.json();
      if (data.error) {
        setAiResult(`AI 宣发文本生成暂时受限: ${data.error}`);
      } else {
        setAiResult(data.text || '没有返回文案素材。请稍候重试。');
      }
    } catch (err: any) {
      console.error(err);
      setAiResult('无法生成文案。请确认后端服务运行正常并配置了有效的 GEMINI_API_KEY。');
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateAiHealth = async () => {
    if (!selectedDog) return;
    setAiLoading(true);
    setAiResultType('health');
    setAiResult('');
    try {
      const dogLogs = healthLogs.filter(h => h.dogId === selectedDog.id);
      const response = await fetch('/api/gemini/health-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: selectedDog.name,
          breed: selectedDog.breed,
          gender: selectedDog.gender,
          age: selectedDog.birthday,
          weight: selectedDog.weight,
          status: selectedDog.status,
          remarks: selectedDog.remarks,
          logs: dogLogs
        })
      });
      const data = await response.json();
      if (data.error) {
        setAiResult(`AI 评估引擎遇到一些故障: ${data.error}`);
      } else {
        setAiResult(data.text || '暂无健康指导，一切指标正常！');
      }
    } catch (err: any) {
      console.error(err);
      setAiResult('无法生成养护诊断。请确认后端服务运行正常并配置了有效的 GEMINI_API_KEY。');
    } finally {
      setAiLoading(false);
    }
  };

  // Dog Options toggle state
  const [activeActionsDogId, setActiveActionsDogId] = useState<string | null>(null);

  // Active selected dog
  const selectedDog = dogs.find(d => d.id === selectedDogId);

  // Breed choices
  const breedList = ['全部品种', '金毛', '柴犬', '柯基', '拉布拉多', '法斗', '比格犬', '萨摩耶', '贵宾'];

  // Toggle favorite
  const handleToggleFavorite = (dogId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDogs(prev => prev.map(d => {
      if (d.id === dogId) {
        return { ...d, isFavorite: !d.isFavorite };
      }
      return d;
    }));
  };

  // Add new dog submit
  const handleAddDogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDogName) return;

    const newDog: Dog = {
      id: `dog_${Date.now()}`,
      name: newDogName,
      breed: newDogBreed,
      birthday: newDogBirthday,
      gender: newDogGender,
      weight: parseFloat(newDogWeight.toString()) || 10,
      status: newDogStatus,
      remarks: newDogRemarks || '暂无详细备注。',
      image: newDogImage,
      isFavorite: false,
      dailyTasks: [],
      healthLogs: [],
      growthPhotos: [newDogImage]
    };

    setDogs(prev => [newDog, ...prev]);
    onAddActivityLog('志诚', `登记了新成员 <strong>${newDogName}</strong> (${newDogBreed})。`, 'add_dog');
    setShowAddDogModal(false);

    // Reset fields
    setNewDogName('');
    setNewDogRemarks('');
  };

  // Delete dog handler
  const handleDeleteDog = (dogId: string) => {
    const dogToDelete = dogs.find(d => d.id === dogId);
    if (!dogToDelete) return;
    if (confirm(`您确定要删除宠物 "${dogToDelete.name}" 的所有录入档案吗？此操作不可逆。`)) {
      setDogs(prev => prev.filter(d => d.id !== dogId));
      setTasks(prev => prev.filter(t => t.dogId !== dogId));
      setHealthLogs(prev => prev.filter(h => h.dogId !== dogId));
      onAddActivityLog('系统', `删除了 <strong>${dogToDelete.name}</strong> 相关的全部医疗和看顾档案。`, 'system');
      setSelectedDogId(null);
    }
  };

  // Mark pet as sold
  const handleMarkAsSold = (dogId: string) => {
    const dog = dogs.find(d => d.id === dogId);
    if (!dog) return;
    setDogs(prev => prev.map(d => {
      if (d.id === dogId) {
        return { ...d, status: '已售出' };
      }
      return d;
    }));
    onAddActivityLog('志诚', `确认 <strong>${dog.name}</strong> 已办理成功售给收养人，转换档案状态。`, 'adopt');
    alert(`已将 "${dog.name}" 的状态标记为 "已售出"！已同步计入系统交易日志。`);
  };

  // Edit dog stats submit
  const handleEditDogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDog) return;

    setDogs(prev => prev.map(d => {
      if (d.id === selectedDog.id) {
        return {
          ...d,
          name: newDogName || d.name,
          breed: newDogBreed || d.breed,
          birthday: newDogBirthday || d.birthday,
          gender: newDogGender,
          weight: parseFloat(newDogWeight.toString()) || d.weight,
          status: newDogStatus,
          remarks: newDogRemarks || d.remarks,
          image: newDogImage || d.image
        };
      }
      return d;
    }));

    onAddActivityLog('志诚', `更新了成员 <strong>${newDogName || selectedDog.name}</strong> 的生理基础状况参数。`, 'system');
    setShowEditDogModal(false);
  };

  // Open edit modal
  const openEditDogModal = (dog: Dog) => {
    setNewDogName(dog.name);
    setNewDogBreed(dog.breed);
    setNewDogBirthday(dog.birthday);
    setNewDogGender(dog.gender);
    setNewDogWeight(dog.weight);
    setNewDogStatus(dog.status);
    setNewDogRemarks(dog.remarks);
    setNewDogImage(dog.image);
    setShowEditDogModal(true);
  };

  // Add Task submit for current dog details
  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle || !selectedDog) return;

    const newTask: Task = {
      id: `task_${Date.now()}`,
      title: newTaskTitle,
      time: newTaskTime,
      frequency: newTaskFreq,
      isCompleted: false,
      type: newTaskType,
      dogId: selectedDog.id,
      dogName: selectedDog.name
    };

    setTasks(prev => [...prev, newTask]);
    setShowAddTaskModal(false);
    setNewTaskTitle('');
  };

  // Add Health log submit for current dog details
  const handleAddHealthLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogTitle || !selectedDog) return;

    const newLog: HealthLog = {
      id: `log_${Date.now()}`,
      title: newLogTitle,
      date: new Date().toISOString().split('T')[0],
      type: newLogType,
      dogId: selectedDog.id,
      dogName: selectedDog.name,
      dogBreed: selectedDog.breed,
      details: newLogDetails || '记录日常保健一切正常。',
      hospital: '居家护理/合作诊所',
      doctor: '主理人 老陈',
      stats: newLogType === '常规体检' ? {
        weight: newLogWeight ? `${newLogWeight}kg` : undefined,
        temperature: newLogTemp ? `${newLogTemp}°C` : undefined,
        heartRate: newLogHeart ? `${newLogHeart}bpm` : undefined,
        healthStatus: selectedDog.status
      } : undefined
    };

    setHealthLogs(prev => [newLog, ...prev]);
    setShowAddHealthLogModal(false);
    setNewLogTitle('');
    setNewLogDetails('');
    setNewLogWeight('');
    setNewLogTemp('');
    setNewLogHeart('');
  };

  // Filtered collection of dogs
  const filteredDogs = dogs.filter(dog => {
    const matchSearch = dog.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        dog.breed.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === '全部' || dog.status === statusFilter;
    const matchBreed = breedFilter === '全部品种' || dog.breed === breedFilter;
    return matchSearch && matchStatus && matchBreed;
  });

  return (
    <div className="space-y-6 select-none animate-fade-in">
      {selectedDogId === null ? (
        // LIST VIEW OF ALL PETS
        <>
          {/* Header section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-headline font-bold text-[#161d1b]">狗狗明细列表</h1>
              <p className="text-sm text-[#3c4a46] mt-1 opacity-90">汇总和监控在场爱宠状态，登记新入库资质明细。</p>
            </div>
            <button
              onClick={() => {
                setNewDogName('');
                setNewDogRemarks('');
                setShowAddDogModal(true);
              }}
              className="bg-[#8d4f00] text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-[#744000] active:scale-95 transition-all text-sm shadow-md cursor-pointer"
            >
              <PlusCircle className="w-5 h-5" />
              <span>新增狗只档案</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="bg-white p-4.5 rounded-2xl card-shadow border border-[#bacac5]/15 flex flex-col md:flex-row flex-wrap md:items-center justify-between gap-4">
            
            {/* Status Tabs */}
            <div className="flex items-center gap-3 border-r border-[#bacac5]/20 pr-4">
              <span className="text-xs font-bold text-[#3c4a46] uppercase">状态分类:</span>
              <div className="flex gap-1.5">
                {(['全部', '健康', '生病', '已售出'] as const).map(status => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                      statusFilter === status 
                        ? 'bg-[#2dd4bf] text-[#00574d]' 
                        : 'text-[#3c4a46] hover:bg-[#eef5f2] hover:text-[#006b5f]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Breed selector */}
            <div className="flex items-center gap-2.5 flex-grow min-w-[150px]">
              <span className="text-xs font-bold text-[#3c4a46] uppercase">品种：</span>
              <select
                value={breedFilter}
                onChange={(e) => setBreedFilter(e.target.value)}
                className="bg-[#f4fbf8] border border-[#bacac5]/30 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#2dd4bf] focus:border-[#2dd4bf] text-[#161d1b] select-none cursor-pointer font-medium"
              >
                {breedList.map(breed => (
                  <option key={breed} value={breed}>{breed}</option>
                ))}
              </select>
            </div>

            {/* Grid vs List Toggles & Search */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#3c4a46]/80" />
                <input
                  type="text"
                  placeholder="搜索名称或犬品种..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-[#eef5f2] text-xs py-2 pl-9 pr-4 rounded-full border-none focus:ring-2 focus:ring-[#2dd4bf] w-52 font-medium"
                />
              </div>

              <div className="flex bg-[#eef5f2] rounded-lg p-0.5 border border-[#bacac5]/15">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white text-[#006b5f] shadow-sm' : 'text-[#3c4a46]'}`}
                  title="网格排版"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white text-[#006b5f] shadow-sm' : 'text-[#3c4a46]'}`}
                  title="列表大版"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Dogs main display template layout */}
          {filteredDogs.length > 0 ? (
            <div className={`${
              viewMode === 'grid' 
                ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6'
                : 'flex flex-col gap-4'
            }`}>
              {filteredDogs.map(dog => (
                <div
                  key={dog.id}
                  onClick={() => {
                    setSelectedDogId(dog.id);
                    setProfileTab('tasks');
                  }}
                  className={`bg-white rounded-2xl card-shadow border border-[#bacac5]/10 hover:border-[#2dd4bf]/20 transition-all overflow-hidden flex cursor-pointer group select-none relative ${
                    viewMode === 'grid' ? 'flex-col' : 'flex-row items-center p-4'
                  }`}
                >
                  {/* Favourite heart floating */}
                  <button
                    onClick={(e) => handleToggleFavorite(dog.id, e)}
                    className="absolute top-3 left-4 z-10 p-2.5 bg-white/70 backdrop-blur-md rounded-full shadow-sm hover:scale-115 active:scale-95 transition-all outline-none"
                  >
                    <Heart className={`w-4 text-[#ba1a1a] h-4 transition-all ${dog.isFavorite ? 'fill-[#ba1a1a] stroke-[#ba1a1a]' : 'stroke-gray-400'}`} />
                  </button>

                  {/* Profile Image container */}
                  <div className={`relative overflow-hidden ${viewMode === 'grid' ? 'h-48 w-full' : 'h-24 w-24 rounded-xl shrink-0'}`}>
                    <img
                      src={dog.image}
                      alt={dog.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                    />
                    <div className="absolute top-3 right-3 shrink-0">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold backdrop-blur-lg border ${
                        dog.status === '健康' 
                          ? 'bg-[#2dd4bf]/20 text-[#00574d] border-[#2dd4bf]/40 shadow-sm shadow-[#2dd4bf]/10' 
                          : dog.status === '生病'
                          ? 'bg-[#fd933d]/20 text-[#693300] border-[#fd933d]/45' 
                          : 'bg-gray-200/50 text-gray-700 border-gray-300'
                      }`}>
                        {dog.status}
                      </span>
                    </div>
                  </div>

                  {/* Descriptions block */}
                  <div className={`p-4 flex-grow flex flex-col justify-between ${viewMode === 'grid' ? '' : 'pl-6'}`}>
                    <div className="space-y-1">
                      <h3 className="text-lg font-headline font-extrabold text-[#161d1b]">{dog.name}</h3>
                      <p className="text-xs text-[#3c4a46] font-medium opacity-85">
                        {dog.breed} · {2026 - parseInt(dog.birthday.split('-')[0])}岁 · {dog.gender} · {dog.weight}kg
                      </p>
                      <p className="text-[11px] text-[#3c4a46]/70 line-clamp-1 italic mt-1.5">{dog.remarks}</p>
                    </div>

                    <div className={`flex items-center gap-2 pt-3 mt-3 border-t border-[#bacac5]/15 ${viewMode === 'grid' ? '' : 'justify-end md:border-none md:mt-0 md:pt-0'}`}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDogId(dog.id);
                          setProfileTab('tasks');
                        }}
                        className="flex-grow bg-[#eef5f2] text-[#006b5f] hover:bg-[#2dd4bf] hover:text-[#00574d] text-xs font-bold py-2.5 rounded-xl transition-all text-center"
                      >
                        档案详情
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const isShowing = activeActionsDogId === dog.id;
                          setActiveActionsDogId(isShowing ? null : dog.id);
                        }}
                        className="w-10 h-10 flex items-center justify-center rounded-xl border border-[#bacac5]/30 hover:bg-[#eef5f2] text-[#3c4a46] transition-colors relative"
                      >
                        <Edit3 className="w-4 h-4" />
                        {/* Inline Actions bubble popup */}
                        {activeActionsDogId === dog.id && (
                          <div className="absolute right-0 bottom-11 bg-white border border-[#bacac5]/30 rounded-xl shadow-lg p-1.5 z-20 min-w-[120px] transition-all">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditDogModal(dog);
                                setActiveActionsDogId(null);
                              }}
                              className="w-full text-left text-xs text-gray-700 hover:bg-[#eef5f2] hover:text-[#006b5f] rounded-lg px-2.5 py-1.5 flex items-center gap-1.5"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>修改基础参数</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkAsSold(dog.id);
                                setActiveActionsDogId(null);
                              }}
                              className="w-full text-left text-xs text-gray-700 hover:bg-[#eef5f2] hover:text-[#944a00] rounded-lg px-2.5 py-1.5 flex items-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>标记为已售出</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteDog(dog.id);
                                setActiveActionsDogId(null);
                              }}
                              className="w-full text-left text-xs text-red-600 hover:bg-red-50 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>注销删除档案</span>
                            </button>
                          </div>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-16 bg-white border border-dashed border-[#bacac5]/40 rounded-2xl text-[#3c4a46] card-shadow text-center">
              <AlertCircle className="w-12 h-12 text-[#bacac5] mb-3" />
              <p className="text-base font-bold">暂无匹配该筛选条件下的狗狗</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('全部');
                  setBreedFilter('全部品种');
                }}
                className="mt-3 text-xs text-[#006b5f] hover:underline font-bold"
              >
                重置清空筛选条件
              </button>
            </div>
          )}
        </>
      ) : (
        // DETAIL VIEW FOR SELECTED DOG
        <div className="space-y-6">
          {/* Header row details */}
          <div className="flex justify-between items-center bg-white p-4.5 rounded-2xl card-shadow border border-[#bacac5]/15">
            <button
              onClick={() => setSelectedDogId(null)}
              className="flex items-center gap-2 text-[#006b5f] hover:text-[#005047] font-bold text-sm cursor-pointer active:scale-95 transition-all hover:bg-[#eef5f2] px-3.5 py-1.5 rounded-lg border border-[#bacac5]/20"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回列表</span>
            </button>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => openEditDogModal(selectedDog!)}
                className="px-4 py-2 bg-[#eef5f2] border border-[#bacac5]/30 rounded-xl text-xs font-bold text-[#006b5f] hover:bg-[#2dd4bf] hover:text-[#00574d] transition-all cursor-pointer"
              >
                修改基本资料
              </button>
              {selectedDog?.status !== '已售出' && (
                <button
                  onClick={() => handleMarkAsSold(selectedDog!.id)}
                  className="px-4 py-2 bg-[#fd933d]/15 hover:bg-[#fd933d]/25 border border-[#fd933d]/30 text-[#944a00] rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  登记已售出/被认领
                </button>
              )}
              <button
                onClick={() => handleDeleteDog(selectedDog!.id)}
                className="px-4 py-2 bg-[#ba1a1a] text-white rounded-xl text-xs font-bold hover:brightness-110 transition-all cursor-pointer"
              >
                删除/注销本档
              </button>
            </div>
          </div>

          {/* Profile Card Header section */}
          <section className="bg-white p-6 rounded-2xl card-shadow border border-[#bacac5]/15 flex flex-col md:flex-row gap-6 items-center md:items-start select-none">
            <div className="relative shrink-0">
              <img
                src={selectedDog?.image}
                alt={selectedDog?.name}
                referrerPolicy="no-referrer"
                className="w-48 h-48 rounded-2xl object-cover shadow-md border border-[#bacac5]/20"
              />
              <div className="absolute bottom-2.5 right-2.5 bg-[#006b5f] text-white p-2 rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all">
                <Camera className="w-4 h-4" />
              </div>
            </div>

            <div className="flex-grow space-y-4 text-center md:text-left min-w-0">
              <div className="flex flex-col md:flex-row md:items-center gap-3 justify-center md:justify-start">
                <h2 className="text-3xl font-headline font-bold text-[#161d1b] truncate">{selectedDog?.name}</h2>
                <span className={`px-4 py-0.5 rounded-full text-xs font-bold self-center border ${
                  selectedDog?.status === '健康' 
                    ? 'bg-[#2dd4bf]/20 text-[#00574d] border-[#2dd4bf]/40' 
                    : selectedDog?.status === '生病'
                    ? 'bg-[#ba1a1a]/15 text-[#ba1a1a] border-[#ba1a1a]/15' 
                    : 'bg-gray-100 text-gray-500 border-gray-200'
                }`}>
                  {selectedDog?.status}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-1">
                <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-[#3c4a46]/70 uppercase tracking-wider">犬种</p>
                  <p className="font-extrabold text-sm text-[#161d1b] mt-0.5">{selectedDog?.breed}</p>
                </div>
                <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-[#3c4a46]/70 uppercase tracking-wider">生日</p>
                  <p className="font-extrabold text-sm text-[#161d1b] mt-0.5">{selectedDog?.birthday}</p>
                </div>
                <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-[#3c4a46]/70 uppercase tracking-wider">性别</p>
                  <p className="font-extrabold text-sm text-[#161d1b] mt-0.5">{selectedDog?.gender}性</p>
                </div>
                <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-[#3c4a46]/70 uppercase tracking-wider">体重</p>
                  <p className="font-extrabold text-sm text-[#161d1b] mt-0.5">{selectedDog?.weight} kg</p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#bacac5]/20">
                <p className="text-[#3c4a46] text-xs leading-relaxed">
                  <strong className="text-[#161d1b] block mb-1">健康与行为备注 (Remarks):</strong>
                  {selectedDog?.remarks}
                </p>
              </div>
            </div>
          </section>

          {/* AI Companion Workshop */}
          <section className="bg-gradient-to-r from-[#006b5f]/5 to-[#2dd4bf]/5 border border-emerald-200 p-5 rounded-2xl card-shadow select-none space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#006b5f]" />
                <div>
                  <h3 className="text-sm font-bold text-[#161d1b]">老陈的 AI 智脑宠物工坊</h3>
                  <p className="text-[10px] text-[#3c4a46]/80 mt-0.5">一键生成繁育与营销方案，让你的宠舍管理插上大模型的翅膀</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleGenerateAiMarketing}
                  disabled={aiLoading}
                  className="px-3.5 py-1.5 bg-[#006b5f] text-white hover:bg-[#005047] disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg font-bold text-xs shadow-sm flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>生成朋友圈宣发</span>
                </button>
                <button
                  onClick={handleGenerateAiHealth}
                  disabled={aiLoading}
                  className="px-3.5 py-1.5 bg-[#eef5f2] border border-[#bacac5]/40 text-[#006b5f] hover:bg-[#2dd4bf]/20 disabled:bg-gray-100 disabled:cursor-not-allowed rounded-lg font-bold text-xs flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>AI 繁育与健康评估</span>
                </button>
              </div>
            </div>

            {/* AI Output segment */}
            {(aiLoading || aiResult) && (
              <div className="bg-white rounded-xl border border-emerald-100 p-4 relative animate-scale-up">
                {aiLoading ? (
                  <div className="flex flex-col items-center justify-center py-6 space-y-2">
                    <div className="w-6 h-6 border-2 border-[#2dd4bf] border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[10px] text-gray-500 font-semibold animate-pulse">老陈的 AI 正在结合指标写稿中，请稍候...</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                      <span className="text-[10px] font-bold text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {aiResultType === 'marketing' ? '✨ 宠新星获客宣传卡片' : '🩺 AI 专家养生理护方案'}
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(aiResult);
                          alert('已成功复制该 AI 方案到剪切板！');
                        }}
                        className="text-[10px] font-bold text-gray-500 hover:text-[#006b5f] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                        <span>一键复制</span>
                      </button>
                    </div>
                    <div className="text-xs text-[#3c4a46] font-medium leading-relaxed whitespace-pre-wrap selection:bg-[#2dd4bf]/20">
                      {aiResult}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Sub menu Tabs */}
          <div className="flex border-b border-[#bacac5]/20 gap-8 overflow-x-auto no-scrollbar pt-2 select-none">
            <button
              onClick={() => setProfileTab('tasks')}
              className={`pb-3 text-sm font-bold transition-all relative ${
                profileTab === 'tasks' ? 'text-[#006b5f]' : 'text-[#3c4a46]/70 hover:text-[#006b5f]'
              }`}
            >
              日常任务管理
              {profileTab === 'tasks' && <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#006b5f] rounded-full"></div>}
            </button>
            <button
              onClick={() => setProfileTab('health')}
              className={`pb-3 text-sm font-bold transition-all relative ${
                profileTab === 'health' ? 'text-[#006b5f]' : 'text-[#3c4a46]/70 hover:text-[#006b5f]'
              }`}
            >
              健康与疫苗历史
              {profileTab === 'health' && <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#006b5f] rounded-full"></div>}
            </button>
            <button
              onClick={() => setProfileTab('gallery')}
              className={`pb-3 text-sm font-bold transition-all relative ${
                profileTab === 'gallery' ? 'text-[#006b5f]' : 'text-[#3c4a46]/70 hover:text-[#006b5f]'
              }`}
            >
              成长追踪相册
              {profileTab === 'gallery' && <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#006b5f] rounded-full"></div>}
            </button>
          </div>

          {/* Dynamic Tab Body rendering */}
          <div className="space-y-4">
            {/* TAB: TASKS */}
            {profileTab === 'tasks' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-base font-bold text-[#161d1b]">狗狗专属日常看护任务</h3>
                  <button
                    onClick={() => setShowAddTaskModal(true)}
                    className="flex items-center gap-1 text-xs text-[#006b5f] font-bold hover:underline"
                  >
                    <Plus className="w-4 h-4" />
                    <span>分配日常新任务</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {tasks.filter(t => t.dogId === selectedDogId).map(task => (
                    <div
                      key={task.id}
                      className={`p-4 bg-white rounded-2xl card-shadow border border-[#bacac5]/10 flex items-center justify-between transition-all ${
                        task.isCompleted ? 'opacity-65 scale-[0.99] bg-gray-50/50' : 'bg-white interactive-shadow border-l-4 border-l-[#2dd4bf]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-[#006b5f] bg-[#eef5f2] ${task.isCompleted ? 'bg-gray-100 text-gray-400' : ''}`}>
                          <ClipboardList className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <p className={`font-bold text-sm text-[#161d1b] ${task.isCompleted ? 'line-through text-gray-400' : ''}`}>{task.title}</p>
                          <p className="text-[10px] text-[#3c4a46] opacity-75 mt-0.5">{task.time} · {task.frequency}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={task.isCompleted}
                          onChange={() => {
                            setTasks(prev => prev.map(t => t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t));
                          }}
                          className="w-5 h-5 rounded text-[#006b5f] focus:ring-[#006b5f] border-gray-300 cursor-pointer"
                        />
                      </div>
                    </div>
                  ))}
                  {tasks.filter(t => t.dogId === selectedDogId).length === 0 && (
                    <p className="text-xs text-[#3c4a46] italic md:col-span-3 p-4 bg-white/50 rounded-xl text-center">
                      该爱犬目前没有专属的日常管理任务，点击右上角为它定制投喂、日常清理或疫苗安排。
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB: HEALTH */}
            {profileTab === 'health' && (
              <div className="space-y-4 animate-fade-in relative pl-8 select-none">
                <div className="flex justify-between items-center px-1 pb-2">
                  <h3 className="text-base font-bold text-[#161d1b]">专属医疗监测日志</h3>
                  <button
                    onClick={() => setShowAddHealthLogModal(true)}
                    className="bg-[#944a00] text-white px-3.5 py-1.5 rounded-xl text-xs font-bold hover:brightness-115 active:scale-95 transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>补充健康档案/记录异常</span>
                  </button>
                </div>

                <div className="absolute left-3 top-14 bottom-2 w-0.5 bg-[#bacac5]/40 rounded-full"></div>

                {healthLogs.filter(h => h.dogId === selectedDogId).map(log => (
                  <div key={log.id} className="relative group">
                    <div className="absolute -left-7 top-[18px] w-3.5 h-3.5 rounded-full border-2 border-white bg-[#006b5f] group-hover:scale-125 transition-transform z-10 shadow-sm"></div>
                    <div className="bg-white rounded-2xl card-shadow border border-[#bacac5]/10 p-5 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold bg-[#eef5f2] text-[#006b5f] px-2.5 py-0.5 rounded-full border border-[#2dd4bf]/20">
                              {log.type}
                            </span>
                            <span className="text-xs text-[#3c4a46] font-semibold">{log.date}</span>
                          </div>
                          <h4 className="text-base font-extrabold text-[#161d1b] pt-1">{log.title}</h4>
                        </div>
                      </div>
                      
                      <p className="text-xs text-[#3c4a46] mt-2.5 leading-relaxed bg-[#f4fbf8]/80 p-3 rounded-xl border-l-2 border-l-[#006b5f]">
                        {log.details}
                      </p>

                      {log.stats && (
                        <div className="grid grid-cols-3 gap-3 mt-3">
                          {log.stats.weight && (
                            <div className="bg-gray-50 p-2 rounded-lg text-center border border-gray-100">
                              <span className="text-[9px] text-[#3c4a46] block uppercase tracking-wider">体重</span>
                              <span className="text-xs font-bold text-[#006b5f]">{log.stats.weight}</span>
                            </div>
                          )}
                          {log.stats.temperature && (
                            <div className="bg-gray-50 p-2 rounded-lg text-center border border-gray-100">
                              <span className="text-[9px] text-[#3c4a46] block uppercase tracking-wider">体温</span>
                              <span className="text-xs font-bold text-[#006b5f]">{log.stats.temperature}</span>
                            </div>
                          )}
                          {log.stats.heartRate && (
                            <div className="bg-gray-50 p-2 rounded-lg text-center border border-gray-100">
                              <span className="text-[9px] text-[#3c4a46] block uppercase tracking-wider">心率</span>
                              <span className="text-xs font-bold text-[#006b5f]">{log.stats.heartRate}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {log.attachments && log.attachments.length > 0 && (
                        <div className="flex gap-2 mt-4">
                          {log.attachments.map((img, i) => (
                            <div key={i} className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 shadow-sm border border-gray-200">
                              <img src={img} alt="附件照片" className="w-full h-full object-cover" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {healthLogs.filter(h => h.dogId === selectedDogId).length === 0 && (
                  <p className="text-xs text-[#3c4a46] italic p-4 bg-white/50 rounded-xl text-center">
                    该爱犬暂无诊疗记录或疫苗历史，健康护航极度完美！
                  </p>
                )}
              </div>
            )}

            {/* TAB: GALLERY */}
            {profileTab === 'gallery' && (
              <div className="space-y-4 animate-fade-in select-none">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-base font-bold text-[#161d1b]">成长瞬间视觉展示 Gallery</h3>
                  <button
                    onClick={() => {
                      const url = prompt('请输入新成长照片的热链接 URL 地址：', selectedDog?.image);
                      if (url) {
                        setDogs(prev => prev.map(d => {
                          if (d.id === selectedDog?.id) {
                            return { ...d, growthPhotos: [...(d.growthPhotos || []), url] };
                          }
                          return d;
                        }));
                      }
                    }}
                    className="flex items-center gap-1 text-xs text-[#006b5f] font-bold hover:underline bg-[#eef5f2] px-3.5 py-1.5 rounded-xl border border-[#bacac5]/20 cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>上传/上传瞬间</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {selectedDog?.growthPhotos?.map((photo, i) => (
                    <div 
                      key={i} 
                      className="bg-white p-2.5 rounded-2xl card-shadow border border-[#bacac5]/10 hover:border-[#2dd4bf]/40 transition-colors aspect-square overflow-hidden hover:scale-103 transition-transform"
                    >
                      <img
                        src={photo}
                        alt="成长记录照片"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-xl"
                      />
                    </div>
                  ))}
                  {(!selectedDog?.growthPhotos || selectedDog.growthPhotos.length === 0) && (
                    <p className="text-xs text-[#3c4a46] italic md:col-span-4 p-8 bg-white/50 rounded-xl text-center">
                      暂无视觉成长照片，点击右上角为它上传第一张萌照。
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: ADD DOG */}
      {showAddDogModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form 
            onSubmit={handleAddDogSubmit}
            className="bg-white rounded-2xl p-6 max-w-lg w-full border border-gray-100 shadow-2xl relative animate-scale-up max-h-[90vh] overflow-y-auto custom-scrollbar"
          >
            <h3 className="text-xl font-headline font-bold text-[#8d4f00] mb-4 flex items-center gap-2">
              <PlusCircle className="w-5 h-5" />
              <span>新增狗狗建档</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">狗狗名字 Name *</label>
                  <input
                    type="text"
                    required
                    value={newDogName}
                    onChange={(e) => setNewDogName(e.target.value)}
                    placeholder="请输入名字（如：球球、叮叮）"
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#8d4f00] font-medium text-[#161d1b]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">品种 Breed *</label>
                  <select
                    value={newDogBreed}
                    onChange={(e) => setNewDogBreed(e.target.value)}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#8d4f00] font-medium text-[#161d1b]"
                  >
                    {breedList.filter(b => b !== '全部品种').map(breed => (
                      <option key={breed} value={breed}>{breed}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">生日 Birthday *</label>
                  <input
                    type="date"
                    required
                    value={newDogBirthday}
                    onChange={(e) => setNewDogBirthday(e.target.value)}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-1.5 px-2.5 focus:ring-2 focus:ring-[#8d4f00] font-medium text-[#161d1b]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">性别 Gender</label>
                  <select
                    value={newDogGender}
                    onChange={(e) => setNewDogGender(e.target.value as '公' | '母')}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#8d4f00] font-medium"
                  >
                    <option value="公">公</option>
                    <option value="母">母</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">体重 Weight (kg) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={newDogWeight}
                    onChange={(e) => setNewDogWeight(parseFloat(e.target.value) || 12)}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#8d4f00] font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">状态 Status</label>
                <div className="flex gap-4 p-1.5 bg-[#eef5f2] rounded-xl">
                  {(['健康', '生病', '已售出'] as const).map(style => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setNewDogStatus(style)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        newDogStatus === style 
                          ? 'bg-[#8d4f00] text-white' 
                          : 'text-[#3c4a46] hover:bg-white/50'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">照片 URL 链接地址 (ImageUrl)</label>
                <input
                  type="url"
                  value={newDogImage}
                  onChange={(e) => setNewDogImage(e.target.value)}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#8d4f00] font-medium"
                />
                <div className="flex gap-2.5 pt-1 overflow-x-auto no-scrollbar">
                  <span className="text-[10px] text-gray-500 self-center">预设：</span>
                  {[
                    'https://lh3.googleusercontent.com/aida-public/AB6AXuAxNFqBdbZ02A5JOpV0VQoJSENyLg9wzS7WbovXpKr-dVhIOI3ybWBg4zVjlzIbAR5LwrY-kclQNqmy3Zs7A20W29zeNJJ5CRIuXgTWsj79xrZxNo7CJRAsfCdaj4WnfF6rssbxvHKZaH2xXBelpgyFQTNN4XI4TZLbe2zFgvplkzh1R9pAXhDAGh7yEPFB0Xhh7-MgaN_3KuUfWep9BT-yIiqF0PNL9OwfyQ3YJflXlxaS9YrSddipjtjuesS2YYlKfB5t6kv2PUM',
                    'https://lh3.googleusercontent.com/aida-public/AB6AXuDm0LMKyR2SBYlcT4EuwfhlulOI7GmFj2RmJd19YiaqtvKb0doF_9BRnyzB-2o7zB_YSyvoJx4Qiue8K1qLHeRsU4xuQreKknHODVsW54AWSUYtweGi1P4HdznAotY_CyD_WsJi6okYj877sEKE_RHMcfAxqPIEckTwmgHm7C1Ruvq5ICE4qnaepIHq0wZUSjVZhc16V_xYOoeFQN6sNtx01YBP10MwdWzkIPu_FbyQlGCXOFmmHG4bWZUpx1jr3HldHcuw9NiObCw',
                    'https://lh3.googleusercontent.com/aida-public/AB6AXuAh63_jYJJ_Tj5AnLXMK1L1t_X4RzAcNJg2WmHeDKAqILacPe9o4YEJAvAuH47nDmJ8rWTFsu9ZMFbBYXLPnUteJjQDWe93mRdEMGuNrfWveLbeDmkwpF7CJQ-hFSTkPMqgVJupVlT764CTLslvyhEDv388Z76yc0UZ4aCp7eFfFK4tUdkL0MrbWJ4XeCNxKQS_qUUCy9znAOja6W77rbTdLS1A_m2YglQ_NLQb_BUsXqP_UHF0bzgQYZy5x7sLI43yIOcakgk45zU',
                    'https://lh3.googleusercontent.com/aida-public/AB6AXuAlENDOH3icoz1LhdWVYDIkZ3qp_9KjvSc-8t7FJTGMAJYJF_KHltlZe2jis9DlIY_0L_cc4_REr7_WsTQGifEFMU_3PwTABxJo8P5efQ6Ujdxykw-anGMl16evVvlZ1zSpqsXzNkDnOAM7d4T46Ybk3d8jlHlbGFjbUD4iJgZeZ2VvuW85sutY7SQ5v2M8Zu0LflARsIPw_4kTw2AsiwbPsbB-3eIWXGNUSAhj0b9nrZFWawOdE4dTMDiW7NfjJZP3q72X-9wISJ4'
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setNewDogImage(preset)}
                      className={`w-9 h-9 shrink-0 rounded-lg overflow-hidden border-2 ${newDogImage === preset ? 'border-[#8d4f00]' : 'border-transparent'}`}
                    >
                      <img src={preset} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">备注 / Remarks</label>
                <textarea
                  value={newDogRemarks}
                  onChange={(e) => setNewDogRemarks(e.target.value)}
                  placeholder="入库时有无过敏、饮食偏好、习惯特征备注（如：喜欢接球、对鸡肉敏感）。"
                  rows={2}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#8d4f00] font-medium"
                ></textarea>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setShowAddDogModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-500 rounded-xl hover:bg-gray-100 transition-colors"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#8d4f00] hover:bg-[#744000] text-white rounded-xl transition-colors shadow"
              >
                保存建档
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT SELECTED DOG */}
      {showEditDogModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form 
            onSubmit={handleEditDogSubmit}
            className="bg-white rounded-2xl p-6 max-w-lg w-full border border-gray-100 shadow-2xl relative animate-scale-up max-h-[90vh] overflow-y-auto custom-scrollbar"
          >
            <h3 className="text-xl font-headline font-bold text-[#006b5f] mb-4 flex items-center gap-2">
              <Edit3 className="w-5 h-5" />
              <span>修改生理健康及备注档案</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">名字 Name</label>
                  <input
                    type="text"
                    required
                    value={newDogName}
                    onChange={(e) => setNewDogName(e.target.value)}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f] font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">品种 Breed</label>
                  <select
                    value={newDogBreed}
                    onChange={(e) => setNewDogBreed(e.target.value)}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f] font-medium"
                  >
                    {breedList.filter(b => b !== '全部品种').map(breed => (
                      <option key={breed} value={breed}>{breed}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">生日 Birthday</label>
                  <input
                    type="date"
                    required
                    value={newDogBirthday}
                    onChange={(e) => setNewDogBirthday(e.target.value)}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-1.5 px-2.5 focus:ring-2 focus:ring-[#006b5f] font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">性别 Gender</label>
                  <select
                    value={newDogGender}
                    onChange={(e) => setNewDogGender(e.target.value as '公' | '母')}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f] font-medium"
                  >
                    <option value="公">公</option>
                    <option value="母">母</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">体重 Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={newDogWeight}
                    onChange={(e) => setNewDogWeight(parseFloat(e.target.value) || 12)}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f] font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">状态 Status</label>
                <div className="flex gap-4 p-1.5 bg-[#eef5f2] rounded-xl">
                  {(['健康', '生病', '已售出'] as const).map(style => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setNewDogStatus(style)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        newDogStatus === style 
                          ? 'bg-[#006b5f] text-white' 
                          : 'text-[#3c4a46] hover:bg-white/50'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">图片 URL 地址 (ImageUrl)</label>
                <input
                  type="url"
                  value={newDogImage}
                  onChange={(e) => setNewDogImage(e.target.value)}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f] font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">备注 / Behavioral Profile</label>
                <textarea
                  value={newDogRemarks}
                  onChange={(e) => setNewDogRemarks(e.target.value)}
                  rows={2}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f] font-medium"
                ></textarea>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setShowEditDogModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-500 rounded-xl hover:bg-gray-100 transition-colors"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#006b5f] hover:bg-[#005047] text-white rounded-xl transition-colors shadow"
              >
                更新保存
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ASSIGN TASK TO CURRENT DOG */}
      {showAddTaskModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form 
            onSubmit={handleAddTaskSubmit}
            className="bg-white rounded-2xl p-6 max-w-sm w-full border border-gray-100 shadow-2xl relative animate-scale-up"
          >
            <h3 className="text-base font-headline font-bold text-[#006b5f] mb-4 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#2dd4bf]" />
              <span>分配日常看护任务 - 给 {selectedDog?.name}</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">任务类目名称 Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="如：喂食早餐、关节热敷、午后快走"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f] font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">执行时间 Time *</label>
                  <input
                    type="text"
                    required
                    placeholder="如：08:00, 15:30"
                    value={newTaskTime}
                    onChange={(e) => setNewTaskTime(e.target.value)}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f] font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#3c4a46]">任务频次 Frequency</label>
                  <select
                    value={newTaskFreq}
                    onChange={(e) => setNewTaskFreq(e.target.value as '每日' | '每周' | '临时')}
                    className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f] font-medium"
                  >
                    <option value="每日">每日</option>
                    <option value="每周">每周</option>
                    <option value="临时">临时</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">任务功能指向 Type</label>
                <select
                  value={newTaskType}
                  onChange={(e) => setNewTaskType(e.target.value as 'feed' | 'clean' | 'care' | 'exercise')}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#006b5f] font-medium"
                >
                  <option value="feed">饮食饮水管理 (喂食)</option>
                  <option value="clean">环境治理卫生 (大扫除)</option>
                  <option value="care">日常美容医疗 (给药洗澡)</option>
                  <option value="exercise">户外有氧运动 (散步)</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setShowAddTaskModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-500 rounded-xl hover:bg-gray-100"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#006b5f] text-white rounded-xl hover:bg-[#005047] transition-colors"
              >
                确认分派
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD HEALTH CLINIC LOG */}
      {showAddHealthLogModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form 
            onSubmit={handleAddHealthLogSubmit}
            className="bg-white rounded-2xl p-6 max-w-sm w-full border border-gray-100 shadow-2xl relative animate-scale-up"
          >
            <h3 className="text-base font-headline font-bold text-[#944a00] mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#ffac5a]" />
              <span>录入诊疗/疫苗日志 - 给 {selectedDog?.name}</span>
            </h3>

            <div className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">日志主题 / 诊断项目名称 *</label>
                <input
                  type="text"
                  required
                  placeholder="如：猫胃动力调理、年度狂犬加强针"
                  value={newLogTitle}
                  onChange={(e) => setNewLogTitle(e.target.value)}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#944a00] font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">日志分类 Type</label>
                <select
                  value={newLogType}
                  onChange={(e) => setNewLogType(e.target.value as '疫苗记录' | '常规体检' | '医疗诊断')}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#944a00] font-medium animate-fade-in"
                >
                  <option value="常规体检">常规体检 (生理物理学数据追踪)</option>
                  <option value="医疗诊断">医疗诊断 (病重记录及给药)</option>
                  <option value="疫苗记录">疫苗记录 (疫苗及打针核实)</option>
                </select>
              </div>

              {/* Conditional body metrics for checkups */}
              {newLogType === '常规体检' && (
                <div className="grid grid-cols-3 gap-2 p-2 bg-[#ffac5a]/10 rounded-xl border border-[#ffac5a]/25 animate-fade-in">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-500 scale-90">体重(kg)</label>
                    <input
                      type="text"
                      placeholder="e.g. 12.5"
                      value={newLogWeight}
                      onChange={(e) => setNewLogWeight(e.target.value)}
                      className="w-full bg-white border-gray-200 rounded text-center text-xs py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-500 scale-90">体温(°C)</label>
                    <input
                      type="text"
                      placeholder="e.g. 38.3"
                      value={newLogTemp}
                      onChange={(e) => setNewLogTemp(e.target.value)}
                      className="w-full bg-white border-gray-200 rounded text-center text-xs py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-500 scale-90">心率(bpm)</label>
                    <input
                      type="text"
                      placeholder="e.g. 95"
                      value={newLogHeart}
                      onChange={(e) => setNewLogHeart(e.target.value)}
                      className="w-full bg-white border-gray-200 rounded text-center text-xs py-1"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-bold text-[#3c4a46]">诊疗过程及病症详细描述 *</label>
                <textarea
                  required
                  placeholder="请详细叙述本次兽医意见、检查情况，需要配合哪些特种药品服用..."
                  value={newLogDetails}
                  onChange={(e) => setNewLogDetails(e.target.value)}
                  rows={3}
                  className="w-full bg-[#f4fbf8] border-gray-300 rounded-xl text-xs py-2 px-3 focus:ring-2 focus:ring-[#944a00] font-medium"
                ></textarea>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setShowAddHealthLogModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-500 rounded-xl hover:bg-gray-100"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#944a00] text-white rounded-xl hover:bg-[#744000] transition-colors"
              >
                确认录入档案
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
