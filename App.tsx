import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Packet, Threat } from './types';
import { generateRandomPacket, checkSignatures } from './services/trafficSimulator';
import PacketTable from './components/PacketTable';
import TrafficChart from './components/TrafficChart';
import AlertPanel from './components/AlertPanel';
import PythonCodeModal from './components/PythonCodeModal';

const App: React.FC = () => {
  const [packets, setPackets] = useState<Packet[]>([]);
  const [threats, setThreats] = useState<Threat[]>([]);
  const [chartData, setChartData] = useState<{ time: string; packets: number }[]>([]);
  const [isSimulating, setIsSimulating] = useState(true);
  const [showCode, setShowCode] = useState(false);
  
  // Refs for performance to avoid dependency loops in intervals
  const packetsRef = useRef<Packet[]>([]);
  
  // Initialize Chart Data
  useEffect(() => {
    const initialData = Array.from({ length: 20 }, (_, i) => ({
      time: new Date(Date.now() - (20 - i) * 1000).toLocaleTimeString(),
      packets: 0
    }));
    setChartData(initialData);
  }, []);

  // Simulation Loop
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      // 1. Generate random burst of packets (0 to 5 packets per tick)
      const burstSize = Math.floor(Math.random() * 5); 
      const newPackets: Packet[] = [];
      
      // Inject simulated attacks occasionally
      const isAttack = Math.random() > 0.95; // 5% chance of attack burst
      const attackType = Math.random(); 
      let attackSrc = isAttack ? `10.10.10.${Math.floor(Math.random()*255)}` : '';

      const count = isAttack ? 20 : burstSize; // Burst if attack

      for (let i = 0; i < count; i++) {
        let pkt = generateRandomPacket();
        if (isAttack) {
           pkt.srcIP = attackSrc;
           // Simulate Port Scan
           if (attackType < 0.5) { 
             pkt.dstPort = 1000 + i; 
           } 
           // Simulate DoS
           else { 
             pkt.srcIP = attackSrc; 
             pkt.protocol = 'UDP' as any;
           }
        }
        newPackets.push(pkt);
      }

      // Update Packets State (Keep last 100)
      setPackets(prev => {
        const updated = [...newPackets, ...prev].slice(0, 100);
        packetsRef.current = updated;
        return updated;
      });

      // Update Chart Data (1 sec windows)
      setChartData(prev => {
        const now = new Date();
        const newPoint = { time: now.toLocaleTimeString(), packets: newPackets.length };
        return [...prev.slice(1), newPoint];
      });

      // Run IDS Logic
      const detectedThreat = checkSignatures(packetsRef.current);
      if (detectedThreat) {
        setThreats(prev => {
          // Prevent duplicate logs for same ID
          if (prev.find(t => t.id === detectedThreat.id)) return prev;
          return [detectedThreat, ...prev];
        });
      }

    }, 1000); // 1 tick per second for visual clarity

    return () => clearInterval(interval);
  }, [isSimulating]);

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-200 overflow-hidden font-sans selection:bg-purple-500/30">
      {/* Sidebar Navigation */}
      <nav className="w-16 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-6 gap-6 z-20">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        </div>
        <div className="flex-1 w-full flex flex-col items-center gap-4 mt-8">
            <button title="Dashboard" className="p-2 rounded-lg bg-slate-800 text-blue-400 border border-slate-700 shadow-md"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg></button>
            <button title="Pause Simulation" onClick={() => setIsSimulating(!isSimulating)} className={`p-2 rounded-lg transition-colors ${!isSimulating ? 'bg-red-500/20 text-red-400' : 'text-slate-500 hover:text-slate-300'}`}>
                {isSimulating ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                )}
            </button>
            <button title="Export Python Code" onClick={() => setShowCode(true)} className="p-2 rounded-lg text-slate-500 hover:text-green-400 transition-colors">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 18l6-6-6-6"/><path d="M8 6l-6 6 6 6"/></svg>
            </button>
        </div>
        <div className="mb-4">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-lg shadow-green-500/50"></div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950 relative">
        {/* Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-950/50 backdrop-blur px-6 flex items-center justify-between z-10">
            <div>
                <h1 className="text-xl font-bold text-white tracking-tight">SENTINEL <span className="text-blue-500 font-light">IDS</span></h1>
                <p className="text-xs text-slate-500">Intelligent Intrusion Detection System • v2.0.4-RC</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Running
                </div>
                <div className="px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800">
                    Interface: eth0
                </div>
            </div>
        </header>

        {/* Dashboard Grid */}
        <div className="flex-1 p-6 grid grid-cols-12 gap-6 overflow-hidden">
            
            {/* Left Col: Traffic Stats & Logs */}
            <div className="col-span-8 flex flex-col gap-6 min-h-0">
                <div className="h-1/3 min-h-[250px]">
                    <TrafficChart data={chartData} />
                </div>
                <div className="flex-1 min-h-0">
                    <PacketTable packets={packets} />
                </div>
            </div>

            {/* Right Col: Alerts & AI */}
            <div className="col-span-4 min-h-0">
                <AlertPanel threats={threats} />
            </div>
        </div>
      </main>

      <PythonCodeModal isOpen={showCode} onClose={() => setShowCode(false)} />
    </div>
  );
};

export default App;