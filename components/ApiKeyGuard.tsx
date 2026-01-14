
import React, { useEffect, useState } from 'react';
import { ShieldCheck, ExternalLink } from 'lucide-react';

interface ApiKeyGuardProps {
  children: React.ReactNode;
}

const ApiKeyGuard: React.FC<ApiKeyGuardProps> = ({ children }) => {
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    try {
      const result = await window.aistudio.hasSelectedApiKey();
      setHasKey(result);
    } catch (e) {
      console.error("Key check failed", e);
      setHasKey(false);
    }
  };

  const handleOpenSelector = async () => {
    try {
      await window.aistudio.openSelectKey();
      // Assume success and proceed to mitigate race condition
      setHasKey(true);
    } catch (e) {
      alert("Failed to open key selector.");
    }
  };

  if (hasKey === null) return null;

  if (!hasKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 border border-slate-200 text-center space-y-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
            <ShieldCheck className="text-blue-600" size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-900">Premium Model Access</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              MedVisual AI uses Gemini 3 Pro Image for anatomical accuracy. This requires a personal API key from a paid GCP project.
            </p>
          </div>
          
          <div className="bg-slate-50 p-4 rounded-xl text-left">
            <p className="text-xs font-semibold text-slate-400 mb-2 uppercase">Requirements</p>
            <ul className="text-xs text-slate-600 space-y-1">
              <li className="flex items-center gap-2">• Active Google Cloud Project</li>
              <li className="flex items-center gap-2">• API Key with Billing Enabled</li>
              <li className="flex items-center gap-2">• Select via AI Studio Dialog</li>
            </ul>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleOpenSelector}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-lg shadow-blue-200"
            >
              Select API Key
            </button>
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:underline flex items-center justify-center gap-1"
            >
              View Billing Documentation <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ApiKeyGuard;
