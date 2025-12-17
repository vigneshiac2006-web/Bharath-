import React, { useEffect, useState } from 'react';
import { generatePythonCode } from '../services/geminiService';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

const PythonCodeModal: React.FC<Props> = ({ isOpen, onClose }) => {
    const [code, setCode] = useState<string>("# Generating Python Code with Gemini...");

    useEffect(() => {
        if (isOpen && code.startsWith("# Generating")) {
            generatePythonCode().then(setCode);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl h-[80vh] rounded-lg shadow-2xl flex flex-col">
                <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-950">
                    <h2 className="text-lg font-bold text-slate-200">Exported Python IDS Source</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">&times;</button>
                </div>
                <div className="flex-1 overflow-auto bg-slate-950 p-4">
                    <pre className="font-mono text-xs text-green-400 whitespace-pre-wrap">
                        {code}
                    </pre>
                </div>
                <div className="p-4 border-t border-slate-700 bg-slate-900 flex justify-end">
                     <button onClick={onClose} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded text-sm transition-colors">Close</button>
                </div>
            </div>
        </div>
    );
};

export default PythonCodeModal;