import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FeedPost, UserProfile, GameState, Story, Comment } from '../types';
import { AvatarDisplay } from './AvatarDisplay';
import { 
  Heart, MessageCircle, Send, Plus, User, ArrowLeft, X, Eye, CheckCircle2,
  Image as ImageIcon, Ghost, HelpCircle, ChevronRight, Pin, AlertCircle, Sparkles, MessageSquare, Home, Trash2, Crown, Trophy, Wine, Flame, Bell, Compass, Music, Shield, ShieldAlert, Cpu, Search, Share2, Play, Radio, Users, ThumbsUp, ThumbsDown, ShieldCheck, EyeOff, Film, Zap, MessageSquareDashed, Pencil, Volume2
} from 'lucide-react';

interface Props {
  posts: FeedPost[];
  currentUser: UserProfile;
  allUsers?: UserProfile[];
  gameState?: GameState;
  onPost: (content: string, image?: string, isAnonymous?: boolean, taggedUsers?: string[]) => void;
  onDelete: (postId: string) => void;
  onPinToggle?: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
  onLike: (postId: string) => void;
  onPatchState?: (updates: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
}

export const HouseFeed: React.FC<Props> = ({ posts, currentUser, allUsers = [], gameState, onPost, onLike, onComment, onDelete, onPinToggle }) => {
  // Basic states for layout & views
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [newPost, setNewPost] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Social search logic
  const [searchQuery, setSearchQuery] = useState('');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [lastReadTime, setLastReadTime] = useState<number>(Date.now());
  const [activeTab, setActiveTab] = useState<'all' | 'secrets'>('all');

  // Tagging system states
  const [taggedUsers, setTaggedUsers] = useState<string[]>([]);
  const [isTagMenuOpen, setIsTagMenuOpen] = useState(false);

  // Comments states
  // Reactions states
  const [hoveredReactionPostId, setHoveredReactionPostId] = useState<string | null>(null);
  const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '😡'];

  const handleCustomReaction = (postId: string, reaction: string, isLiked: boolean) => {
    triggerEmojiBlast(reaction);
    setHoveredReactionPostId(null);
    if (!isLiked) {
      onLike(postId);
    }
  };

