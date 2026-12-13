import React, { useEffect } from 'react';

interface AdSenseProps {
  slot: string;
  format?: 'auto' | 'fluid' | 'rectangle';
  responsive?: 'true' | 'false';
  style?: React.CSSProperties;
  className?: string;
}

/**
 * AdSense Component
 * 
 * Instructions:
 * 1. Add the main AdSense script to your index.html <head>:
 *    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-YOUR_PUB_ID" crossorigin="anonymous"></script>
 * 
 * 2. Set your Publisher ID in .env:
 *    VITE_ADSENSE_PUB_ID=ca-pub-XXXXXXXXXXXXXXXX
 * 
 * 3. Use this component where you want ads to appear.
 */
const AdSense: React.FC<AdSenseProps> = ({ 
  slot, 
  format = 'auto', 
  responsive = 'true', 
  style = { display: 'block' },
  className = ""
}) => {
  const pubId = import.meta.env.VITE_ADSENSE_PUB_ID;

  useEffect(() => {
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.error('AdSense error:', e);
    }
  }, []);

  if (!pubId) {
    return (
      <div className="p-4 border-2 border-dashed border-gray-700 rounded-lg text-center text-gray-500 text-xs italic">
        Ad Slot (Configure VITE_ADSENSE_PUB_ID to view)
      </div>
    );
  }

  return (
    <div className={`adsense-container overflow-hidden my-4 ${className}`}>
      <ins
        className="adsbygoogle"
        style={style}
        data-ad-client={pubId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive}
      />
    </div>
  );
};

export default AdSense;
