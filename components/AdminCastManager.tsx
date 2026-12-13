import React, { useState, useRef } from 'react';
import { Houseguest, Gender, HouseguestStatus, HouseguestRole } from '../types';
import { Users, Save, X, Trash2, Plus, LogOut } from 'lucide-react';

interface Props {
  houseguests: Houseguest[];
  onUpdate: (hg: Houseguest) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  onLogout: () => void;
  currentEpisode?: number;
}

const compressImage = (file: File): Promise<string> => {
  return new Promise(async (resolve, reject) => {
    try {
      const img = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 400;
      const scaleSize = MAX_WIDTH / img.width;
      canvas.width = MAX_WIDTH;
      canvas.height = img.height * scaleSize;

      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

      resolve(canvas.toDataURL('image/jpeg', 0.8));
    } catch {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 400;
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleSize;

          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = (error) => reject(error);
      };
      reader.onerror = (error) => reject(error);
    }
  });
};

const INPUT_CLASS =
  'w-full bg-[#100B09] border border-[#3D2E1D] rounded-[3px] px-3 py-2.5 text-sm text-[#F6EFE0] font-medium focus:border-[#C9A44C] focus:outline-none transition-colors';
const LABEL_CLASS =
  'block text-[11px] font-semibold text-[#B5A38A] uppercase tracking-wider';

