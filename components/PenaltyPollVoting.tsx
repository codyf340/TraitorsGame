import React from 'react';
import { UserProfile, PenaltyPoll } from '../types';
import { AlertTriangle } from 'lucide-react';
import { AvatarDisplay } from './AvatarDisplay';

interface Props {
    poll: PenaltyPoll;
    allUsers: UserProfile[];
    currentUser: UserProfile;
    secretHohId?: string;
    onVote: (nomineeId: string) => void;
}

const PenaltyPollVoting: React.FC<Props> = ({ poll, allUsers, currentUser, secretHohId, onVote }) => {
    const nominee1 = allUsers.find(u => u.id === poll.nominee1Id);
    const nominee2 = allUsers.find(u => u.id === poll.nominee2Id);
    const hasVoted = !!poll.votes[currentUser.id];
    const isNominee = currentUser.id === poll.nominee1Id || currentUser.id === poll.nominee2Id;
    const isSecretHoh = secretHohId ? currentUser.id === secretHohId : false;
    const isAdmin = currentUser.role === 'admin';

    if (!poll.isActive || hasVoted || isNominee || isSecretHoh || isAdmin) return null;

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-stone-900 border-2 border-red-500 rounded-2xl max-w-md w-full overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.3)] animate-in fade-in zoom-in">
                <div className="bg-red-900/20 p-6 border-b border-red-500/30 text-center">
                    <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500 animate-pulse">
                        <AlertTriangle size={32} className="text-red-500" />
                    </div>
                    <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-1">Penalty Poll</h2>
                    <p className="text-red-400 font-mono text-xs uppercase tracking-widest">Pool Vote</p>
                </div>
                
                <div className="p-6 space-y-6">
                    <p className="text-stone-300 text-center text-sm leading-relaxed">
                        Two pool members have been put up for a penalty vote. 
                        Vote for who should lose <span className="text-red-400 font-bold">25 Points</span>.
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                        {[nominee1, nominee2].map((nominee) => (
                            nominee && (
                                <button
                                    key={nominee.id}
                                    onClick={() => onVote(nominee.id)}
                                    className="group relative aspect-square rounded-xl overflow-hidden border-2 border-stone-700 hover:border-red-500 transition-all hover:scale-105"
                                >
                                    <AvatarDisplay user={nominee} className="w-full h-full" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />
                                    <div className="absolute bottom-0 left-0 right-0 p-3 text-center">
                                        <p className="text-white font-bold text-sm truncate">{nominee.username}</p>
                                        <div className="mt-2 bg-red-600 text-white text-[10px] font-bold uppercase py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                            Vote to Penalize
                                        </div>
                                    </div>
                                </button>
                            )
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PenaltyPollVoting;
