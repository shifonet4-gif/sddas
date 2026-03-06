import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { 
  User, Search, MessageSquare, Settings, LogOut, Monitor,
  Globe, Bell, Menu, X, ChevronRight, MapPin, 
  Briefcase, Star, Clock, DollarSign, Languages, Phone,
  Code, FileText, Camera, Edit3, CheckCircle2, AlertTriangle,
  ShieldCheck, Map as MapIcon, Lock as LockIcon
} from 'lucide-react';
import Logo from './Logo';
import { useLanguage } from '../context/LanguageContext';

interface EngineerPortalProps {
  user: any;
  onLogout: () => void;
}

const EngineerPortal: React.FC<EngineerPortalProps> = ({ user, onLogout }) => {
  const { t, language, setLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState('profile');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [availableJobs, setAvailableJobs] = useState<any[]>([]);

  useEffect(() => {
    const unsubAvailable = onSnapshot(
      query(collection(db, "jobs"), where("status", "==", "Open")),
      (snapshot) => {
        setAvailableJobs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    );

    return () => unsubAvailable();
  }, []);

  const handleApplyJob = async (jobId: string) => {
    try {
      await updateDoc(doc(db, "jobs", jobId), {
        status: 'Assigned',
        engineerName: user?.fullName || user?.name || 'Unknown Engineer',
        engineerEmail: user?.email,
      });
      alert("Applied successfully!");
    } catch (error) {
      console.error("Error applying for job:", error);
      alert("Failed to apply. Please try again.");
    }
  };

  const pt = (t as any).portal;
  const cvT = pt.cv;

  const profilePicUrl = React.useMemo(() => {
    if (user?.profilePic instanceof File) {
      return URL.createObjectURL(user.profilePic);
    }
    return user?.profilePic || null;
  }, [user?.profilePic]);

  const cvUrl = React.useMemo(() => {
    if (user?.cvFile instanceof File) {
      return URL.createObjectURL(user.cvFile);
    }
    return user?.cvFile || null;
  }, [user?.cvFile]);

  const menuItems = [
    { 
      id: 'profile', 
      label: pt.menu.profile, 
      icon: User
    },
    { 
      id: 'jobs', 
      label: pt.menu.jobs, 
      icon: Search
    },
    { id: 'messages', label: pt.menu.messages, icon: MessageSquare },
    { 
      id: 'settings', 
      label: pt.menu.settings, 
      icon: Settings
    },
  ];

  const languages = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'ru', label: 'Русский', flag: '🇷🇺' },
    { code: 'uz', label: "O'zbek", flag: '🇺🇿' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="border-r border-gray-200 bg-white/80 backdrop-blur-xl sticky top-0 h-screen flex flex-col z-30"
      >
        <div className="p-6 flex items-center justify-between">
          <AnimatePresence mode="wait">
            {isSidebarOpen ? (
              <motion.div 
                key="full"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center gap-3 group"
              >
                <Logo isDark />
              </motion.div>
            ) : (
              <motion.div
                key="collapsed"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="flex items-center justify-center"
              >
                <div className="w-8 h-8 bg-brand-teal rounded-lg flex items-center justify-center">
                  <span className="text-slate-900 font-black text-xl">D</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-gray-900"
          >
            {isSidebarOpen ? <Menu className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => (
            <div 
              key={item.id} 
              className="relative"
            >
              <button
                onClick={() => {
                  setActiveTab(item.id);
                }}
                className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all group ${
                  activeTab === item.id 
                    ? 'bg-slate-900 text-white font-bold shadow-lg shadow-slate-900/20' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-brand-teal' : 'group-hover:text-brand-teal transition-colors'}`} />
                {isSidebarOpen && <span>{item.label}</span>}
              </button>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200 space-y-2">
          {/* Language Menu */}
          <div className="relative group">
            <button className="w-full flex items-center gap-4 p-4 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all">
              <Globe className="w-5 h-5" />
              {isSidebarOpen && (
                <div className="flex-1 flex items-center justify-between">
                  <span className="text-sm font-medium">{languages.find(l => l.code === language)?.label}</span>
                  <ChevronRight className="w-4 h-4 rotate-90" />
                </div>
              )}
            </button>
            <div className="absolute bottom-full left-0 w-full mb-2 bg-white border border-gray-200 rounded-xl overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 shadow-2xl">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setLanguage(lang.code as any)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-100 transition-colors ${
                    language === lang.code ? 'text-brand-teal bg-brand-teal/5' : 'text-gray-600'
                  }`}
                >
                  <span className="text-lg">{lang.flag}</span>
                  <span className="font-medium">{lang.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-4 p-4 text-red-400 hover:text-red-300 hover:bg-red-400/5 rounded-xl transition-all group"
          >
            <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
            {isSidebarOpen && <span className="text-sm font-bold uppercase tracking-widest">{pt.menu.logout}</span>}
          </button>
        </div>
    </motion.aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="h-20 border-b border-gray-200 bg-white/50 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-20">
          <h2 className="text-xl font-bold capitalize text-black">{menuItems.find(i => i.id === activeTab)?.label}</h2>
          <div className="flex items-center gap-6">
            <button className="relative p-2 text-gray-400 hover:text-gray-900 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-teal rounded-full border-2 border-white" />
            </button>
            <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-bold">{user?.fullName || 'Engineer'}</div>
                <div className="text-[10px] text-brand-teal uppercase tracking-widest font-bold">{pt.profile.verified}</div>
              </div>
              <div className="w-10 h-10 bg-brand-teal/10 border border-brand-teal/20 rounded-full flex items-center justify-center overflow-hidden">
                {profilePicUrl ? (
                  <img src={profilePicUrl} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <User className="w-5 h-5 text-brand-teal" />
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'profile' && (
              <motion.div 
                key="profile"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                {/* Profile Hero */}
                <div className="relative bg-white border border-gray-200 rounded-3xl p-8 overflow-hidden shadow-sm">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-brand-teal/5 blur-3xl -mr-32 -mt-32 rounded-full" />
                  <div className="relative flex flex-col md:flex-row gap-8 items-center md:items-start">
                    <div className="relative group">
                      <div className="w-32 h-32 bg-gray-50 border-2 border-gray-100 rounded-3xl flex items-center justify-center overflow-hidden">
                        {profilePicUrl ? (
                          <img src={profilePicUrl} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <User className="w-12 h-12 text-gray-300" />
                        )}
                      </div>
                      <button className="absolute -bottom-2 -right-2 p-2 bg-brand-teal text-white rounded-xl shadow-lg hover:scale-110 transition-transform">
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                        <h1 className="text-3xl font-bold text-black">{user?.fullName || 'John Doe'}</h1>
                        <div className="flex items-center gap-2 px-3 py-1 bg-brand-teal/10 border border-brand-teal/20 rounded-full">
                          <CheckCircle2 className="w-4 h-4 text-brand-teal" />
                          <span className="text-[10px] font-bold text-brand-teal uppercase tracking-widest">{pt.profile.verifiedEngineer}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap justify-center md:justify-start gap-6 text-gray-500 text-sm">
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-4 h-4" />
                          <span>{user?.specialization?.label || user?.specialization || 'Senior Software Engineer'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          <span>{user?.city?.label || 'New York'}, {user?.country?.label || 'USA'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400">
                          <Globe className="w-4 h-4" />
                          <span>{user?.country?.label || 'USA'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400">
                          <MapIcon className="w-4 h-4" />
                          <span className="truncate max-w-[200px]">{user?.city?.label || 'New York'}, Full Location Details Verified</span>
                        </div>
                        <div className="flex items-center gap-2 text-brand-teal">
                          <Star className="w-4 h-4 fill-brand-teal" />
                          <span className="font-bold">4.9 (24 Reviews)</span>
                        </div>
                      </div>
                    </div>
                    <button className="px-6 py-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors flex items-center gap-2 font-semibold text-sm uppercase tracking-widest">
                      <Edit3 className="w-4 h-4" />
                      {pt.profile.edit}
                    </button>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {[
                    { label: pt.profile.stats.rate, value: `$${user?.hourlyRate || '50'}/hr`, icon: DollarSign },
                    { label: pt.profile.stats.experience, value: `${user?.experience || '5'}+ Years`, icon: Clock },
                    { label: pt.profile.stats.success, value: '98%', icon: CheckCircle2 },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center gap-4 shadow-sm">
                      <div className="w-12 h-12 bg-brand-teal/10 rounded-xl flex items-center justify-center">
                        <stat.icon className="w-6 h-6 text-brand-teal" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">{stat.label}</div>
                        <div className="text-xl font-bold">{stat.value}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Details Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                      <Code className="w-5 h-5 text-brand-teal" />
                      {pt.profile.skills}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(user?.skills) ? (
                        user.skills.map((skill: any) => (
                          <span key={skill.value || skill} className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm hover:border-brand-teal/30 transition-colors cursor-default">
                            {skill.label || skill}
                          </span>
                        ))
                      ) : (
                        (user?.skills || 'React, Node.js, TypeScript, AWS, Docker').split(',').map((skill: string) => (
                          <span key={skill} className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm hover:border-brand-teal/30 transition-colors cursor-default">
                            {skill.trim()}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                      <Languages className="w-5 h-5 text-brand-teal" />
                      {pt.profile.languages}
                    </h3>
                    <div className="space-y-4">
                      {(user?.languages || [{ name: 'English', level: 'C2' }, { name: 'Russian', level: 'B2' }]).map((lang: any, i: number) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-xl">
                          <span className="font-bold">{lang.name}</span>
                          <span className="text-xs px-2 py-1 bg-brand-teal/10 text-brand-teal rounded-md font-bold uppercase tracking-widest">
                            {lang.level}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Contact Info Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                      <Phone className="w-5 h-5 text-brand-teal" />
                      {pt.profile.contactInfo}
                    </h3>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-1">{(t as any).signup.fields.phoneNumber}</span>
                          <span className="text-lg font-bold">{user?.phoneCountryCode?.value} {user?.phoneNumber}</span>
                        </div>
                        <div className="w-10 h-10 bg-brand-teal/10 rounded-xl flex items-center justify-center">
                          <Phone className="w-5 h-5 text-brand-teal" />
                        </div>
                      </div>
                      {user?.whatsappNumber && (
                        <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-1">{(t as any).signup.fields.whatsappNumber}</span>
                            <span className="text-lg font-bold">{user?.whatsappCountryCode?.value} {user?.whatsappNumber}</span>
                          </div>
                          <div className="w-10 h-10 bg-[#25D366]/10 rounded-xl flex items-center justify-center">
                            <Phone className="w-5 h-5 text-[#25D366]" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CV Section */}
                  <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-brand-teal" />
                      CV / Resume
                    </h3>
                    <div className="p-6 bg-gray-50 border border-gray-100 rounded-2xl flex flex-col items-center text-center">
                      <div className="w-16 h-16 bg-brand-teal/10 rounded-2xl flex items-center justify-center mb-4">
                        <FileText className="w-8 h-8 text-brand-teal" />
                      </div>
                      <h4 className="font-bold mb-1">
                        {user?.cvFile instanceof File ? user.cvFile.name : 'Curriculum Vitae.pdf'}
                      </h4>
                      <p className="text-xs text-gray-400 mb-6 uppercase tracking-widest font-bold">Verified Document</p>
                      
                      {cvUrl && (
                        <a 
                          href={cvUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="w-full py-3 bg-brand-teal text-white font-semibold rounded-xl hover:bg-teal-300 transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
                        >
                          <Search className="w-4 h-4" /> {cvT.view}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'jobs' && (
              <motion.div 
                key="jobs"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                    <input 
                      type="text" 
                      placeholder={pt.jobs.searchPlaceholder}
                      className="w-full bg-white border border-gray-200 rounded-2xl py-4 pl-12 pr-6 focus:outline-none focus:border-brand-teal/50 transition-colors shadow-sm"
                    />
                  </div>
                  <button className="px-8 py-4 bg-brand-teal text-white font-semibold rounded-2xl hover:bg-teal-300 transition-colors">
                    {pt.jobs.searchBtn}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {availableJobs.map((job) => (
                    <div key={job.id} className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-brand-teal/30 transition-all group cursor-pointer shadow-sm">
                      <div className="flex flex-col md:flex-row gap-6">
                        <div className="w-16 h-16 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-brand-teal/5 transition-colors">
                          <Briefcase className="w-8 h-8 text-gray-300 group-hover:text-brand-teal transition-colors" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xl font-bold group-hover:text-brand-teal transition-colors">{job.title || job.subject}</h3>
                            <span className="text-brand-teal font-bold">{job.budget || '$50 - $100 / hr'}</span>
                          </div>
                          <div className="flex items-center gap-4 text-gray-400 text-sm mb-4">
                            <span>{job.clientName || 'DeskNet Client'}</span>
                            <span>•</span>
                            <span>{job.location || 'Remote'}</span>
                            <span>•</span>
                            <span>{job.createdAt ? new Date(job.createdAt.seconds * 1000).toLocaleDateString() : 'Recently'}</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {(job.skills || ['General IT', 'Support']).map((tag: string) => (
                              <span key={tag} className="px-3 py-1 bg-gray-50 border border-gray-100 rounded-lg text-xs">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center">
                          {job.status === 'Open' ? (
                            <button 
                              onClick={() => handleApplyJob(job.id)}
                              className="w-full md:w-auto px-6 py-3 border border-brand-teal/30 text-brand-teal rounded-xl hover:bg-brand-teal hover:text-white transition-all font-semibold text-sm uppercase tracking-widest"
                            >
                              {pt.jobs.apply}
                            </button>
                          ) : (
                            <span className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl font-bold text-xs uppercase tracking-widest">
                              {job.status}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {availableJobs.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
                      <p className="text-slate-400">No jobs found in this category.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'messages' && (
              <motion.div 
                key="messages"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-[calc(100vh-12rem)] bg-white border border-gray-200 rounded-3xl overflow-hidden flex shadow-sm"
              >
                <div className="w-80 border-r border-gray-100 flex flex-col">
                  <div className="p-6 border-b border-gray-100">
                    <h3 className="font-bold mb-4">{pt.messages.recent}</h3>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                      <input 
                        type="text" 
                        placeholder={pt.messages.searchPlaceholder}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    {[1, 2, 3].map((chat) => (
                      <button key={chat} className="w-full p-6 flex gap-4 hover:bg-gray-50 transition-colors border-b border-gray-100 text-left">
                        <div className="w-12 h-12 bg-gray-100 rounded-full shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold truncate">Sarah Wilson</span>
                            <span className="text-[10px] text-gray-400">10:45 AM</span>
                          </div>
                          <p className="text-xs text-gray-500 truncate">Hey John, I reviewed your proposal and...</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center text-gray-300">
                  <MessageSquare className="w-16 h-16 mb-4" />
                  <p className="text-lg">{pt.messages.empty}</p>
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-2xl mx-auto space-y-8"
              >
                <div className="bg-white border border-gray-200 rounded-3xl p-8 space-y-8 shadow-sm">
                  <section>
                    <h3 className="text-lg font-bold mb-6">{pt.settings.account}</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                        <div>
                          <div className="font-bold">{pt.settings.notifications}</div>
                          <div className="text-xs text-gray-500">{pt.settings.notificationsDesc}</div>
                        </div>
                        <div className="w-12 h-6 bg-brand-teal rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                        <div>
                          <div className="font-bold">{pt.settings.twoFactor}</div>
                          <div className="text-xs text-gray-500">{pt.settings.twoFactorDesc}</div>
                        </div>
                        <button className="text-xs font-bold text-brand-teal uppercase tracking-widest hover:underline">{pt.settings.enable}</button>
                      </div>
                    </div>
                  </section>

                  <section>
                    <h3 className="text-lg font-bold mb-6">{pt.settings.privacy}</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                        <div>
                          <div className="font-bold">{pt.settings.visibility}</div>
                          <div className="text-xs text-gray-500">{pt.settings.visibilityDesc}</div>
                        </div>
                        <div className="w-12 h-6 bg-brand-teal rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                        </div>
                      </div>
                    </div>
                  </section>

                  <button className="w-full py-4 bg-red-50 text-red-500 border border-red-100 rounded-2xl font-semibold hover:bg-red-100 transition-colors">
                    {pt.settings.delete}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default EngineerPortal;
