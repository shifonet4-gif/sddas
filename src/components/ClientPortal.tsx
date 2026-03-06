import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, where, onSnapshot, orderBy, addDoc, serverTimestamp, doc, setDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { 
  Home, 
  PlusCircle, 
  Ticket, 
  Layers, 
  Briefcase, 
  CreditCard, 
  Users, 
  Building2, 
  HelpCircle, 
  MessageSquare,
  LogOut,
  Bell,
  Search,
  ChevronRight,
  Menu,
  X,
  User,
  Zap,
  Globe,
  Clock,
  DollarSign,
  ShieldCheck,
  Plus,
  CheckCircle,
  FileText,
  Mail,
  Phone,
  TrendingUp,
  AlertCircle,
  Shield,
  List,
  Filter,
  Activity,
  Settings,
  Monitor,
  Truck,
  PlusSquare,
  BarChart3,
  UserPlus,
  Lock,
  BookOpen,
  Headphones,
  History,
  Send,
  MapPin,
  Map as MapIcon,
  ChevronDown,
} from 'lucide-react';
import { Country, City } from 'country-state-city';
import Select from 'react-select';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import Logo from './Logo';
import LogoutConfirmModal from './LogoutConfirmModal';
import { useLanguage } from '../context/LanguageContext';

interface ClientPortalProps {
  user: any;
  onLogout: () => void;
}

const ClientPortal: React.FC<ClientPortalProps> = ({ user, onLogout }) => {
  const { t, language, setLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState('Home');
  const [activeSubTab, setActiveSubTab] = useState<string | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showTicketReview, setShowTicketReview] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [tickets, setTickets] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [subUsers, setSubUsers] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const [ticketData, setTicketData] = useState({
    serviceType: 'On-Demand Dispatch',
    estimatedDuration: '',
    priority: 'Medium',
    subject: '',
    description: '',
    country: '',
    city: '',
    location: '',
    contactEmail: user?.email || '',
    contactPhone: '',
    ticketNumber: '',
    dateTime: ''
  });
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    role: 'Viewer'
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showCreateOppModal, setShowCreateOppModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' });
  const [newOpp, setNewOpp] = useState({ title: '', type: 'Project', description: '', value: '' });
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.email) return;

    const unsubTickets = onSnapshot(
      query(collection(db, "tickets"), where("clientEmail", "==", user.email), orderBy("createdAt", "desc")),
      (snapshot) => {
        setTickets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    );

    const unsubInvoices = onSnapshot(
      query(collection(db, "invoices"), where("clientEmail", "==", user.email), orderBy("createdAt", "desc")),
      (snapshot) => {
        setInvoices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    );

    const unsubSubUsers = onSnapshot(
      query(collection(db, "users"), where("parentClientEmail", "==", user.email)),
      (snapshot) => {
        setSubUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    );

    const unsubMessages = onSnapshot(
      query(
        collection(db, "messages"),
        where("receiverId", "==", user.email),
        orderBy("timestamp", "asc")
      ),
      (snapshot) => {
        setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    );

    return () => {
      unsubTickets();
      unsubInvoices();
      unsubSubUsers();
      unsubMessages();
    };
  }, [user?.email]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const userRef = doc(collection(db, "users"));
      await setDoc(userRef, {
        uid: userRef.id,
        displayName: newUser.username,
        email: newUser.email,
        role: 'client', // Sub-users are also clients but with restricted roles in app logic
        parentClientEmail: user.email,
        status: 'Active',
        createdAt: serverTimestamp()
      });
      setShowAddUserModal(false);
      setNewUser({ username: '', email: '', role: 'Viewer' });
      alert("User added successfully!");
    } catch (error) {
      console.error("Error adding user:", error);
      alert("Failed to add user. Please check permissions.");
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    try {
      await addDoc(collection(db, "messages"), {
        senderId: user.email,
        receiverId: 'admin@desknet.com', // Default to admin for now
        content: newMessage,
        timestamp: serverTimestamp(),
        unread: true
      });
      setNewMessage('');
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const handleTicketSubmit = async () => {
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "tickets"), {
        ...ticketData,
        clientName: user?.name || user?.fullName || 'Unknown Client',
        clientEmail: user?.email,
        status: 'Open',
        createdAt: serverTimestamp(),
      });
      setShowTicketReview(false);
      setCurrentStep(1);
      setActiveTab('My Tickets');
      setTicketData({
        serviceType: 'On-Demand Dispatch',
        estimatedDuration: '',
        priority: 'Medium',
        subject: '',
        description: '',
        country: '',
        city: '',
        location: '',
        contactEmail: user?.email || '',
        contactPhone: '',
        ticketNumber: '',
        dateTime: ''
      });
    } catch (error) {
      console.error("Error submitting ticket:", error);
      alert("Failed to submit ticket. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const serviceTypeLabels: Record<string, string> = {
    'On-Demand Dispatch': t.clientPortal.logTicket.options.serviceTypes.onDemand,
    'Project-Based': t.clientPortal.logTicket.options.serviceTypes.project,
    'Maintenance': t.clientPortal.logTicket.options.serviceTypes.maintenance
  };

  const priorityLabels: Record<string, string> = {
    'Low': t.clientPortal.logTicket.options.priorities.low,
    'Medium': t.clientPortal.logTicket.options.priorities.medium,
    'High': t.clientPortal.logTicket.options.priorities.high,
    'Critical (SLA)': t.clientPortal.logTicket.options.priorities.critical
  };

  const renderContent = () => {
    if (activeSubTab && activeTab !== 'Home') {
      // Special case for Location sub-tab in Company Profile
      if (activeTab === t.clientPortal.nav.companyProfile && activeSubTab === t.clientPortal.subItems.companyProfile.location) {
        return (
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setActiveSubTab(null)}
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all"
              >
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  {activeTab}
                </div>
                <h2 className="text-2xl font-bold text-black">{activeSubTab}</h2>
              </div>
            </div>
            
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.clientPortal.companyProfile.country}</label>
                  <p className="p-4 bg-slate-50 rounded-xl font-semibold text-slate-900">United States</p>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.clientPortal.companyProfile.city}</label>
                  <p className="p-4 bg-slate-50 rounded-xl font-semibold text-slate-900">Silicon Valley</p>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.clientPortal.companyProfile.location}</label>
                <p className="p-4 bg-slate-50 rounded-xl font-semibold text-slate-900 leading-relaxed">
                  123 Business Avenue, Suite 500, Silicon Valley, CA 94025, United States
                </p>
              </div>
            </div>
          </div>
        );
      }

      // My Tickets Sub-tabs
      if (activeTab === t.clientPortal.nav.myTickets) {
        if (activeSubTab === t.clientPortal.subItems.myTickets.list) {
          return (
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                  <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.clientPortal.myTickets.table.id}</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.clientPortal.myTickets.table.subject}</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.clientPortal.myTickets.table.status}</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.clientPortal.myTickets.table.engineer}</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.clientPortal.myTickets.table.date}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tickets.map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-slate-50 transition-colors cursor-pointer">
                        <td className="p-4 font-bold text-slate-700">{ticket.id.slice(0, 5).toUpperCase()}</td>
                        <td className="p-4 text-slate-600">{ticket.subject}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                            ticket.status === 'Completed' || ticket.status === 'Resolved' ? 'bg-emerald-100 text-emerald-700' :
                            ticket.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                            'bg-orange-100 text-orange-700'
                          }`}>
                            {ticket.status === 'Completed' ? t.clientPortal.myTickets.status.completed :
                             ticket.status === 'Resolved' ? t.clientPortal.myTickets.status.resolved :
                             ticket.status === 'In Progress' ? t.clientPortal.myTickets.status.inProgress :
                             t.clientPortal.myTickets.status.open}
                          </span>
                        </td>
                        <td className="p-4 text-slate-600">{ticket.engineerName || 'Unassigned'}</td>
                        <td className="p-4 text-slate-500 text-sm">
                          {ticket.createdAt ? new Date(ticket.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }
        if (activeSubTab === t.clientPortal.subItems.myTickets.filters) {
          return (
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                  <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
                </div>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Status</label>
                    <select className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none">
                      <option>All Statuses</option>
                      <option>Open</option>
                      <option>In Progress</option>
                      <option>Resolved</option>
                      <option>Completed</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Priority</label>
                    <select className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none">
                      <option>All Priorities</option>
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                      <option>Critical</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Timeframe</label>
                    <select className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none">
                      <option>Last 30 Days</option>
                      <option>Last 90 Days</option>
                      <option>This Year</option>
                      <option>All Time</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
                  <button className="px-6 py-2 text-slate-500 font-bold hover:text-slate-700">Reset</button>
                  <button className="px-6 py-2 bg-[#009688] text-white font-bold rounded-xl hover:bg-[#00796B]">Apply Filters</button>
                </div>
              </div>
            </div>
          );
        }
        if (activeSubTab === t.clientPortal.subItems.myTickets.timeline) {
          return (
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                  <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
                </div>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                <div className="space-y-8">
                  {tickets.length > 0 ? tickets.slice(0, 5).map((ticket) => (
                    <div key={ticket.id} className="relative pl-8 border-l-2 border-slate-100 last:border-0 pb-8 last:pb-0">
                      <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-[#009688] border-4 border-white shadow-sm" />
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-slate-900">{ticket.subject}</h4>
                          <span className="text-xs text-slate-400">{ticket.createdAt ? new Date(ticket.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}</span>
                        </div>
                        <p className="text-sm text-slate-500">Status changed to <span className="font-bold text-[#009688]">{ticket.status}</span></p>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-10 text-slate-400">No ticket history available.</div>
                  )}
                </div>
              </div>
            </div>
          );
        }
        if (activeSubTab === t.clientPortal.subItems.myTickets.quotation) {
          return (
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                  <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
                </div>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Quote ID</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Project</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-bold text-slate-700">QT-8821</td>
                      <td className="p-4 text-slate-600">Network Infrastructure Upgrade</td>
                      <td className="p-4 font-bold text-slate-900">$2,500.00</td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded-md text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700">Approved</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-bold text-slate-700">QT-8845</td>
                      <td className="p-4 text-slate-600">Server Maintenance (Annual)</td>
                      <td className="p-4 font-bold text-slate-900">$1,200.00</td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded-md text-[10px] font-bold uppercase bg-blue-100 text-blue-700">Pending</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          );
        }
        if (activeSubTab === t.clientPortal.subItems.myTickets.engineer) {
          return (
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                  <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tickets.filter(t => t.engineerName).length > 0 ? tickets.filter(t => t.engineerName).map((ticket) => (
                  <div key={ticket.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-300">
                      <User className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{ticket.engineerName}</h4>
                      <p className="text-sm text-slate-500">Assigned to: {ticket.subject}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded uppercase">Verified Engineer</span>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="col-span-full text-center py-10 bg-white rounded-3xl border border-dashed border-slate-200 text-slate-400">
                    No engineers currently assigned to your tickets.
                  </div>
                )}
              </div>
            </div>
          );
        }
        if (activeSubTab === t.clientPortal.subItems.myTickets.comments) {
          return (
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                  <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
                </div>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-8">
                {tickets.length > 0 ? tickets.slice(0, 3).map((ticket) => (
                  <div key={ticket.id} className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                      <h4 className="font-bold text-slate-900">{ticket.subject}</h4>
                      <span className="text-xs text-slate-400">Ticket ID: {ticket.id.slice(0,5).toUpperCase()}</span>
                    </div>
                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 text-xs font-bold">DN</div>
                        <div className="flex-1 bg-slate-50 p-4 rounded-2xl rounded-tl-none">
                          <p className="text-sm text-slate-600">We have received your request and an engineer has been assigned. They will be on-site as scheduled.</p>
                          <span className="text-[10px] text-slate-400 mt-2 block">DeskNet Support • 2 hours ago</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-10 text-slate-400">No recent comments or updates.</div>
                )}
              </div>
            </div>
          );
        }
        if (activeSubTab === t.clientPortal.subItems.myTickets.completion) {
          return (
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                  <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
                </div>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Ticket ID</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Subject</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Completed Date</th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tickets.filter(t => t.status === 'Completed' || t.status === 'Resolved').length > 0 ? 
                      tickets.filter(t => t.status === 'Completed' || t.status === 'Resolved').map((ticket) => (
                        <tr key={ticket.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-4 font-bold text-slate-700">{ticket.id.slice(0, 5).toUpperCase()}</td>
                          <td className="p-4 text-slate-600">{ticket.subject}</td>
                          <td className="p-4 text-slate-500 text-sm">
                            {ticket.createdAt ? new Date(ticket.createdAt.seconds * 1000).toLocaleDateString() : 'Recently'}
                          </td>
                          <td className="p-4">
                            <button 
                              onClick={() => {
                                setSelectedTicket(ticket);
                                setShowFeedbackModal(true);
                              }}
                              className="px-4 py-2 bg-[#009688] text-white text-xs font-bold rounded-lg hover:bg-[#00796B] transition-all"
                            >
                              Give Feedback
                            </button>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={4} className="p-10 text-center text-slate-400">No completed tickets awaiting feedback.</td>
                        </tr>
                      )
                    }
                  </tbody>
                </table>
              </div>
            </div>
          );
        }
      }

      // Company Profile Sub-tabs
      if (activeTab === t.clientPortal.nav.companyProfile) {
        return (
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
              </div>
            </div>
            
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-8">
              {activeSubTab === t.clientPortal.subItems.companyProfile.details && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.clientPortal.companyProfile.generalInfo}</label>
                    <div className="p-4 bg-slate-50 rounded-xl space-y-4">
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Company Name</span>
                        <span className="text-sm font-bold text-slate-900">Global Tech Solutions</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">{t.clientPortal.companyProfile.industry}</span>
                        <span className="text-sm font-bold text-slate-900">Information Technology</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">{t.clientPortal.companyProfile.employees}</span>
                        <span className="text-sm font-bold text-slate-900">500 - 1000</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Online Presence</label>
                    <div className="p-4 bg-slate-50 rounded-xl space-y-4">
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">{t.clientPortal.companyProfile.website}</span>
                        <span className="text-sm font-bold text-[#009688]">www.globaltech.com</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">LinkedIn</span>
                        <span className="text-sm font-bold text-[#009688]">linkedin.com/company/globaltech</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.companyProfile.contact && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Primary Contact</label>
                    <div className="p-4 bg-slate-50 rounded-xl space-y-4">
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Name</span>
                        <span className="text-sm font-bold text-slate-900">John Doe</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Position</span>
                        <span className="text-sm font-bold text-slate-900">IT Director</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Communication</label>
                    <div className="p-4 bg-slate-50 rounded-xl space-y-4">
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Email</span>
                        <span className="text-sm font-bold text-slate-900">j.doe@globaltech.com</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Phone</span>
                        <span className="text-sm font-bold text-slate-900">+1 (800) 555-0199</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.companyProfile.billing && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tax Information</label>
                    <div className="p-4 bg-slate-50 rounded-xl space-y-4">
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Tax ID / VAT</span>
                        <span className="text-sm font-bold text-slate-900">US-998877665</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Currency</span>
                        <span className="text-sm font-bold text-slate-900">USD</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Billing Address</label>
                    <div className="p-4 bg-slate-50 rounded-xl">
                      <p className="text-sm text-slate-600 leading-relaxed">
                        123 Business Avenue, Suite 500, Silicon Valley, CA 94025, United States
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.companyProfile.operating && (
                <div className="space-y-4">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Regions</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {['United States', 'United Kingdom', 'Germany', 'Singapore', 'Japan', 'Australia', 'Canada', 'France'].map(country => (
                      <div key={country} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                        <span className="text-sm font-bold text-slate-700">{country}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.companyProfile.industry && (
                <div className="space-y-4">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Industry Classification</label>
                  <div className="p-6 bg-slate-50 rounded-2xl space-y-4">
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Global Tech Solutions operates primarily in the <span className="font-bold text-slate-900">Information Technology & Services</span> sector, with a focus on enterprise cloud infrastructure and global network management.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {['Cloud Computing', 'Cybersecurity', 'Network Infrastructure', 'Managed IT'].map(tag => (
                        <span key={tag} className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-500 uppercase">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      // Services & Rates Sub-tabs
      if (activeTab === t.clientPortal.nav.services) {
        return (
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-8">
              {activeSubTab === t.clientPortal.subItems.services.catalog && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { name: 'L1 Support Dispatch', desc: 'Basic hardware replacement and site checks.' },
                    { name: 'L2 Network Engineering', desc: 'Configuration and troubleshooting of network devices.' },
                    { name: 'Data Center Smart Hands', desc: 'Physical assistance in data center environments.' },
                    { name: 'Site Surveys & Audits', desc: 'Comprehensive site documentation and assessment.' },
                    { name: 'IMAC Services', desc: 'Install, Move, Add, Change for IT equipment.' },
                    { name: 'Project Management', desc: 'End-to-end coordination of complex IT rollouts.' }
                  ].map(service => (
                    <div key={service.name} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-[#009688]/30 transition-all group">
                      <h4 className="font-bold text-slate-900 group-hover:text-[#009688] transition-colors">{service.name}</h4>
                      <p className="text-xs text-slate-500 mt-1">{service.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.services.models && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { title: 'On-Demand', desc: 'Pay-as-you-go dispatch for urgent needs.', icon: Zap },
                    { title: 'Project-Based', desc: 'Fixed-price or T&M for specific projects.', icon: Briefcase },
                    { title: 'Managed Services', desc: 'Retainer-based continuous support.', icon: Layers }
                  ].map(model => (
                    <div key={model.title} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center space-y-3">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-[#009688] mx-auto shadow-sm">
                        <model.icon className="w-6 h-6" />
                      </div>
                      <h4 className="font-bold text-slate-900">{model.title}</h4>
                      <p className="text-xs text-slate-500">{model.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.services.coverage && (
                <div className="space-y-6">
                  <div className="p-6 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
                    <div>
                      <h4 className="text-lg font-bold">Global Presence</h4>
                      <p className="text-slate-400 text-sm">Verified engineers in 92+ countries across all continents.</p>
                    </div>
                    <Globe className="w-12 h-12 text-brand-teal opacity-50" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {['Americas', 'EMEA', 'Asia Pacific'].map(region => (
                      <div key={region} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <h5 className="font-bold text-slate-900 mb-2">{region}</h5>
                        <ul className="text-xs text-slate-500 space-y-1">
                          <li>• Full country coverage</li>
                          <li>• 24/7 Dispatch available</li>
                          <li>• Local language support</li>
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.services.rates && (
                <div className="overflow-hidden rounded-2xl border border-slate-100">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Service Level</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Business Hours</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">After Hours</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Weekend/Holiday</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {[
                        { level: 'L1 Technician', bh: '$45', ah: '$65', wh: '$85' },
                        { level: 'L2 Engineer', bh: '$75', ah: '$110', wh: '$140' },
                        { level: 'L3 Architect', bh: '$125', ah: '$180', wh: '$240' }
                      ].map(rate => (
                        <tr key={rate.level} className="hover:bg-slate-50 transition-colors">
                          <td className="p-4 font-bold text-slate-700 text-sm">{rate.level}</td>
                          <td className="p-4 text-slate-600 text-sm">{rate.bh}/hr</td>
                          <td className="p-4 text-slate-600 text-sm">{rate.ah}/hr</td>
                          <td className="p-4 text-slate-600 text-sm">{rate.wh}/hr</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.services.notes && (
                <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 space-y-4">
                  <div className="flex items-center gap-3 text-amber-700">
                    <AlertCircle className="w-5 h-5" />
                    <h4 className="font-bold">Commercial Terms & Notes</h4>
                  </div>
                  <ul className="text-sm text-amber-800/80 space-y-2 list-disc pl-5">
                    <li>Minimum call-out for dispatch is 4 hours.</li>
                    <li>Travel expenses are included within 50km of major tech hubs.</li>
                    <li>Cancellation within 24 hours incurs a 50% fee.</li>
                    <li>Emergency dispatch (within 4h) carries a 25% surcharge.</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        );
      }

      // Opportunities Sub-tabs
      if (activeTab === t.clientPortal.nav.opportunities) {
        return (
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-8">
              {(activeSubTab === t.clientPortal.subItems.opportunities.dispatch || 
                activeSubTab === t.clientPortal.subItems.opportunities.project ||
                activeSubTab === t.clientPortal.subItems.opportunities.contract ||
                activeSubTab === t.clientPortal.subItems.opportunities.fte ||
                activeSubTab === t.clientPortal.subItems.opportunities.msp) && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900">Active {activeSubTab}</h4>
                    <button 
                      onClick={() => {
                        setNewOpp(prev => ({ ...prev, type: activeSubTab }));
                        setShowCreateOppModal(true);
                      }}
                      className="px-4 py-2 bg-[#009688] text-white text-xs font-bold rounded-lg hover:bg-[#00796B] transition-all flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Create New
                    </button>
                  </div>
                  <div className="space-y-4">
                    {[1, 2].map(i => (
                      <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 shadow-sm">
                            <Briefcase className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="font-bold text-slate-900">Sample Opportunity {i}</h5>
                            <p className="text-xs text-slate-400">Created on: March 0{i}, 2026</p>
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full uppercase">Under Review</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.opportunities.tracking && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Draft', count: 2, color: 'bg-slate-100 text-slate-600' },
                      { label: 'In Review', count: 5, color: 'bg-blue-100 text-blue-600' },
                      { label: 'Active', count: 8, color: 'bg-emerald-100 text-emerald-600' },
                      { label: 'Closed', count: 12, color: 'bg-gray-100 text-gray-400' }
                    ].map(stat => (
                      <div key={stat.label} className="p-4 bg-white border border-slate-100 rounded-2xl text-center shadow-sm">
                        <div className={`w-8 h-8 ${stat.color} rounded-lg flex items-center justify-center mx-auto mb-2 text-xs font-bold`}>{stat.count}</div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="h-64 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                    <h4 className="text-sm font-bold text-slate-900 mb-6">Opportunity Pipeline</h4>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Jan', value: 400 },
                        { name: 'Feb', value: 300 },
                        { name: 'Mar', value: 600 },
                        { name: 'Apr', value: 800 },
                        { name: 'May', value: 500 },
                        { name: 'Jun', value: 900 },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                        <Tooltip 
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                          cursor={{ fill: '#f8fafc' }}
                        />
                        <Bar dataKey="value" fill="#009688" radius={[4, 4, 0, 0]} barSize={30} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.opportunities.discussions && (
                <div className="space-y-6">
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[#009688] shadow-sm">
                      <MessageSquare className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">Commercial Discussion: Project Alpha</h4>
                      <p className="text-xs text-slate-500">Last message from DeskNet: "We have updated the quote..."</p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('Messages')}
                      className="ml-auto px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg"
                    >
                      Open Chat
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      // Billing Sub-tabs
      if (activeTab === t.clientPortal.nav.billing) {
        return (
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-8">
              {activeSubTab === t.clientPortal.subItems.billing.advice && (
                <div className="space-y-6">
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                      <p className="text-sm font-bold text-emerald-800">New billing advice ready for March 2026</p>
                    </div>
                    <button className="px-4 py-2 bg-emerald-500 text-white text-xs font-bold rounded-lg">Review Now</button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="py-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="font-bold text-slate-900">Advice #BA-2026-0{i}</h5>
                            <p className="text-xs text-slate-400">Feb 2026 Period</p>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-slate-900">$1,450.00</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.billing.approval && (
                <div className="space-y-6">
                  <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <p className="text-slate-400 font-bold">No pending approvals at this time.</p>
                    <p className="text-xs text-slate-400 mt-1">All billing advice has been processed.</p>
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.billing.invoices && (
                <div className="space-y-4">
                  {invoices.map(inv => (
                    <div key={inv.id} className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400">
                          <DollarSign className="w-5 h-5" />
                        </div>
                        <div>
                          <h5 className="font-bold text-slate-900">INV-{inv.id.slice(0, 4).toUpperCase()}</h5>
                          <p className="text-xs text-slate-400">{inv.createdAt ? new Date(inv.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <span className="font-bold text-slate-900">{inv.amount}</span>
                        <button className="p-2 text-[#009688] hover:bg-[#009688]/10 rounded-lg transition-all">
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.billing.status && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                    <h4 className="font-bold text-slate-900">Payment Health</h4>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 w-[95%]" />
                      </div>
                      <span className="text-xs font-bold text-emerald-600">95% Paid</span>
                    </div>
                    <p className="text-xs text-slate-500">Your account is in good standing. 1 invoice pending.</p>
                  </div>
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                    <h4 className="font-bold text-slate-900">Credit Limit</h4>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">Available Credit</span>
                      <span className="text-sm font-bold text-slate-900">$25,000.00</span>
                    </div>
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 w-[40%]" />
                    </div>
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.billing.history && (
                <div className="space-y-4">
                  {[2025, 2024].map(year => (
                    <div key={year} className="space-y-2">
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{year} Archive</h5>
                      <div className="p-4 bg-slate-50 rounded-xl flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-700">Annual Billing Summary {year}</span>
                        <button className="text-xs font-bold text-[#009688] hover:underline">Download PDF</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      }

      // User Management Sub-tabs
      if (activeTab === t.clientPortal.nav.userManagement) {
        return (
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-8">
              {activeSubTab === t.clientPortal.subItems.userManagement.addRemove && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900">Active Users</h4>
                    <button onClick={() => setShowAddUserModal(true)} className="px-4 py-2 bg-[#009688] text-white text-xs font-bold rounded-lg flex items-center gap-2">
                      <UserPlus className="w-4 h-4" />
                      Add User
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {subUsers.map(u => (
                      <div key={u.email} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-400 shadow-sm">
                            <User className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="font-bold text-slate-900 text-sm">{u.displayName}</h5>
                            <p className="text-[10px] text-slate-400">{u.email}</p>
                          </div>
                        </div>
                        <button className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-all">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.userManagement.roles && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      { role: 'Admin', desc: 'Full access to all features, billing, and user management.' },
                      { role: 'Manager', desc: 'Can log tickets and view opportunities. No billing access.' },
                      { role: 'Viewer', desc: 'Read-only access to tickets and company profile.' }
                    ].map(r => (
                      <div key={r.role} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                        <h5 className="font-bold text-slate-900">{r.role}</h5>
                        <p className="text-xs text-slate-500 leading-relaxed">{r.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.userManagement.access && (
                <div className="space-y-6">
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="font-bold text-slate-900">Two-Factor Authentication</h5>
                        <p className="text-xs text-slate-500">Require 2FA for all sub-users.</p>
                      </div>
                      <div className="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
                        <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="font-bold text-slate-900">IP Whitelisting</h5>
                        <p className="text-xs text-slate-500">Restrict access to specific IP ranges.</p>
                      </div>
                      <button className="text-xs font-bold text-[#009688] hover:underline">Configure</button>
                    </div>
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.userManagement.logs && (
                <div className="space-y-4">
                  {[
                    { user: 'Admin', action: 'Logged in', time: '2 hours ago' },
                    { user: 'Manager', action: 'Created Ticket #8821', time: '5 hours ago' },
                    { user: 'Admin', action: 'Added new user: Sarah Smith', time: 'Yesterday' }
                  ].map((log, i) => (
                    <div key={i} className="p-4 bg-slate-50 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Activity className="w-4 h-4 text-slate-400" />
                        <p className="text-sm text-slate-600"><span className="font-bold text-slate-900">{log.user}</span> {log.action}</p>
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{log.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      }

      // Help & Support Sub-tabs
      if (activeTab === t.clientPortal.nav.help) {
        return (
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <button onClick={() => setActiveSubTab(null)} className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#009688] hover:border-[#009688]/30 transition-all">
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{activeTab}</div>
                <h2 className="text-2xl font-bold text-slate-900">{activeSubTab}</h2>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-8">
              {activeSubTab === t.clientPortal.subItems.help.howItWorks && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    { step: '01', title: 'Log Ticket', desc: 'Submit your request via the portal.' },
                    { step: '02', title: 'Assignment', desc: 'We match a verified engineer.' },
                    { step: '03', title: 'Execution', desc: 'Engineer performs the work on-site.' },
                    { step: '04', title: 'Completion', desc: 'Review and approve the service.' }
                  ].map(s => (
                    <div key={s.step} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                      <span className="text-2xl font-black text-[#009688]/20">{s.step}</span>
                      <h5 className="font-bold text-slate-900">{s.title}</h5>
                      <p className="text-xs text-slate-500">{s.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.help.faqs && (
                <div className="space-y-4">
                  {[
                    { q: 'What is the SLA for critical tickets?', a: 'Critical tickets have a 4-hour on-site response time guarantee.' },
                    { q: 'How are engineers vetted?', a: 'All engineers undergo technical assessments and background checks.' },
                    { q: 'Can I cancel a scheduled dispatch?', a: 'Yes, but cancellations within 24 hours may incur a fee.' }
                  ].map((faq, i) => (
                    <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                      <h5 className="font-bold text-slate-900 flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-[#009688]" />
                        {faq.q}
                      </h5>
                      <p className="text-sm text-slate-600 pl-6">{faq.a}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.help.contact && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 bg-[#009688] text-white rounded-2xl space-y-4">
                    <h4 className="font-bold text-lg">Global Support Center</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-white/60" />
                        <span className="font-bold">support@desknet.com</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 text-white/60" />
                        <span className="font-bold">+1 (800) 123-4567</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 bg-slate-900 text-white rounded-2xl space-y-4">
                    <h4 className="font-bold text-lg">Account Manager</h4>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-brand-teal" />
                      </div>
                      <div>
                        <h5 className="font-bold">Alex Thompson</h5>
                        <p className="text-xs text-slate-400">Dedicated Success Manager</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.help.country && (
                <div className="space-y-6">
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-6">
                    <Globe className="w-12 h-12 text-[#009688] opacity-20" />
                    <div>
                      <h4 className="font-bold text-slate-900">Global Country Support</h4>
                      <p className="text-sm text-slate-500">We provide localized support in 92+ countries with native-speaking coordinators.</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {['United Kingdom', 'United States', 'Germany', 'France', 'Singapore', 'Japan', 'Australia', 'UAE', 'Brazil', 'Canada', 'India', 'South Africa'].map(country => (
                      <div key={country} className="p-3 bg-white border border-slate-100 rounded-xl text-center shadow-sm">
                        <span className="text-xs font-bold text-slate-600">{country}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.help.city && (
                <div className="space-y-6">
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-6">
                    <MapPin className="w-12 h-12 text-[#009688] opacity-20" />
                    <div>
                      <h4 className="font-bold text-slate-900">Major City Hubs</h4>
                      <p className="text-sm text-slate-500">Our engineers are stationed in all major tech hubs for rapid 4-hour response.</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {['London', 'New York', 'Singapore', 'Berlin', 'Tokyo', 'Sydney', 'Dubai', 'Sao Paulo', 'Paris', 'Hong Kong', 'San Francisco', 'Mumbai'].map(city => (
                      <div key={city} className="p-3 bg-white border border-slate-100 rounded-xl text-center shadow-sm">
                        <span className="text-xs font-bold text-slate-600">{city}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.help.location && (
                <div className="space-y-6">
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-6">
                    <Building2 className="w-12 h-12 text-[#009688] opacity-20" />
                    <div>
                      <h4 className="font-bold text-slate-900">Headquarters & Regional Offices</h4>
                      <p className="text-sm text-slate-500">Visit our physical locations for strategic meetings and partnership discussions.</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                      <h5 className="font-bold text-slate-900 mb-2">London HQ (Global)</h5>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        450 Tech Plaza, London, EC2V 6AA, United Kingdom
                      </p>
                    </div>
                    <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                      <h5 className="font-bold text-slate-900 mb-2">New York (Americas)</h5>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        101 Innovation Way, New York, NY 10001, USA
                      </p>
                    </div>
                    <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                      <h5 className="font-bold text-slate-900 mb-2">Singapore (APAC)</h5>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        88 Marina Boulevard, Singapore 018989
                      </p>
                    </div>
                    <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                      <h5 className="font-bold text-slate-900 mb-2">Dubai (EMEA)</h5>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        Dubai Internet City, Building 12, Dubai, UAE
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeSubTab === t.clientPortal.subItems.help.guidelines && (
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                  <h4 className="font-bold text-slate-900">Portal Usage Guidelines</h4>
                  <ul className="text-sm text-slate-600 space-y-3 list-disc pl-5">
                    <li>Always provide clear site access instructions for engineers.</li>
                    <li>Ensure a local site contact is available and reachable.</li>
                    <li>Upload relevant site documentation to the ticket.</li>
                    <li>Review and approve billing advice within 5 business days.</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        );
      }

    }

    const serviceTypeLabels: Record<string, string> = {
      'On-Demand Dispatch': t.clientPortal.logTicket.options.serviceTypes.onDemand,
      'Project-Based': t.clientPortal.logTicket.options.serviceTypes.project,
      'Maintenance': t.clientPortal.logTicket.options.serviceTypes.maintenance
    };

    const priorityLabels: Record<string, string> = {
      'Low': t.clientPortal.logTicket.options.priorities.low,
      'Medium': t.clientPortal.logTicket.options.priorities.medium,
      'High': t.clientPortal.logTicket.options.priorities.high,
      'Critical (SLA)': t.clientPortal.logTicket.options.priorities.critical
    };

    switch (activeTab) {
      case 'Home':
        return (
          <div className="space-y-10">
            {/* Header */}
            <div className="flex items-start gap-5">
              <div className="w-12 h-12 bg-[#009688] rounded-xl flex items-center justify-center text-white">
                <Menu className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#1E293B] mb-1">{t.clientPortal.welcome}, {user?.name || t.clientPortal.guest}</h1>
                <p className="text-slate-500 font-medium">{t.clientPortal.subtitle}</p>
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {portalCards.map((card) => (
                <button
                  key={card.name}
                  onClick={() => {
                    if (card.name === t.clientPortal.cards.logTicket.name) {
                      setActiveTab('Log a Ticket');
                      setActiveSubTab(null);
                    }
                    else if (card.name === t.clientPortal.cards.startOpportunity.name) {
                      setActiveTab('Opportunities');
                      setActiveSubTab(null);
                    }
                    else if (card.name === t.clientPortal.cards.activeTickets.name || card.name === t.clientPortal.cards.awaitingAction.name) {
                      setActiveTab('My Tickets');
                      setActiveSubTab(null);
                    }
                    else if (card.name === t.clientPortal.cards.accountStatus.name) {
                      setActiveTab('Company Profile');
                      setActiveSubTab(null);
                    }
                    else {
                      setActiveSubTab(card.name);
                    }
                  }}
                  className="flex items-center gap-5 p-6 bg-white rounded-2xl border border-slate-200 hover:border-[#009688]/30 transition-all text-left group relative"
                >
                  <div className={`w-14 h-14 rounded-2xl ${card.bgColor} flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}>
                    <card.icon className={`w-6 h-6 ${card.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-[#1E293B]">{card.name}</span>
                      {card.badge && (
                        <span className="bg-[#009688] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">
                          {card.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 font-medium leading-relaxed line-clamp-2">
                      {card.desc}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#009688] transition-colors" />
                </button>
              ))}
            </div>
          </div>
        );
      case 'Log a Ticket':
        const steps = [
          { id: 1, name: t.clientPortal.logTicket.steps.service, icon: Zap },
          { id: 2, name: t.clientPortal.logTicket.steps.location, icon: MapPin },
          { id: 3, name: t.clientPortal.logTicket.steps.contact, icon: Mail },
          { id: 4, name: t.clientPortal.logTicket.steps.details, icon: FileText },
          { id: 5, name: t.clientPortal.logTicket.steps.review, icon: CheckCircle },
        ];

        const countries = Country.getAllCountries().map(c => ({ value: c.isoCode, label: c.name }));
        const cities = ticketData.country 
          ? City.getCitiesOfCountry(ticketData.country)?.map(c => ({ value: c.name, label: c.name })) || []
          : [];

        const isStepValid = () => {
          switch (currentStep) {
            case 1: return ticketData.serviceType && ticketData.estimatedDuration && ticketData.priority;
            case 2: return ticketData.country && ticketData.city && ticketData.location;
            case 3: return ticketData.contactEmail && ticketData.contactPhone;
            case 4: return ticketData.ticketNumber && ticketData.subject && ticketData.description && ticketData.dateTime;
            default: return true;
          }
        };

        return (
          <div className="space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <h2 className="text-2xl font-bold text-black">{t.clientPortal.logTicket.title}</h2>
              <div className="flex items-center gap-1 md:gap-2 overflow-x-auto pb-2 lg:pb-0 no-scrollbar">
                {steps.map((step, idx) => (
                  <React.Fragment key={step.id}>
                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <div className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-[10px] md:text-xs font-bold transition-all ${
                        currentStep === step.id ? 'bg-[#009688] text-white shadow-lg shadow-[#009688]/20' :
                        currentStep > step.id ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'
                      }`}>
                        {currentStep > step.id ? <CheckCircle className="w-3 h-3 md:w-4 md:h-4" /> : step.id}
                      </div>
                      <span className={`text-[9px] md:text-[10px] font-bold uppercase tracking-tighter ${currentStep === step.id ? 'text-[#009688]' : 'text-slate-400'}`}>
                        {step.name}
                      </span>
                    </div>
                    {idx < steps.length - 1 && (
                      <div className={`w-4 md:w-8 h-[2px] mb-4 shrink-0 ${currentStep > step.id ? 'bg-emerald-100' : 'bg-slate-100'}`} />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  {currentStep === 1 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.serviceType}</label>
                        <select 
                          value={ticketData.serviceType}
                          onChange={(e) => setTicketData({...ticketData, serviceType: e.target.value})}
                          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all"
                        >
                          <option value="On-Demand Dispatch">{t.clientPortal.logTicket.options.serviceTypes.onDemand}</option>
                          <option value="Project-Based">{t.clientPortal.logTicket.options.serviceTypes.project}</option>
                          <option value="Maintenance">{t.clientPortal.logTicket.options.serviceTypes.maintenance}</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.priority}</label>
                        <select 
                          value={ticketData.priority}
                          onChange={(e) => setTicketData({...ticketData, priority: e.target.value})}
                          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all"
                        >
                          <option value="Low">{t.clientPortal.logTicket.options.priorities.low}</option>
                          <option value="Medium">{t.clientPortal.logTicket.options.priorities.medium}</option>
                          <option value="High">{t.clientPortal.logTicket.options.priorities.high}</option>
                          <option value="Critical (SLA)">{t.clientPortal.logTicket.options.priorities.critical}</option>
                        </select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.estimatedDuration}</label>
                        <input 
                          type="text" 
                          value={ticketData.estimatedDuration}
                          onChange={(e) => setTicketData({...ticketData, estimatedDuration: e.target.value})}
                          placeholder={t.clientPortal.logTicket.placeholders.estimatedDuration} 
                          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all" 
                          required
                        />
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.country}</label>
                        <Select
                          options={countries}
                          value={countries.find(c => c.value === ticketData.country)}
                          onChange={(val: any) => setTicketData({...ticketData, country: val.value, city: ''})}
                          placeholder={t.clientPortal.logTicket.placeholders.country}
                          className="react-select-container"
                          classNamePrefix="react-select"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.city}</label>
                        <Select
                          options={cities}
                          value={cities.find(c => c.value === ticketData.city)}
                          onChange={(val: any) => setTicketData({...ticketData, city: val.value})}
                          placeholder={t.clientPortal.logTicket.placeholders.city}
                          isDisabled={!ticketData.country}
                          className="react-select-container"
                          classNamePrefix="react-select"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.location}</label>
                        <input 
                          type="text" 
                          value={ticketData.location}
                          onChange={(e) => setTicketData({...ticketData, location: e.target.value})}
                          placeholder={t.clientPortal.logTicket.placeholders.location} 
                          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all" 
                          required
                        />
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.contactEmail}</label>
                        <input 
                          type="email" 
                          value={ticketData.contactEmail}
                          onChange={(e) => setTicketData({...ticketData, contactEmail: e.target.value})}
                          placeholder={t.clientPortal.logTicket.placeholders.contactEmail} 
                          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all" 
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.contactPhone}</label>
                        <input 
                          type="tel" 
                          value={ticketData.contactPhone}
                          onChange={(e) => setTicketData({...ticketData, contactPhone: e.target.value})}
                          placeholder={t.clientPortal.logTicket.placeholders.contactPhone} 
                          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all" 
                          required
                        />
                      </div>
                    </div>
                  )}

                  {currentStep === 4 && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.ticketNumber}</label>
                          <input 
                            type="text" 
                            value={ticketData.ticketNumber}
                            onChange={(e) => setTicketData({...ticketData, ticketNumber: e.target.value})}
                            placeholder={t.clientPortal.logTicket.placeholders.ticketNumber} 
                            className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all" 
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.dateTime}</label>
                          <input 
                            type="datetime-local" 
                            value={ticketData.dateTime}
                            onChange={(e) => setTicketData({...ticketData, dateTime: e.target.value})}
                            className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all" 
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.subject}</label>
                        <input 
                          type="text" 
                          value={ticketData.subject}
                          onChange={(e) => setTicketData({...ticketData, subject: e.target.value})}
                          placeholder={t.clientPortal.logTicket.placeholders.subject} 
                          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all" 
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">{t.clientPortal.logTicket.description}</label>
                        <textarea 
                          rows={4} 
                          value={ticketData.description}
                          onChange={(e) => setTicketData({...ticketData, description: e.target.value})}
                          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all" 
                          placeholder={t.clientPortal.logTicket.placeholders.description}
                          required
                        ></textarea>
                      </div>
                    </div>
                  )}

                  {currentStep === 5 && (
                    <div className="space-y-6">
                      <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-6">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.serviceType}</p>
                            <p className="font-semibold text-slate-900">{serviceTypeLabels[ticketData.serviceType] || ticketData.serviceType}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.priority}</p>
                            <p className="font-semibold text-slate-900">{priorityLabels[ticketData.priority] || ticketData.priority}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.estimatedDuration}</p>
                            <p className="font-semibold text-slate-900">{ticketData.estimatedDuration}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.country}</p>
                            <p className="font-semibold text-slate-900">{countries.find(c => c.value === ticketData.country)?.label || ticketData.country}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.city}</p>
                            <p className="font-semibold text-slate-900">{ticketData.city}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.ticketNumber}</p>
                            <p className="font-semibold text-slate-900">{ticketData.ticketNumber}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.contactEmail}</p>
                            <p className="font-semibold text-slate-900">{ticketData.contactEmail}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.contactPhone}</p>
                            <p className="font-semibold text-slate-900">{ticketData.contactPhone}</p>
                          </div>
                        </div>
                        <div className="pt-4 border-t border-slate-200">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.subject}</p>
                          <p className="font-semibold text-slate-900">{ticketData.subject}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.description}</p>
                          <p className="text-sm text-slate-600 leading-relaxed">{ticketData.description}</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.location}</p>
                            <p className="font-semibold text-slate-900">{ticketData.location}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.clientPortal.logTicket.dateTime}</p>
                            <p className="font-semibold text-slate-900">{ticketData.dateTime}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-4 pt-6">
                    {currentStep > 1 && (
                      <button 
                        onClick={() => setCurrentStep(prev => prev - 1)}
                        disabled={isSubmitting}
                        className="flex-1 py-4 bg-white border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-all disabled:opacity-50"
                      >
                        {t.clientPortal.common.back}
                      </button>
                    )}
                    {currentStep < 5 ? (
                      <button 
                        onClick={() => setCurrentStep(prev => prev + 1)}
                        disabled={!isStepValid()}
                        className="flex-1 py-4 bg-[#009688] text-white font-semibold rounded-xl hover:bg-[#00796B] transition-all shadow-lg shadow-[#009688]/20 disabled:opacity-50"
                      >
                        {t.signup.continue}
                      </button>
                    ) : (
                      <button 
                        onClick={handleTicketSubmit}
                        disabled={isSubmitting}
                        className="flex-1 py-4 bg-[#009688] text-white font-semibold rounded-xl hover:bg-[#00796B] transition-all shadow-lg shadow-[#009688]/20 disabled:opacity-50"
                      >
                        {isSubmitting ? t.clientPortal.logTicket.submitting : t.clientPortal.logTicket.confirm}
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        );
      case 'My Tickets':
        return (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-black">{t.clientPortal.myTickets.title}</h2>
              <div className="flex gap-2">
                <button className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">
                  <Filter className="w-5 h-5" />
                </button>
                <button className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">
                  <Search className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.clientPortal.myTickets.table.id}</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.clientPortal.myTickets.table.subject}</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.clientPortal.myTickets.table.status}</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.clientPortal.myTickets.table.engineer}</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.clientPortal.myTickets.table.date}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tickets.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-slate-50 transition-colors cursor-pointer">
                      <td className="p-4 font-bold text-slate-700">{ticket.id.slice(0, 5).toUpperCase()}</td>
                      <td className="p-4 text-slate-600">{ticket.subject}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                          ticket.status === 'Completed' || ticket.status === 'Resolved' ? 'bg-emerald-100 text-emerald-700' :
                          ticket.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {ticket.status === 'Completed' ? t.clientPortal.myTickets.status.completed : 
                           ticket.status === 'Resolved' ? t.clientPortal.myTickets.status.resolved :
                           ticket.status === 'In Progress' ? t.clientPortal.myTickets.status.inProgress :
                           t.clientPortal.myTickets.status.open}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600">{ticket.engineerName || 'Unassigned'}</td>
                      <td className="p-4 text-slate-500 text-sm">{ticket.createdAt ? new Date(ticket.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'Services & Rates':
        return (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-black">{t.clientPortal.services.title}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { ...t.clientPortal.services.onDemand, icon: Truck },
                { ...t.clientPortal.services.project, icon: Briefcase },
                { ...t.clientPortal.services.managed, icon: Layers },
              ].map((service) => (
                <div key={service.title} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
                  <div className="w-12 h-12 bg-[#009688]/10 rounded-xl flex items-center justify-center text-[#009688] mb-4">
                    <service.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-black mb-2">{service.title}</h3>
                  <p className="text-sm text-slate-500 mb-4">{service.desc}</p>
                  <div className="text-lg font-black text-[#009688]">{service.price}</div>
                </div>
              ))}
            </div>
            <div className="bg-[#1E293B] text-white p-8 rounded-2xl">
              <div className="flex items-center gap-4 mb-4">
                <Globe className="w-8 h-8 text-brand-teal" />
                <h3 className="text-xl font-bold">{t.clientPortal.services.coverage.title}</h3>
              </div>
              <p className="text-slate-400 mb-6">{t.clientPortal.services.coverage.desc}</p>
              <button className="px-6 py-3 bg-brand-teal text-brand-dark font-semibold rounded-xl hover:bg-brand-teal/90 transition-all">
                {t.clientPortal.services.coverage.cta}
              </button>
            </div>
          </div>
        );
      case 'Opportunities':
        return (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-black">{t.clientPortal.opportunities.title}</h2>
            <div className="space-y-4">
              {[
                { title: 'Data Center Migration', status: t.clientPortal.opportunities.status.draft, type: 'Project', value: '$12,000' },
                { title: 'L1 Support - London', status: t.clientPortal.opportunities.status.active, type: 'FTE', value: '$4,500/mo' },
                { title: 'Office Network Refresh', status: t.clientPortal.opportunities.status.review, type: 'Dispatch', value: '$2,800' },
              ].map((opp) => (
                <div key={opp.title} className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center justify-between hover:border-[#009688]/30 transition-all cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{opp.title}</h4>
                      <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                        <span>{opp.type}</span>
                        <span>•</span>
                        <span>{opp.value}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                    opp.status === t.clientPortal.opportunities.status.active ? 'bg-emerald-100 text-emerald-700' :
                    opp.status === t.clientPortal.opportunities.status.draft ? 'bg-slate-100 text-slate-700' :
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {opp.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      case 'Billing':
        const currentBalance = invoices.filter(i => i.status !== 'Paid').reduce((sum, i) => sum + parseFloat(i.amount.replace(/[^0-9.]/g, '') || '0'), 0);
        const pendingAdvice = invoices.filter(i => i.status === 'Pending').length;

        return (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-black">{t.clientPortal.billing.title}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t.clientPortal.billing.balance}</p>
                <div className="text-3xl font-black text-slate-900">${currentBalance.toLocaleString()}</div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t.clientPortal.billing.pending}</p>
                <div className="text-3xl font-black text-orange-500">{pendingAdvice}</div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t.clientPortal.billing.nextBilling}</p>
                <div className="text-3xl font-black text-slate-900">Apr 01</div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-900">{t.clientPortal.billing.recentInvoices}</h3>
                <button className="text-[#009688] text-sm font-bold hover:underline">{t.clientPortal.common.viewAll}</button>
              </div>
              <div className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <div key={inv.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">INV-{inv.id.slice(0, 4).toUpperCase()}</p>
                        <p className="text-xs text-slate-400">{inv.createdAt ? new Date(inv.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">{inv.amount}</p>
                      <span className={`text-[10px] font-bold uppercase ${inv.status === 'Paid' ? 'text-emerald-500' : 'text-red-500'}`}>
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'User Management':
        return (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-black">{t.clientPortal.userManagement.title}</h2>
              <button 
                onClick={() => setShowAddUserModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#009688] text-white font-semibold rounded-xl hover:bg-[#00796B] transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>{t.clientPortal.userManagement.addUser}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {subUsers.map((u) => (
                <div key={u.email} className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                    <User className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-900">{u.displayName}</h4>
                    <p className="text-xs text-slate-400">{u.email}</p>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs font-bold text-slate-500 mb-1">{u.role}</span>
                    <span className={`text-[10px] font-bold uppercase ${u.status === 'Active' ? 'text-emerald-500' : 'text-slate-400'}`}>
                      {u.status}
                    </span>
                  </div>
                </div>
              ))}
              {subUsers.length === 0 && (
                <div className="col-span-full text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-slate-400">{t.clientPortal.userManagement.noUsers}</p>
                </div>
              )}
            </div>
          </div>
        );
      case 'Company Profile':
        return (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-black">{t.clientPortal.companyProfile.title}</h2>
            <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-8 shadow-sm">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-300">
                  <Building2 className="w-12 h-12" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-black">Global Tech Solutions</h3>
                  <p className="text-slate-500">Enterprise Client • {t.clientPortal.companyProfile.memberSince} 2022</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.clientPortal.companyProfile.generalInfo}</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-slate-50">
                      <span className="text-sm text-slate-500">{t.clientPortal.companyProfile.industry}</span>
                      <span className="text-sm font-bold text-slate-900">Information Technology</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-50">
                      <span className="text-sm text-slate-500">{t.clientPortal.companyProfile.employees}</span>
                      <span className="text-sm font-bold text-slate-900">500 - 1000</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-50">
                      <span className="text-sm text-slate-500">{t.clientPortal.companyProfile.website}</span>
                      <span className="text-sm font-bold text-[#009688]">www.globaltech.com</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-50">
                      <span className="text-sm text-slate-500">{t.clientPortal.companyProfile.contactDetails}</span>
                      <span className="text-sm font-bold text-slate-900">+1 (800) 555-0199</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.clientPortal.companyProfile.primaryAddress}</h4>
                  <div className="p-4 bg-slate-50 rounded-xl space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">{t.clientPortal.companyProfile.country}</span>
                      <span className="font-bold text-slate-900">United States</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">{t.clientPortal.companyProfile.city}</span>
                      <span className="font-bold text-slate-900">Silicon Valley</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-500 text-xs uppercase font-bold tracking-widest">{t.clientPortal.companyProfile.location}</span>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        123 Business Avenue, Suite 500, Silicon Valley, CA 94025, United States
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'Help & Support':
        return (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-black">{t.clientPortal.help.title}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-lg mb-4">{t.clientPortal.help.faqs}</h3>
                <div className="space-y-4">
                  {[
                    'How do I track my ticket status?',
                    'What are the standard response times?',
                    'How do I approve billing advice?',
                    'Can I add multiple users to my account?'
                  ].map((q) => (
                    <button key={q} className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 text-left text-sm text-slate-600 transition-all">
                      <span>{q}</span>
                      <ChevronRight className="w-4 h-4 text-slate-300" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <div className="bg-[#009688] text-white p-8 rounded-2xl shadow-lg shadow-[#009688]/20">
                  <h3 className="font-bold text-lg mb-2">{t.clientPortal.help.immediateHelp}</h3>
                  <p className="text-white/80 text-sm mb-6">{t.clientPortal.help.supportDesc}</p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-white/60" />
                      <span className="font-bold">support@desknet.com</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-white/60" />
                      <span className="font-bold">+1 (800) 123-4567</span>
                    </div>
                    <div className="pt-4 border-t border-white/10 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-white/60">{t.clientPortal.companyProfile.country} Support</span>
                        <span className="font-bold">Global / Multi-Country</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-white/60">{t.clientPortal.companyProfile.city} Support</span>
                        <span className="font-bold">All Major Tech Hubs</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-white/60 text-[10px] uppercase font-bold tracking-widest">{t.clientPortal.companyProfile.location}</span>
                        <p className="text-xs text-white/80">
                          Headquarters: 450 Tech Plaza, London, EC2V 6AA, United Kingdom
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{t.clientPortal.help.liveChat}</h4>
                    <p className="text-xs text-slate-400">{t.clientPortal.help.waitTime}</p>
                  </div>
                  <button className="ml-auto px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg">{t.clientPortal.help.startChat}</button>
                </div>
              </div>
            </div>
          </div>
        );
      case 'Messages':
        return (
          <div className="h-[600px] bg-white rounded-2xl border border-slate-200 flex overflow-hidden shadow-sm">
            <div className="w-80 border-r border-slate-100 flex flex-col">
              <div className="p-6 border-b border-slate-100">
                <h3 className="font-bold text-black">{t.clientPortal.messages.conversations}</h3>
              </div>
              <div className="flex-1 overflow-y-auto">
                <div className="p-4 flex items-center gap-3 bg-slate-50 cursor-pointer transition-colors border-b border-slate-50">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-bold text-sm text-slate-900 truncate">DeskNet Support</h4>
                      <span className="text-[10px] text-slate-400">Now</span>
                    </div>
                    <p className="text-xs truncate font-bold text-slate-600">{t.clientPortal.messages.activeChat}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 flex flex-col bg-slate-50/30">
              <div className="p-6 bg-white border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">DeskNet Support</h4>
                    <p className="text-[10px] text-emerald-500 font-bold uppercase">{t.clientPortal.common.online}</p>
                  </div>
                </div>
              </div>
              <div className="flex-1 p-6 space-y-4 overflow-y-auto">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.senderId === user.email ? 'justify-end' : 'justify-start'}`}>
                    <div className={`${msg.senderId === user.email ? 'bg-[#009688] text-white rounded-tr-none' : 'bg-white text-slate-600 rounded-tl-none border border-slate-100'} p-4 rounded-2xl max-w-md shadow-sm`}>
                      <p className="text-sm">{msg.content}</p>
                      <span className={`text-[10px] ${msg.senderId === user.email ? 'text-white/60' : 'text-slate-400'} mt-2 block`}>
                        {msg.timestamp ? new Date(msg.timestamp.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Sending...'}
                      </span>
                    </div>
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className="text-center py-20">
                    <p className="text-slate-400">{t.clientPortal.common.noMessages}</p>
                  </div>
                )}
              </div>
              <div className="p-6 bg-white border-t border-slate-100">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                  className="flex gap-3"
                >
                  <input 
                    type="text" 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder={t.clientPortal.common.typeMessage} 
                    className="flex-1 p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all" 
                  />
                  <button type="submit" className="w-12 h-12 bg-[#009688] text-white rounded-xl flex items-center justify-center hover:bg-[#00796B] transition-all">
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const navigation = [
    { 
      name: t.clientPortal.nav.home, 
      icon: Home, 
      hasChevron: true,
      subItems: [
        { name: t.clientPortal.cards.startOpportunity.name, icon: TrendingUp },
        { name: t.clientPortal.cards.activeTickets.name, icon: Briefcase },
        { name: t.clientPortal.cards.awaitingAction.name, icon: AlertCircle },
        { name: t.clientPortal.cards.updates.name, icon: Bell },
        { name: t.clientPortal.cards.accountStatus.name, icon: Shield },
      ]
    },
    { name: t.clientPortal.nav.logTicket, icon: Plus, isAction: true },
    { 
      name: t.clientPortal.nav.myTickets, 
      icon: CheckCircle, 
      hasChevron: true,
      subItems: [
        { name: t.clientPortal.subItems.myTickets.list, icon: List },
        { name: t.clientPortal.subItems.myTickets.filters, icon: Filter },
        { name: t.clientPortal.subItems.myTickets.timeline, icon: Activity },
        { name: t.clientPortal.subItems.myTickets.quotation, icon: DollarSign },
        { name: t.clientPortal.subItems.myTickets.engineer, icon: Settings },
        { name: t.clientPortal.subItems.myTickets.comments, icon: MessageSquare },
        { name: t.clientPortal.subItems.myTickets.completion, icon: CheckCircle },
      ]
    },
    { 
      name: t.clientPortal.nav.services, 
      icon: Layers, 
      hasChevron: true,
      subItems: [
        { name: t.clientPortal.subItems.services.catalog, icon: Monitor },
        { name: t.clientPortal.subItems.services.models, icon: Users },
        { name: t.clientPortal.subItems.services.coverage, icon: Globe },
        { name: t.clientPortal.subItems.services.rates, icon: DollarSign },
        { name: t.clientPortal.subItems.services.notes, icon: FileText },
      ]
    },
    { 
      name: t.clientPortal.nav.opportunities, 
      icon: Briefcase, 
      hasChevron: true,
      subItems: [
        { name: t.clientPortal.subItems.opportunities.dispatch, icon: Truck },
        { name: t.clientPortal.subItems.opportunities.project, icon: PlusSquare },
        { name: t.clientPortal.subItems.opportunities.contract, icon: FileText },
        { name: t.clientPortal.subItems.opportunities.fte, icon: Settings },
        { name: t.clientPortal.subItems.opportunities.msp, icon: Layers },
        { name: t.clientPortal.subItems.opportunities.tracking, icon: BarChart3 },
        { name: t.clientPortal.subItems.opportunities.discussions, icon: Briefcase },
      ]
    },
    { 
      name: t.clientPortal.nav.billing, 
      icon: CreditCard, 
      hasChevron: true,
      subItems: [
        { name: t.clientPortal.subItems.billing.advice, icon: FileText },
        { name: t.clientPortal.subItems.billing.approval, icon: CheckCircle },
        { name: t.clientPortal.subItems.billing.invoices, icon: DollarSign },
        { name: t.clientPortal.subItems.billing.status, icon: BarChart3 },
        { name: t.clientPortal.subItems.billing.history, icon: History },
      ]
    },
    { 
      name: t.clientPortal.nav.userManagement, 
      icon: Users, 
      hasChevron: true,
      subItems: [
        { name: t.clientPortal.subItems.userManagement.addRemove, icon: UserPlus },
        { name: t.clientPortal.subItems.userManagement.roles, icon: Users },
        { name: t.clientPortal.subItems.userManagement.access, icon: Lock },
        { name: t.clientPortal.subItems.userManagement.logs, icon: Activity },
      ]
    },
    { 
      name: t.clientPortal.nav.companyProfile, 
      icon: Building2, 
      hasChevron: true,
      subItems: [
        { name: t.clientPortal.subItems.companyProfile.details, icon: Home },
        { name: t.clientPortal.subItems.companyProfile.contact, icon: Phone },
        { name: t.clientPortal.subItems.companyProfile.location, icon: MapPin },
        { name: t.clientPortal.subItems.companyProfile.billing, icon: CreditCard },
        { name: t.clientPortal.subItems.companyProfile.operating, icon: Globe },
        { name: t.clientPortal.subItems.companyProfile.industry, icon: Layers },
      ]
    },
    { 
      name: t.clientPortal.nav.help, 
      icon: HelpCircle, 
      hasChevron: true,
      subItems: [
        { name: t.clientPortal.subItems.help.howItWorks, icon: BookOpen },
        { name: t.clientPortal.subItems.help.faqs, icon: HelpCircle },
        { name: t.clientPortal.subItems.help.contact, icon: Headphones },
        { name: t.clientPortal.subItems.help.country, icon: Globe },
        { name: t.clientPortal.subItems.help.city, icon: MapPin },
        { name: t.clientPortal.subItems.help.location, icon: MapIcon },
        { name: t.clientPortal.subItems.help.guidelines, icon: FileText },
      ]
    },
    { name: t.clientPortal.nav.messages, icon: MessageSquare },
  ];
  const portalCards = [
    { 
      name: t.clientPortal.cards.startOpportunity.name, 
      desc: t.clientPortal.cards.startOpportunity.desc, 
      icon: TrendingUp, 
      color: 'text-indigo-500', 
      bgColor: 'bg-indigo-50' 
    },
    { 
      name: t.clientPortal.cards.activeTickets.name, 
      desc: t.clientPortal.cards.activeTickets.desc, 
      icon: Ticket, 
      color: 'text-emerald-500', 
      bgColor: 'bg-emerald-50',
      badge: 3 
    },
    { 
      name: t.clientPortal.cards.awaitingAction.name, 
      desc: t.clientPortal.cards.awaitingAction.desc, 
      icon: AlertCircle, 
      color: 'text-orange-500', 
      bgColor: 'bg-orange-50',
      badge: 2 
    },
    { 
      name: t.clientPortal.cards.updates.name, 
      desc: t.clientPortal.cards.updates.desc, 
      icon: Bell, 
      color: 'text-cyan-500', 
      bgColor: 'bg-cyan-50',
      badge: 4 
    },
    { 
      name: t.clientPortal.cards.accountStatus.name, 
      desc: t.clientPortal.cards.accountStatus.desc, 
      icon: Shield, 
      color: 'text-slate-500', 
      bgColor: 'bg-slate-50' 
    },
  ];

  const logoutT = t.portal.logoutConfirm || {
    title: "Confirm Logout",
    message: "Are you sure you want to log out of your account?",
    confirm: "Logout",
    cancel: "Cancel"
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-72 bg-white border-r border-slate-200 sticky top-0 h-screen flex flex-col z-50">
        <div className="p-8 mb-4">
          <Logo isDark />
        </div>

        <div className="flex-1 px-3 space-y-1">
          {navigation.map((item) => (
            <div 
              key={item.name}
              className="relative"
              onMouseEnter={() => setHoveredItem(item.name)}
              onMouseLeave={() => setHoveredItem(null)}
            >
              <button
                onClick={() => {
                  setActiveTab(item.name);
                  setActiveSubTab(null);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all group ${
                  activeTab === item.name 
                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.isAction ? (
                  <Plus className="w-4 h-4 shrink-0" />
                ) : (
                  <item.icon className={`w-4 h-4 shrink-0 ${activeTab === item.name ? 'text-brand-teal' : 'text-slate-400 group-hover:text-slate-600'}`} />
                )}
                <span>{item.name}</span>
                {item.hasChevron && activeTab !== item.name && (
                  <ChevronRight className="ml-auto w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400" />
                )}
                {activeTab === item.name && (
                  <ChevronRight className="ml-auto w-3.5 h-3.5 text-white/70" />
                )}
              </button>

              {/* Hover Submenu */}
              <AnimatePresence>
                {hoveredItem === item.name && item.subItems && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="absolute left-full top-0 ml-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-100 p-4 z-[60]"
                  >
                    <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-4 px-2">
                      {item.name}
                    </div>
                    <div className="space-y-0.5">
                      {item.subItems.map((sub) => {
                        const isSubActive = activeTab === item.name && activeSubTab === sub.name;
                        return (
                          <button 
                            key={sub.name} 
                            onClick={() => {
                              if (sub.name === 'Log New Ticket' || sub.name === 'Log a Ticket') {
                                setActiveTab('Log a Ticket');
                                setActiveSubTab(null);
                              } else if (sub.name === 'Messages') {
                                setActiveTab('Messages');
                                setActiveSubTab(null);
                              } else {
                                setActiveTab(item.name);
                                setActiveSubTab(sub.name);
                              }
                              setHoveredItem(null);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all group/sub ${
                              isSubActive 
                                ? 'bg-slate-100 text-slate-900' 
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                              isSubActive 
                                ? 'bg-slate-200 text-slate-900' 
                                : 'bg-slate-50 text-slate-400 group-hover/sub:text-slate-900 group-hover/sub:bg-slate-100'
                            }`}>
                              <sub.icon className="w-4.5 h-4.5" />
                            </div>
                            <span className="text-left leading-tight">{sub.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-slate-100">
          <button 
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all group"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{t.clientPortal.nav.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar with Language Menu */}
        <div className="flex items-center justify-between px-6 md:px-12 py-6 md:py-8 z-40 gap-4 bg-white/50 backdrop-blur-sm sticky top-0 border-b border-slate-50/50">
          <div className="flex flex-col">
            <h2 className="text-xl font-black text-black leading-none mb-1">
              {activeSubTab || activeTab}
            </h2>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <span>Client Portal</span>
              {activeSubTab && (
                <>
                  <ChevronRight className="w-2.5 h-2.5" />
                  <span>{activeTab}</span>
                </>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
            <button 
              onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:border-[#009688]/30 transition-all shadow-sm"
            >
              <Globe className="w-4 h-4 text-[#009688]" />
              <span>{language === 'en' ? 'English' : language === 'ru' ? 'Русский' : 'O\'zbekcha'}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${isLangMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isLangMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-40 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 z-50 overflow-hidden"
                >
                  {[
                    { code: 'en', label: 'English' },
                    { code: 'ru', label: 'Русский' },
                    { code: 'uz', label: 'O\'zbekcha' }
                  ].map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code as any);
                        setIsLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                        language === lang.code 
                          ? 'bg-[#009688]/10 text-[#009688]' 
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{lang.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-400 relative shrink-0">
            <Bell className="w-5 h-5" />
            <div className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          </div>
        </div>
      </div>

        <main className="flex-1 p-6 md:p-12 overflow-y-auto pt-4 md:pt-6">
          <div className="max-w-5xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>

      {/* Feedback Modal */}
      <AnimatePresence>
        {showFeedbackModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFeedbackModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-black">Service Feedback</h3>
                  <button onClick={() => setShowFeedbackModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-6">
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button 
                        key={star}
                        onClick={() => setFeedback({ ...feedback, rating: star })}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                          feedback.rating >= star ? 'bg-amber-100 text-amber-500' : 'bg-slate-50 text-slate-300'
                        }`}
                      >
                        <Zap className={`w-5 h-5 ${feedback.rating >= star ? 'fill-current' : ''}`} />
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Comments</label>
                    <textarea 
                      rows={4}
                      value={feedback.comment}
                      onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all"
                      placeholder="Tell us about your experience..."
                    />
                  </div>
                  <button 
                    onClick={() => {
                      alert("Thank you for your feedback!");
                      setShowFeedbackModal(false);
                    }}
                    className="w-full py-4 bg-[#009688] text-white font-semibold rounded-xl hover:bg-[#00796B] transition-all shadow-lg shadow-[#009688]/20"
                  >
                    Submit Feedback
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Opportunity Modal */}
      <AnimatePresence>
        {showCreateOppModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateOppModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-black">New Opportunity</h3>
                  <button onClick={() => setShowCreateOppModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form className="space-y-6" onSubmit={(e) => {
                  e.preventDefault();
                  alert("Opportunity created successfully!");
                  setShowCreateOppModal(false);
                }}>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Title</label>
                    <input 
                      type="text"
                      value={newOpp.title}
                      onChange={(e) => setNewOpp({ ...newOpp, title: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all"
                      placeholder="e.g. Data Center Migration"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Type</label>
                    <select 
                      value={newOpp.type}
                      onChange={(e) => setNewOpp({ ...newOpp, type: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all"
                    >
                      <option value="Project">Project</option>
                      <option value="Dispatch">Dispatch</option>
                      <option value="Contract">Contract</option>
                      <option value="FTE">FTE</option>
                      <option value="MSP">MSP</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Description</label>
                    <textarea 
                      rows={3}
                      value={newOpp.description}
                      onChange={(e) => setNewOpp({ ...newOpp, description: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all"
                      placeholder="Briefly describe the requirement..."
                      required
                    />
                  </div>
                  <button type="submit" className="w-full py-4 bg-[#009688] text-white font-semibold rounded-xl hover:bg-[#00796B] transition-all shadow-lg shadow-[#009688]/20">
                    Create Opportunity
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add User Modal */}
      <AnimatePresence>
        {showAddUserModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddUserModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-black">{t.clientPortal.addUser.title}</h3>
                  <button onClick={() => setShowAddUserModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form className="space-y-6" onSubmit={handleAddUser}>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.clientPortal.addUser.username}</label>
                    <input 
                      type="text" 
                      value={newUser.username}
                      onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                      placeholder={t.clientPortal.addUser.usernamePlaceholder} 
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all" 
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.clientPortal.addUser.email}</label>
                    <input 
                      type="email" 
                      value={newUser.email}
                      onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                      placeholder={t.clientPortal.addUser.emailPlaceholder} 
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all" 
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.clientPortal.addUser.role}</label>
                    <select 
                      value={newUser.role}
                      onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#009688] outline-none transition-all"
                    >
                      <option value="Admin">{t.clientPortal.addUser.roles.admin}</option>
                      <option value="Manager">{t.clientPortal.addUser.roles.manager}</option>
                      <option value="Viewer">{t.clientPortal.addUser.roles.viewer}</option>
                    </select>
                  </div>
                  <button type="submit" className="w-full py-4 bg-[#009688] text-white font-semibold rounded-xl hover:bg-[#00796B] transition-all shadow-lg shadow-[#009688]/20">
                    {t.clientPortal.addUser.submit}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <LogoutConfirmModal 
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={onLogout}
        title={logoutT.title}
        message={logoutT.message}
      />
    </div>
  );
};

export default ClientPortal;
