import React, { useState, useRef } from 'react';
import { UserProfile, Houseguest } from '../types';
import { X, Save, Edit2, Camera, Palette, Trophy, Upload, RefreshCw, Box, ShieldCheck, Bell, BellOff, BellRing, Info, Smartphone, Share2, Plus, Check, Crown } from 'lucide-react';
import { AvatarCreator } from './AvatarCreator';
import { AvatarViewer } from './AvatarViewer';
import { REGISTRATION_PACKAGES } from '../constants';
import { requestNotificationPermission, sendSafeNotification } from '../firebase';

interface Props {
  user: UserProfile;
  houseguests: Houseguest[];
  onClose: () => void;
  onSave: (updatedProfile: Partial<UserProfile>) => void;
}

const THEME_COLORS = [
  { name: 'Gold Trim', value: '#D4AF37', premium: false },
  { name: 'Royal Purple', value: '#8b5cf6', premium: false },
  { name: 'Emerald Green', value: '#10b981', premium: false },
  { name: 'Rose Red', value: '#E84855', premium: false },
  { name: 'Velvet Crimson', value: '#8B0000', premium: false },
  { name: 'Midnight', value: '#1e293b', premium: false },
  // Premium Themes
  { name: 'Steampunk Gold', value: '#b87333', premium: true },
  { name: 'Neon Cyber', value: '#00f3ff', premium: true },
  { name: 'Obsidian Black', value: '#0a0a0a', premium: true },
  { name: 'Ruby Sunset', value: '#9b111e', premium: true },
];

const AVATAR_OPTIONS = [
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
];

