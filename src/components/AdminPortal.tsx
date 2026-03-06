import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Users, 
  Ticket, 
  FileText, 
  MapPin, 
  CheckCircle2, 
  HardHat, 
  Briefcase, 
  CreditCard, 
  BarChart3, 
  PlusSquare, 
  MessageSquare, 
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Search,
  Bell,
  User,
  Filter,
  MoreVertical,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Star,
  Send,
  Heart,
  MessageCircle,
  Share2,
  Loader2,
  Image as ImageIcon,
  Camera,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import Logo from './Logo';
import LogoutConfirmModal from './LogoutConfirmModal';
import { db } from '../firebase';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  serverTimestamp,
  updateDoc,
  setDoc,
  doc,
  deleteDoc,
  limit
} from 'firebase/firestore';

interface AdminPortalProps {
  onLogout: () => void;
}

const AdminPortal: React.FC<AdminPortalProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Firestore Data State
  const [tickets, setTickets] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);

  useEffect(() => {
    const unsubTickets = onSnapshot(query(collection(db, "tickets"), orderBy("createdAt", "desc")), (snapshot) => {
      setTickets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubClients = onSnapshot(collection(db, "clients"), (snapshot) => {
      setClients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubJobs = onSnapshot(query(collection(db, "jobs"), orderBy("completedAt", "desc")), (snapshot) => {
      setJobs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubPosts = onSnapshot(query(collection(db, "posts"), orderBy("createdAt", "desc")), (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubMessages = onSnapshot(query(collection(db, "messages"), orderBy("timestamp", "asc")), (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubQuotations = onSnapshot(query(collection(db, "quotations"), orderBy("createdAt", "desc")), (snapshot) => {
      setQuotations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubInvoices = onSnapshot(query(collection(db, "invoices"), orderBy("createdAt", "desc")), (snapshot) => {
      setInvoices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setIsLoading(false);
    });

    return () => {
      unsubTickets();
      unsubUsers();
      unsubClients();
      unsubJobs();
      unsubPosts();
      unsubMessages();
      unsubQuotations();
      unsubInvoices();
    };
  }, []);

  const [newPostContent, setNewPostContent] = useState('');
  const [newPostImage, setNewPostImage] = useState<string | null>(null);
  const [ticketSearch, setTicketSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // Settings states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [settingsStatus, setSettingsStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const menuItems = [
    { id: 'Dashboard', icon: LayoutDashboard },
    { id: 'Customers', icon: Users },
    { id: 'Tickets', icon: Ticket },
    { id: 'Quotations', icon: FileText },
    { id: 'Completed Jobs', icon: CheckCircle2 },
    { id: 'Engineers', icon: HardHat },
    { id: 'Billing & Invoices', icon: CreditCard },
    { id: 'Reports', icon: BarChart3 },
    { id: 'Post Job & News', icon: PlusSquare },
    { id: 'Messages', icon: MessageSquare },
    { id: 'Settings', icon: Settings },
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPostImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePost = async () => {
    if (!newPostContent.trim()) return;
    try {
      await addDoc(collection(db, "posts"), {
        author: 'Admin',
        content: newPostContent,
        image: newPostImage,
        createdAt: serverTimestamp(),
        likes: 0,
        comments: 0
      });
      setNewPostContent('');
      setNewPostImage(null);
    } catch (error) {
      console.error("Error adding post:", error);
    }
  };

  const handleUpdatePassword = async () => {
    if (!newPassword || !confirmPassword) {
      setSettingsStatus({ type: 'error', message: 'Please fill in all password fields.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setSettingsStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    setIsSavingSettings(true);
    setSettingsStatus(null);

    try {
      // In a real app, we'd check the current password against Firestore
      // For this demo, we'll update the admin password in a settings document
      await setDoc(doc(db, "settings", "admin_config"), {
        adminPassword: newPassword,
        updatedAt: serverTimestamp()
      }, { merge: true });

      setSettingsStatus({ type: 'success', message: 'Admin password updated successfully!' });
      setNewPassword('');
      setConfirmPassword('');
      setCurrentPassword('');
    } catch (error) {
      console.error("Error updating settings:", error);
      setSettingsStatus({ type: 'error', message: 'Failed to update settings. Please try again.' });
    } finally {
      setIsSavingSettings(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'Dashboard':
        const activeTicketsCount = tickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').length;
        const newEngineersCount = users.filter(u => u.role === 'engineer' && u.status === 'Pending').length;
        const totalRevenue = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + parseFloat(i.amount.replace(/[^0-9.]/g, '') || '0'), 0);
        const pendingQuotesCount = quotations.filter(q => q.status === 'Sent' || q.status === 'Draft').length;
        
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, change: '+12.5%', icon: CreditCard, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                { label: 'Active Tickets', value: activeTicketsCount.toString(), change: '+3', icon: Ticket, color: 'text-blue-500', bg: 'bg-blue-50' },
                { label: 'New Engineers', value: newEngineersCount.toString(), change: '+5', icon: HardHat, color: 'text-orange-500', bg: 'bg-orange-50' },
                { label: 'Pending Quotes', value: pendingQuotesCount.toString(), change: '-2', icon: FileText, color: 'text-purple-500', bg: 'bg-purple-50' },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center ${stat.color}`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                    <span className={`text-xs font-bold flex items-center gap-1 ${stat.change.startsWith('+') ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {stat.change.startsWith('+') ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {stat.change}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-black text-black">{stat.value}</h3>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-black">Recent Tickets</h3>
                  <button onClick={() => setActiveTab('Tickets')} className="text-brand-teal font-bold text-sm hover:underline">View All</button>
                </div>
                <div className="space-y-4">
                  {tickets.slice(0, 3).map((ticket, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 border border-slate-100">
                          <Ticket className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">{ticket.clientName || 'Unknown Client'}</h4>
                          <p className="text-xs text-slate-500">{ticket.subject}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase mb-1 block ${
                          ticket.urgency === 'Urgent' || ticket.urgency === 'High' ? 'bg-rose-100 text-rose-600' :
                          ticket.status === 'Pending' ? 'bg-orange-100 text-orange-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {ticket.status}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {ticket.createdAt?.toDate ? ticket.createdAt.toDate().toLocaleDateString() : 'Just now'}
                        </span>
                      </div>
                    </div>
                  ))}
                  {tickets.length === 0 && <p className="text-center text-slate-400 py-4">No tickets found</p>}
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-black">New Engineers</h3>
                  <button onClick={() => setActiveTab('Engineers')} className="text-brand-teal font-bold text-sm hover:underline">Review All</button>
                </div>
                <div className="space-y-4">
                  {users.filter(u => u.role === 'engineer').slice(0, 3).map((eng, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-400 border border-slate-100 overflow-hidden">
                          {eng.photoURL ? <img src={eng.photoURL} className="w-full h-full object-cover" /> : <User className="w-5 h-5" />}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">{eng.displayName || eng.name}</h4>
                          <p className="text-xs text-slate-500">{eng.specialization || 'General'} • {eng.country || 'Global'}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                        eng.status === 'Verified' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {eng.status || 'Pending'}
                      </span>
                    </div>
                  ))}
                  {users.filter(u => u.role === 'engineer').length === 0 && <p className="text-center text-slate-400 py-4">No engineers found</p>}
                </div>
              </div>
            </div>
          </div>
        );
      case 'Customers':
        const filteredClients = users.filter(u => 
          u.role === 'client' && 
          ((u.displayName?.toLowerCase() || '').includes(userSearch.toLowerCase()) || 
           (u.email?.toLowerCase() || '').includes(userSearch.toLowerCase()))
        );
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-black">Client Directory</h3>
              <div className="flex gap-4 items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search clients..." 
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-slate-100 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-teal/50 w-64"
                  />
                </div>
                <div className="flex gap-2">
                  <button className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold flex items-center gap-2">
                    <Filter className="w-4 h-4" /> Filter
                  </button>
                  <button className="px-4 py-2 bg-brand-teal text-slate-900 rounded-xl text-sm font-bold">
                    + Add Client
                  </button>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Client Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Joined</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredClients.map((client) => (
                    <tr key={client.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 font-bold text-xs overflow-hidden">
                            {client.photoURL ? <img src={client.photoURL} className="w-full h-full object-cover" /> : (client.displayName?.charAt(0) || client.email?.charAt(0))}
                          </div>
                          <span className="font-bold text-slate-900">{client.displayName || 'Unnamed Client'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">{client.email}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{client.location || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                          client.status === 'Active' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'
                        }`}>
                          {client.status || 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">{client.createdAt?.toDate ? client.createdAt.toDate().toLocaleDateString() : 'N/A'}</td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredClients.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium">
                        No registered clients found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'Tickets':
        const filteredTickets = tickets.filter(ticket => 
          (ticket.subject?.toLowerCase() || '').includes(ticketSearch.toLowerCase()) ||
          (ticket.clientName?.toLowerCase() || '').includes(ticketSearch.toLowerCase())
        );
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-black">Service Tickets</h3>
              <div className="flex gap-4 items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search subject or client..." 
                    value={ticketSearch}
                    onChange={(e) => setTicketSearch(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-slate-100 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-teal/50 w-64"
                  />
                </div>
                <div className="flex bg-slate-100 rounded-xl p-1">
                  {['All', 'Open', 'Closed'].map(t => (
                    <button key={t} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${t === 'All' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Ticket ID</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Subject</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Priority</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTickets.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-brand-teal text-sm">TK-{ticket.id.slice(0, 4).toUpperCase()}</td>
                      <td className="px-6 py-4 font-bold text-slate-900">{ticket.clientName}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{ticket.subject}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                          ticket.priority === 'Critical' ? 'bg-rose-100 text-rose-600' :
                          ticket.priority === 'High' ? 'bg-orange-100 text-orange-600' :
                          'bg-slate-100 text-slate-600'
                        }`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                          ticket.status === 'Closed' ? 'bg-slate-100 text-slate-400' : 'bg-blue-100 text-blue-600'
                        }`}>
                          {ticket.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">{ticket.createdAt ? new Date(ticket.createdAt).toLocaleDateString() : 'N/A'}</td>
                    </tr>
                  ))}
                  {filteredTickets.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium">
                        No tickets matching your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'Completed Jobs':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-black">Completed Jobs History</h3>
              <button className="text-brand-teal font-bold text-sm flex items-center gap-2">
                <FileText className="w-4 h-4" /> Export Report
              </button>
            </div>
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Job ID</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Engineer</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Completed</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jobs.filter(j => j.status === 'Completed').map((job) => (
                    <tr key={job.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900 text-sm">JB-{job.id.slice(0, 4).toUpperCase()}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{job.clientName}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{job.engineerName}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{job.type || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{job.completedAt ? new Date(job.completedAt).toLocaleDateString() : 'N/A'}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                          <Star className="w-4 h-4 fill-current" /> {job.rating || 'N/A'}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'Engineers':
        const filteredEngineers = users.filter(u => 
          u.role === 'engineer' && 
          ((u.displayName?.toLowerCase() || '').includes(userSearch.toLowerCase()) || 
           (u.email?.toLowerCase() || '').includes(userSearch.toLowerCase()))
        );
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-black">Engineer Network</h3>
              <div className="flex gap-4 items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search engineers..." 
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-slate-100 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-teal/50 w-64"
                  />
                </div>
                <div className="flex gap-2">
                  <button className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold">Pending Approval (12)</button>
                  <button className="px-4 py-2 bg-brand-teal text-slate-900 rounded-xl text-sm font-bold">+ Invite Engineer</button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEngineers.map((eng) => (
                <div key={eng.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-brand-teal/30 transition-all group">
                  <div className="flex items-start justify-between mb-6">
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 font-bold text-xl overflow-hidden">
                      {eng.photoURL ? <img src={eng.photoURL} className="w-full h-full object-cover" /> : (eng.displayName?.charAt(0) || eng.email?.charAt(0))}
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                        eng.status === 'Active' ? 'bg-emerald-100 text-emerald-600' : 
                        eng.status === 'Busy' ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'
                      }`}>
                        {eng.status || 'Active'}
                      </span>
                    </div>
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-brand-teal transition-colors">{eng.displayName || 'Unnamed Engineer'}</h4>
                  <p className="text-sm text-slate-500 mb-4">{eng.specialization || 'General Engineer'} • {eng.location || 'N/A'}</p>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                      <Star className="w-4 h-4 fill-current" /> {eng.rating || 'N/A'}
                    </div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{eng.completedJobsCount || 0} Jobs Done</div>
                  </div>
                </div>
              ))}
              {filteredEngineers.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-400 font-medium">
                  No registered engineers found.
                </div>
              )}
            </div>
          </div>
        );
      case 'Post Job & News':
        return (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex gap-4 mb-4">
                <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-brand-teal font-bold shrink-0">AD</div>
                <div className="flex-1 space-y-4">
                  <textarea 
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    placeholder="Share news or post a new job opportunity..."
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm outline-none focus:border-brand-teal/50 transition-all resize-none"
                    rows={3}
                  />
                  
                  {newPostImage && (
                    <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-slate-100 group">
                      <img src={newPostImage} className="w-full h-full object-cover" alt="Post preview" />
                      <button 
                        onClick={() => setNewPostImage(null)}
                        className="absolute top-2 right-2 p-2 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-slate-500 hover:text-brand-teal transition-colors text-sm font-bold cursor-pointer">
                    <ImageIcon className="w-4 h-4" /> 
                    <span>Image</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                  <button className="flex items-center gap-2 text-slate-500 hover:text-brand-teal transition-colors text-sm font-bold">
                    <Briefcase className="w-4 h-4" /> Job
                  </button>
                  <button className="flex items-center gap-2 text-slate-500 hover:text-brand-teal transition-colors text-sm font-bold">
                    <FileText className="w-4 h-4" /> Article
                  </button>
                </div>
                <button 
                  onClick={handlePost}
                  disabled={!newPostContent.trim()}
                  className="px-6 py-2 bg-brand-teal text-slate-900 rounded-xl text-sm font-bold shadow-lg shadow-brand-teal/20 hover:bg-teal-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Post
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {posts.map((post) => (
                <div key={post.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 font-bold text-xs">
                      {post.authorName?.charAt(0) || 'A'}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{post.authorName || 'Admin'}</h4>
                      <p className="text-[10px] text-slate-400 font-medium">{post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'N/A'}</p>
                    </div>
                  </div>
                  
                  {post.image && (
                    <div className="w-full aspect-video rounded-2xl overflow-hidden mb-4 border border-slate-50">
                      <img src={post.image} className="w-full h-full object-cover" alt="Post banner" />
                    </div>
                  )}
                  
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">{post.content}</p>
                  <div className="flex items-center gap-6 pt-4 border-t border-slate-50">
                    <button className="flex items-center gap-2 text-slate-400 hover:text-brand-teal transition-colors text-xs font-bold">
                      <ArrowUpRight className="w-4 h-4" /> {post.likes || 0} Likes
                    </button>
                    <button className="flex items-center gap-2 text-slate-400 hover:text-brand-teal transition-colors text-xs font-bold">
                      <MessageSquare className="w-4 h-4" /> {post.commentsCount || 0} Comments
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'Messages':
        // Group messages by conversation
        const conversations = messages.reduce((acc: any, msg: any) => {
          const otherId = msg.senderId === 'admin' ? msg.receiverId : msg.senderId;
          if (!acc[otherId]) acc[otherId] = { messages: [], lastMessage: null };
          acc[otherId].messages.push(msg);
          acc[otherId].lastMessage = msg;
          return acc;
        }, {});

        return (
          <div className="h-[calc(100vh-200px)] bg-white rounded-3xl border border-slate-200 flex overflow-hidden shadow-sm">
            <div className="w-80 border-r border-slate-100 flex flex-col">
              <div className="p-6 border-b border-slate-100">
                <h3 className="font-bold text-black">Communications</h3>
                <div className="mt-4 flex bg-slate-100 rounded-xl p-1">
                  <button className="flex-1 py-1.5 text-[10px] font-bold bg-white text-slate-900 rounded-lg shadow-sm">All Chats</button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {Object.entries(conversations).map(([userId, conv]: [string, any]) => {
                  const user = users.find(u => u.id === userId);
                  return (
                    <div key={userId} className="p-4 flex items-center gap-3 hover:bg-slate-50 cursor-pointer transition-colors border-b border-slate-50">
                      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 font-bold text-xs shrink-0">
                        {user?.displayName?.charAt(0) || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="font-bold text-xs text-slate-900 truncate">{user?.displayName || 'User'}</h4>
                          <span className="text-[10px] text-slate-400">
                            {conv.lastMessage?.timestamp?.toDate ? conv.lastMessage.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                        <p className={`text-[10px] truncate ${conv.lastMessage?.unread ? 'font-bold text-slate-600' : 'text-slate-400'}`}>
                          {conv.lastMessage?.content}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="flex-1 flex flex-col bg-slate-50/30">
              <div className="p-6 bg-white border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 font-bold text-xs">?</div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Select a conversation</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">To start messaging</p>
                  </div>
                </div>
              </div>
              <div className="flex-1 p-6 flex items-center justify-center text-slate-400 italic text-sm">
                Select a chat from the left to view messages
              </div>
            </div>
          </div>
        );
      case 'Quotations':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-black">Pending Quotations</h3>
            <div className="space-y-4">
              {quotations.map((q) => (
                <div key={q.id} className="bg-white p-6 rounded-3xl border border-slate-200 flex items-center justify-between hover:border-brand-teal/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{q.project}</h4>
                      <p className="text-xs text-slate-500">{q.clientName} • QT-{q.id.slice(0, 4).toUpperCase()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="text-right">
                      <p className="text-lg font-black text-slate-900">{q.amount}</p>
                      <span className={`text-[10px] font-bold uppercase ${
                        q.status === 'Approved' ? 'text-emerald-500' : 
                        q.status === 'Sent' ? 'text-blue-500' : 'text-slate-400'
                      }`}>{q.status}</span>
                    </div>
                    <button className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">Manage</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'Billing & Invoices':
        const totalOutstanding = invoices.filter(i => i.status !== 'Paid').reduce((sum, i) => sum + parseFloat(i.amount.replace(/[^0-9.]/g, '') || '0'), 0);
        const paidThisMonth = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + parseFloat(i.amount.replace(/[^0-9.]/g, '') || '0'), 0);
        const overdueCount = invoices.filter(i => i.status === 'Overdue').length;

        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Outstanding</p>
                <div className="text-3xl font-black text-slate-900">${totalOutstanding.toLocaleString()}</div>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Paid This Month</p>
                <div className="text-3xl font-black text-emerald-500">${paidThisMonth.toLocaleString()}</div>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Overdue Invoices</p>
                <div className="text-3xl font-black text-rose-500">{overdueCount}</div>
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-black">Recent Invoices</h3>
                <button className="text-brand-teal text-sm font-bold hover:underline">View All</button>
              </div>
              <div className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <div key={inv.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                        <CreditCard className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{inv.clientName}</p>
                        <p className="text-xs text-slate-400">INV-{inv.id.slice(0, 4).toUpperCase()} • {inv.createdAt ? new Date(inv.createdAt).toLocaleDateString() : 'N/A'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">{inv.amount}</p>
                      <span className={`text-[10px] font-bold uppercase ${
                        inv.status === 'Paid' ? 'text-emerald-500' : 
                        inv.status === 'Overdue' ? 'text-rose-500' : 'text-orange-500'
                      }`}>
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'Reports':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold text-black mb-8">Revenue Growth</h3>
                <div className="h-64 bg-slate-50 rounded-2xl flex items-end justify-between p-6 gap-2">
                  {[40, 60, 45, 70, 85, 65, 90].map((h, i) => (
                    <div key={i} className="w-full bg-brand-teal/20 rounded-t-lg relative group">
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        className="bg-brand-teal rounded-t-lg w-full transition-all group-hover:bg-teal-300"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                </div>
              </div>
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold text-black mb-8">Service Distribution</h3>
                <div className="space-y-6">
                  {[
                    { label: 'On-Site Dispatch', value: 65, color: 'bg-brand-teal' },
                    { label: 'Remote Support', value: 25, color: 'bg-blue-500' },
                    { label: 'Project Work', value: 10, color: 'bg-purple-500' },
                  ].map((s, i) => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between text-sm font-bold">
                        <span className="text-slate-600">{s.label}</span>
                        <span className="text-slate-900">{s.value}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${s.value}%` }}
                          className={`h-full ${s.color}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 'Settings':
        return (
          <div className="max-w-2xl space-y-8">
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
              <h3 className="text-xl font-bold text-black">System Settings</h3>
              
              {/* Password Change Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-900">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Security & Access</h4>
                    <p className="text-xs text-slate-500">Manage your administrative credentials.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">New Password</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-teal/50 transition-all"
                      />
                      <button 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Confirm New Password</label>
                    <input 
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-teal/50 transition-all"
                    />
                  </div>
                </div>

                {settingsStatus && (
                  <div className={`p-4 rounded-2xl flex items-center gap-3 text-sm font-medium ${
                    settingsStatus.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
                  }`}>
                    {settingsStatus.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    <span>{settingsStatus.message}</span>
                  </div>
                )}

                <button 
                  onClick={handleUpdatePassword}
                  disabled={isSavingSettings}
                  className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSavingSettings ? 'Updating...' : 'Update Password'}
                </button>
              </div>

              <div className="pt-8 border-t border-slate-100 space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Two-Factor Authentication</h4>
                    <p className="text-xs text-slate-500">Add an extra layer of security to your account.</p>
                  </div>
                  <div className="w-12 h-6 bg-brand-teal rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Email Notifications</h4>
                    <p className="text-xs text-slate-500">Receive daily summaries and critical alerts.</p>
                  </div>
                  <div className="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="bg-white rounded-3xl border border-slate-200 p-20 flex flex-col items-center justify-center text-center space-y-6 shadow-sm">
            <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-200">
              <BarChart3 className="w-12 h-12" />
            </div>
            <div className="max-w-md">
              <h3 className="text-2xl font-bold text-black mb-2">{activeTab}</h3>
              <p className="text-slate-500">This management module is currently being populated with real-time data from the DeskNet global network. Check back shortly for full administrative controls.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-white border-r border-slate-200 sticky top-0 h-screen flex flex-col z-50 shadow-sm"
      >
        <div className="p-8 flex items-center justify-between">
          {isSidebarOpen && (
            <Logo isDark />
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-900"
          >
            {isSidebarOpen ? <Menu className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 p-3.5 rounded-xl transition-all group ${
                activeTab === item.id 
                  ? 'bg-slate-900 text-white font-bold shadow-lg shadow-slate-900/20' 
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-brand-teal' : 'text-slate-400 group-hover:text-brand-teal transition-colors'}`} />
              {isSidebarOpen && <span className="text-sm">{item.id}</span>}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-100">
          <button 
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-4 p-4 text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all group"
          >
            <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
            {isSidebarOpen && <span className="text-sm font-bold uppercase tracking-widest">Logout</span>}
          </button>
        </div>
      </motion.aside>

      <LogoutConfirmModal 
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={onLogout}
      />

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        {/* Header */}
        <header className="h-24 border-b border-slate-200 bg-white/80 backdrop-blur-md px-10 flex items-center justify-between sticky top-0 z-40">
          <div>
            <h2 className="text-2xl font-black text-black">{activeTab}</h2>
            <p className="text-sm text-slate-400 font-medium">DeskNet Global Administration</p>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-3 bg-slate-100 border border-slate-200 rounded-2xl px-4 py-2 w-80">
              <Search className="w-4 h-4 text-slate-400" />
              <input type="text" placeholder="Search anything..." className="bg-transparent border-none outline-none text-sm w-full" />
            </div>
            
            <div className="flex items-center gap-4 pl-6 border-l border-slate-200">
              <button className="relative p-2 text-slate-400 hover:text-slate-900 transition-colors">
                <Bell className="w-6 h-6" />
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-brand-teal font-bold">
                  AD
                </div>
                <div className="hidden sm:block">
                  <div className="text-sm font-bold">Admin User</div>
                  <div className="text-[10px] text-brand-teal uppercase tracking-widest font-black">Super Admin</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 p-10 overflow-y-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default AdminPortal;