const AdminCastManager: React.FC<Props> = ({
  houseguests,
  onUpdate,
  onDelete,
  onClose,
  onLogout,
  currentEpisode = 1
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Houseguest>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessingImg, setIsProcessingImg] = useState(false);

  const handleEdit = (hg: Houseguest) => {
    setEditingId(hg.id);
    setFormData({ ...hg });
  };

  const handleAddNew = () => {
    const newId = `new-${Date.now()}-${Math.random().toString(36).substring(2)}`;
    setEditingId(newId);
    setFormData({
      id: newId,
      name: '',
      archetype: 'The Superfan',
      age: 21,
      gender: 'female',
      hometown: '',
      status: 'active',
      gameRole: 'unknown',
      hohWins: 0,
      vetoWins: 0,
      imageUrl: 'https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=400&h=500',
      description: '',
      occupation: ''
    });
  };

  const handleSave = () => {
    if (formData.name && formData.id) {
      onUpdate(formData as Houseguest);
      setEditingId(null);
      setFormData({});
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIsProcessingImg(true);
      try {
        const base64 = await compressImage(e.target.files[0]);
        setFormData(prev => ({ ...prev, imageUrl: base64 }));
      } catch (err) {
        console.error('Image processing failed', err);
        alert('Failed to process image.');
      } finally {
        setIsProcessingImg(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 animate-in fade-in duration-200">
      <div className="bg-[#150F0C] border border-[#4A3720] w-full max-w-6xl h-[100dvh] sm:h-[90vh] rounded-none sm:rounded-[4px] flex flex-col shadow-[0_28px_70px_rgba(0,0,0,0.9)] overflow-hidden relative">
        {/* Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-[#3D2E1D] flex items-center justify-between bg-[#110C09] shrink-0">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F6EFE0] leading-tight">
              Cast Manager
            </h2>
            <p className="text-xs text-[#B5A38A] mt-0.5">
              Edit Season 5 players, roles, and elimination status
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (confirm('Are you sure you want to sign out?')) onLogout();
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[3px] border border-[#3D2E1D] bg-[#18110D] text-[#C8B69D] hover:border-[#7D1922] hover:text-[#F0A0A7] transition-colors text-xs font-semibold"
            >
              <LogOut size={14} />
              <span className="hidden md:inline">Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cast manager"
              className="p-2 rounded-[3px] manor-brass-plaque text-[#D4B668] hover:border-[#C9A44C] hover:text-[#F6EFE0] transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* Sidebar List */}
          <div
            className={`w-full lg:w-1/3 flex-1 lg:flex-none min-h-0 border-b lg:border-b-0 lg:border-r border-[#3D2E1D] flex flex-col bg-[#100B09] ${
              editingId ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="p-4 border-b border-[#3D2E1D] shrink-0">
              <button
                type="button"
                onClick={handleAddNew}
                className="w-full manor-gold-button py-2.5 rounded-[3px] flex items-center justify-center gap-2 uppercase tracking-[0.12em] text-xs font-semibold"
              >
                <Plus size={15} /> Add Player
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 space-y-2 custom-scrollbar">
              {houseguests.map(hg => (
                <div
                  key={hg.id}
                  onClick={() => handleEdit(hg)}
                  className={`flex items-center gap-3 p-2.5 rounded-[3px] border cursor-pointer transition-colors ${
                    editingId === hg.id
                      ? 'bg-[#21170E] border-[#C9A44C] text-[#F6EFE0]'
                      : 'bg-[#150F0C] border-[#332518] text-[#C8B69D] hover:border-[#7C6030] hover:text-[#F6EFE0]'
                  }`}
                >
                  <img
                    src={hg.imageUrl}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-[2px] object-cover object-top bg-[#1C140E] border border-[#3D2E1D]"
                    alt={hg.name}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-[#F6EFE0] truncate">{hg.name}</p>
                    <p className="text-[11px] text-[#9E8E78] truncate">{hg.archetype}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1 shrink-0">
                    {hg.gameRole === 'traitor' && (
                      <span className="text-[10px] bg-[#7D1922] text-[#F6EFE0] px-1.5 py-0.5 rounded-[2px] font-semibold uppercase">
                        Traitor
                      </span>
                    )}
                    {hg.gameRole === 'recruited_traitor' && (
                      <span className="text-[10px] bg-[#66121A] border border-[#C9A44C]/70 text-[#F3DC99] px-1.5 py-0.5 rounded-[2px] font-semibold uppercase">
                        Recruited
                      </span>
                    )}
                    {hg.gameRole === 'faithful' && (
                      <span className="text-[10px] bg-[#163021] border border-[#447D5B] text-[#A4DFB9] px-1.5 py-0.5 rounded-[2px] font-semibold uppercase">
                        Faithful
                      </span>
                    )}
                    {hg.status === 'banished' && (
                      <span className="text-[10px] bg-[#251B10] border border-[#7C6030] text-[#E6C77A] px-1.5 py-0.5 rounded-[2px] font-semibold uppercase">
                        Banished{hg.eliminatedEpisode ? ` · Ep ${hg.eliminatedEpisode}` : ''}
                      </span>
                    )}
                    {hg.status === 'murdered' && (
                      <span className="text-[10px] bg-[#3B1015] border border-[#7D1922] text-[#F0A0A7] px-1.5 py-0.5 rounded-[2px] font-semibold uppercase">
                        Murdered{hg.eliminatedEpisode ? ` · Ep ${hg.eliminatedEpisode}` : ''}
                      </span>
                    )}
                    {(hg.status === 'evicted' || hg.status === 'jury') && (
                      <span className="text-[10px] bg-[#3B1015] border border-[#7D1922] text-[#F0A0A7] px-1.5 py-0.5 rounded-[2px] font-semibold uppercase">
                        Eliminated{hg.eliminatedEpisode ? ` · Ep ${hg.eliminatedEpisode}` : ''}
                      </span>
                    )}
                    {hg.status === 'winner' && (
                      <span className="text-[10px] manor-gold-button px-1.5 py-0.5 rounded-[2px] font-semibold uppercase">
                        Winner
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Edit Form */}
          <div
            className={`flex-1 min-h-0 bg-[#150F0C] overflow-y-auto overscroll-contain custom-scrollbar ${
              !editingId ? 'hidden lg:block' : 'block'
            }`}
          >
            {editingId ? (
              <div className="p-5 sm:p-8 max-w-3xl mx-auto space-y-6">
                <div className="flex flex-col sm:flex-row items-start gap-6 sm:gap-8">
                  {/* Image Preview & Upload */}
                  <div className="w-full sm:w-1/3 space-y-3">
                    <div className="aspect-[4/5] rounded-[3px] overflow-hidden border border-[#4A3720] relative group bg-[#100B09]">
                      <img
                        src={formData.imageUrl}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                        alt="Preview"
                      />
                      <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="manor-gold-button px-4 py-2 rounded-[3px] font-semibold text-xs uppercase tracking-wider"
                        >
                          {isProcessingImg ? 'Processing...' : 'Upload Photo'}
                        </button>
                        <p className="text-[11px] text-[#DFD5C3]">Max 400px width</p>
                      </div>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        accept="image/*"
                        className="hidden"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={LABEL_CLASS}>Or Image URL</label>
                      <input
                        value={formData.imageUrl || ''}
                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                        className={`${INPUT_CLASS} text-xs`}
                        placeholder="https://..."
                      />
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="flex-1 w-full space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className={LABEL_CLASS}>Full Name</label>
                        <input
                          value={formData.name || ''}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className={LABEL_CLASS}>Archetype</label>
                        <input
                          value={formData.archetype || ''}
                          onChange={(e) => setFormData({ ...formData, archetype: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className={LABEL_CLASS}>Age</label>
                        <input
                          type="number"
                          value={isNaN(formData.age as number) ? '' : formData.age}
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            setFormData({ ...formData, age: isNaN(val) ? 0 : val });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className={LABEL_CLASS}>Occupation</label>
                        <input
                          value={formData.occupation || ''}
                          onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className={LABEL_CLASS}>Hometown</label>
                        <input
                          value={formData.hometown || ''}
                          onChange={(e) => setFormData({ ...formData, hometown: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className={LABEL_CLASS}>Gender</label>
                        <select
                          value={formData.gender}
                          onChange={(e) =>
                            setFormData({ ...formData, gender: e.target.value as Gender })
                          }
                          className={INPUT_CLASS}
                        >
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="non-binary">Non-Binary</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className={LABEL_CLASS}>Status</label>
                        <select
                          value={formData.status}
                          onChange={(e) => {
                            const nextStatus = e.target.value as HouseguestStatus;
                            const isOut = nextStatus === 'banished' || nextStatus === 'murdered';
                            setFormData({
                              ...formData,
                              status: nextStatus,
                              eliminatedEpisode: isOut
                                ? (formData.eliminatedEpisode ?? currentEpisode ?? 1)
                                : undefined
                            });
                          }}
                          className={INPUT_CLASS}
                        >
                          <option value="active">In the Game</option>
                          <option value="banished">Banished</option>
                          <option value="murdered">Murdered</option>
                          <option value="winner">Winner</option>
                        </select>
                      </div>
                      {(formData.status === 'banished' || formData.status === 'murdered') && (
                        <div className="space-y-1.5">
                          <label className={LABEL_CLASS}>
                            {formData.status === 'banished'
                              ? 'Banished Episode'
                              : 'Murdered Episode'}
                          </label>
                          <select
                            value={formData.eliminatedEpisode ?? ''}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10);
                              setFormData({
                                ...formData,
                                eliminatedEpisode: isNaN(val) ? undefined : val
                              });
                            }}
                            className={INPUT_CLASS}
                          >
                            <option value="">Not set</option>
                            {Array.from({ length: 15 }, (_, i) => i + 1).map((ep) => (
                              <option key={ep} value={ep}>
                                Episode {ep}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                      <div className="space-y-1.5">
                        <label className={LABEL_CLASS}>Player Role</label>
                        <select
                          value={formData.gameRole || 'unknown'}
                          onChange={(e) =>
                            setFormData({ ...formData, gameRole: e.target.value as HouseguestRole })
                          }
                          className={INPUT_CLASS}
                        >
                          <option value="unknown">Unrevealed</option>
                          <option value="faithful">Faithful</option>
                          <option value="traitor">Traitor</option>
                          <option value="recruited_traitor">Recruited Traitor</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className={LABEL_CLASS}>Bio / Description</label>
                      <textarea
                        value={formData.description || ''}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className={`${INPUT_CLASS} h-28 resize-none`}
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-[#3D2E1D] mb-8 sm:mb-0 pb-4">
                      <button
                        type="button"
                        onClick={handleSave}
                        className="w-full sm:flex-1 manor-gold-button py-3 rounded-[3px] font-semibold uppercase tracking-[0.12em] text-xs flex items-center justify-center gap-2"
                      >
                        <Save size={15} /> Save Changes
                      </button>
                      <div className="flex gap-3 w-full sm:w-auto">
                        {editingId && !houseguests.find(h => h.id === editingId) ? (
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="flex-1 sm:px-5 py-3 manor-brass-plaque text-[#C8B69D] hover:text-[#F6EFE0] rounded-[3px] font-semibold uppercase tracking-wider text-xs transition-colors"
                          >
                            Cancel
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="lg:hidden flex-1 px-5 py-3 manor-brass-plaque text-[#C8B69D] hover:text-[#F6EFE0] rounded-[3px] font-semibold uppercase tracking-wider text-xs transition-colors"
                            >
                              Back
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm('Delete this player?')) {
                                  onDelete(editingId!);
                                  setEditingId(null);
                                  setFormData({});
                                }
                              }}
                              className="flex-1 sm:px-5 py-3 bg-[#361015] border border-[#7D1922] hover:bg-[#52151D] text-[#F0A0A7] rounded-[3px] font-semibold uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors"
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-10 text-center">
                <Users size={36} className="text-[#7C6030] mb-3" strokeWidth={1.5} />
                <h3 className="font-display text-2xl font-bold text-[#DFD5C3] mb-1">
                  Select a Player
                </h3>
                <p className="max-w-sm text-sm text-[#9E8E78]">
                  Choose a player from the list on the left to update their details, role, or game status.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCastManager;