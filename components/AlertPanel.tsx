import React, { useState } from 'react';
import { Threat, ThreatLevel } from '../types';
import { analyzeThreat } from '../services/geminiService';

interface AlertPanelProps {
  threats: Threat[];
}

const AlertPanel: React.FC<AlertPanelProps> = ({ threats }) => {
  const [selectedThreat, setSelectedThreat] = useState<Threat | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<{ analysis: string; recommendation: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async (threat: Threat) => {
    setSelectedThreat(threat);
    setLoading(true);
    setAiAnalysis(null);
    const result = await analyzeThreat(threat);
    setAiAnalysis(result);
    setLoading(false);
  };

  const getSeverityColor = (level: ThreatLevel) => {
    switch (level) {
      case ThreatLevel.CRITICAL: return 'bg-red-500/20 text-red-400 border-red-500/50';
      case ThreatLevel.HIGH: return 'bg-orange-500/20 text-orange-400 border-orange-500/50';
      case ThreatLevel.MEDIUM: return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      default: return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
    }
  };

  return (
    <div className="flex flex-col h-full gap-4">
      {/* List of Threats */}
      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-lg shadow-black/50 flex flex-col">
         <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex justify-between items-center">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Threat Detection Log</h3>
            <span className="bg-red-500/10 text-red-500 text-xs px-2 py-0.5 rounded border border-red-500/20">
                {threats.length} Detected
            </span>
        </div>
        <div className="flex-1 overflow-auto p-2 space-y-2">
          {threats.length === 0 ? (
             <div className="h-full flex items-center justify-center text-slate-600 text-sm">No threats detected yet. System secure.</div>
          ) : (
             threats.map((threat) => (
                <div 
                    key={threat.id} 
                    onClick={() => handleAnalyze(threat)}
                    className={`p-3 rounded border cursor-pointer hover:bg-slate-800 transition-all ${getSeverityColor(threat.level)} ${selectedThreat?.id === threat.id ? 'ring-1 ring-white/20' : ''}`}
                >
                    <div className="flex justify-between items-start mb-1">
                        <span className="font-bold text-xs">{threat.type}</span>
                        <span className="text-[10px] opacity-70">{new Date(threat.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div className="text-xs opacity-90 mb-2">{threat.details}</div>
                    <div className="flex justify-between items-center text-[10px] font-mono opacity-70">
                        <span>SRC: {threat.srcIP}</span>
                        <span className="underline decoration-dotted">Analyze with AI &rarr;</span>
                    </div>
                </div>
             ))
          )}
        </div>
      </div>

      {/* AI Analysis View */}
      <div className="h-1/2 bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-lg shadow-black/50 flex flex-col">
        <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex items-center gap-2">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10 0.24 0.24 0 0 0-0.48 0 10 10 0 0 0-10-10z"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
           <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Gemini Threat Intelligence</h3>
        </div>
        <div className="flex-1 p-4 overflow-auto">
            {!selectedThreat && !loading && (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-2">
                    <p className="text-sm">Select a threat from the log to generate an AI analysis.</p>
                </div>
            )}
            
            {loading && (
                 <div className="h-full flex flex-col items-center justify-center text-purple-400 space-y-4">
                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current"></div>
                     <p className="text-xs animate-pulse">Analyzing packet signatures...</p>
                 </div>
            )}

            {selectedThreat && aiAnalysis && !loading && (
                <div className="space-y-4 animate-in fade-in duration-500">
                    <div>
                        <h4 className="text-xs font-bold text-purple-400 mb-1 uppercase">Analysis</h4>
                        <p className="text-sm text-slate-300 leading-relaxed">{aiAnalysis.analysis}</p>
                    </div>
                    <div className="p-3 bg-slate-950/50 rounded border border-slate-800">
                        <h4 className="text-xs font-bold text-emerald-400 mb-1 uppercase">Recommended Action</h4>
                        <p className="text-sm text-slate-400">{aiAnalysis.recommendation}</p>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default AlertPanel;