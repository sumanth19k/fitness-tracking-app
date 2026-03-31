import React, { useState, useMemo, useEffect } from 'react';
import { 
  Trophy, 
  Flame, 
  Footprints, 
  Bike, 
  Search, 
  ChevronRight, 
  User, 
  Home, 
  BarChart2, 
  Medal, 
  Eye, 
  EyeOff,
  Activity,
  Zap,
  Star,
  RefreshCw,
  AlertCircle,
  Bug,
  Terminal,
  LogIn,
  LogOut,
  ShieldCheck,
  Quote,
  Clock,
  Bell
} from 'lucide-react';

// --- CONFIGURATION ---
const PUBLISHED_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQPT-pPQuuRSKPThJLPhqJHydOaLvyMjZI7dHyJc5SXKrjGTUZkFcBGlXnVOHV90v5HwSPgjX3oU31m/pub?output=csv';

const MOTIVATIONAL_QUOTES = [
  "The only bad workout is the one that didn't happen.",
  "Believe you can and you're halfway there.",
  "Action is the foundational key to all success.",
  "Don't stop when you're tired. Stop when you're done.",
  "Motivation gets you started. Habit keeps you going.",
  "Your body can stand almost anything. Convince your mind.",
  "Push yourself, because no one else is going to do it for you.",
  "Success starts with self-discipline.",
  "The hard days are what make you stronger.",
  "Small steps every day lead to big results."
];

// --- UTILS ---

const parseCSVLine = (text) => {
  const result = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') inQuotes = !inQuotes;
    else if (char === ',' && !inQuotes) {
      result.push(cell.trim());
      cell = '';
    } else cell += char;
  }
  result.push(cell.trim());
  return result;
};

const getActivityIcon = (type, size = 20) => {
  switch(type) {
    case 'total': return <Zap size={size} />;
    case 'running': return <Activity size={size} />;
    case 'walking': return <Footprints size={size} />;
    case 'cycling': return <Bike size={size} />;
    case 'calories': return <Flame size={size} />;
    default: return <Activity size={size} />;
  }
};

const getUnit = (type) => {
  if (type === 'total') return 'pts';
  if (type === 'calories') return 'kcal';
  return 'km';
};

// --- STABLE SUB-COMPONENTS (Defined outside App to preserve state/focus) ---

