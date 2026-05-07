import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'motion/react';
import { Lock, BarChart3, Users, Download, Activity, LogOut, TrendingUp, Cpu } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockChartData = [
  { name: 'Mon', downloads: 400 },
  { name: 'Tue', downloads: 300 },
  { name: 'Wed', downloads: 900 },
  { name: 'Thu', downloads: 500 },
  { name: 'Fri', downloads: 1200 },
  { name: 'Sat', downloads: 1500 },
  { name: 'Sun', downloads: 1100 },
];

export default function AdminDashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [stats, setStats] = useState<any>(null);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/admin/login', { passcode });
      if (res.data.success) {
        setIsLoggedIn(true);
        localStorage.setItem('adminToken', res.data.token);
      }
    } catch (err) {
      setError('ACCESS DENIED. WRONG PASSCODE.');
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/stats');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch stats');
    }
  };

  useEffect(() => {
    if (localStorage.getItem('adminToken')) {
      setIsLoggedIn(true);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchStats();
      const interval = setInterval(fetchStats, 5000);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto py-20 px-6">
        <form onSubmit={handleLogin} className="bg-white dark:bg-black border-4 border-black p-10 neo-shadow-lg space-y-8">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-[#FF4911] border-4 border-black neo-shadow flex items-center justify-center">
              <Lock className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-black uppercase tracking-tighter text-center">ADMIN GATEWAY</h1>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest">Passcode</label>
            <input 
              type="password" 
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full p-4 bg-gray-100 dark:bg-zinc-900 border-4 border-black neo-shadow outline-none font-bold"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-red-600 font-black text-center uppercase text-xs">{error}</p>}

          <button className="w-full py-4 bg-black text-white dark:bg-[#FFDE00] dark:text-black font-black uppercase border-4 border-black neo-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">
            UNCAGE ACCESS
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-6 space-y-12">
      <div className="flex justify-between items-end border-b-8 border-black pb-6">
        <div>
          <h1 className="text-6xl font-black uppercase tracking-tighter">CONTROL HUB</h1>
          <p className="font-bold text-lg uppercase">System Status: <span className="text-green-500">OPTIMAL</span></p>
        </div>
        <button 
          onClick={() => {
            localStorage.removeItem('adminToken');
            setIsLoggedIn(false);
          }}
          className="p-4 bg-[#FF4911] text-white border-4 border-black neo-shadow font-black uppercase"
        >
          <LogOut />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: "Total Downloads", val: stats?.totalDownloads || 0, icon: Download, color: "bg-[#FFDE00]" },
          { label: "Active Sessions", val: "1 User (You)", icon: Users, color: "bg-[#2D31FA]", text: "text-white" },
          { label: "Uptime", val: "99.9%", icon: Activity, color: "bg-green-400" }
        ].map((item, i) => (
          <div key={i} className={`p-8 border-4 border-black neo-shadow-lg ${item.color} ${item.text || 'text-black'}`}>
            <item.icon size={48} className="mb-4" />
            <p className="text-xs font-black uppercase tracking-[0.2em] mb-2">{item.label}</p>
            <p className="text-5xl font-black tracking-tighter">{item.val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-black border-4 border-black p-8 neo-shadow-lg">
          <div className="flex items-center gap-4 mb-8">
            <TrendingUp size={32} />
            <h2 className="text-3xl font-black uppercase tracking-tighter">Usage Velocity</h2>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#000" />
                <XAxis dataKey="name" stroke="#000" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#000" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '4px solid #000', 
                    borderRadius: '0px',
                    boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)',
                    fontFamily: 'Inter',
                    fontWeight: '900'
                  }} 
                />
                <Area type="step" dataKey="downloads" stroke="#2D31FA" strokeWidth={4} fill="#FFDE00" fillOpacity={1} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-black border-4 border-black p-8 neo-shadow-lg flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Cpu size={32} />
              <h2 className="text-3xl font-black uppercase tracking-tighter">Sys Health</h2>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between border-b-2 border-black pb-2 text-sm font-black uppercase">
                <span>CPU Load</span>
                <span className="text-green-500">1.2%</span>
              </div>
              <div className="flex justify-between border-b-2 border-black pb-2 text-sm font-black uppercase">
                <span>Memory</span>
                <span className="text-yellow-500">421MB</span>
              </div>
              <div className="flex justify-between border-b-2 border-black pb-2 text-sm font-black uppercase">
                <span>Network</span>
                <span className="text-green-500">Normal</span>
              </div>
            </div>
          </div>
          <div className="p-4 bg-black text-white text-[10px] font-black uppercase tracking-widest mt-8">
            NodeJS v20.11.0 | Cloud Run
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-black border-4 border-black p-8 neo-shadow-lg">
        <div className="flex items-center gap-4 mb-8">
          <BarChart3 size={32} />
          <h2 className="text-3xl font-black uppercase">Recent Activity</h2>
        </div>
        <div className="space-y-4">
          <div className="flex justify-between p-4 border-4 border-black bg-gray-50 dark:bg-zinc-900">
            <span className="font-black uppercase tracking-widest">Last Update</span>
            <span className="font-bold">{stats?.lastUpdate ? new Date(stats.lastUpdate).toLocaleString() : 'Waiting for data...'}</span>
          </div>
          <div className="flex justify-between p-4 border-4 border-black bg-gray-50 dark:bg-zinc-900">
             <span className="font-black uppercase tracking-widest">API Server</span>
             <span className="text-green-500 font-black">ONLINE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