const ProfileEditor: React.FC<Props> = ({ user, houseguests, onClose, onSave }) => {
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio || "");
  const [avatar, setAvatar] = useState(user.avatar);
  const [avatar3DUrl, setAvatar3DUrl] = useState(user.avatar3DUrl || "");
  const [isCreating3DAvatar, setIsCreating3DAvatar] = useState(false);
  const [themeColor, setThemeColor] = useState(user.themeColor || '#D4AF37');
  const [favHgId, setFavHgId] = useState(user.favoriteHouseguestId || "");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Platform and PWA detection for iOS & Android devices
  const isIOS = typeof window !== 'undefined' ? /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream : false;
  const isAndroid = typeof window !== 'undefined' ? /Android/i.test(navigator.userAgent) : false;
  const isStandalone = typeof window !== 'undefined' ? 
    (!!(window.navigator as any).standalone || window.matchMedia('(display-mode: standalone)').matches) : false;

  const [pushNotificationsEnabled, setPushNotificationsEnabled] = useState(user.pushNotificationsEnabled || false);
  const [fcmToken, setFcmToken] = useState(user.fcmToken || "");
  const [notificationStatusMsg, setNotificationStatusMsg] = useState("");
  const [isRequestingNotification, setIsRequestingNotification] = useState(false);

  const handleTogglePushNotifications = async () => {
    if (pushNotificationsEnabled) {
      setPushNotificationsEnabled(false);
      setFcmToken("");
      setNotificationStatusMsg("Push notifications disabled.");
    } else {
      setIsRequestingNotification(true);
      setNotificationStatusMsg("Requesting browser permission...");
      try {
        let token = null;
        try {
          token = await requestNotificationPermission();
        } catch (e) {
          console.warn("FCM request failed, falling back", e);
        }

        if (token) {
          setPushNotificationsEnabled(true);
          setFcmToken(token);
          setNotificationStatusMsg("Push notifications fully activated!");
          
          if ('Notification' in window && Notification.permission === 'granted') {
            sendSafeNotification("Traitors USA Season 4 Pool", { body: '🔔 Push notifications active! You will now receive live updates.', icon: avatar || '/favicon.ico' });
          }
        } else {
          // Fallback to pure browser notification permission
          if ('Notification' in window) {
            // Safe request permission handling for both Promise and callback APIs
            const requestPermissionSafe = () => {
              return new Promise<NotificationPermission>((resolve) => {
                try {
                  const permResult = Notification.requestPermission((result) => {
                    resolve(result);
                  });
                  if (permResult && typeof permResult.then === 'function') {
                    permResult.then(resolve).catch(() => resolve('denied'));
                  }
                } catch (e) {
                  resolve('denied');
                }
              });
            };

            const perm = await requestPermissionSafe();
            if (perm === 'granted') {
              setPushNotificationsEnabled(true);
              setFcmToken("simulated-browser-token-" + Math.random().toString(36).substring(2, 10));
              setNotificationStatusMsg("Active via native browser system!");
              
              sendSafeNotification("Traitors USA Season 4 Pool", { body: '🔔 Push notifications active! You will now receive live updates.', icon: avatar || '/favicon.ico' });
            } else {
              setPushNotificationsEnabled(false);
              setNotificationStatusMsg("Browser permission denied. Please allow notifications in browser settings.");
            }
          } else {
            setPushNotificationsEnabled(false);
            setNotificationStatusMsg("Browser does not support notifications.");
          }
        }
      } catch (error: any) {
        console.error("Error requesting notifications:", error);
        setPushNotificationsEnabled(false);
        setNotificationStatusMsg(`Failed to request permission: ${error?.message || 'Unknown error'}`);
      } finally {
        setIsRequestingNotification(false);
      }
    }
  };

  const handleSave = () => {
    onSave({
      username,
      bio,
      avatar,
      avatar3DUrl,
      themeColor,
      favoriteHouseguestId: favHgId,
      pushNotificationsEnabled,
      fcmToken
    });
    onClose();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateAvatar = () => {
    const seed = Math.random().toString(36).substring(7);
    const styles = ['avataaars', 'bottts', 'fun-emoji', 'micah', 'notionists'];
    const randomStyle = styles[Math.floor(Math.random() * styles.length)];
    setAvatar(`https://api.dicebear.com/7.x/${randomStyle}/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffdfbf,ffd5dc`);
  };

  return (
    <>
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in overflow-y-auto no-scrollbar">
      <div className="w-full max-w-2xl bg-[#0c0c0c] border border-[#D4AF37]/45 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.9),inset_0_1px_15px_rgba(212,175,55,0.1)] flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-900 flex justify-between items-center bg-gradient-to-b from-[#8B0000] to-[#4A0000]">
          <div className="flex items-center gap-3">
            <Edit2 className="text-[#D4AF37]" size={18} />
            <h2 className="font-serif font-black text-xl text-white uppercase tracking-wider">Edit Profile</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center bg-black/40 border border-[#D4AF37]/35 text-gray-400 hover:text-[#D4AF37] transition-all cursor-pointer">
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar bg-black/30">
          
          {/* Avatar Section */}
          <div className="space-y-4">
            <label className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest block">Profile Photo</label>
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="relative group shrink-0">
                {avatar3DUrl ? (
                  <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-lg bg-[#111]">
                    <AvatarViewer url={avatar3DUrl} className="w-full h-full" />
                  </div>
                ) : (
                  <img src={avatar} alt="Current Avatar" className="w-24 h-24 rounded-full object-cover border-2 border-[#D4AF37] shadow-lg bg-[#111]" />
                )}
                <label className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <Camera size={20} className="text-white" />
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleImageUpload} 
                  />
                </label>
              </div>
              
              <div className="flex-1 space-y-3 w-full">
                <div className="flex gap-2">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 bg-black/60 hover:bg-black text-white py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border border-gray-800 hover:border-[#D4AF37]/50 flex items-center justify-center gap-2 cursor-pointer shadow-[inset_0_1px_3px_rgba(255,255,255,0.05)]"
                  >
                    <Upload size={14} /> Upload
                  </button>
                  <button 
                    onClick={generateAvatar}
                    className="flex-1 bg-black/60 hover:bg-black text-white py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border border-gray-800 hover:border-[#D4AF37]/50 flex items-center justify-center gap-2 cursor-pointer shadow-[inset_0_1px_3px_rgba(255,255,255,0.05)]"
                  >
                    <RefreshCw size={14} /> Randomize
                  </button>
                </div>
                <button 
                  onClick={() => setIsCreating3DAvatar(true)}
                  className="w-full bg-gradient-to-r from-[#D4AF37] to-[#8B6508] text-black py-2.5 px-4 rounded-xl text-xs font-extrabold uppercase tracking-widest transition-all hover:brightness-110 flex items-center justify-center gap-2 mt-2 cursor-pointer"
                >
                  <Box size={14} /> Generate 3D Avatar
                </button>
                {avatar3DUrl && (
                  <button 
                    onClick={() => setAvatar3DUrl("")}
                    className="w-full bg-[#8B0000]/20 hover:bg-[#8B0000]/40 text-[#E84855] py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 mt-2 cursor-pointer border border-[#8B0000]/60"
                  >
                    <X size={14} /> Remove 3D Model
                  </button>
                )}
              </div>
              <div className="flex-1 grid grid-cols-4 gap-2">
                {AVATAR_OPTIONS.map((url, i) => (
                  <button 
                    key={i}
                    onClick={() => setAvatar(url)}
                    className={`w-12 h-12 rounded-full overflow-hidden border transition-all cursor-pointer ${avatar === url ? 'border-[#D4AF37] scale-110 shadow-[0_0_10px_rgba(212,175,55,0.4)]' : 'border-gray-800 hover:border-gray-600'}`}
                  >
                    <img referrerPolicy="no-referrer" src={url} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <div className="flex-1">
                    <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Direct Avatar Link</label>
                    <input 
                        type="text" 
                        placeholder="https://example.com/avatar.jpg"
                        value={avatar}
                        onChange={(e) => setAvatar(e.target.value)}
                        className="w-full bg-black/60 border border-gray-900 rounded-xl p-2.5 text-xs text-white focus:border-[#D4AF37] focus:outline-none transition-colors"
                    />
                </div>
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">User Handle Name</label>
              <input 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-black/60 border border-gray-900 rounded-xl p-3 text-white focus:border-[#D4AF37] focus:outline-none transition-colors font-bold uppercase tracking-wider text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-brand">Active VIP Package</label>
              <div className="w-full bg-gradient-to-r from-[#111] to-[#040404] border border-[#D4AF37]/20 rounded-xl p-4 shadow-[inset_0_1px_3px_rgba(0,0,0,0.8)]">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} className="text-[#D4AF37]" />
                    <span className="text-xs text-white font-black uppercase tracking-wider">
                      {REGISTRATION_PACKAGES.find(p => p.id === user.selectedPackage)?.name || 'Standard Badge'}
                    </span>
                    {(user.badges || []).includes('VIP_High_Roller') && (
                      <span className="bg-[#D4AF37] text-black text-[9px] font-black uppercase px-2 py-0.5 rounded border border-amber-300 tracking-wider">
                        VIP LOUNGE
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-[#D4AF37] font-bold">
                    ${REGISTRATION_PACKAGES.find(p => p.id === user.selectedPackage)?.price || '15'}
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 italic">
                  {(user.badges || []).includes('VIP_High_Roller') 
                    ? 'VIP access active. Gold VIP badge enabled across leaderboards and profiles.'
                    : (REGISTRATION_PACKAGES.find(p => p.id === user.selectedPackage)?.description || 'Standard pool entry.')}
                </p>
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Favorite Cast Player</label>
              <div className="relative">
                <select 
                  value={favHgId}
                  onChange={(e) => setFavHgId(e.target.value)}
                  className="w-full bg-black/60 border border-gray-900 rounded-xl p-3 text-white focus:border-[#D4AF37] focus:outline-none transition-colors appearance-none font-bold text-xs uppercase tracking-wider"
                >
                  <option value="" className="bg-[#111]">None Selected</option>
                  {houseguests.map(hg => (
                    <option key={hg.id} value={hg.id} className="bg-[#111]">{hg.name}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-400 text-xs">▼</div>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Chamber Strategy Summary</label>
            <textarea 
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={150}
              rows={3}
              placeholder="Record your game strategy notes here..."
              className="w-full bg-black/60 border border-gray-900 rounded-xl p-3 text-xs text-white focus:border-[#D4AF37] focus:outline-none transition-colors resize-none font-medium leading-relaxed"
            />
            <p className="text-right text-[9px] font-bold text-gray-600 tracking-wider uppercase font-mono">{bio.length}/150</p>
          </div>

          {/* Theme Color */}
          <div className="space-y-4">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <Palette size={14} className="text-[#D4AF37]" /> Active Loyalty Accent Color
            </label>
            <div className="flex flex-wrap gap-2.5">
              {THEME_COLORS.map(theme => (
                <button
                  key={theme.value}
                  onClick={() => setThemeColor(theme.value)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all cursor-pointer ${themeColor === theme.value ? 'bg-gradient-to-r from-[#D4AF37]/20 to-[#8B6508]/20 border-[#D4AF37] text-white' : 'bg-black/40 border-gray-900 text-gray-400 hover:border-gray-700'}`}
                >
                  <div className="w-3.5 h-3.5 rounded-full border border-black shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]" style={{ backgroundColor: theme.value }}></div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">{theme.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Push Notifications Section */}
          <div className="space-y-4 p-5 bg-[#0a0a0a] rounded-2xl border border-[#D4AF37]/20 shadow-[inset_0_1px_10px_rgba(212,175,55,0.05)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {pushNotificationsEnabled ? (
                  <BellRing size={18} className="text-[#D4AF37] animate-bounce" />
                ) : (
                  <BellOff size={18} className="text-gray-500" />
                )}
                <div>
                  <h4 className="text-xs font-serif font-black text-white uppercase tracking-wider">Live Push Notifications</h4>
                  <p className="text-[10px] text-gray-500 font-medium">Never miss a twist, episode result, or weekly pick reminder</p>
                </div>
              </div>

              <button
                onClick={handleTogglePushNotifications}
                disabled={isRequestingNotification}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  pushNotificationsEnabled ? 'bg-[#D4AF37]' : 'bg-gray-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-black shadow ring-0 transition duration-200 ease-in-out ${
                    pushNotificationsEnabled ? 'translate-x-5 bg-white' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {notificationStatusMsg && (
              <p className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                pushNotificationsEnabled ? 'text-emerald-400' : 'text-amber-500'
              }`}>
                &gt; {notificationStatusMsg}
              </p>
            )}

            {/* Mobile PWA & Push Notification Instruction Guides */}
            <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1.5">
                  <Smartphone size={12} className="text-[#D4AF37]" /> MOBILE DEVICE COMPATIBILITY
                </span>
                {isStandalone ? (
                  <span className="text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-400/20 text-emerald-400 flex items-center gap-1">
                    <Check size={8} /> PWA STANDALONE ACTIVE
                  </span>
                ) : (
                  <span className="text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-400/20 text-amber-400">
                    WEB BROWSER MODE
                  </span>
                )}
              </div>

              {/* iOS specific notice/guide */}
              {(isIOS || (!isIOS && !isAndroid)) && (
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-white uppercase flex items-center gap-1.5">
                      🍎 iOS (IPHONE & IPAD) GUIDE
                    </span>
                    {isStandalone && isIOS ? (
                      <span className="text-[8px] font-bold text-emerald-400">READY</span>
                    ) : (
                      <span className="text-[8px] font-bold text-rose-400 uppercase tracking-wide">REQUIRED: ADD TO HOME SCREEN</span>
                    )}
                  </div>
                  
                  {isStandalone && isIOS ? (
                    <p className="text-[10px] text-gray-400 leading-relaxed font-medium">
                      Your app is successfully running in Standalone mode from your Home Screen! Click the notification toggle above to activate Apple Push Notifications.
                    </p>
                  ) : (
                    <div className="text-[10px] text-gray-400 leading-relaxed space-y-1.5 font-medium">
                      <p>Apple requires Web Push applications to run as an installed Home Screen app (iOS 16.4+):</p>
                      <div className="bg-black/40 p-2.5 rounded-lg border border-white/5 font-sans space-y-1 text-gray-300">
                        <div className="flex items-center gap-1.5">
                          <span className="w-3.5 h-3.5 rounded-full bg-white/10 flex items-center justify-center text-[8px] text-white font-bold">1</span>
                          <span>Tap the Safari **Share** icon (<Share2 size={10} className="inline mx-0.5" />) in the bar.</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-3.5 h-3.5 rounded-full bg-white/10 flex items-center justify-center text-[8px] text-white font-bold">2</span>
                          <span>Select **Add to Home Screen** (<Plus size={10} className="inline mx-0.5" />) from the menu.</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-3.5 h-3.5 rounded-full bg-white/10 flex items-center justify-center text-[8px] text-white font-bold">3</span>
                          <span>Launch the app from your phone's Home Screen & enable Notifications here!</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Android specific notice/guide */}
              {(isAndroid || (!isIOS && !isAndroid)) && (
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-white uppercase flex items-center gap-1.5">
                      🤖 ANDROID DEVICE GUIDE
                    </span>
                    <span className="text-[8px] font-bold text-emerald-400 uppercase">FULLY COMPATIBLE</span>
                  </div>
                  <p className="text-[10px] text-gray-400 leading-relaxed font-medium">
                    Android devices fully support notifications natively inside Google Chrome or Microsoft Edge.
                  </p>
                  <div className="bg-black/40 p-2.5 rounded-lg border border-white/5 text-[9px] text-gray-400 leading-relaxed space-y-1">
                    <p className="font-bold text-white uppercase text-[8px] tracking-wider flex items-center gap-1">
                      <Info size={10} /> HELPFUL TIPS:
                    </p>
                    <p>• If the toggle does not request permissions, check your browser settings under <strong>Settings &gt; Site Settings &gt; Notifications</strong> and set it to Allowed.</p>
                    <p>• For an integrated app experience, tap Chrome's menu icon (three dots) and select <strong>Install App</strong> or <strong>Add to Home Screen</strong>.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Preview Card */}
          <div className="bg-[#0c0c0c] rounded-2xl p-6 border border-gray-900 relative overflow-hidden shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]">
             <div className="absolute top-0 left-0 w-full h-[3px]" style={{ backgroundColor: themeColor }}></div>
             <div className="flex items-start gap-4 relative z-10">
                <img src={avatar} className="w-14 h-14 rounded-full border border-gray-850 object-cover bg-black" />
                <div className="flex-1">
                   <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-serif font-black text-[#D4AF37] text-md uppercase tracking-wider">{username || "POOL MEMBER"}</h3>
                      {(user.badges || []).includes('VIP_High_Roller') && (
                        <span className="bg-gradient-to-r from-[#FFD700] via-[#F5D061] to-[#D4AF37] text-black text-[9px] font-black uppercase px-2 py-0.5 rounded border border-amber-300 tracking-wider flex items-center gap-1 shadow-sm">
                          <Crown size={11} /> VIP
                        </span>
                      )}
                   </div>
                   <p className="text-[10px] text-gray-400 mt-1 mb-2 font-medium leading-relaxed leading-none">{bio || "Season 4 Pool Member."}</p>
                   {favHgId && (
                     <div className="inline-flex items-center gap-1.5 bg-[#8B0000]/10 px-2.5 py-1 rounded-md border border-[#8B0000]/30 shadow-[inset_0_1px_3px_rgba(0,0,0,0.3)]">
                        <Trophy size={10} className="text-[#D4AF37]" />
                        <span className="text-[8px] font-black text-white uppercase tracking-widest">Favorite: {houseguests.find(h => h.id === favHgId)?.name}</span>
                     </div>
                   )}
                </div>
             </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-900 bg-black flex justify-end gap-3 shrink-0">
          <button onClick={onClose} className="px-5 py-2 rounded-xl font-bold text-gray-500 hover:text-white transition-all text-xs uppercase tracking-wider cursor-pointer">Cancel</button>
          <button onClick={handleSave} className="px-6 py-2.5 bg-gradient-to-b from-[#8B0000] to-[#4A0000] hover:brightness-110 text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-md flex items-center gap-2 border border-[#E84855]/40 cursor-pointer">
            <Save size={13} /> Save Profile Changes
          </button>
        </div>

      </div>
    </div>
    {isCreating3DAvatar && (
      <AvatarCreator 
        onClose={() => setIsCreating3DAvatar(false)}
        onAvatarExported={(url) => {
          setAvatar3DUrl(url);
          setIsCreating3DAvatar(false);
        }}
      />
    )}
    </>
  );
};

export default ProfileEditor;
