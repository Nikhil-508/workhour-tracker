"use client";

import { useState, useEffect } from "react";
import Card from "@/components/Card";
import Header from "@/components/Header";
import Modal from "@/components/Modal";

export default function Dashboard() {
  const [timeIn, setTimeIn] = useState("");
  const [timeOut, setTimeOut] = useState("");
  const [totalHours, setTotalHours] = useState(null);
  const [entries, setEntries] = useState([]);
  const [copyStatus, setCopyStatus] = useState("Copy Report");
  const [error, setError] = useState(null);
  const [showClearModal, setShowClearModal] = useState(false);

  // Load entries from localStorage on mount
  useEffect(() => {
    const savedEntries = localStorage.getItem("worktrack_entries");
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }
  }, []);

  // Save entries to localStorage whenever they change
  useEffect(() => {
    if (entries.length > 0) {
      localStorage.setItem("worktrack_entries", JSON.stringify(entries));
    }
  }, [entries]);

  const handleLogHours = () => {
    if (!timeIn || !timeOut) {
      setError("Please set both Time In and Time Out before logging.");
      setTimeout(() => setError(null), 3000);
      return;
    }

    setError(null);
    const [inH, inM] = timeIn.split(":").map(Number);
    const [outH, outM] = timeOut.split(":").map(Number);

    let diffMinutes = (outH * 60 + outM) - (inH * 60 + inM);
    if (diffMinutes < 0) diffMinutes += 24 * 60;

    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    
    const calculated = {
      decimal: diffMinutes / 60,
      formatted: `${hours}h ${minutes}m`
    };

    setTotalHours(calculated);

    // Save to history
    const newEntry = {
      id: Date.now(),
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      timestamp: new Date().toISOString().split("T")[0], // for calculation
      in: timeIn,
      out: timeOut,
      decimal: calculated.decimal,
      formatted: calculated.formatted,
    };

    const filteredEntries = entries.filter(e => e.timestamp !== newEntry.timestamp);
    setEntries([newEntry, ...filteredEntries]);
  };

  const handleClearHistory = () => {
    setEntries([]);
    localStorage.removeItem("worktrack_entries");
    setTotalHours(null);
  };

  const calculateWeeklyTotal = () => {
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);

    return entries
      .filter(entry => new Date(entry.timestamp) >= sevenDaysAgo)
      .reduce((acc, curr) => acc + curr.decimal, 0)
      .toFixed(1);
  };

  const copyWeeklyReport = () => {
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);
    
    const weeklyEntries = entries.filter(entry => new Date(entry.timestamp) >= sevenDaysAgo);
    const total = calculateWeeklyTotal();
    
    let report = `📅 Weekly Work Report\n-------------------\n`;
    weeklyEntries.forEach(e => {
      report += `${e.date}: ${e.formatted}\n`;
    });
    report += `-------------------\nTotal: ${total}h`;
    
    navigator.clipboard.writeText(report).then(() => {
      setCopyStatus("Copied!");
      setTimeout(() => setCopyStatus("Copy Report"), 2000);
    });
  };

  const getStatusColor = () => {
    if (!totalHours) return "text-slate-400";
    return totalHours.decimal < 9 ? "text-red-500" : "text-green-500";
  };

  const weeklyTotal = calculateWeeklyTotal();
  const todayTimestamp = new Date().toISOString().split("T")[0];

  return (
    <main className="min-h-screen bg-background px-6 pb-12 max-w-5xl mx-auto animate-in fade-in duration-700">
      <Header />

      <Modal 
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        onConfirm={handleClearHistory}
        title="Clear all history?"
        message="This action cannot be undone. All your logged sessions will be permanently removed from this browser."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Today Card */}
        <div className="md:col-span-2 space-y-6">
          <Card title="Today's Session" className="bg-gradient-to-br from-white to-pastel-blue/10 border-pastel-blue/20">
            <div className="flex flex-col sm:flex-row gap-6 items-end">
              <div className="flex-1 w-full space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Time In</label>
                <input
                  type="time"
                  value={timeIn}
                  onChange={(e) => setTimeIn(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                />
              </div>
              <div className="flex-1 w-full space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Time Out</label>
                <input
                  type="time"
                  value={timeOut}
                  onChange={(e) => setTimeOut(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                />
              </div>
              <div className="relative flex-none w-full sm:w-auto">
                {error && (
                  <div className="absolute -top-12 left-0 right-0 sm:right-auto sm:w-64 bg-red-50 text-red-500 text-[10px] font-bold px-3 py-2 rounded-xl border border-red-100 animate-in slide-in-from-bottom-2 duration-300">
                    ⚠️ {error}
                  </div>
                )}
                <button 
                  onClick={handleLogHours}
                  className="w-full sm:w-auto bg-primary text-white px-8 py-3 rounded-2xl font-semibold hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20"
                >
                  Log Hours
                </button>
              </div>
            </div>
            
            <div className={`mt-8 overflow-hidden transition-all duration-500 ease-in-out ${totalHours ? "max-h-48 opacity-100" : "max-h-0 opacity-0"}`}>
              {totalHours && (
                <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Duration</p>
                    <p className={`text-3xl font-black ${getStatusColor()}`}>
                      {totalHours.formatted}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                    <p className={`text-sm font-bold ${totalHours.decimal < 9 ? "text-red-400" : "text-green-400"}`}>
                      {totalHours.decimal < 9 ? "Short of 9h goal" : "Goal reached!"}
                    </p>
                  </div>
                </div>
              )}
            </div>
            
            {!totalHours && (
              <div className={`mt-8 flex items-center justify-between p-4 rounded-2xl border transition-all duration-500 ${timeIn ? "bg-pastel-green/10 border-pastel-green/20 animate-pulse" : "bg-slate-50 border-slate-100"}`}>
                <div className="flex items-center gap-3">
                  <div className={`h-2 w-2 rounded-full ${timeIn ? "bg-green-500" : "bg-slate-300"}`} />
                  <span className={`text-sm font-medium ${timeIn ? "text-green-700" : "text-slate-500"}`}>
                    {timeIn ? "Currently active" : "Not started"}
                  </span>
                </div>
                <span className={`text-sm font-bold ${timeIn ? "text-green-700" : "text-slate-400"}`}>
                  {timeIn ? "Waiting for checkout..." : "Waiting for check-in..."}
                </span>
              </div>
            )}
          </Card>

          {/* History Section - Redesigned for better UX */}
          <Card title="Recent Activity" className="relative">
            <div className="max-h-[420px] overflow-y-auto pr-2 custom-scrollbar">
              {entries.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-3">
                  <div className="h-16 w-16 rounded-3xl bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center text-3xl">📁</div>
                  <p className="italic text-sm">No sessions logged yet.</p>
                </div>
              ) : (
                <div className="space-y-6 pb-4">
                  {Object.entries(
                    entries.reduce((acc, entry) => {
                      const date = new Date(entry.timestamp);
                      const monthYear = date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
                      if (!acc[monthYear]) acc[monthYear] = [];
                      acc[monthYear].push(entry);
                      return acc;
                    }, {})
                  ).map(([month, monthEntries]) => (
                    <div key={month} className="space-y-4">
                      <div className="sticky top-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md z-10 py-1 flex items-center justify-between border-b border-slate-50 dark:border-slate-700/50">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                          {month}
                        </h4>
                        <span className="text-[10px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-full">
                          {monthEntries.length} Sessions
                        </span>
                      </div>
                      
                      <div className="grid gap-3">
                        {monthEntries.map((entry) => (
                          <div 
                            key={entry.id} 
                            className={`group relative p-4 rounded-2xl border transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${entry.timestamp === todayTimestamp ? "bg-pastel-blue/10 border-pastel-blue/30" : "bg-white dark:bg-slate-900/30 border-slate-50 dark:border-slate-800/50"}`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className={`h-10 w-10 rounded-xl flex flex-col items-center justify-center font-bold ${entry.timestamp === todayTimestamp ? "bg-primary text-white" : "bg-slate-50 dark:bg-slate-800 text-slate-500"}`}>
                                  <span className="text-[10px] leading-tight opacity-70">
                                    {new Date(entry.timestamp).toLocaleDateString("en-US", { weekday: "short" })}
                                  </span>
                                  <span className="text-sm leading-tight">
                                    {new Date(entry.timestamp).getDate()}
                                  </span>
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                      {entry.formatted}
                                    </p>
                                    {entry.timestamp === todayTimestamp && (
                                      <span className="text-[8px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-md font-black uppercase tracking-tighter">Today</span>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-slate-400 font-medium">
                                    {entry.in} — {entry.out}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="text-right">
                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${entry.decimal < 9 ? "bg-red-50 text-red-500" : "bg-green-50 text-green-600"}`}>
                                  <div className={`h-1.5 w-1.5 rounded-full ${entry.decimal < 9 ? "bg-red-400" : "bg-green-500"}`} />
                                  {entry.decimal < 9 ? "Short" : "Goal"}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* Fade effect at bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white dark:from-slate-800 to-transparent pointer-events-none rounded-b-3xl" />
          </Card>
        </div>

        {/* Weekly Summary */}
        <div className="space-y-6">
          <Card title="Weekly Summary" className="bg-pastel-purple/10 border-pastel-purple/20">
            <div className="space-y-6">
              <div className="text-center py-4">
                <span className="text-4xl font-bold text-slate-800 dark:text-white">{weeklyTotal}</span>
                <span className="text-slate-500 ml-2 font-medium">hours</span>
                <p className="text-sm text-slate-400 mt-1">Last 7 Days</p>
              </div>
              
              <div className="space-y-4">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => {
                  const entryForDay = entries.find(e => {
                    const date = new Date(e.timestamp);
                    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                    return days[date.getDay()] === day;
                  });
                  const val = entryForDay ? (entryForDay.decimal / 12) * 100 : 0;
                  
                  return (
                    <div key={i} className="space-y-1 group cursor-default">
                      <div className="flex justify-between text-xs font-medium transition-colors group-hover:text-primary">
                        <span className="text-slate-500">{day}</span>
                        <span className="text-slate-700 font-bold">{entryForDay ? entryForDay.formatted : "-"}</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100/50 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full bg-primary transition-all duration-700 ease-out`} 
                          style={{ width: `${Math.min(val, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="flex flex-col gap-2 pt-2">
                <button 
                  onClick={copyWeeklyReport}
                  className="w-full py-3 rounded-2xl bg-white dark:bg-slate-800 border border-pastel-purple text-primary font-bold hover:bg-pastel-purple/10 active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
                >
                  <span>{copyStatus === "Copied!" ? "✅" : "📋"}</span>
                  {copyStatus}
                </button>
                <button 
                  onClick={() => setShowClearModal(true)}
                  className="w-full py-2 text-red-300 hover:text-red-500 transition-colors text-xs font-medium"
                >
                  Clear History
                </button>
              </div>
            </div>
          </Card>
          
          <Card className="bg-gradient-to-br from-pastel-orange/20 to-transparent border-pastel-orange/20">
            <h4 className="font-bold text-slate-800 dark:text-white mb-2 italic flex items-center gap-2">
              <span>💡</span> Pro Tip
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Use the <strong>Copy Report</strong> button above to quickly generate a text summary for your team!
            </p>
          </Card>
        </div>
      </div>
    </main>
  );
}
