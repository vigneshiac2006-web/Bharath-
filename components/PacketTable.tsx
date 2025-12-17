import React from 'react';
import { Packet, Protocol } from '../types';

interface PacketTableProps {
  packets: Packet[];
}

const PacketTable: React.FC<PacketTableProps> = ({ packets }) => {
  const getProtocolColor = (proto: Protocol) => {
    switch (proto) {
      case Protocol.TCP: return 'text-blue-400';
      case Protocol.UDP: return 'text-orange-400';
      case Protocol.ICMP: return 'text-purple-400';
      case Protocol.SSH: return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-lg shadow-black/50">
      <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Live Packet Capture</h3>
        <span className="text-xs text-slate-500 animate-pulse">● Capturing</span>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left text-xs text-slate-400 font-mono">
          <thead className="bg-slate-900 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-2 font-medium text-slate-500">Time</th>
              <th className="px-4 py-2 font-medium text-slate-500">Source</th>
              <th className="px-4 py-2 font-medium text-slate-500">Destination</th>
              <th className="px-4 py-2 font-medium text-slate-500">Proto</th>
              <th className="px-4 py-2 font-medium text-slate-500 text-right">Len</th>
            </tr>
          </thead>
          <tbody>
            {packets.map((packet) => (
              <tr key={packet.id} className="border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors">
                <td className="px-4 py-1 whitespace-nowrap">{new Date(packet.timestamp).toLocaleTimeString()}</td>
                <td className="px-4 py-1 whitespace-nowrap">{packet.srcIP}:{packet.srcPort}</td>
                <td className="px-4 py-1 whitespace-nowrap">{packet.dstIP}:{packet.dstPort}</td>
                <td className={`px-4 py-1 font-bold ${getProtocolColor(packet.protocol)}`}>{packet.protocol}</td>
                <td className="px-4 py-1 text-right">{packet.size}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {packets.length === 0 && (
          <div className="p-8 text-center text-slate-600">Waiting for traffic...</div>
        )}
      </div>
    </div>
  );
};

export default PacketTable;