import { GoogleGenAI, Type } from "@google/genai";
import { Threat, ThreatLevel } from "../types";

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found in environment variables");
  return new GoogleGenAI({ apiKey });
};

export const analyzeThreat = async (threat: Threat): Promise<{ analysis: string; recommendation: string }> => {
  try {
    const ai = getAIClient();
    
    // Prepare a summarized prompt of the threat
    const packetSummary = threat.packets.slice(0, 5).map(p => 
      `${p.protocol} ${p.srcIP}:${p.srcPort} -> ${p.dstIP}:${p.dstPort} (${p.size} bytes)`
    ).join('\n');

    const prompt = `
      Act as a Cyber Security Analyst. Analyze the following detected network threat:
      
      Type: ${threat.type}
      Source IP: ${threat.srcIP}
      Level: ${threat.level}
      Sample Packets:
      ${packetSummary}

      Provide a brief analysis of what is happening and a specific recommendation for remediation.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING, description: "Technical analysis of the attack vector." },
            recommendation: { type: Type.STRING, description: "Actionable steps to mitigate the threat." }
          },
          required: ["analysis", "recommendation"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);

  } catch (error) {
    console.error("AI Analysis failed:", error);
    return {
      analysis: "Could not connect to AI analysis engine. Manual review required.",
      recommendation: "Block Source IP immediately and investigate logs."
    };
  }
};

export const generatePythonCode = async (): Promise<string> => {
    try {
        const ai = getAIClient();
        const prompt = `
        Create a complete Python script for an Intrusion Detection System (IDS) using 'scapy'.
        
        Requirements:
        1. Capture live packets.
        2. Detect Port Scanning (Syn Scan).
        3. Detect Large Payloads (Potential Exfiltration).
        4. Log to a file 'threats.log'.
        5. Use a class-based structure.
        6. Add comments explaining the code.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt
        });
        
        return response.text || "# Error generating code.";
    } catch (e) {
        return "# Error generating Python code: API Key missing or invalid.";
    }
}