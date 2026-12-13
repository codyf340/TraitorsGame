import React, { useState, useEffect } from 'react';
import { X, ExternalLink, RefreshCw, Box, Info } from 'lucide-react';

interface Props {
  onClose: () => void;
  onAvatarExported: (url: string) => void;
}

export const AvatarCreator: React.FC<Props> = ({ onClose, onAvatarExported }) => {
  const [iframeKey, setIframeKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Avaturn URL - this is a popular alternative to Ready Player Me
  const AVATURN_URL = "https://hub.avaturn.me/create/proceed";

  const [manualUrl, setManualUrl] = useState('');
  const [showManual, setShowManual] = useState(false);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Avaturn sends messages when an avatar is exported
      if (event.data && typeof event.data === 'object') {
        // Handle various Avaturn message formats
        if (event.data.source === 'avaturn' && event.data.type === 'export' && event.data.url) {
          onAvatarExported(event.data.url);
        } else if (event.data.action === 'export' && event.data.url) {
          onAvatarExported(event.data.url);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onAvatarExported]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualUrl.trim().endsWith('.glb') || manualUrl.includes('avaturn')) {
      onAvatarExported(manualUrl.trim());
    } else {
      alert("Please enter a valid Avaturn GLB URL.");
    }
  };

  const handleReload = () => {
    setIframeKey(prev => prev + 1);
    setIsLoading(true);
  };

  const handleOpenExternal = () => {
    window.open(AVATURN_URL, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-5xl h-[85vh] bg-stone-900 border border-stone-700 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="p-4 border-b border-stone-800 flex justify-between items-center bg-stone-950">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600/20 rounded-lg">
              <Box className="text-indigo-400" size={20} />
            </div>
            <div>
              <h2 className="font-brand text-lg text-white uppercase tracking-wider leading-none">Avaturn 3D Creator</h2>
              <p className="text-[10px] text-stone-500 uppercase tracking-widest mt-1">Alternative 3D Avatar System</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowManual(!showManual)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${showManual ? 'bg-indigo-600 text-white' : 'bg-stone-800 text-stone-400 hover:text-white'}`}
            >
              {showManual ? 'Show Creator' : 'Manual Link'}
            </button>
            <div className="w-px h-6 bg-stone-800 mx-2"></div>
            <button 
              onClick={handleReload}
              className="p-2 text-stone-400 hover:text-white hover:bg-stone-800 rounded-lg transition-colors"
              title="Reload Creator"
            >
              <RefreshCw size={20} />
            </button>
            <button 
              onClick={handleOpenExternal}
              className="p-2 text-stone-400 hover:text-white hover:bg-stone-800 rounded-lg transition-colors"
              title="Open in New Tab"
            >
              <ExternalLink size={20} />
            </button>
            <div className="w-px h-6 bg-stone-800 mx-2"></div>
            <button 
              onClick={onClose} 
              className="p-2 text-stone-400 hover:text-white hover:bg-stone-800 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 relative bg-stone-950">
          {showManual ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-stone-950">
              <div className="max-w-md w-full space-y-6">
                <div className="p-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl">
                  <Info className="text-indigo-400 mx-auto mb-3" size={32} />
                  <h3 className="text-white font-brand uppercase tracking-widest mb-2">Manual Import</h3>
                  <p className="text-stone-400 text-sm leading-relaxed">
                    If you can't find the export button, you can copy the <b>GLB URL</b> from Avaturn and paste it here.
                  </p>
                </div>
                
                <form onSubmit={handleManualSubmit} className="space-y-4">
                  <input 
                    type="url"
                    value={manualUrl}
                    onChange={(e) => setManualUrl(e.target.value)}
                    placeholder="https://.../avatar.glb"
                    className="w-full px-4 py-3 bg-stone-900 border border-stone-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                    required
                  />
                  <button 
                    type="submit"
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs shadow-lg shadow-indigo-600/20"
                  >
                    Import Avatar
                  </button>
                </form>
                
                <button 
                  onClick={() => setShowManual(false)}
                  className="text-stone-500 hover:text-stone-300 text-xs uppercase tracking-widest transition-colors"
                >
                  Back to Creator
                </button>
              </div>
            </div>
          ) : (
            <>
              {isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-950 z-10">
                  <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="text-stone-400 font-brand uppercase tracking-widest text-sm">Initializing 3D Engine...</p>
                </div>
              )}
              <iframe
                key={iframeKey}
                src={AVATURN_URL}
                className="w-full h-full border-none"
                allow="camera; microphone; clipboard-write; clipboard-read"
                onLoad={() => setIsLoading(false)}
              />
            </>
          )}
        </div>

        {/* Footer / Instructions */}
        <div className="p-4 bg-stone-950 border-t border-stone-800 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3 text-stone-400">
            <Info size={16} className="text-indigo-400" />
            <p className="text-xs">
              {showManual 
                ? "Paste the link to your .glb file above." 
                : "Customize your avatar. If you don't see an export button, try clicking 'Next' or 'Finish' in the creator."}
            </p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={onClose}
              className="px-6 py-2 rounded-xl font-bold text-stone-400 hover:text-white hover:bg-stone-800 transition-all text-xs uppercase tracking-widest"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