const LoginView = ({ loginInput, setLoginInput, handleLogin, loginError, isLoading }) => (
  <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 animate-fadeIn">
    <div className="w-full max-w-sm space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex p-4 bg-lime-400 rounded-3xl mb-4 shadow-xl shadow-lime-400/20 animate-float">
          <Trophy size={48} className="text-slate-950" />
        </div>
        <h1 className="text-3xl font-black text-white tracking-tighter">FitTrack <span className="text-lime-400">APRIL</span></h1>
        <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Athlete Gateway</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-1">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Identity Check</label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={20} />
            <input 
              key="login-input-field"
              type="text" 
              placeholder="Enter First Name or BIB ID"
              value={loginInput}
              onChange={(e) => setLoginInput(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-lime-500 transition-all placeholder:text-slate-700"
              autoComplete="off"
            />
          </div>
        </div>

        {loginError && (
          <div className="flex items-center gap-2 text-red-400 text-xs font-bold bg-red-400/5 p-3 rounded-xl border border-red-400/10">
            <AlertCircle size={16} />
            <span>{loginError}</span>
          </div>
        )}

        <button 
          type="submit"
          disabled={isLoading}
          className="w-full bg-lime-400 hover:bg-lime-500 text-slate-950 font-black py-4 rounded-2xl transition-all shadow-lg shadow-lime-400/10 flex items-center justify-center gap-2 group disabled:opacity-50"
        >
          {isLoading ? <RefreshCw className="animate-spin" /> : <><LogIn size={20} className="group-hover:translate-x-1 transition-transform" /> START DASHBOARD</>}
        </button>
      </form>
    </div>
  </div>
);

const HomeView = ({ userSession, fetchData, isLoading, quote, participants }) => {
  const userRank = useMemo(() => {
    if (!participants.length || !userSession) return null;
    const sorted = [...participants].sort((a, b) => b.total - a.total);
    return sorted.findIndex(p => p.bibId === userSession.bibId) + 1;
  }, [participants, userSession]);

  const badge = useMemo(() => {
    if (userRank === 1) return { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30', label: '1st', shadow: 'shadow-yellow-400/20' };
    if (userRank === 2) return { color: 'text-slate-300', bg: 'bg-slate-300/10', border: 'border-slate-300/30', label: '2nd', shadow: 'shadow-slate-300/20' };
    if (userRank === 3) return { color: 'text-amber-600', bg: 'bg-amber-600/10', border: 'border-amber-600/30', label: '3rd', shadow: 'shadow-amber-600/20' };
    return null;
  }, [userRank]);

  return (
    <div className="space-y-6 pb-24 animate-fadeIn">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">FitTrack <span className="text-lime-400">APRIL</span></h1>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest truncate max-w-[200px]">Dashboard • {userSession.firstName}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchData} className="bg-slate-800 p-2 rounded-full text-slate-300">
            <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </header>

      <section className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-4">
             <span className="bg-lime-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter">Your Progress</span>
             <div className="flex items-center gap-1 text-lime-400/60 font-black text-[9px] uppercase"><ShieldCheck size={12}/> {userSession.bibId}</div>
          </div>
          
          <div className="flex items-start justify-between mb-4">
            <div className="space-y-1 pr-2 flex-1">
              <h2 className="text-xl font-bold text-white">Status Summary</h2>
              <div className="flex gap-2 items-start mt-2">
                <Quote size={12} className="text-lime-400 mt-1 shrink-0" />
                <p className="text-slate-300 text-[11px] font-medium leading-relaxed italic opacity-90 animate-fadeIn">
                  {quote || "Loading your daily boost..."}
                </p>
              </div>
            </div>
            
            {badge && (
              <div className={`flex flex-col items-center animate-float-slow shrink-0 ml-2`}>
                <div className={`w-14 h-14 rounded-full ${badge.bg} border-2 ${badge.border} flex items-center justify-center ${badge.color} ${badge.shadow} shadow-lg relative overflow-hidden group-hover:scale-110 transition-transform duration-500`}>
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 animate-shimmer"></div>
                  <Trophy size={24} />
                </div>
                <span className={`text-[10px] font-black uppercase mt-1 ${badge.color} tracking-tighter`}>{badge.label} Place</span>
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 shadow-inner">
              <p className="text-slate-500 text-[10px] mb-1 uppercase tracking-widest font-black">Overall Points</p>
              <div className="flex items-baseline gap-1">
                <p className="text-2xl font-black text-lime-400 animate-pulse-soft">{userSession.total}</p>
                <span className="text-xs text-slate-500 font-normal">pts</span>
              </div>
            </div>
            <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 shadow-inner">
              <p className="text-slate-500 text-[10px] mb-1 uppercase tracking-widest font-black">Logged Days</p>
              <p className="text-2xl font-black text-white">{userSession.days} <span className="text-xs text-slate-500 font-normal">days</span></p>
            </div>
          </div>
        </div>
        <Trophy className="absolute -bottom-6 -right-6 text-white/5 group-hover:text-white/[0.08] transition-colors duration-700" size={180} />
      </section>

      <section className="grid grid-cols-2 gap-3">
        {['running', 'walking', 'cycling', 'calories'].map(type => (
          <div key={type} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl hover:border-lime-500/30 transition-all group overflow-hidden relative">
            <div className="flex items-center gap-2 mb-2 text-slate-500 group-hover:text-lime-400 transition-colors">
              {getActivityIcon(type, 16)}
              <span className="text-[9px] uppercase font-black tracking-widest">{type}</span>
            </div>
            <p className="text-xl font-bold text-white relative z-10">
              {userSession[type]} <span className="text-xs font-normal text-slate-500">{getUnit(type)}</span>
            </p>
            <div className="absolute -bottom-2 -right-2 opacity-[0.03] text-white group-hover:opacity-[0.07] transition-opacity">
              {getActivityIcon(type, 64)}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};

const LeaderboardView = ({ isLoading, activityType, setActivityType, searchQuery, setSearchQuery, displayMode, setDisplayMode, sortedParticipants, userSession }) => (
  <div className="space-y-4 pb-24 animate-fadeIn">
    <header className="flex justify-between items-center mb-1">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight">Board</h1>
        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Ranked by {activityType}</p>
      </div>
      {isLoading && <RefreshCw className="animate-spin text-lime-400" size={20} />}
    </header>

    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
      {['total', 'running', 'walking', 'cycling', 'calories'].map(type => (
        <button
          key={type}
          onClick={() => setActivityType(type)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap text-[10px] font-black uppercase transition-all border ${
            activityType === type ? 'bg-lime-400 text-slate-950 border-lime-400 shadow-md shadow-lime-400/20' : 'bg-slate-900 text-slate-500 border-slate-800'
          }`}
        >
          {getActivityIcon(type, 14)} {type}
        </button>
      ))}
    </div>

    <div className="flex gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
        <input 
          type="text"
          placeholder="Search Athlete..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 pl-11 pr-4 text-xs text-white focus:outline-none focus:border-lime-500/50"
        />
      </div>
      <button 
        onClick={() => setDisplayMode(displayMode === 'name' ? 'bib' : 'name')}
        className="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-slate-500"
      >
        {displayMode === 'name' ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>

    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
      {isLoading ? (
        <div className="p-16 text-center opacity-50"><RefreshCw className="animate-spin mx-auto mb-2" /><p className="text-[9px] font-black uppercase">Syncing</p></div>
      ) : sortedParticipants.map((p, index) => (
        <div key={p.id} className={`flex items-center gap-4 p-4 border-b border-slate-800 last:border-0 ${p.bibId === userSession?.bibId ? 'bg-lime-400/5 border-l-4 border-l-lime-400' : ''}`}>
          <span className={`w-5 text-[10px] font-black ${index < 3 ? 'text-lime-400' : 'text-slate-600'}`}>{index + 1}</span>
          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 font-bold text-[10px] border border-slate-700">
            {displayMode === 'name' ? p.firstName[0] : p.bibId.slice(-3)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-black text-white truncate uppercase tracking-tight">
              {displayMode === 'name' ? p.firstName : p.bibId}
              {p.bibId === userSession?.bibId && <span className="ml-2 text-[7px] text-slate-950 bg-lime-400 px-1 rounded font-black">YOU</span>}
            </p>
            <p className="text-[8px] text-slate-600 font-bold uppercase mt-0.5 tracking-tighter">{p.days} active days</p>
          </div>
          <div className="text-right">
            <p className={`text-xs font-black ${activityType === 'total' ? 'text-lime-400' : 'text-white'}`}>{p[activityType]}</p>
            <p className="text-[8px] text-slate-600 uppercase font-black">{getUnit(activityType)}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const StatsView = ({ topConsistencyAthletes, userSession }) => {
  const maxDays = Math.max(...topConsistencyAthletes.map(p => p.days), 1);
  return (
    <div className="space-y-6 pb-24 animate-fadeIn">
      <header>
        <h1 className="text-2xl font-black text-white tracking-tight">Analytics</h1>
        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Consistency Leaderboard</p>
      </header>

      <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-6">
          <Clock className="text-lime-400" size={18} />
          <h3 className="text-sm font-black text-white uppercase tracking-widest">Consistency (Days)</h3>
        </div>
        <div className="space-y-6">
          {topConsistencyAthletes.map((p, i) => {
            const widthPercentage = (p.days / maxDays) * 100;
            const isMe = p.bibId === userSession?.bibId;
            return (
              <div key={p.id} className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className={`text-[10px] font-black uppercase tracking-tighter truncate max-w-[150px] ${isMe ? 'text-lime-400' : 'text-slate-400'}`}>
                    {i + 1}. {p.firstName} {isMe && "(You)"}
                  </span>
                  <span className={`text-[10px] font-black ${isMe ? 'text-lime-400' : 'text-white'}`}>{p.days} Days</span>
                </div>
                <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ease-out animate-growX ${isMe ? 'bg-lime-400 shadow-[0_0_10px_rgba(163,230,53,0.3)]' : 'bg-gradient-to-r from-slate-600 to-slate-400'}`}
                    style={{ width: `${widthPercentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

const ProfileView = ({ userSession, handleLogout, participants }) => (
  <div className="space-y-6 animate-fadeIn pt-8">
    <div className="flex flex-col items-center text-center">
      <div className="w-24 h-24 rounded-full bg-slate-800 border-4 border-lime-400 p-1 mb-4 shadow-2xl relative">
        <div className="w-full h-full rounded-full bg-slate-700 flex items-center justify-center text-white">
          <User size={48} />
        </div>
      </div>
      <h2 className="text-2xl font-black text-white uppercase tracking-tight">{userSession.firstName}</h2>
      <p className="text-slate-600 text-[10px] font-black tracking-widest uppercase">Verified BIB: {userSession.bibId}</p>
    </div>
    <div className="grid grid-cols-2 gap-4">
       <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-center">
          <p className="text-[8px] text-slate-600 font-black uppercase mb-1">Monthly Score</p>
          <p className="text-lg font-black text-lime-400">{userSession.total}</p>
       </div>
       <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-center">
          <p className="text-[8px] text-slate-600 font-black uppercase mb-1">Streak Rank</p>
          <p className="text-lg font-black text-white">#{participants.sort((a,b)=>b.days-a.days).findIndex(p=>p.bibId===userSession.bibId)+1}</p>
       </div>
    </div>
    <button 
      onClick={handleLogout}
      className="w-full flex items-center justify-center gap-3 p-5 bg-red-500/5 border border-red-500/20 rounded-3xl text-red-500 font-black text-xs uppercase tracking-widest hover:bg-red-500/10 transition-all"
    >
      <LogOut size={18} /> Logout Athlete
    </button>
  </div>
);

// --- MAIN APP COMPONENT ---

const App = () => {
  const [activeNav, setActiveNav] = useState('home');
  const [userSession, setUserSession] = useState(null);
  const [activityType, setActivityType] = useState('total');
  const [displayMode, setDisplayMode] = useState('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [participants, setParticipants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loginInput, setLoginInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [debugLog, setDebugLog] = useState([]);
  const [currentQuote, setCurrentQuote] = useState('');

  // Choose a random quote only once per login event or refresh
  useEffect(() => {
    if (userSession) {
      const randomIndex = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
      setCurrentQuote(MOTIVATIONAL_QUOTES[randomIndex]);
    }
  }, [userSession?.bibId]);

  const addLog = (msg) => {
    setDebugLog(prev => [...prev, `${new Date().toLocaleTimeString()}: ${msg}`]);
  };

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    addLog("Syncing with Google Sheets...");

    try {
      const response = await fetch(PUBLISHED_CSV_URL, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Fetch Error: ${response.status}`);
      const csvText = await response.text();
      if (csvText.includes('<!DOCTYPE html>')) throw new Error('Link provided is not a CSV download.');

      const allLines = csvText.split(/\r?\n/).filter(line => line.trim() !== '');
      let headerIndex = -1;
      for (let i = 0; i < allLines.length; i++) {
        if (allLines[i].toLowerCase().includes('firstname')) {
          headerIndex = i;
          break;
        }
      }
      if (headerIndex === -1) throw new Error('Required column "firstname" not found.');
      
      const headers = parseCSVLine(allLines[headerIndex]).map(h => h.toLowerCase().replace(/\s+/g, '_'));
      const dataRows = allLines.slice(headerIndex + 1);
      
      const parsedData = dataRows.map((row, index) => {
        const cells = parseCSVLine(row);
        const item = {};
        headers.forEach((header, i) => item[header] = cells[i]);
        return {
          id: index,
          firstName: item.firstname || 'Unknown',
          bibId: item.bib_id || `BIB-${index}`,
          running: parseFloat(item.running) || 0,
          walking: parseFloat(item.walking) || 0,
          cycling: parseFloat(item.cycling) || 0,
          calories: parseFloat(item.calories) || 0,
          days: parseInt(item.days) || 0,
          total: parseFloat(item.total_score) || 0
        };
      });

      const cleaned = parsedData.filter(p => p.firstName !== 'Unknown' && p.total >= 0);
      setParticipants(cleaned);
      addLog(`Sync Complete. Loaded ${cleaned.length} athletes.`);

      const saved = localStorage.getItem('fitTrackUser');
      if (saved) {
        const found = cleaned.find(p => p.bibId === saved);
        if (found) {
          setUserSession(found);
          addLog("Session restored.");
        }
      }
    } catch (err) {
      setError(err.message);
      addLog(`SYNC ERROR: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    const input = loginInput.trim().toLowerCase();
    if (!input) {
      setLoginError('Please enter details.');
      return;
    }
    const found = participants.find(p => p.firstName.toLowerCase() === input || p.bibId.toLowerCase() === input);
    if (found) {
      setUserSession(found);
      localStorage.setItem('fitTrackUser', found.bibId);
    } else {
      setLoginError('Athlete identity not found.');
    }
  };

  const handleLogout = () => {
    setUserSession(null);
    localStorage.removeItem('fitTrackUser');
    setActiveNav('home');
    setLoginInput('');
  };

  const sortedParticipants = useMemo(() => {
    return [...participants]
      .sort((a, b) => b[activityType] - a[activityType])
      .filter(p => p.firstName.toLowerCase().includes(searchQuery.toLowerCase()) || p.bibId.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [activityType, searchQuery, participants]);

  const topConsistencyAthletes = useMemo(() => {
    return [...participants].sort((a, b) => b.days - a.days).slice(0, 10);
  }, [participants]);

  if (!userSession) {
    return (
      <LoginView 
        key="login-screen"
        loginInput={loginInput} 
        setLoginInput={setLoginInput} 
        handleLogin={handleLogin} 
        loginError={loginError} 
        isLoading={isLoading} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 font-sans selection:bg-lime-400/20">
      <div className="max-w-md mx-auto bg-slate-950 min-h-screen relative shadow-2xl overflow-x-hidden">
        <main className="p-6">
          {activeNav === 'home' && (
            <HomeView 
              key="home-screen"
              userSession={userSession} fetchData={fetchData} isLoading={isLoading} 
              participants={participants} quote={currentQuote} 
              debugLog={debugLog}
              setShowDebug={() => {}} showDebug={false} // Debug logic hidden as requested
            />
          )}
          {activeNav === 'leaderboard' && (
            <LeaderboardView 
              key="leaderboard-screen"
              isLoading={isLoading} activityType={activityType} setActivityType={setActivityType}
              searchQuery={searchQuery} setSearchQuery={setSearchQuery} displayMode={displayMode}
              setDisplayMode={setDisplayMode} sortedParticipants={sortedParticipants} userSession={userSession}
            />
          )}
          {activeNav === 'stats' && (
            <StatsView 
              key="stats-screen"
              topConsistencyAthletes={topConsistencyAthletes} userSession={userSession}
            />
          )}
          {activeNav === 'profile' && (
            <ProfileView 
              key="profile-screen"
              userSession={userSession} handleLogout={handleLogout} participants={participants}
            />
          )}
        </main>

        <nav className="fixed bottom-0 max-w-md w-full bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 p-4 px-8 flex justify-between items-center z-50">
          {[
            { id: 'home', icon: Home, label: 'Dash' },
            { id: 'leaderboard', icon: Trophy, label: 'Board' },
            { id: 'stats', icon: BarChart2, label: 'Stats' },
            { id: 'profile', icon: User, label: 'Me' },
          ].map(item => (
            <button key={item.id} onClick={() => setActiveNav(item.id)} className={`flex flex-col items-center transition-all ${activeNav === item.id ? 'text-lime-400 -translate-y-1' : 'text-slate-600'}`}>
              <item.icon size={20} strokeWidth={activeNav === item.id ? 3 : 2} />
              <span className="text-[8px] mt-1 font-black uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float { animation: float 3s ease-in-out infinite; }
        
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-5px) scale(1.05); }
        }
        .animate-float-slow { animation: float-slow 4s ease-in-out infinite; }
        
        @keyframes shimmer {
          0% { transform: translateX(-150%); }
          100% { transform: translateX(150%); }
        }
        .animate-shimmer { animation: shimmer 2.5s infinite; }
        
        @keyframes growX {
          from { transform: scaleX(0); transform-origin: left; }
          to { transform: scaleX(1); transform-origin: left; }
        }
        .animate-growX { animation: growX 1.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        @keyframes pulse-soft {
          0%, 100% { opacity: 1; filter: drop-shadow(0 0 0px rgba(163,230,53,0)); }
          50% { opacity: 0.85; filter: drop-shadow(0 0 3px rgba(163,230,53,0.3)); }
        }
        .animate-pulse-soft { animation: pulse-soft 2s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default App;