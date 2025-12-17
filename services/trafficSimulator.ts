import { Packet, Protocol, Threat, ThreatLevel } from "../types";

// Utils
const randomIP = () => `192.168.1.${Math.floor(Math.random() * 254) + 1}`;
const externalIP = () => `${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
const randomPort = () => Math.floor(Math.random() * 65535);

export const generateRandomPacket = (): Packet => {
  const protocols = Object.values(Protocol);
  const proto = protocols[Math.floor(Math.random() * protocols.length)];
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: Date.now(),
    srcIP: Math.random() > 0.7 ? externalIP() : randomIP(),
    dstIP: '192.168.1.10', // Our server
    srcPort: randomPort(),
    dstPort: proto === Protocol.HTTP ? 80 : proto === Protocol.HTTPS ? 443 : proto === Protocol.SSH ? 22 : randomPort(),
    protocol: proto,
    size: Math.floor(Math.random() * 1500) + 60,
  };
};

// Threat Signatures
export const checkSignatures = (recentPackets: Packet[]): Threat | null => {
  if (recentPackets.length < 10) return null;

  const now = Date.now();
  const timeWindow = 1000; // 1 second
  const windowPackets = recentPackets.filter(p => now - p.timestamp < timeWindow);

  // 1. Port Scan Detection (Same IP, Many Dst Ports)
  const bySrc = windowPackets.reduce((acc, p) => {
    acc[p.srcIP] = acc[p.srcIP] || new Set();
    acc[p.srcIP].add(p.dstPort);
    return acc;
  }, {} as Record<string, Set<number>>);

  for (const [ip, ports] of Object.entries(bySrc)) {
    if (ports.size > 5) {
      return {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: now,
        type: 'PORT SCANNING',
        srcIP: ip,
        level: ThreatLevel.HIGH,
        details: `Detected scan on ${ports.size} distinct ports.`,
        packets: windowPackets.filter(p => p.srcIP === ip)
      };
    }
  }

  // 2. Syn Flood / DoS (Same IP, High Volume, Same Port)
  const volumeBySrc = windowPackets.reduce((acc, p) => {
    acc[p.srcIP] = (acc[p.srcIP] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  for (const [ip, count] of Object.entries(volumeBySrc)) {
    if (count > 20) {
       return {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: now,
        type: 'VOLUMETRIC ANOMALY (DoS)',
        srcIP: ip,
        level: ThreatLevel.CRITICAL,
        details: `High traffic volume: ${count} packets/sec.`,
        packets: windowPackets.filter(p => p.srcIP === ip)
      };
    }
  }

  // 3. SSH Brute Force (Many packets to port 22)
  const sshPackets = windowPackets.filter(p => p.dstPort === 22);
  const sshBySrc = sshPackets.reduce((acc, p) => {
      acc[p.srcIP] = (acc[p.srcIP] || 0) + 1;
      return acc;
  }, {} as Record<string, number>);

  for (const [ip, count] of Object.entries(sshBySrc)) {
      if (count > 5) {
          return {
            id: Math.random().toString(36).substr(2, 9),
            timestamp: now,
            type: 'SSH BRUTE FORCE',
            srcIP: ip,
            level: ThreatLevel.HIGH,
            details: `Multiple connection attempts to SSH port.`,
            packets: sshPackets.filter(p => p.srcIP === ip)
          };
      }
  }

  return null;
};