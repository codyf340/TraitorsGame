import React, { useState, useEffect } from 'react';
import { Send, Bell, CheckCircle2, AlertCircle, UserCheck } from 'lucide-react';
import { AppNotification, UserProfile } from '../types';

interface AdminNotificationsProps {
  users?: UserProfile[];
}

export const AdminNotifications: React.FC<AdminNotificationsProps> = ({ users }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<AppNotification['type']>('system');
  const [success, setSuccess] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [localUsers, setLocalUsers] = useState<UserProfile[]>(users || []);

  useEffect(() => {
    if (!users || users.length === 0) {
      fetch('/api/users')
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setLocalUsers(data);
          }
        })
        .catch(err => console.error('Failed to fetch users:', err));
    } else {
      setLocalUsers(users);
    }
  }, [users]);

  const subscribedUsers = localUsers.filter(u => u.pushNotificationsEnabled);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    
    setIsSending(true);

    const newNotif = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      title,
      message,
      timestamp: Date.now(),
      type,
      read: false
    };

    try {
      await fetch('/api/notifications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newNotif)
      });
      setTitle('');
      setMessage('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Failed to send notification');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6 flex flex-col h-[600px]">
        <h2 className="text-xl font-black text-white mb-6 flex items-center gap-2">
          <Bell className="text-emerald-400" /> Send Global Notification
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">Notification Title</label>
            <input 
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              placeholder="e.g. 📢 New HOH Crowned!"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">Message Content</label>
            <textarea 
              value={message}
              onChange={e => setMessage(e.target.value)}
              className="w-full h-32 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors resize-none"
              placeholder="Enter the full notification message..."
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">Type / Style</label>
            <div className="grid grid-cols-2 gap-3">
              {(['system', 'social', 'error', 'secret', 'spin', 'lock'] as const).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t as any)}
                  className={`py-3 px-4 rounded-xl border text-sm font-bold capitalize transition-all ${
                    type === t 
                      ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-sm shadow-emerald-500/10' 
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </form>

        <div className="pt-6 border-t border-zinc-800 mt-4">
          <button 
            type="button"
            onClick={handleSubmit}
            disabled={!title.trim() || !message.trim() || isSending}
            className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 text-zinc-950 font-black py-4 rounded-xl transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-sm"
          >
            {success ? (
              <><CheckCircle2 size={18} /> Sent Successfully</>
            ) : isSending ? (
              <>Sending...</>
            ) : (
              <><Send size={18} /> Broadcast to all users</>
            )}
          </button>
        </div>
      </div>
      
      <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6 flex flex-col h-[600px]">
        <h2 className="text-xl font-black text-white mb-6 flex items-center gap-2">
          <AlertCircle className="text-amber-400" /> Preview & Push Status
        </h2>
        
        <div className="flex-1 overflow-y-auto space-y-6 pr-1 custom-scrollbar">
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
            <div className="flex gap-4">
              <div className={`p-3 rounded-full flex-shrink-0 h-12 w-12 flex items-center justify-center
                  ${type === 'social' ? 'bg-amber-500/20 text-amber-400' : 
                    type === 'error' ? 'bg-red-500/20 text-red-400' : 
                    type === 'secret' ? 'bg-purple-500/20 text-purple-400' : 
                    type === 'spin' ? 'bg-emerald-500/20 text-emerald-400' :
                    type === 'lock' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-zinc-500/20 text-zinc-400'}`}>
                <Bell size={20} />
              </div>
              <div>
                <h3 className="font-bold text-white leading-tight">{title || 'Preview Title'}</h3>
                <p className="text-zinc-400 text-sm mt-1">{message || 'Your message will appear here...'}</p>
                <span className="text-xs text-zinc-600 mt-2 block font-medium">Just now</span>
              </div>
            </div>
          </div>

          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
            <h4 className="text-amber-500 font-bold text-sm mb-2 uppercase tracking-wider flex items-center gap-2">
              <AlertCircle size={16} /> Important Note
            </h4>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Global notifications are delivered immediately to all registered users. They will see a red dot on their notification bell and receive a mobile push notification if they have opted in via their profile settings.
            </p>
          </div>

          {/* Push Notifications Opt-in Status for Admins */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3.5">
            <div className="flex justify-between items-center pb-2.5 border-b border-zinc-800">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <UserCheck className="text-emerald-400" size={16} /> Live Push Notification Subscribers
              </h3>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full shadow-inner">
                {subscribedUsers.length} Opted In
              </span>
            </div>

            {subscribedUsers.length === 0 ? (
              <div className="py-4 text-center text-zinc-500 text-xs">
                No users have active live push notifications turned on yet.
              </div>
            ) : (
              <div className="space-y-2 max-h-[180px] overflow-y-auto custom-scrollbar">
                {subscribedUsers.map(u => (
                  <div key={u.id} className="flex items-center justify-between p-2 hover:bg-zinc-900/40 rounded-lg transition-all border border-transparent hover:border-zinc-800/30">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img 
                        src={u.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"} 
                        className="w-7 h-7 rounded-full border border-emerald-500/30 object-cover" 
                        alt={u.username} 
                      />
                      <span className="text-xs font-bold text-zinc-300 truncate">{u.username}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {u.fcmToken && (
                        <span className="text-[9px] font-mono font-black uppercase text-cyan-400 bg-cyan-950/40 border border-cyan-800/40 px-2 py-0.5 rounded-full shadow-inner">
                          FCM Registered
                        </span>
                      )}
                      <span className="text-[9px] font-sans font-black uppercase text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full shadow-inner">
                        Active
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminNotifications;
