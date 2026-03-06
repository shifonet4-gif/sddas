import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Mail, Lock, Calendar, MapPin, Code, Clock, 
  DollarSign, Languages, Phone, FileText, Camera, 
  ArrowRight, Check, X, ChevronLeft, Search, Plus, Trash2, CheckCircle
} from 'lucide-react';
import Select from 'react-select';
import { Country, City } from 'country-state-city';
import ISO6391 from 'iso-639-1';
import { useLanguage } from '../context/LanguageContext';

interface EngineerSignUpFlowProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (data: any) => void;
  initialData?: any;
  initialStep?: number;
}

const EngineerSignUpFlow: React.FC<EngineerSignUpFlowProps> = ({ isOpen, onClose, onComplete, initialData, initialStep = 1 }) => {
  const { t } = useLanguage();
  const [step, setStep] = useState(initialStep);

  useEffect(() => {
    if (initialStep) setStep(initialStep);
  }, [initialStep, isOpen]);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    dobDay: null as any,
    dobMonth: null as any,
    dobYear: null as any,
    country: null as any,
    city: null as any,
    specializations: [] as any[],
    experience: '',
    skills: [] as any[],
    hourlyRate: '',
    halfDayRate: '',
    fullDayRate: '',
    languages: [] as { name: string, level: string }[],
    phoneCountryCode: null as any,
    phoneNumber: '',
    whatsappCountryCode: null as any,
    whatsappNumber: '',
    profilePic: null as File | null,
    cvFile: null as File | null,
  });

  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null);
  const [cvFileName, setCvFileName] = useState<string | null>(null);
  const [isProfilePicConfirmed, setIsProfilePicConfirmed] = useState(false);
  const [isCvConfirmed, setIsCvConfirmed] = useState(false);

  const [currentLang, setCurrentLang] = useState<any>(null);
  const [currentLevel, setCurrentLevel] = useState<any>(null);

  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        fullName: initialData.fullName || '',
        email: initialData.email || '',
        password: initialData.password || '',
      }));
    }
  }, [initialData]);

  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);

  const languageOptions = useMemo(() => 
    ISO6391.getAllNames().map(name => ({ value: name, label: name })),
  []);

  const proficiencyOptions = [
    { value: 'A1', label: 'A1 - Beginner' },
    { value: 'A2', label: 'A2 - Elementary' },
    { value: 'B1', label: 'B1 - Intermediate' },
    { value: 'B2', label: 'B2 - Upper Intermediate' },
    { value: 'C1', label: 'C1 - Advanced' },
    { value: 'C2', label: 'C2 - Proficient' },
  ];

  const specializationOptions = [
    { value: 'it_support', label: 'IT Support Specialist' },
    { value: 'network_eng', label: 'Network Engineer' },
    { value: 'sys_admin', label: 'System Administrator' },
    { value: 'cloud_infra', label: 'Cloud Infrastructure Engineer' },
    { value: 'cyber_analyst', label: 'Cybersecurity Analyst' },
    { value: 'service_desk', label: 'IT Service Desk Manager' },
    { value: 'hardware_tech', label: 'Hardware Technician' },
    { value: 'db_admin', label: 'Database Administrator' },
    { value: 'it_consultant', label: 'IT Consultant' },
    { value: 'infra_arch', label: 'Infrastructure Architect' },
    { value: 'tech_support', label: 'Technical Support Engineer' },
    { value: 'voip_eng', label: 'VoIP Engineer' },
  ];

  const skillOptions = [
    { value: 'active_directory', label: 'Active Directory' },
    { value: 'cisco', label: 'Cisco Networking' },
    { value: 'linux', label: 'Linux Administration' },
    { value: 'windows_server', label: 'Windows Server' },
    { value: 'vmware', label: 'VMware / Virtualization' },
    { value: 'azure', label: 'Microsoft Azure' },
    { value: 'aws', label: 'AWS Infrastructure' },
    { value: 'cybersecurity', label: 'Cybersecurity Tools' },
    { value: 'firewalls', label: 'Firewall Management' },
    { value: 'itil', label: 'ITIL Framework' },
    { value: 'office365', label: 'Office 365 Admin' },
    { value: 'powershell', label: 'PowerShell Scripting' },
    { value: 'bash', label: 'Bash Scripting' },
    { value: 'sql', label: 'SQL Database' },
    { value: 'hardware_repair', label: 'Hardware Repair' },
    { value: 'voip', label: 'VoIP Systems' },
    { value: 'monitoring', label: 'Network Monitoring (Zabbix/Nagios)' },
    { value: 'backup', label: 'Backup & Recovery' },
  ];

  useEffect(() => {
    const allCountries = Country.getAllCountries().map(c => ({
      value: c.isoCode,
      label: c.name,
      flag: c.flag,
      phonecode: c.phonecode.startsWith('+') ? c.phonecode : `+${c.phonecode}`
    }));
    setCountries(allCountries);
  }, []);

  useEffect(() => {
    if (formData.country) {
      const countryCities = City.getCitiesOfCountry(formData.country.value)?.map(c => ({
        value: c.name,
        label: c.name
      })) || [];
      setCities(countryCities);
      setFormData(prev => ({ ...prev, city: null }));
    } else {
      setCities([]);
    }
  }, [formData.country]);

  const days = Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }));
  const months = [
    { value: '1', label: 'January' }, { value: '2', label: 'February' }, { value: '3', label: 'March' },
    { value: '4', label: 'April' }, { value: '5', label: 'May' }, { value: '6', label: 'June' },
    { value: '7', label: 'July' }, { value: '8', label: 'August' }, { value: '9', label: 'September' },
    { value: '10', label: 'October' }, { value: '11', label: 'November' }, { value: '12', label: 'December' }
  ];
  const years = Array.from({ length: 100 }, (_, i) => {
    const year = new Date().getFullYear() - 18 - i;
    return { value: String(year), label: String(year) };
  });

  const countryCodeOptions = useMemo(() => 
    countries.map(c => ({
      value: c.phonecode,
      label: `${c.flag} ${c.phonecode} (${c.value})`,
      isoCode: c.value
    })),
  [countries]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, option: any) => {
    setFormData(prev => ({ ...prev, [name]: option }));
  };

  const addLanguage = () => {
    if (currentLang && currentLevel) {
      if (!formData.languages.find(l => l.name === currentLang.value)) {
        setFormData(prev => ({
          ...prev,
          languages: [...prev.languages, { name: currentLang.value, level: currentLevel.value }]
        }));
        setCurrentLang(null);
        setCurrentLevel(null);
      }
    }
  };

  const removeLanguage = (name: string) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages.filter(l => l.name !== name)
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'profilePic' | 'cvFile') => {
    const file = e.target.files?.[0];
    if (file) {
      if (type === 'profilePic') {
        const reader = new FileReader();
        reader.onloadend = () => {
          setProfilePicPreview(reader.result as string);
          setIsProfilePicConfirmed(false);
        };
        reader.readAsDataURL(file);
        setFormData(prev => ({ ...prev, profilePic: file }));
      } else {
        setCvFileName(file.name);
        setIsCvConfirmed(false);
        setFormData(prev => ({ ...prev, cvFile: file }));
      }
    }
  };

  const confirmFile = (type: 'profilePic' | 'cvFile') => {
    if (type === 'profilePic') setIsProfilePicConfirmed(true);
    else setIsCvConfirmed(true);
  };

  const removeFile = (type: 'profilePic' | 'cvFile') => {
    if (type === 'profilePic') {
      setProfilePicPreview(null);
      setIsProfilePicConfirmed(false);
      setFormData(prev => ({ ...prev, profilePic: null }));
    } else {
      setCvFileName(null);
      setIsCvConfirmed(false);
      setFormData(prev => ({ ...prev, cvFile: null }));
    }
  };

  const isStepValid = () => {
    switch (step) {
      case 1: return formData.dobDay && formData.dobMonth && formData.dobYear;
      case 2: return formData.country && formData.city;
      case 3: return formData.specializations.length > 0;
      case 4: return formData.experience;
      case 5: return formData.skills.length > 0;
      case 6: return formData.hourlyRate && formData.halfDayRate && formData.fullDayRate;
      case 7: return formData.languages.length > 0;
      case 8: return formData.phoneCountryCode && formData.phoneNumber;
      case 9: return isCvConfirmed;
      case 10: return isProfilePicConfirmed;
      default: return true;
    }
  };

  const nextStep = () => {
    if (step < 10) setStep(step + 1);
    else {
      onComplete(formData);
    }
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
    else onClose();
  };

  if (!isOpen) return null;

  const customSelectStyles = {
    control: (base: any, state: any) => ({
      ...base,
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderColor: state.isFocused ? 'rgba(45, 212, 191, 0.5)' : 'rgba(255, 255, 255, 0.1)',
      borderRadius: '0.75rem',
      padding: '0.25rem',
      color: 'white',
      '&:hover': {
        borderColor: 'rgba(45, 212, 191, 0.3)'
      }
    }),
    menu: (base: any) => ({
      ...base,
      backgroundColor: '#111827',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '0.75rem',
      overflow: 'hidden',
      zIndex: 50
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isFocused ? 'rgba(45, 212, 191, 0.1)' : 'transparent',
      color: state.isFocused ? '#2dd4bf' : 'rgba(255, 255, 255, 0.8)',
      cursor: 'pointer',
      '&:active': {
        backgroundColor: 'rgba(45, 212, 191, 0.2)'
      }
    }),
    singleValue: (base: any) => ({
      ...base,
      color: 'white'
    }),
    input: (base: any) => ({
      ...base,
      color: 'white'
    }),
    placeholder: (base: any) => ({
      ...base,
      color: 'rgba(255, 255, 255, 0.2)'
    })
  };

  return (
    <div 
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-[200] bg-brand-dark flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-brand-dark/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={prevStep}
            aria-label="Go to previous step"
            className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-teal outline-none"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 id="onboarding-title" className="text-xl font-bold">{t.signup.engineer} Onboarding</h1>
            <p className="text-xs text-white/60 uppercase tracking-widest font-bold" aria-live="polite">
              {t.signup.steps.account} {step} of 10
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={10}>
          {Array.from({ length: 10 }, (_, i) => i + 1).map((s) => (
            <div 
              key={s} 
              aria-hidden="true"
              className={`h-1.5 rounded-full transition-all duration-500 ${
                s === step ? 'w-12 bg-brand-teal' : s < step ? 'w-4 bg-brand-teal/40' : 'w-4 bg-white/10'
              }`} 
            />
          ))}
        </div>

        <button 
          onClick={onClose}
          aria-label="Close onboarding"
          className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-teal outline-none"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-8 py-12">
        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-12">
                <h2 className="text-4xl font-bold mb-4">
                  {step === 1 && t.signup.onboarding.step1.title}
                  {step === 2 && t.signup.onboarding.step2.title}
                  {step === 3 && t.signup.onboarding.step3.title}
                  {step === 4 && t.signup.onboarding.step4.title}
                  {step === 5 && t.signup.onboarding.step5.title}
                  {step === 6 && t.signup.onboarding.step6.title}
                  {step === 7 && t.signup.onboarding.step7.title}
                  {step === 8 && t.signup.onboarding.step8.title}
                  {step === 9 && t.signup.onboarding.step9.title}
                  {step === 10 && t.signup.onboarding.step10.title}
                </h2>
                <p className="text-white/60 text-lg">
                  {step === 1 && t.signup.onboarding.step1.desc}
                  {step === 2 && t.signup.onboarding.step2.desc}
                  {step === 3 && t.signup.onboarding.step3.desc}
                  {step === 4 && t.signup.onboarding.step4.desc}
                  {step === 5 && t.signup.onboarding.step5.desc}
                  {step === 6 && t.signup.onboarding.step6.desc}
                  {step === 7 && t.signup.onboarding.step7.desc}
                  {step === 8 && t.signup.onboarding.step8.desc}
                  {step === 9 && t.signup.onboarding.step9.desc}
                  {step === 10 && t.signup.onboarding.step10.desc}
                </p>
              </div>

              <div className="space-y-8">
                {step === 1 && (
                  <fieldset className="group">
                    <legend className="block text-sm font-bold text-white/60 uppercase tracking-widest mb-3">
                      {t.signup.fields.dob}
                    </legend>
                    <div className="flex gap-4">
                      <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0" aria-hidden="true">
                        <Calendar className="w-6 h-6 text-white/20" />
                      </div>
                      <div className="grid grid-cols-3 gap-4 flex-1">
                        <Select
                          options={days}
                          placeholder={t.signup.fields.day}
                          styles={customSelectStyles}
                          onChange={(opt) => handleSelectChange('dobDay', opt)}
                          value={formData.dobDay}
                          aria-label="Day of birth"
                        />
                        <Select
                          options={months}
                          placeholder={t.signup.fields.month}
                          styles={customSelectStyles}
                          onChange={(opt) => handleSelectChange('dobMonth', opt)}
                          value={formData.dobMonth}
                          aria-label="Month of birth"
                        />
                        <Select
                          options={years}
                          placeholder={t.signup.fields.year}
                          styles={customSelectStyles}
                          onChange={(opt) => handleSelectChange('dobYear', opt)}
                          value={formData.dobYear}
                          aria-label="Year of birth"
                        />
                      </div>
                    </div>
                  </fieldset>
                )}

                {step === 2 && (
                  <div className="space-y-8">
                    <div className="group">
                      <label className="block text-sm font-bold text-white/40 uppercase tracking-widest mb-3">
                        {t.signup.fields.country}
                      </label>
                      <div className="flex gap-4">
                        <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0">
                          <MapPin className="w-6 h-6 text-white/20" />
                        </div>
                        <div className="flex-1">
                          <Select
                            options={countries}
                            placeholder={t.signup.onboarding.placeholders.searchCountry}
                            styles={customSelectStyles}
                            onChange={(opt) => handleSelectChange('country', opt)}
                            value={formData.country}
                            isSearchable
                          />
                        </div>
                      </div>
                    </div>

                    <div className="group">
                      <label className="block text-sm font-bold text-white/40 uppercase tracking-widest mb-3">
                        {t.signup.fields.city}
                      </label>
                      <div className="flex gap-4">
                        <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0">
                          <MapPin className="w-6 h-6 text-white/20" />
                        </div>
                        <div className="flex-1">
                          <Select
                            options={cities}
                            placeholder={formData.country ? t.signup.onboarding.placeholders.searchCity : t.signup.onboarding.placeholders.selectCountryFirst}
                            styles={customSelectStyles}
                            onChange={(opt) => handleSelectChange('city', opt)}
                            value={formData.city}
                            isSearchable
                            isDisabled={!formData.country}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="group">
                    <label className="block text-sm font-bold text-white/40 uppercase tracking-widest mb-3">
                      {t.signup.fields.specialization}
                    </label>
                    <div className="flex gap-4">
                      <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0">
                        <Code className="w-6 h-6 text-white/20" />
                      </div>
                      <div className="flex-1">
                        <Select
                          isMulti
                          options={specializationOptions}
                          placeholder={t.signup.onboarding.placeholders.selectSpecializations}
                          styles={customSelectStyles}
                          onChange={(opts) => setFormData(prev => ({ ...prev, specializations: opts as any[] }))}
                          value={formData.specializations}
                          isSearchable
                        />
                      </div>
                    </div>
                    {formData.specializations.length > 0 && (
                      <div className="mt-6 flex flex-wrap gap-2">
                        {formData.specializations.map((spec: any) => (
                          <span key={spec.value} className="px-4 py-2 bg-brand-teal/10 border border-brand-teal/20 rounded-xl text-brand-teal text-sm font-bold">
                            {spec.label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {step === 4 && (
                  <div className="group">
                    <label htmlFor="experience-input" className="block text-sm font-bold text-white/60 uppercase tracking-widest mb-3">
                      {t.signup.fields.experience}
                    </label>
                    <div className="flex gap-4">
                      <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0" aria-hidden="true">
                        <Clock className="w-6 h-6 text-white/20" />
                      </div>
                      <input 
                        id="experience-input"
                        type="number" 
                        name="experience"
                        value={formData.experience}
                        onChange={handleInputChange}
                        placeholder={t.signup.onboarding.placeholders.yearsExperience} 
                        className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 text-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-teal transition-all placeholder:text-white/10" 
                      />
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div className="group">
                    <label className="block text-sm font-bold text-white/40 uppercase tracking-widest mb-3">
                      {t.signup.fields.skills}
                    </label>
                    <div className="flex gap-4">
                      <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0">
                        <Search className="w-6 h-6 text-white/20" />
                      </div>
                      <div className="flex-1">
                        <Select
                          isMulti
                          options={skillOptions}
                          placeholder={t.signup.onboarding.placeholders.searchSkills}
                          styles={customSelectStyles}
                          onChange={(opts) => setFormData(prev => ({ ...prev, skills: opts as any[] }))}
                          value={formData.skills}
                          isSearchable
                        />
                      </div>
                    </div>
                    {formData.skills.length > 0 && (
                      <div className="mt-6 flex flex-wrap gap-2">
                        {formData.skills.map((skill: any) => (
                          <span key={skill.value} className="px-4 py-2 bg-brand-teal/10 border border-brand-teal/20 rounded-xl text-brand-teal text-sm font-bold">
                            {skill.label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {step === 6 && (
                  <div className="space-y-8">
                    <div className="group">
                      <label htmlFor="hourly-rate" className="block text-sm font-bold text-white/60 uppercase tracking-widest mb-3">
                        {t.signup.fields.hourlyRate}
                      </label>
                      <div className="flex gap-4">
                        <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0" aria-hidden="true">
                          <DollarSign className="w-6 h-6 text-white/20" />
                        </div>
                        <input 
                          id="hourly-rate"
                          type="number" 
                          name="hourlyRate"
                          value={formData.hourlyRate}
                          onChange={handleInputChange}
                          placeholder={t.signup.onboarding.placeholders.usdPerHour} 
                          className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 text-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-teal transition-all placeholder:text-white/10" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="group">
                        <label htmlFor="half-day-rate" className="block text-sm font-bold text-white/60 uppercase tracking-widest mb-3">
                          {t.signup.fields.halfDayRate}
                        </label>
                        <div className="flex gap-4">
                          <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0" aria-hidden="true">
                            <DollarSign className="w-6 h-6 text-white/20" />
                          </div>
                          <input 
                            id="half-day-rate"
                            type="number" 
                            name="halfDayRate"
                            value={formData.halfDayRate}
                            onChange={handleInputChange}
                            placeholder={t.signup.onboarding.placeholders.usdHalfDay} 
                            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 text-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-teal transition-all placeholder:text-white/10" 
                          />
                        </div>
                      </div>
                      <div className="group">
                        <label htmlFor="full-day-rate" className="block text-sm font-bold text-white/60 uppercase tracking-widest mb-3">
                          {t.signup.fields.fullDayRate}
                        </label>
                        <div className="flex gap-4">
                          <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0" aria-hidden="true">
                            <DollarSign className="w-6 h-6 text-white/20" />
                          </div>
                          <input 
                            id="full-day-rate"
                            type="number" 
                            name="fullDayRate"
                            value={formData.fullDayRate}
                            onChange={handleInputChange}
                            placeholder={t.signup.onboarding.placeholders.usdFullDay} 
                            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 text-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-teal transition-all placeholder:text-white/10" 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 7 && (
                  <div className="group">
                    <label className="block text-sm font-bold text-white/40 uppercase tracking-widest mb-3">
                      {t.signup.fields.languages}
                    </label>
                    <div className="space-y-4">
                      <div className="flex gap-4 items-end">
                        <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0">
                          <Languages className="w-6 h-6 text-white/20" />
                        </div>
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <Select
                            options={languageOptions}
                            placeholder={t.signup.onboarding.placeholders.selectLanguage}
                            styles={customSelectStyles}
                            value={currentLang}
                            onChange={setCurrentLang}
                            isSearchable
                          />
                          <Select
                            options={proficiencyOptions}
                            placeholder={t.signup.onboarding.placeholders.selectLevel}
                            styles={customSelectStyles}
                            value={currentLevel}
                            onChange={setCurrentLevel}
                          />
                        </div>
                        <button 
                          onClick={addLanguage}
                          disabled={!currentLang || !currentLevel}
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                            currentLang && currentLevel 
                              ? 'bg-brand-teal text-brand-dark hover:bg-teal-300' 
                              : 'bg-white/5 text-white/20 cursor-not-allowed'
                          }`}
                        >
                          <Plus className="w-6 h-6" />
                        </button>
                      </div>

                      {formData.languages.length > 0 && (
                        <div className="flex flex-wrap gap-3 p-4 bg-white/5 border border-white/10 rounded-2xl">
                          {formData.languages.map((lang) => (
                            <div 
                              key={lang.name}
                              className="flex items-center gap-3 bg-brand-teal/10 border border-brand-teal/20 rounded-xl px-4 py-2 group/lang"
                            >
                              <span className="text-brand-teal font-bold">{lang.name}</span>
                              <span className="text-white/40 text-xs uppercase font-bold">{lang.level}</span>
                              <button 
                                onClick={() => removeLanguage(lang.name)}
                                className="text-white/20 hover:text-red-400 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {step === 8 && (
                  <div className="space-y-8">
                    <div className="group">
                      <label htmlFor="phone-number" className="block text-sm font-bold text-white/60 uppercase tracking-widest mb-3">
                        {t.signup.fields.phoneNumber}
                      </label>
                      <div className="flex gap-4">
                        <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0" aria-hidden="true">
                          <Phone className="w-6 h-6 text-white/20" />
                        </div>
                        <div className="flex-1 flex gap-3">
                          <div className="w-40">
                            <Select
                              options={countryCodeOptions}
                              placeholder={t.signup.onboarding.placeholders.countryCode}
                              styles={customSelectStyles}
                              onChange={(opt) => handleSelectChange('phoneCountryCode', opt)}
                              value={formData.phoneCountryCode}
                              isSearchable
                              aria-label="Phone country code"
                            />
                          </div>
                          <input 
                            id="phone-number"
                            type="tel" 
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleInputChange}
                            placeholder={t.signup.onboarding.placeholders.phoneNumber} 
                            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 text-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-teal transition-all placeholder:text-white/10" 
                          />
                        </div>
                      </div>
                    </div>

                    <div className="group">
                      <label htmlFor="whatsapp-number" className="block text-sm font-bold text-white/60 uppercase tracking-widest mb-3">
                        {t.signup.fields.whatsappNumber}
                      </label>
                      <div className="flex gap-4">
                        <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shrink-0" aria-hidden="true">
                          <Phone className="w-6 h-6 text-white/20" />
                        </div>
                        <div className="flex-1 flex gap-3">
                          <div className="w-40">
                            <Select
                              options={countryCodeOptions}
                              placeholder={t.signup.onboarding.placeholders.countryCode}
                              styles={customSelectStyles}
                              onChange={(opt) => handleSelectChange('whatsappCountryCode', opt)}
                              value={formData.whatsappCountryCode}
                              isSearchable
                              aria-label="WhatsApp country code"
                            />
                          </div>
                          <input 
                            id="whatsapp-number"
                            type="tel" 
                            name="whatsappNumber"
                            value={formData.whatsappNumber}
                            onChange={handleInputChange}
                            placeholder={t.signup.onboarding.placeholders.whatsappNumber} 
                            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 text-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-teal transition-all placeholder:text-white/10" 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 9 && (
                  <div className="group">
                    <label htmlFor="cv-upload-input" className="block text-sm font-bold text-white/60 uppercase tracking-widest mb-3">
                      {t.signup.fields.cvUpload}
                    </label>
                    <div className="relative group/upload">
                      {!cvFileName ? (
                        <div className="w-full bg-white/5 border-2 border-dashed border-white/10 rounded-3xl p-12 flex flex-col items-center justify-center group-hover/upload:border-brand-teal/50 group-hover/upload:bg-brand-teal/5 transition-all cursor-pointer">
                          <div className="w-20 h-20 bg-brand-teal/10 rounded-full flex items-center justify-center mb-6 group-hover/upload:scale-110 transition-transform" aria-hidden="true">
                            <FileText className="w-10 h-10 text-brand-teal" />
                          </div>
                          <h3 className="text-xl font-bold mb-2">{t.signup.onboarding.placeholders.uploadCV}</h3>
                          <p className="text-white/40">{t.signup.onboarding.placeholders.cvFormat}</p>
                          <input 
                            id="cv-upload-input"
                            type="file" 
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => handleFileChange(e, 'cvFile')}
                            className="absolute inset-0 opacity-0 cursor-pointer" 
                            aria-label="Upload CV"
                          />
                        </div>
                      ) : (
                        <div className="w-full bg-white/5 border border-white/10 rounded-3xl p-8 flex flex-col items-center text-center">
                          <div className="w-16 h-16 bg-brand-teal/10 rounded-2xl flex items-center justify-center mb-4" aria-hidden="true">
                            <FileText className="w-8 h-8 text-brand-teal" />
                          </div>
                          <h3 className="text-lg font-bold mb-1 truncate max-w-full px-4">{cvFileName}</h3>
                          <p className="text-sm text-white/40 mb-6">File selected successfully</p>
                          
                          <div className="flex gap-4">
                            {!isCvConfirmed ? (
                              <button 
                                onClick={() => confirmFile('cvFile')}
                                className="px-8 py-3 bg-brand-teal text-brand-dark font-semibold rounded-xl hover:bg-teal-300 transition-all flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
                              >
                                <Check className="w-5 h-5" /> {t.signup.onboarding.placeholders.confirmCV}
                              </button>
                            ) : (
                              <div className="px-8 py-3 bg-brand-teal/20 text-brand-teal font-semibold rounded-xl flex items-center gap-2 border border-brand-teal/30" role="status">
                                <CheckCircle className="w-5 h-5" /> {t.signup.onboarding.placeholders.cvConfirmed}
                              </div>
                            )}
                            <button 
                              onClick={() => removeFile('cvFile')}
                              aria-label="Remove CV"
                              className="px-6 py-3 bg-white/5 text-white/40 font-semibold rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-all outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {step === 10 && (
                  <div className="group">
                    <label className="block text-sm font-bold text-white/40 uppercase tracking-widest mb-3">
                      {t.signup.fields.profilePic}
                    </label>
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
                      <div className="flex flex-col md:flex-row items-center gap-8">
                        <div className="w-40 h-40 bg-brand-teal/10 border-2 border-brand-teal/20 rounded-full flex items-center justify-center overflow-hidden shrink-0 relative group/pic">
                          {profilePicPreview ? (
                            <img 
                              src={profilePicPreview} 
                              alt="Preview" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <Camera className="w-12 h-12 text-brand-teal/40" />
                          )}
                          {!isProfilePicConfirmed && profilePicPreview && (
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/pic:opacity-100 transition-opacity">
                              <button 
                                onClick={() => removeFile('profilePic')}
                                className="p-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white"
                                aria-label="Remove profile picture"
                              >
                                <Trash2 className="w-6 h-6" />
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 text-center md:text-left">
                          <h3 className="text-xl font-bold mb-2">{t.signup.onboarding.placeholders.profilePicTitle}</h3>
                          <p className="text-white/40 mb-6">{t.signup.onboarding.placeholders.profilePicDesc}</p>
                          
                          <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                            {!profilePicPreview ? (
                              <div className="relative">
                                <button className="px-8 py-3 bg-brand-teal/10 text-brand-teal font-semibold rounded-xl hover:bg-brand-teal/20 transition-colors uppercase tracking-widest text-xs outline-none focus-visible:ring-2 focus-visible:ring-brand-teal">
                                  {t.signup.onboarding.placeholders.choosePhoto}
                                </button>
                                <input 
                                  id="profile-pic-input"
                                  type="file" 
                                  accept="image/*"
                                  onChange={(e) => handleFileChange(e, 'profilePic')}
                                  className="absolute inset-0 opacity-0 cursor-pointer" 
                                  aria-label="Upload profile picture"
                                />
                              </div>
                            ) : (
                              <>
                                {!isProfilePicConfirmed ? (
                                  <button 
                                    onClick={() => confirmFile('profilePic')}
                                    className="px-8 py-3 bg-brand-teal text-brand-dark font-semibold rounded-xl hover:bg-teal-300 transition-all flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
                                  >
                                    <Check className="w-5 h-5" /> {t.signup.onboarding.placeholders.confirmPhoto}
                                  </button>
                                ) : (
                                  <div className="px-8 py-3 bg-brand-teal/20 text-brand-teal font-semibold rounded-xl flex items-center gap-2 border border-brand-teal/30" role="status">
                                    <CheckCircle className="w-5 h-5" /> {t.signup.onboarding.placeholders.photoConfirmed}
                                  </div>
                                )}
                                <button 
                                  onClick={() => removeFile('profilePic')}
                                  className="px-6 py-3 bg-white/5 text-white/40 font-semibold rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-all outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                >
                                  {t.signup.onboarding.placeholders.change}
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-16 flex items-center justify-between">
                <button 
                  onClick={prevStep}
                  className="px-8 py-4 text-white/60 font-semibold hover:text-white transition-colors uppercase tracking-widest text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-teal rounded-xl"
                >
                  {step === 1 ? t.signup.onboarding.placeholders.cancel : t.signup.onboarding.placeholders.back}
                </button>
                <button 
                  onClick={nextStep}
                  disabled={!isStepValid()}
                  className={`px-12 py-5 rounded-2xl font-semibold text-lg transition-all flex items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-brand-teal ${
                    isStepValid() 
                      ? 'bg-brand-teal text-brand-dark hover:bg-teal-300 shadow-lg shadow-brand-teal/20' 
                      : 'bg-white/5 text-white/20 cursor-not-allowed'
                  }`}
                >
                  {step === 10 ? t.signup.onboarding.placeholders.completeReg : t.signup.onboarding.placeholders.continue}
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default EngineerSignUpFlow;
