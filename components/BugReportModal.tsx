import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    userId: string;
    username: string;
}

const BugReportModal: React.FC<Props> = ({ isOpen, onClose, userId, username }) => {
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const response = await fetch('/api/bugs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, username, description })
            });
            if (!response.ok) {
                throw new Error('Failed to submit bug report');
            }
            onClose();
            setDescription('');
        } catch (error) {
            console.error('Failed to submit bug report:', error);
            alert('Failed to submit bug report. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/80 backdrop-blur-sm p-4">
            <div className="bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-md p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-white font-brand text-xl uppercase tracking-wider flex items-center gap-2">
                        <AlertTriangle className="text-red-500" /> Report a Bug
                    </h2>
                    <button onClick={onClose} className="text-stone-400 hover:text-white"><X size={20} /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <textarea 
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-700 rounded-xl p-4 text-white focus:outline-none focus:border-red-500 transition-all"
                        rows={4}
                        placeholder="Describe the bug..."
                        required
                    />
                    <button 
                        type="submit" 
                        disabled={submitting}
                        className="w-full py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold uppercase text-xs tracking-widest transition-all"
                    >
                        {submitting ? 'Submitting...' : 'Submit Report'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default BugReportModal;
