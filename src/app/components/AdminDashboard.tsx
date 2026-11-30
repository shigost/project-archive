import { useState, useEffect, useRef, useMemo } from 'react';
import { 
  X, CheckCircle2, Clock, MessageSquare, AlertCircle, 
  Users, Archive, Activity, Search, Filter,
  Shield, Mail, MapPin, Calendar, ExternalLink
} from 'lucide-react';
import { useTheme } from './ThemeContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { 
  getSupportTickets, updateSupportTicket, 
  getAdminStats, getAdminUsers, getAdminArchives 
} from '../utils/api';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area, 
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = 'pulse' | 'citizens' | 'tickets';

export function AdminDashboard({ isOpen, onClose }: AdminDashboardProps) {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;
  const [activeTab, setActiveTab] = useState<Tab>('pulse');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('7d');

  // Data States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [archives, setArchives] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);

  // Filter States
  const [userSearch, setUserSearch] = useState('');
  const [ticketFilter, setTicketFilter] = useState<'all' | 'open' | 'resolved'>('open');

  // Selected User for Detail View
  const [selectedUser, setSelectedUser] = useState<any>(null);
  
  // Chart Ready State (avoids width calculation errors in modals)
  // We use explicit width/height state and ResizeObserver to completely bypass
  // ResponsiveContainer's auto-detection which is causing the -1/-1 crashes.
  const chartParentRef = useRef<HTMLDivElement>(null);
  const [graphSize, setGraphSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    // Only observe when the tab is active and modal is open
    if (!isOpen || activeTab !== 'pulse' || !chartParentRef.current) return;

    // Use ResizeObserver to get exact pixel dimensions
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      
      // Only update if dimensions are valid and have changed significantly
      if (width > 0 && height > 0) {
        setGraphSize({ width, height });
      }
    });

    resizeObserver.observe(chartParentRef.current);

    // Initial check in case observer fires late
    if (chartParentRef.current) {
        const { offsetWidth, offsetHeight } = chartParentRef.current;
        if (offsetWidth > 0 && offsetHeight > 0) {
            setGraphSize({ width: offsetWidth, height: offsetHeight });
        }
    }

    return () => resizeObserver.disconnect();
  }, [isOpen, activeTab]);

  useEffect(() => {
    if (isOpen) {
      loadAllData();
    }
  }, [isOpen]);

  const loadAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, usersData, archivesData, ticketsData] = await Promise.all([
        getAdminStats().catch(e => { console.error('Stats fail', e); return { stats: null }; }),
        getAdminUsers().catch(e => { console.error('Users fail', e); return { users: [] }; }),
        getAdminArchives().catch(e => { console.error('Archives fail', e); return { archives: [] }; }),
        getSupportTickets().catch(e => { console.error('Tickets fail', e); return { tickets: [] }; })
      ]);

      setStats(statsData.stats);
      setUsers(usersData.users || []);
      setArchives(archivesData.archives || []);
      setTickets(ticketsData.tickets || []);
    } catch (error) {
      console.error('Error loading admin data:', error);
      setError('Failed to establish secure connection to admin mainframe.');
    } finally {
      setLoading(false);
    }
  };

  const handleResolveTicket = async (ticketId: string) => {
    try {
      await updateSupportTicket(ticketId, { status: 'resolved' });
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: 'resolved' } : t));
    } catch (error) {
      console.error('Error resolving ticket:', error);
    }
  };

  // Generate dynamic chart data based on actual historical values
  const chartData = useMemo(() => {
    // Safety check for users/archives arrays
    const safeUsers = Array.isArray(users) ? users : [];
    const safeArchives = Array.isArray(archives) ? archives : [];
    
    // Determine number of days based on timeRange
    let daysCount = 7;
    if (timeRange === '30d') daysCount = 30;
    if (timeRange === '90d') daysCount = 90;
    if (timeRange === 'all') daysCount = 365; // Cap at 1 year for now
    
    // Helper to get day string (e.g., "Mon" or "Jun 12")
    const getDayName = (date: Date) => {
      if (daysCount > 30) {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    };
    
    // Generate dates array
    const today = new Date();
    today.setHours(0,0,0,0);
    
    const datePoints = Array.from({ length: daysCount }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (daysCount - 1 - i));
      return d;
    });

    // Calculate cumulative counts for each day
    return datePoints.map(date => {
      // End of this day (23:59:59.999)
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      const endOfDayTs = endOfDay.getTime();
      
      const userCount = safeUsers.filter(u => {
          const joinedAt = new Date(u.createdAt).getTime();
          return joinedAt <= endOfDayTs;
      }).length;
      
      const archiveCount = safeArchives.filter(a => {
          const createdAt = new Date(a.createdAt).getTime();
          return createdAt <= endOfDayTs;
      }).length;

      return {
        name: getDayName(date),
        users: userCount,
        archives: archiveCount,
        date: date.toISOString()
      };
    });
  }, [users, archives, timeRange]);
  
  // Content Velocity Data (Bar Chart)
  const contentActivityData = useMemo(() => {
    if (!stats?.content?.activity) return [];
    
    const activity = stats.content.activity;
    
    // Determine days
    let daysCount = 7;
    if (timeRange === '30d') daysCount = 30;
    if (timeRange === '90d') daysCount = 90;
    if (timeRange === 'all') daysCount = 365;
    
    const datePoints = Array.from({ length: daysCount }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (daysCount - 1 - i));
      d.setHours(0, 0, 0, 0);
      return d;
    });

    return datePoints.map(date => {
        const dayStr = date.toISOString().split('T')[0];
        const count = activity.filter((a: any) => a.date.startsWith(dayStr)).length;
        
        return {
            name: daysCount > 30 ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : date.toLocaleDateString('en-US', { weekday: 'short' }),
            memories: count,
            date: date.toISOString()
        };
    });
  }, [stats, timeRange]);

  // Content Composition Data (Pie Chart)
  const contentCompositionData = useMemo(() => {
      if (!stats?.content?.byType) return [];
      
      const colors: Record<string, string> = {
          photo: '#10b981', // sage/primary
          thought: '#f59e0b', // amber
          recipe: '#ec4899', // pink
          article: '#3b82f6', // blue
          event: '#8b5cf6', // purple
          unknown: '#6b7280' // gray
      };

      return Object.entries(stats.content.byType).map(([key, value]) => ({
          name: key,
          value,
          color: colors[key] || colors.unknown
      }));
  }, [stats]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-md" 
        onClick={onClose}
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-6xl h-[85vh] rounded-2xl shadow-2xl flex overflow-hidden"
        style={{ backgroundColor: theme.background, borderColor: theme.border, borderWidth: 1 }}
      >
        {/* Sidebar Navigation */}
        <div className="w-64 border-r flex flex-col shrink-0" 
          style={{ backgroundColor: theme.backgroundSecondary, borderColor: theme.border }}>
          
          <div className="p-6 border-b" style={{ borderColor: theme.border }}>
            <h2 className="text-lg font-bold flex items-center gap-2" style={{ color: theme.text }}>
              <Shield className="w-5 h-5" style={{ color: theme.primary }} />
              Command Center
            </h2>
            <p className="text-xs mt-1" style={{ color: theme.textMuted }}>Project Archive Admin</p>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            <NavButton 
              active={activeTab === 'pulse'} 
              onClick={() => setActiveTab('pulse')}
              icon={<Activity className="w-4 h-4" />}
              label="Pulse"
              theme={theme}
            />
            <NavButton 
              active={activeTab === 'citizens'} 
              onClick={() => setActiveTab('citizens')}
              icon={<Users className="w-4 h-4" />}
              label="Citizens"
              count={users.length}
              theme={theme}
            />
            <NavButton 
              active={activeTab === 'tickets'} 
              onClick={() => setActiveTab('tickets')}
              icon={<MessageSquare className="w-4 h-4" />}
              label="Tickets"
              count={tickets.filter(t => t.status !== 'resolved').length}
              alert={tickets.some(t => t.status !== 'resolved')}
              theme={theme}
            />
          </nav>

          <div className="p-4 border-t" style={{ borderColor: theme.border }}>
            <div className="text-xs text-center opacity-50" style={{ color: theme.textMuted }}>
              v1.0.4 • Secure Connection
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          
          {/* Top Bar */}
          <div className="h-16 border-b flex items-center justify-between px-6 shrink-0" 
            style={{ borderColor: theme.border }}>
            <h3 className="font-semibold text-lg capitalize" style={{ color: theme.text }}>
              {activeTab}
            </h3>
            <Button variant="ghost" size="icon" onClick={onClose} style={{ color: theme.textMuted }}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Content Scroll Area */}
          <div className="flex-1 overflow-y-auto p-8 min-w-0">
            {error ? (
              <div className="flex flex-col items-center justify-center h-full text-red-500">
                <AlertCircle className="w-8 h-8 mb-4" />
                <p>{error}</p>
                <Button variant="outline" className="mt-4" onClick={loadAllData}>Retry Connection</Button>
              </div>
            ) : loading ? (
              <div className="flex flex-col items-center justify-center h-full opacity-50">
                <Activity className="w-8 h-8 animate-pulse mb-4" />
                <p>Establishing link...</p>
              </div>
            ) : (
              <>
                {/* TAB: PULSE */}
                {activeTab === 'pulse' && (
                  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    
                    {/* Time Range Filter */}
                    <div className="flex justify-end">
                      <div className="inline-flex rounded-lg border p-1" style={{ backgroundColor: theme.backgroundSecondary, borderColor: theme.border }}>
                        {(['7d', '30d', '90d', 'all'] as const).map((range) => (
                          <button
                            key={range}
                            onClick={() => setTimeRange(range)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                              timeRange === range 
                                ? 'shadow-sm' 
                                : 'opacity-50 hover:opacity-100'
                            }`}
                            style={timeRange === range ? { backgroundColor: theme.background, color: theme.text } : { color: theme.text }}
                          >
                            {range === '7d' ? '7 Days' : range === 'all' ? 'All Time' : range.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <StatCard 
                        title="Total Citizens" 
                        value={stats?.users?.total || 0} 
                        icon={<Users className="w-5 h-5" />}
                        trend={users.length > 0 ? `+${users.filter(u => new Date(u.createdAt) > new Date(Date.now() - 7*86400000)).length} this week` : "No activity"}
                        theme={theme}
                      />
                      <StatCard 
                        title="Resting Rate" 
                        value={`${Math.round((stats?.archives?.restingRate || 0) * 100)}%`}
                        icon={<Archive className="w-5 h-5" />}
                        trend={`${stats?.archives?.active || 0} active archives`}
                        theme={theme}
                        alert={stats?.archives?.restingRate > 0.5}
                      />
                      <StatCard 
                        title="Memories Preserved" 
                        value={stats?.content?.total || 0} 
                        icon={<Activity className="w-5 h-5" />}
                        trend="Lifetime Total"
                        theme={theme}
                      />
                      <StatCard 
                        title="Pending Tickets" 
                        value={stats?.tickets?.total || 0} 
                        icon={<MessageSquare className="w-5 h-5" />}
                        trend="Response needed"
                        theme={theme}
                      />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Growth Chart */}
                        <div className="lg:col-span-2 p-6 rounded-2xl border" 
                          style={{ backgroundColor: `${theme.backgroundSecondary}50`, borderColor: theme.border }}>
                          <h4 className="text-sm font-semibold mb-6" style={{ color: theme.text }}>Platform Growth</h4>
                          <div 
                            ref={chartParentRef}
                            className="h-[300px] w-full min-w-[200px]" 
                            style={{ position: 'relative' }}
                          >
                            {graphSize.width > 0 && graphSize.height > 0 ? (
                                <AreaChart 
                                  width={graphSize.width} 
                                  height={graphSize.height} 
                                  data={chartData} 
                                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                                >
                                  <defs>
                                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor={theme.primary || '#10b981'} stopOpacity={0.3}/>
                                      <stop offset="95%" stopColor={theme.primary || '#10b981'} stopOpacity={0}/>
                                    </linearGradient>
                                  </defs>
                                  <CartesianGrid strokeDasharray="3 3" stroke={theme.border} vertical={false} />
                                  <XAxis 
                                    dataKey="name" 
                                    stroke={theme.textMuted} 
                                    fontSize={12} 
                                    tickLine={false} 
                                    axisLine={false} 
                                    minTickGap={30}
                                  />
                                  <YAxis 
                                    stroke={theme.textMuted} 
                                    fontSize={12} 
                                    tickLine={false} 
                                    axisLine={false} 
                                    allowDecimals={false}
                                    domain={[0, 'auto']}
                                  />
                                  <Tooltip 
                                    contentStyle={{ 
                                      backgroundColor: theme.background, 
                                      borderColor: theme.border,
                                      borderRadius: '12px',
                                      color: theme.text
                                    }} 
                                  />
                                  <Area 
                                    type="monotone" 
                                    dataKey="users" 
                                    stroke={theme.primary || '#10b981'} 
                                    strokeWidth={3}
                                    fillOpacity={1} 
                                    fill="url(#colorUsers)" 
                                    animationDuration={1500}
                                  />
                                </AreaChart>
                            ) : (
                              <div className="w-full h-full flex items-center justify-center opacity-30">
                                <Activity className="w-6 h-6 animate-pulse" />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Composition Chart */}
                        <div className="p-6 rounded-2xl border flex flex-col" 
                          style={{ backgroundColor: `${theme.backgroundSecondary}50`, borderColor: theme.border }}>
                           <h4 className="text-sm font-semibold mb-2" style={{ color: theme.text }}>Content Composition</h4>
                           <div className="flex-1 min-h-[250px] relative flex items-center justify-center">
                              {contentCompositionData.length > 0 ? (
                                <ResponsivePieWrapper data={contentCompositionData} theme={theme} />
                              ) : (
                                <div className="text-sm opacity-50 italic">No content data yet</div>
                              )}
                           </div>
                           {/* Legend */}
                           <div className="mt-4 space-y-2">
                              {contentCompositionData.map((entry) => (
                                <div key={entry.name} className="flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                                    <span className="capitalize opacity-80" style={{ color: theme.text }}>{entry.name}</span>
                                  </div>
                                  <span className="font-medium" style={{ color: theme.text }}>{entry.value}</span>
                                </div>
                              ))}
                           </div>
                        </div>
                    </div>

                    {/* Velocity Chart */}
                    <div className="p-6 rounded-2xl border" 
                          style={{ backgroundColor: `${theme.backgroundSecondary}50`, borderColor: theme.border }}>
                        <h4 className="text-sm font-semibold mb-6" style={{ color: theme.text }}>Content Velocity (Memories Created)</h4>
                        <div className="h-[200px] w-full">
                           <ResponsiveBarWrapper data={contentActivityData} theme={theme} />
                        </div>
                    </div>
                  </div>
                )}

                {/* TAB: CITIZENS */}
                {activeTab === 'citizens' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex gap-4">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 w-4 h-4 opacity-50" />
                        <Input 
                          placeholder="Search citizens by name or email..." 
                          className="pl-9"
                          value={userSearch}
                          onChange={(e) => setUserSearch(e.target.value)}
                          style={{ backgroundColor: theme.backgroundSecondary, borderColor: theme.border }}
                        />
                      </div>
                      <Button variant="outline" style={{ borderColor: theme.border }}>
                        <Filter className="w-4 h-4 mr-2" />
                        Filter
                      </Button>
                    </div>

                    <div className="rounded-xl border overflow-hidden" style={{ borderColor: theme.border }}>
                      <table className="w-full text-sm text-left">
                        <thead style={{ backgroundColor: theme.backgroundSecondary, color: theme.textMuted }}>
                          <tr>
                            <th className="px-6 py-3 font-medium">Citizen</th>
                            <th className="px-6 py-3 font-medium">Joined</th>
                            <th className="px-6 py-3 font-medium">Last Active</th>
                            <th className="px-6 py-3 font-medium">Archives</th>
                            <th className="px-6 py-3 font-medium">Memories</th>
                            <th className="px-6 py-3 font-medium text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y" style={{ divideColor: theme.border }}>
                          {users
                            .filter(u => 
                              u.name?.toLowerCase().includes(userSearch.toLowerCase()) || 
                              u.email?.toLowerCase().includes(userSearch.toLowerCase())
                            )
                            .map(user => (
                            <tr 
                              key={user.id} 
                              className="group hover:bg-black/5 transition-colors cursor-pointer"
                              onClick={() => setSelectedUser(user)}
                            >
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <Avatar className="w-8 h-8">
                                    <AvatarImage src={user.avatar} />
                                    <AvatarFallback>{user.email?.slice(0,2).toUpperCase()}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <div className="font-medium" style={{ color: theme.text }}>
                                      {user.name || 'Unknown'}
                                    </div>
                                    <div className="text-xs opacity-60" style={{ color: theme.textMuted }}>
                                      {user.email}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4" style={{ color: theme.textMuted }}>
                                {new Date(user.createdAt).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4" style={{ color: theme.textMuted }}>
                                {user.lastActive ? (
                                  <div className="flex flex-col">
                                    <span>{new Date(user.lastActive).toLocaleDateString()}</span>
                                    <span className="text-[10px] opacity-70">
                                      {new Date(user.lastActive).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="opacity-50 text-xs italic">Never</span>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                    (user.stats?.archivesCount || 0) > 0 ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'
                                }`}>
                                  {user.stats?.archivesCount || 0}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm font-medium" style={{ color: theme.text }}>
                                    {user.stats?.memoriesCreated || 0}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button size="sm" variant="ghost">View Details</Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* TAB: TICKETS */}
                {activeTab === 'tickets' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                     <div className="flex gap-2">
                      <button 
                        onClick={() => setTicketFilter('open')}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${ticketFilter === 'open' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10'}`}
                      >
                        Open ({tickets.filter(t => t.status !== 'resolved').length})
                      </button>
                      <button 
                        onClick={() => setTicketFilter('resolved')}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${ticketFilter === 'resolved' ? 'bg-green-100 text-green-700' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10'}`}
                      >
                        Resolved
                      </button>
                      <button 
                        onClick={() => setTicketFilter('all')}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${ticketFilter === 'all' ? 'bg-gray-100 text-gray-700' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10'}`}
                      >
                        All
                      </button>
                    </div>

                    <div className="space-y-4">
                      {tickets
                        .filter(t => {
                          if (ticketFilter === 'open') return t.status !== 'resolved';
                          if (ticketFilter === 'resolved') return t.status === 'resolved';
                          return true;
                        })
                        .map(ticket => (
                        <div 
                          key={ticket.id}
                          className="p-4 rounded-xl border flex gap-4 transition-all hover:shadow-md"
                          style={{ 
                            backgroundColor: ticket.status === 'resolved' ? `${theme.backgroundSecondary}80` : theme.backgroundSecondary,
                            borderColor: theme.border,
                            opacity: ticket.status === 'resolved' ? 0.7 : 1
                          }}
                        >
                          {/* Icon */}
                          <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                            ticket.category === 'bug' ? 'bg-red-100 text-red-600' :
                            ticket.category === 'feedback' ? 'bg-purple-100 text-purple-600' :
                            'bg-blue-100 text-blue-600'
                          }`}>
                            {ticket.category === 'bug' ? <AlertCircle className="w-5 h-5" /> :
                             ticket.category === 'feedback' ? <MessageSquare className="w-5 h-5" /> :
                             <Clock className="w-5 h-5" />}
                          </div>

                          {/* Content */}
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-1">
                              <h3 className="font-medium" style={{ color: theme.text }}>
                                {ticket.userName} <span className="opacity-50 text-xs font-normal ml-2">{ticket.userEmail}</span>
                              </h3>
                              <span className="text-xs opacity-50 whitespace-nowrap" style={{ color: theme.text }}>
                                {new Date(ticket.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            
                            <div className="text-sm mb-3 whitespace-pre-wrap" style={{ color: theme.textMuted }}>
                              {ticket.message}
                            </div>

                            {ticket.status !== 'resolved' && (
                              <Button 
                                size="sm" 
                                onClick={() => handleResolveTicket(ticket.id)}
                                className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white border-0"
                              >
                                <CheckCircle2 className="w-3 h-3 mr-1.5" />
                                Mark Resolved
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* User Detail Slide-over */}
        <AnimatePresence>
          {selectedUser && (
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="absolute top-0 right-0 w-80 h-full border-l shadow-2xl z-10"
              style={{ backgroundColor: theme.background, borderColor: theme.border }}
            >
              <div className="p-6 h-full flex flex-col">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="font-bold text-lg">Citizen Dossier</h3>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setSelectedUser(null)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="flex flex-col items-center mb-8">
                  <Avatar className="w-20 h-20 mb-3 border-4" style={{ borderColor: theme.backgroundSecondary }}>
                    <AvatarImage src={selectedUser.avatar} />
                    <AvatarFallback className="text-xl">{selectedUser.email?.slice(0,2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <h4 className="font-bold text-lg" style={{ color: theme.text }}>{selectedUser.name}</h4>
                  <p className="text-sm font-medium opacity-90" style={{ color: theme.text }}>{selectedUser.email}</p>
                </div>

                <div className="space-y-6 flex-1 overflow-y-auto">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm font-medium" style={{ color: theme.text }}>
                      <MapPin className="w-4 h-4 opacity-70" />
                      {selectedUser.location || 'Unknown Location'}
                    </div>
                    <div className="flex items-center gap-3 text-sm font-medium" style={{ color: theme.text }}>
                      <Calendar className="w-4 h-4 opacity-70" />
                      Joined {new Date(selectedUser.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="border-t pt-6" style={{ borderColor: theme.border }}>
                    <h5 className="text-xs font-bold uppercase tracking-wider mb-3 opacity-70" style={{ color: theme.text }}>Archive Membership</h5>
                    <div className="space-y-2">
                        {selectedUser.stats?.memberships && selectedUser.stats.memberships.length > 0 ? (
                            selectedUser.stats.memberships.map((m: any, idx: number) => (
                                <div key={idx} className="flex items-center justify-between p-3 rounded-lg text-sm border shadow-sm" 
                                    style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                                    <div className="flex items-center gap-2">
                                        <Archive className="w-4 h-4" style={{ color: theme.primary }} />
                                        <span className="font-bold" style={{ color: theme.text }}>{m.name}</span>
                                    </div>
                                    <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                                        m.role === 'Archivist' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-blue-100 text-blue-800 border border-blue-200'
                                    }`}>
                                        {m.role}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm opacity-70 italic" style={{ color: theme.text }}>No archive memberships found.</p>
                        )}
                    </div>
                  </div>
                  
                  <div className="border-t pt-6 mt-6" style={{ borderColor: theme.border }}>
                     <h5 className="text-xs font-bold uppercase tracking-wider mb-3 opacity-70" style={{ color: theme.text }}>Activity Stats</h5>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 rounded-lg text-center border shadow-sm" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                            <div className="text-2xl font-black" style={{ color: theme.primary }}>{selectedUser.stats?.memoriesCreated || 0}</div>
                            <div className="text-[10px] font-bold uppercase opacity-70" style={{ color: theme.text }}>Memories Created</div>
                        </div>
                        <div className="p-3 rounded-lg text-center border shadow-sm" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                            <div className="text-2xl font-black" style={{ color: theme.text }}>{selectedUser.stats?.archivesCount || 0}</div>
                            <div className="text-[10px] font-bold uppercase opacity-70" style={{ color: theme.text }}>Archives Joined</div>
                        </div>
                     </div>
                  </div>
                </div>

                <div className="mt-auto pt-6 border-t" style={{ borderColor: theme.border }}>
                  <Button className="w-full" variant="outline">
                    <Mail className="w-4 h-4 mr-2" />
                    Contact Citizen
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function ResponsivePieWrapper({ data, theme }: { data: any[], theme: any }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!ref.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) setSize({ width, height });
    });
    resizeObserver.observe(ref.current);
    // Initial check
    const { offsetWidth, offsetHeight } = ref.current;
    if (offsetWidth > 0 && offsetHeight > 0) setSize({ width: offsetWidth, height: offsetHeight });
    return () => resizeObserver.disconnect();
  }, []);

  return (
    <div ref={ref} className="w-full h-full min-w-[100px] min-h-[100px]">
      {size.width > 0 && (
        <PieChart width={size.width} height={size.height}>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke={theme.background} strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: theme.background, 
              borderColor: theme.border,
              borderRadius: '8px',
              color: theme.text
            }}
            itemStyle={{ color: theme.text }}
          />
        </PieChart>
      )}
    </div>
  );
}

function ResponsiveBarWrapper({ data, theme }: { data: any[], theme: any }) {
    const ref = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ width: 0, height: 0 });
  
    useEffect(() => {
      if (!ref.current) return;
      const resizeObserver = new ResizeObserver((entries) => {
        if (!entries || entries.length === 0) return;
        const { width, height } = entries[0].contentRect;
        if (width > 0 && height > 0) setSize({ width, height });
      });
      resizeObserver.observe(ref.current);
      // Initial check
      const { offsetWidth, offsetHeight } = ref.current;
      if (offsetWidth > 0 && offsetHeight > 0) setSize({ width: offsetWidth, height: offsetHeight });
      return () => resizeObserver.disconnect();
    }, []);
  
    return (
      <div ref={ref} className="w-full h-full min-w-[100px] min-h-[100px]">
        {size.width > 0 && (
           <BarChart width={size.width} height={size.height} data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
             <CartesianGrid strokeDasharray="3 3" stroke={theme.border} vertical={false} />
             <XAxis 
               dataKey="name" 
               stroke={theme.textMuted} 
               fontSize={10} 
               tickLine={false} 
               axisLine={false} 
             />
             <YAxis 
               stroke={theme.textMuted} 
               fontSize={10} 
               tickLine={false} 
               axisLine={false} 
               allowDecimals={false}
             />
             <Tooltip 
               cursor={{ fill: theme.text, opacity: 0.1 }}
               contentStyle={{ 
                 backgroundColor: theme.background, 
                 borderColor: theme.border,
                 borderRadius: '8px',
                 color: theme.text
               }} 
             />
             <Bar dataKey="memories" fill={theme.primary || '#10b981'} radius={[4, 4, 0, 0]} />
           </BarChart>
        )}
      </div>
    );
  }

function NavButton({ active, onClick, icon, label, count, alert, theme }: any) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
        active 
          ? 'bg-primary/10 text-primary font-medium' 
          : 'text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5'
      }`}
      style={active ? { backgroundColor: `${theme.primary}15`, color: theme.primary } : { color: theme.textMuted }}
    >
      <div className="flex items-center gap-3">
        {icon}
        {label}
      </div>
      <div className="flex items-center gap-2">
        {count !== undefined && (
          <span className="text-xs opacity-60">{count}</span>
        )}
        {alert && (
          <div className="w-2 h-2 rounded-full bg-red-500" />
        )}
      </div>
    </button>
  );
}

function StatCard({ title, value, icon, trend, theme }: any) {
  return (
    <div className="p-6 rounded-2xl border transition-all hover:shadow-lg"
      style={{ backgroundColor: theme.backgroundSecondary, borderColor: theme.border }}>
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 rounded-lg" style={{ backgroundColor: `${theme.primary}10`, color: theme.primary }}>
          {icon}
        </div>
        <span className="text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-700">
          {trend}
        </span>
      </div>
      <h4 className="text-3xl font-bold mb-1" style={{ color: theme.text }}>
        {value}
      </h4>
      <p className="text-sm opacity-60" style={{ color: theme.textMuted }}>
        {title}
      </p>
    </div>
  );
}