  const [commentingPostId, setCommentingPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState<Record<string, string>>({});

  const [floatingEmojis, setFloatingEmojis] = useState<{id: number, symbol: string, left: number}[]>([]);

  const triggerEmojiBlast = (symbol: string) => {
    const newEmojis = Array.from({length: 12}).map((_, i) => ({
      id: Date.now() + i,
      symbol,
      left: 10 + Math.random() * 80
    }));
    setFloatingEmojis(prev => [...prev, ...newEmojis]);
    setTimeout(() => {
      setFloatingEmojis(prev => prev.filter(e => !newEmojis.find(n => n.id === e.id)));
    }, 2500);
  };

  const [stories, setStories] = useState<Story[]>([]);

  const [isCreateStoryOpen, setIsCreateStoryOpen] = useState(false);
  const [storyImage, setStoryImage] = useState<string | null>(null);
  const storyFileInputRef = useRef<HTMLInputElement>(null);

  const [viewingStoryUserId, setViewingStoryUserId] = useState<string | null>(null);
  const [viewingStoryIndex, setViewingStoryIndex] = useState(0);

  // Filtered Posts based on search & active filter tabs
  const filteredPosts = useMemo(() => {
    let result = posts.filter(post => {
      // search filter
      if (searchQuery.trim().length > 0) {
        const query = searchQuery.toLowerCase();
        const contentMatch = post.content?.toLowerCase().includes(query);
        const nameMatch = post.username?.toLowerCase().includes(query);
        if (!contentMatch && !nameMatch) return false;
      }
      
      // tab filters
      if (activeTab === 'secrets') return post.userId === 'anonymous';
      return true;
    });

    // Pinned posts sort to the top
    return result.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.timestamp - a.timestamp;
    });
  }, [posts, activeTab, searchQuery]);

  // Notifications calculation for the Messenger Alert button
  const notifications = useMemo(() => {
    const notifs: any[] = [];
    posts.forEach(post => {
      if (post.taggedUsers?.includes(currentUser.id) && post.userId !== currentUser.id) {
        notifs.push({
          id: `tag-${post.id}`,
          type: 'tag',
          postId: post.id,
          userId: post.userId,
          username: post.username,
          userAvatar: post.userAvatar,
          timestamp: post.timestamp,
          text: `tagged you in a status report`
        });
      }

      if (post.userId === currentUser.id) {
        post.likes.forEach(likeUserId => {
          if (likeUserId !== currentUser.id) {
            const user = allUsers.find(u => u.id === likeUserId);
            if (user) {
              notifs.push({
                id: `like-${post.id}-${likeUserId}`,
                type: 'like',
                postId: post.id,
                userId: user.id,
                username: user.username,
                userAvatar: user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`,
                timestamp: post.timestamp,
                text: `supported your status report`
              });
            }
          }
        });
        post.comments.forEach(comment => {
          if (comment.userId !== currentUser.id) {
            notifs.push({
              id: `comment-${post.id}-${comment.id}`,
              type: 'comment',
              postId: post.id,
              userId: comment.userId,
              username: comment.username,
              userAvatar: comment.userAvatar,
              timestamp: comment.timestamp,
              text: `replied to you: "${comment.content.substring(0, 20)}..."`
            });
          }
        });
      }
    });
    return notifs.sort((a, b) => b.timestamp - a.timestamp);
  }, [posts, currentUser.id, allUsers]);

  const unreadCount = notifications.filter(n => n.timestamp > lastReadTime).length;

  // Active Story System
  const activeStories = stories.filter(s => Date.now() - s.timestamp < 24 * 60 * 60 * 1000);
  const groupedStories = activeStories.reduce((acc, story) => {
    if (!acc[story.userId]) {
      acc[story.userId] = [];
    }
    acc[story.userId].push(story);
    return acc;
  }, {} as Record<string, Story[]>);

  const usersWithStories = Object.keys(groupedStories).map(userId => allUsers.find(u => u.id === userId)).filter(Boolean) as UserProfile[];
  const currentUserStories = groupedStories[currentUser.id] || [];

  const handleStoryImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStoryImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStorySubmit = () => {
    if (!storyImage) return;
    const newStory: Story = {
      id: `story-${Date.now()}`,
      userId: currentUser.id,
      type: 'photo',
      content: storyImage,
      timestamp: Date.now()
    };
    setStories(prev => [newStory, ...prev]);
    setStoryImage(null);
    setIsCreateStoryOpen(false);
    triggerEmojiBlast('⚡');
  };

  const currentViewingStories = viewingStoryUserId ? groupedStories[viewingStoryUserId] || [] : [];
  const currentStory = currentViewingStories[viewingStoryIndex];

  const handleNextStory = () => {
    if (viewingStoryIndex < currentViewingStories.length - 1) {
      setViewingStoryIndex(prev => prev + 1);
    } else {
      const currentIndex = usersWithStories.findIndex(u => u.id === viewingStoryUserId);
      if (currentIndex < usersWithStories.length - 1) {
        setViewingStoryUserId(usersWithStories[currentIndex + 1].id);
        setViewingStoryIndex(0);
      } else {
        setViewingStoryUserId(null);
      }
    }
  };

  const handlePrevStory = () => {
    if (viewingStoryIndex > 0) {
      setViewingStoryIndex(prev => prev - 1);
    } else {
      const currentIndex = usersWithStories.findIndex(u => u.id === viewingStoryUserId);
      if (currentIndex > 0) {
        const prevUser = usersWithStories[currentIndex - 1];
        setViewingStoryUserId(prevUser.id);
        const prevUserStories = groupedStories[prevUser.id] || [];
        setViewingStoryIndex(prevUserStories.length - 1);
      } else {
        setViewingStoryUserId(null);
      }
    }
  };

  const formatTime = (timestamp: number) => {
    const diff = (Date.now() - timestamp) / 1000;
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  // Create post submission
  const handleSubmit = () => {
    if (!newPost.trim()) return;

    onPost(
      newPost, 
      undefined, 
      isAnonymous, 
      taggedUsers.length > 0 ? taggedUsers : undefined
    );

    // State reset
    setNewPost('');
    setIsAnonymous(false);
    setTaggedUsers([]);
    setIsCreatePostOpen(false);
    triggerEmojiBlast('👍');
  };

  const toggleUserTag = (userId: string) => {
    setTaggedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId) 
        : [...prev, userId]
    );
  };

  const handlePostLike = (postId: string) => {
    onLike(postId);
    triggerEmojiBlast('💙');
  };

  const handlePostCommentSubmit = (postId: string) => {
    const text = commentText[postId] || '';
    if (!text.trim()) return;
    onComment(postId, text.trim());
    setCommentText(prev => ({ ...prev, [postId]: '' }));
    triggerEmojiBlast('💬');
  };

  // Contacts / Online houseguests with roles
  const sortedGuests = useMemo(() => {
    return [...allUsers].sort((a, b) => b.lifetimePoints - a.lifetimePoints);
  }, [allUsers]);

  // Style helper variables based on theme
  const cPageBg = 'bg-[#0B0E14] text-gray-200';
  const cHeaderBg = 'bg-[#0B0E14]';
  const cCardBg = 'bg-[#1A1D24] shadow-sm rounded-2xl';
  const cInputBg = 'bg-[#12151C] text-gray-200';
  const cTextMuted = 'text-gray-400';
  const cBorderColor = 'border-[#2A2D35]';
  const cButtonHoverBg = 'hover:bg-[#2A2D35]';

  return (
    <div className={`relative min-h-screen w-full font-sans transition-colors duration-500 overflow-x-hidden ${cPageBg}`}>
      
      {/* Floating Emojis Overlay */}
      {floatingEmojis.map(emoji => (
        <motion.div
          key={emoji.id}
          initial={{ y: '100vh', opacity: 1, scale: 0.5 }}
          animate={{ y: '-20vh', opacity: 0, scale: 2 }}
          transition={{ duration: 1.5 + Math.random(), ease: 'easeOut' }}
          className="fixed z-[100] text-4xl pointer-events-none drop-shadow-md"
          style={{ left: `${emoji.left}%` }}
        >
          {emoji.symbol}
        </motion.div>
      ))}

      {/* HEADER BAR REMOVED TO MATCH DESIGN */}
      <div className="max-w-xl mx-auto px-4 mt-6 flex flex-col relative pb-12 w-full">
          
          {/* STORIES TRAY */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white mb-4">Stories</h2>
            <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory">
              
              {/* Add Story Button */}
              <div className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer snap-start relative" onClick={() => setIsCreateStoryOpen(true)}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center bg-[#1A1D24] text-gray-400 hover:text-white transition-colors relative z-10 border-2 border-[#2A2D35]">
                  <Plus size={24} />
                </div>
                <span className="text-xs text-gray-400 tracking-tight">Add Your<br/>Story</span>
              </div>

              {/* Active Stories */}
              {usersWithStories.map((u, index) => {
                const userStories = groupedStories[u.id] || [];
                const lastStory = userStories[userStories.length - 1];
                if (!lastStory) return null;
                const isActive = viewingStoryUserId === u.id;
                return (
                  <div key={u.id} className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer snap-start" onClick={() => { setViewingStoryUserId(u.id); setViewingStoryIndex(0); }}>
                    <div className={`p-[2px] rounded-full ${isActive || index === 0 ? 'bg-gradient-to-r from-cyan-400 to-blue-500' : 'bg-gradient-to-tr from-orange-400 to-pink-500'}`}>
                      <div className="bg-[#0B0E14] p-[2px] rounded-full">
                        <img src={u.avatar} alt={u.username} className="w-[58px] h-[58px] rounded-full object-cover" />
                      </div>
                    </div>
                    <span className="text-xs text-gray-300 tracking-tight">{u.username.split(' ')[0]}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* STATUS COMPOSER CARD */}
          <div className={`${cCardBg} border ${cBorderColor} p-4 text-left flex flex-col relative`}>
            
            <div className="flex gap-3 items-center">
              <img 
                src={currentUser.avatar} 
                alt="" 
                className="w-10 h-10 rounded-full" 
              />
              <div className="flex-1">
                <input
                  type="text"
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder={
                    isAnonymous 
                      ? "Write an anonymous post..." 
                      : `What's happening, ${currentUser.username.split(' ')[0]}?`
                  }
                  className={`w-full p-3 rounded-full text-sm focus:outline-none transition-all placeholder:text-gray-500 ${cInputBg}`}
                />
              </div>
            </div>

            {/* Tags preview lists */}
            {taggedUsers.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3 px-12">
                {taggedUsers.map(id => {
                  const u = allUsers.find(g => g.id === id);
                  return u ? (
                    <div key={id} className="flex items-center gap-1 bg-[#1A1D24] border border-[#2A2D35] text-gray-300 px-2 py-1 rounded-full text-xs">
                      <img src={u.avatar} alt="" className="w-4 h-4 rounded-full" />
                      {u.username}
                      <button onClick={() => toggleUserTag(id)} className="hover:text-white ml-1"><X size={10} /></button>
                    </div>
                  ) : null;
                })}
              </div>
            )}

            {/* Bottom compose toolbar buttons */}
            <div className="flex items-center justify-between mt-4 pl-12 pr-1">
              
              <div className="flex gap-3">
                <button
                  onClick={() => setIsTagMenuOpen(prev => !prev)}
                  className={`transition-colors ${isTagMenuOpen ? 'text-blue-400' : 'text-gray-400 hover:text-gray-200'}`}
                  title="Tag Users"
                >
                  <Users size={20} />
                </button>
              </div>

              {/* Anonymously toggle & Post button */}
              <div className="flex items-center gap-3">
                <div 
                  onClick={() => setIsAnonymous(prev => !prev)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full cursor-pointer transition-all ${isAnonymous ? 'bg-[#00D4D4] text-black font-semibold' : 'bg-[#2A2D35] text-gray-300 hover:bg-[#343843]'}`}
                >
                  <Ghost size={14} />
                  <span className="text-xs">Anonymously</span>
                  <div className={`w-8 h-4 rounded-full flex items-center p-0.5 transition-colors ${isAnonymous ? 'bg-[#00A1A1]' : 'bg-gray-600'}`}>
                    <div className={`w-3 h-3 bg-white rounded-full transition-transform ${isAnonymous ? 'translate-x-4' : 'translate-x-0'}`} />
                  </div>
                </div>

                {newPost.trim() && (
                  <button
                    onClick={handleSubmit}
                    className="flex items-center px-4 py-1.5 rounded-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm transition-colors"
                  >
                    Post
                  </button>
                )}
              </div>
            </div>
            
            {/* Tag Menu Overlays */}
            <AnimatePresence>
              {isTagMenuOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-[#1A1D24] border border-[#2A2D35] rounded-xl p-3 shadow-2xl z-20"
                >
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wide block mb-2">
                    Tag Friends
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                    {allUsers.filter(u => u.id !== currentUser.id).map(u => {
                      const isSelected = taggedUsers.includes(u.id);
                      return (
                        <button
                          key={u.id}
                          onClick={() => toggleUserTag(u.id)}
                          className={`flex items-center gap-2 p-2 rounded-lg border text-xs font-semibold transition-all text-left truncate ${isSelected ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400' : 'border-[#2A2D35] text-gray-300 hover:bg-[#2A2D35]'}`}
                        >
                          <img src={u.avatar} alt="" className="w-6 h-6 rounded-full" />
                          <span className="truncate">{u.username}</span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* ACTIVE FILTER TABS BUTTONS BAR */}
          <div className="flex gap-2 pb-1 text-xs">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-1.5 rounded-full border border-[rgba(255,255,255,0.1)] text-xs font-semibold transition-all ${activeTab === 'all' ? 'bg-[#2A2D35] text-white' : 'bg-transparent text-gray-500 hover:text-gray-300'}`}
            >
              All Posts
            </button>
            <button
              onClick={() => setActiveTab('secrets')}
              className={`px-4 py-1.5 rounded-full border border-[rgba(255,255,255,0.1)] text-xs font-semibold transition-all ${activeTab === 'secrets' ? 'bg-[#2A2D35] text-white' : 'bg-transparent text-gray-500 hover:text-gray-300'}`}
            >
              Anonymous
            </button>
          </div>

          {/* SOCIAL MEDIA CARDS LAYOUT STREAM */}
          <div className="space-y-4 pb-28">
            <AnimatePresence initial={false}>
              {filteredPosts.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`p-12 text-center rounded-2xl ${cCardBg} border ${cBorderColor} flex flex-col items-center justify-center`}
                >
                  <MessageSquareDashed size={40} className="text-[#2A2D35] mb-3" />
                  <p className="text-sm font-bold text-gray-300">No Posts to Show</p>
                  <p className="text-sm text-gray-500 mt-1">Check back later or add a new post.</p>
                </motion.div>
              ) : (
                filteredPosts.map((post, postIndex) => {
                  const isMyPost = post.userId === currentUser.id;
                  const matchesAnonymous = post.userId === 'anonymous';
                  const isCreator = post.userId === currentUser.id || post.authorId === currentUser.id;
                  const isAdmin = currentUser.role === 'admin';
                  const hoursSincePosting = (Date.now() - post.timestamp) / (1000 * 60 * 60);
                  const canDelete = isAdmin || (isCreator && hoursSincePosting <= 3);

                  const cleanedContent = post.content;
                  const labelType = matchesAnonymous ? "Anonymous Post" : (post.image ? "Photo Update" : "Recent Update");
                  
                  // For anonymous posts, apply a slight blue tint as per reference design
                  const cardBgClass = matchesAnonymous ? "bg-[#131A26] border-[#1C2538]" : cCardBg;

                  return (
                    <motion.article 
                      key={post.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ delay: Math.min(postIndex * 0.05, 0.2), type: 'spring', stiffness: 300, damping: 25 }}
                      className={`p-4 rounded-2xl border ${matchesAnonymous ? 'border-[#1C2538]' : cBorderColor} text-left relative flex flex-col ${cardBgClass}`}
                    >
                      
                      {/* Top Label */}
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-gray-400 font-medium tracking-wide">
                          {labelType}
                        </span>
                        
                        {/* Options trigger/Trash button */}
                        <div className="flex items-center gap-1">
                          {isAdmin && onPinToggle && (
                            <button
                              onClick={() => onPinToggle(post.id)}
                              className={`p-1.5 rounded-full hover:bg-[#2A2D35] transition-all ${post.isPinned ? 'text-orange-400' : 'text-gray-500'}`}
                              title={post.isPinned ? "Unpin post" : "Pin post"}
                            >
                              <Pin size={14} fill={post.isPinned ? "currentColor" : "none"} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => onDelete(post.id)}
                              className="p-1.5 rounded-full hover:bg-[#2A2D35] text-gray-500 transition-all"
                              title="Delete post"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                          <button className="p-1.5 rounded-full hover:bg-[#2A2D35] text-gray-500 transition-all">
                            <span className="leading-none text-lg">...</span>
                          </button>
                        </div>
                      </div>

                      {post.isPinned && (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-orange-400 mb-2 uppercase tracking-wider">
                          <Pin size={12} fill="currentColor" /> Pinned
                        </div>
                      )}

                      {/* Post Header */}
                      <div className="flex items-center justify-between pb-3 relative">
                        <div className="flex items-center gap-3">
                          
                          <div className={`relative flex items-center justify-center rounded-full ${matchesAnonymous ? 'bg-black w-10 h-10 border border-[#2A2D35]' : ''}`}>
                            {matchesAnonymous ? (
                               <Ghost size={20} className="text-gray-300" />
                            ) : (
                               <img 
                                 src={post.userAvatar} 
                                 alt="" 
                                 className={`w-10 h-10 rounded-full object-cover`} 
                               />
                            )}
                          </div>

                          <div className="flex flex-col text-left leading-tight">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-sm text-white cursor-pointer line-clamp-1">
                                {matchesAnonymous ? 'Anonymous' : post.username}
                              </span>
                              <span className="text-sm text-gray-400">
                                @{matchesAnonymous ? 'anonymous_c' : post.username.toLowerCase().replace(/\s/g, '')}
                              </span>
                            </div>
                            {post.taggedUsers && post.taggedUsers.length > 0 && (
                                <span className="text-[11px] text-gray-400 font-normal mt-0.5">
                                  with {post.taggedUsers.length} others
                                </span>
                            )}
                          </div>
                        </div>

                        {/* Timestamp far right */}
                        <span className="text-xs text-gray-500 font-medium">
                          {formatTime(post.timestamp)}
                        </span>
                      </div>

                      {/* Post content body */}
                      <div className="text-[14px] leading-relaxed text-gray-200 break-words space-y-3 mb-3 whitespace-pre-wrap">
                        <p>{cleanedContent}</p>
                        
                        {/* Fancy Prediction Cards View */}
                        {post.predictionShare && gameState?.houseguests && (
                          <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-[#1A1D24] to-[#0B0E14] border border-[#D4AF37]/30 shadow-[0_0_15px_rgba(212,175,55,0.05)]">
                            <div className="flex items-center justify-between mb-4 border-b border-[#D4AF37]/20 pb-2">
                               <div className="flex items-center gap-2">
                                 <Trophy size={16} className="text-[#D4AF37]" />
                                 <span className="font-bold text-[#D4AF37] text-xs uppercase tracking-widest">{post.predictionShare.weekLabel}</span>
                               </div>
                               <div className="bg-[#D4AF37]/20 text-[#D4AF37] px-2 py-0.5 rounded font-mono text-xs font-bold">
                                 {post.predictionShare.totalPoints} PTS
                               </div>
                            </div>
                            
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                              {post.predictionShare.picks.map((pick, i) => {
                                const hg = gameState.houseguests.find(h => h.id === pick.hgId);
                                
                                return (
                                  <div key={i} className={`flex flex-col items-center p-3 rounded-xl border relative overflow-hidden ${pick.points > 0 ? 'bg-[#131A26] border-green-500/30' : 'bg-[#1A1D24] border-[#2A2D35]'}`}>
                                    {pick.points > 0 && (
                                       <div className="absolute right-2 top-2">
                                         <CheckCircle2 size={14} className="text-green-500" />
                                       </div>
                                    )}
                                    <div className="w-12 h-12 rounded-full overflow-hidden mb-2 border-2 border-[#2A2D35] bg-black">
                                       <img src={hg ? hg.imageUrl : 'https://api.dicebear.com/7.x/bottts/svg?seed=empty'} alt="" className="w-full h-full object-cover" />
                                    </div>
                                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">{pick.label}</span>
                                    <span className="text-xs font-semibold text-white truncate w-full text-center">{hg ? hg.name : 'None'}</span>
                                    {pick.points > 0 ? (
                                      <span className="text-[10px] text-green-400 font-bold mt-1 shadow-sm">+{pick.points}</span>
                                    ) : (
                                      <span className="text-[10px] text-red-500/80 font-bold mt-1">0</span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Display post attachment slide */}
                        {post.image && (
                          <div className="mt-3 pointer-events-auto rounded-xl overflow-hidden border border-[#2A2D35]">
                            <img 
                              src={post.image} 
                              alt="Attachment" 
                              className="w-full object-cover max-h-[500px]" 
                            />
                          </div>
                        )}
                      </div>

                      {/* Social Reaction counts bar  (Combined acting as Buttons) */}
                      <div className="flex items-center gap-3 pt-2 w-full max-w-sm mt-1">
                        
                        <button
                          onClick={() => handlePostLike(post.id)}
                          onMouseEnter={() => setHoveredReactionPostId(post.id)}
                          onMouseLeave={() => setTimeout(() => setHoveredReactionPostId(null), 300)}
                          className={`flex items-center justify-center gap-2 h-8 px-3 rounded-full border transition-all text-xs font-semibold ${matchesAnonymous ? 'border-[#1C2538] hover:bg-[#1C2538]' : 'border-[#2A2D35] hover:bg-[#2A2D35]'} ${post.likes.includes(currentUser.id) ? 'text-blue-400' : 'text-gray-400'}`}
                        >
                          <Heart fill={post.likes.includes(currentUser.id) ? "currentColor" : "none"} size={14} />
                          <span>Likes: {post.likes.length || ''}</span>
                        </button>

                        <button
                          onClick={() => setCommentingPostId(commentingPostId === post.id ? null : post.id)}
                          className={`flex items-center justify-center gap-2 h-8 px-3 rounded-full border transition-all text-xs font-semibold ${matchesAnonymous ? 'border-[#1C2538] hover:bg-[#1C2538]' : 'border-[#2A2D35] hover:bg-[#2A2D35]'} ${commentingPostId === post.id ? 'text-white' : 'text-gray-400'}`}
                        >
                          <MessageCircle size={14} />
                          <span>Comments: {post.comments.length || ''}</span>
                        </button>

                        <button
                          onClick={() => triggerEmojiBlast('🚀')}
                          className={`flex items-center justify-center gap-2 h-8 px-3 rounded-full border transition-all text-xs font-semibold ${matchesAnonymous ? 'border-[#1C2538] hover:bg-[#1C2538] text-gray-400' : 'border-[#2A2D35] hover:bg-[#2A2D35] text-gray-400'}`}
                        >
                          <Share2 size={14} />
                          <span>Share</span>
                        </button>

                      </div>

                      {/* SUB-COMMENTS LIST MODULE */}
                      <AnimatePresence>
                      {post.comments && post.comments.length > 0 && commentingPostId === post.id && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 space-y-3 pt-3 border-t border-[#2A2D35] relative z-10 text-left overflow-hidden"
                        >
                          {post.comments.map((comment) => (
                            <div key={comment.id} className="flex gap-2 items-start text-xs group">
                              <img 
                                src={comment.userAvatar} 
                                alt="" 
                                className="w-6 h-6 rounded-full" 
                              />
                              <div className="flex-1 flex flex-col items-start leading-snug">
                                <span className="font-bold text-gray-300 block text-[13px] mb-0.5">
                                  {comment.username}
                                </span>
                                <div className="text-gray-300 font-normal text-[14px]">
                                  {comment.content}
                                </div>
                                <span className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider">
                                  {formatTime(comment.timestamp)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      )}
                      </AnimatePresence>

                      {/* COMMENT COMPOSER DIALOG SUB-DRAWER */}
                      {commentingPostId === post.id && (
                        <div className="mt-3 flex gap-2.5 items-center pt-3 border-t border-[#2A2D35] relative z-10">
                          <img 
                            src={currentUser.avatar} 
                            alt="" 
                            className="w-7 h-7 rounded-full" 
                          />
                          <input 
                            type="text"
                            placeholder="Write a comment..."
                            value={commentText[post.id] || ''}
                            onChange={(e) => setCommentText(prev => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handlePostCommentSubmit(post.id);
                            }}
                            className={`flex-1 px-4 py-2 bg-[#12151C] rounded-full text-sm placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 text-gray-200`}
                          />
                          <button
                            onClick={() => handlePostCommentSubmit(post.id)}
                            className="p-1.5 rounded-full text-cyan-500 hover:text-cyan-400 flex items-center justify-center transition-all disabled:opacity-50"
                            disabled={!commentText[post.id]?.trim()}
                          >
                            <Send size={16} />
                          </button>
                        </div>
                      )}

                      {/* Reaction popup */}
                      <AnimatePresence>
                         {hoveredReactionPostId === post.id && (
                           <motion.div
                             initial={{ opacity: 0, y: 10, scale: 0.8 }}
                             animate={{ opacity: 1, y: 0, scale: 1 }}
                             exit={{ opacity: 0, y: 10, scale: 0.8 }}
                             transition={{ duration: 0.15 }}
                             className="absolute bottom-16 left-4 bg-[#2A2D35] border border-gray-700 shadow-xl rounded-full px-3 py-1.5 flex gap-2 z-50"
                             onMouseEnter={() => setHoveredReactionPostId(post.id)}
                             onMouseLeave={() => setHoveredReactionPostId(null)}
                           >
                             {REACTIONS.map(reaction => (
                               <button
                                 key={reaction}
                                 onClick={() => handleCustomReaction(post.id, reaction, post.likes.includes(currentUser.id))}
                                 className="text-2xl hover:scale-125 transform transition-transform origin-bottom"
                               >
                                 {reaction}
                               </button>
                             ))}
                           </motion.div>
                         )}
                      </AnimatePresence>

                    </motion.article>
                  );
                })
              )}
            </AnimatePresence>
          </div>
      </div>

      {/* 🎬 STORIES SYSTEM FULLSCREEN VIEWER POPUP MODAL */}
      <AnimatePresence>
        {viewingStoryUserId && currentStory && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-[150] flex flex-col items-center justify-center p-4 md:p-8 font-mono"
          >
            {/* Top close bar */}
            <div className="absolute top-4 inset-x-4 flex justify-between items-center text-emerald-400 z-[160]">
               <div className="flex items-center gap-3">
                 <div className="flex flex-col text-left font-mono">
                   <span className="text-sm font-bold drop-shadow-md">
                     CAM: {allUsers.find(u => u.id === viewingStoryUserId)?.username?.toUpperCase() || "UNKNOWN"}
                   </span>
                   <span className="text-xs opacity-70">
                     SYS.TIME: {formatTime(currentStory.timestamp)}
                   </span>
                 </div>
               </div>

               <div className="flex gap-4 items-center">
                 <div className="flex items-center gap-2">
                   <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse shadow-[0_0_8px_rgba(220,38,38,0.8)]" />
                   <span className="text-sm text-red-500 tracking-widest uppercase font-bold">REC</span>
                 </div>
                 <button 
                   onClick={() => setViewingStoryUserId(null)}
                   className="px-3 py-1.5 border border-emerald-500/50 hover:bg-emerald-500/20 rounded transition-all text-emerald-400 font-mono text-xs uppercase"
                 >
                   SYS.EXIT
                 </button>
               </div>
            </div>

            {/* Slider Content */}
            <div className="relative max-w-5xl w-full h-[80vh] bg-emerald-950 rounded-sm border border-gray-800 shadow-[0_0_50px_rgba(4,47,46,0.3)] flex items-center justify-center overflow-hidden">
              
              {/* Back navigation click-zone */}
              <button 
                onClick={handlePrevStory}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/80 text-emerald-400 flex items-center justify-center z-50 transition-all border border-emerald-500/30"
              >
                <ArrowLeft size={24} />
              </button>

              {/* Next navigation click-zone */}
              <button 
                onClick={handleNextStory}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/80 text-emerald-400 flex items-center justify-center z-50 transition-all border border-emerald-500/30"
              >
                <ChevronRight size={24} />
              </button>

              {currentStory.type === 'photo' && (
                <img 
                  src={currentStory.content} 
                  alt="Story" 
                  className="w-full h-full object-cover opacity-80 mix-blend-luminosity contrast-125 grayscale" 
                />
              )}

              {/* Scanlines overlays */}
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjMDAwIiBmaWxsLW9wYWNpdHk9IjAiPjwvcmVjdD4KPHBhdGggZD0iTTAgMEg0IiBzdHJva2U9IiNmZmYiIHN0cm9rZS1vcGFjaXR5PSIwLjA1IiBzdHJva2Utd2lkdGg9IjEiPjwvcGF0aD4KPC9zdmc+')] mix-blend-overlay opacity-50 z-10 pointer-events-none" />

              {/* Data Overlay Bottom */}
              <div className="absolute bottom-6 left-6 z-20 text-emerald-400 text-xs tracking-widest opacity-80 drop-shadow-md">
                 DATA ENCRYPT: BB_SYS_C3M7U
                 <br />
                 NODEACTIVE // ID: {currentStory.id.substring(0,8).toUpperCase()}
              </div>

               {/* Target Overlay Center */}
               <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none opacity-20">
                 <div className="w-64 h-64 border border-emerald-500 rounded-full relative">
                   <div className="absolute top-1/2 left-0 w-full h-px bg-emerald-500" />
                   <div className="absolute top-0 left-1/2 w-px h-full bg-emerald-500" />
                 </div>
               </div>

              {/* Slider segment index indicators on top bar */}
              <div className="absolute top-4 inset-x-6 flex gap-2 z-50">
                {currentViewingStories.map((_, idx) => (
                  <div 
                    key={idx} 
                    className={`h-1.5 flex-1 transition-all border border-emerald-500/50 ${idx === viewingStoryIndex ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-transparent'}`} 
                  />
                ))}
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* 📑 STORY CREATOR */}
      <AnimatePresence>
        {isCreateStoryOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[180] flex items-center justify-center p-6"
          >
            <div className={`max-w-md w-full p-6 rounded-2xl bg-[#131A26] shadow-xl flex flex-col text-left relative border border-[#2A2D35]`}>
              <div className="flex justify-between items-center pb-3 border-b border-[#2A2D35] mb-4">
                <span className="text-xl font-bold text-gray-200">
                  Add Camera Feed
                </span>
                <button 
                  onClick={() => { setIsCreateStoryOpen(false); setStoryImage(null); }}
                  className="p-1.5 rounded-full hover:bg-[#2A2D35] text-gray-400 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {storyImage ? (
                <div className="relative aspect-[9/12] w-full rounded-lg overflow-hidden border border-[#2A2D35] bg-black mb-4 flex items-center justify-center">
                  <img src={storyImage} alt="" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => setStoryImage(null)}
                    className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-black/75 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div 
                  onClick={() => storyFileInputRef.current?.click()}
                  className="aspect-[9/12] w-full rounded-lg border-2 border-dashed border-[#2A2D35] hover:border-cyan-500/50 hover:bg-[#1C2538] flex flex-col items-center justify-center cursor-pointer mb-4 text-center p-4 transition-all group"
                >
                  <div className="p-3 bg-blue-500/10 rounded-full mb-3 group-hover:scale-110 transition-transform">
                    <ImageIcon size={32} className="text-cyan-500" />
                  </div>
                  <span className="text-sm font-semibold text-gray-300">Select Image</span>
                </div>
              )}
              <input 
                type="file" 
                accept="image/*" 
                ref={storyFileInputRef} 
                onChange={handleStoryImageSelect} 
                className="hidden" 
              />

              <div className="flex gap-2 w-full pt-2">
                <button
                  onClick={() => { setIsCreateStoryOpen(false); setStoryImage(null); }}
                  className="px-4 py-2.5 w-1/3 rounded-lg bg-transparent border border-[#2A2D35] hover:bg-[#2A2D35] text-gray-400 font-semibold text-sm transition-all"
                >
                  Discard
                </button>
                <button
                  disabled={!storyImage}
                  onClick={handleStorySubmit}
                  className="px-4 py-2.5 flex-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50 disabled:bg-[#2A2D35] disabled:text-gray-500 font-semibold text-sm transition-all shadow-lg"
                >
                  Upload Memory
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default HouseFeed;
