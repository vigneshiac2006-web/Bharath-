export enum Protocol {
  TCP = 'TCP',
  UDP = 'UDP',
  ICMP = 'ICMP',
  HTTP = 'HTTP',
  HTTPS = 'HTTPS',
  SSH = 'SSH'
}

export interface Packet {
  id: string;
  timestamp: number;
  srcIP: string;
  dstIP: string;
  srcPort: number;
  dstPort: number;
  protocol: Protocol;
  size: number;
  flags?: string[];
}

export enum ThreatLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface Threat {
  id: string;
  timestamp: number;
  type: string;
  srcIP: string;
  level: ThreatLevel;
  details: string;
  packets: Packet[];
}

export interface AIAnalysisResult {
  analysis: string;
  recommendation: string;
  severityScore: number;
}