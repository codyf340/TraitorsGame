import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserProfile } from '../types';
import { AvatarDisplay } from './AvatarDisplay';
import { KeyRound, ArrowLeft, Lock, ChevronDown, RefreshCw, Eye, EyeOff, Trophy, Users, ArrowRight } from 'lucide-react';

interface Props {
  onLogin: (user: UserProfile, isNewRegistration?: boolean) => void;
  availableUsers: UserProfile[];
  onUpdateUser?: (user: UserProfile) => Promise<any>;
  isRegistrationDisabled?: boolean;
  currentPrizePot?: number;
  prizePotTarget?: number;
  castCount?: number;
}

const LoginPage: React.FC<Props> = ({
  onLogin,
  availableUsers,
  onUpdateUser,
  isRegistrationDisabled,
  currentPrizePot = 50,
  prizePotTarget = 100,
  castCount = 23
}) => {
  const getPasswordStrength = (password: string) => {
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 4) strength = 1;
    if (password.length >= 8) strength = 2;
    if (password.length >= 8 && /[0-9]/.test(password)) strength = 3;
    if (password.length >= 8 && /[0-9]/.test(password) && /[!@#$%^&*]/.test(password)) strength = 4;
    return strength;
  };

  const PasswordStrengthIndicator = ({ password }: { password: string }) => {
    const strength = getPasswordStrength(password);
    const colors = ['bg-stone-800', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];
    const labels = ['None', 'Very Weak', 'Weak', 'Good', 'Strong'];

    return (
      <div className="mt-2 space-y-1">
        <div className="flex gap-1 h-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`flex-1 rounded-full transition-all duration-300 ${
                i <= strength ? colors[strength] : 'bg-stone-800'
              }`}
            />
          ))}
        </div>
        <div className="flex justify-between items-center">
          <p
            className={`text-xs font-medium ${
              strength > 0 ? colors[strength].replace('bg-', 'text-') : 'text-stone-500'
            }`}
          >
            {labels[strength]}
          </p>
          <p className="text-xs text-stone-500">8+ chars, number, symbol</p>
        </div>
      </div>
    );
  };

  // Manor Gate & Registration State
  const [showManorWelcome, setShowManorWelcome] = useState(true);
  const [isOpeningDoors, setIsOpeningDoors] = useState(false);
  const [isHoveringDoors, setIsHoveringDoors] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [customName, setCustomName] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  // Login State
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Dropdown & Admin State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');

  // Reset State
  const [isResetting, setIsResetting] = useState(false);
  const [resetStep, setResetStep] = useState<1 | 2 | 3>(1);
  const [resetMethod, setResetMethod] = useState<'email' | 'security'>('email');
  const [resetUsername, setResetUsername] = useState('');
  const [resetUser, setResetUser] = useState<UserProfile | null>(null);
  const [resetAnswer, setResetAnswer] = useState('');
  const [newResetPassword, setNewResetPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [isFindingUser, setIsFindingUser] = useState(false);

  const openRegistration = () => {
    setRecoveryKey('');
    setLoginError('');
    setIsCreating(true);
    setIsResetting(false);
    setIsAdminLogin(false);
  };

  const generateRecoveryKey = () => {
    const generateSegment = () => Math.random().toString(36).substring(2, 6).toUpperCase();
    setRecoveryKey(`TR-${generateSegment()}-${generateSegment()}`);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !email.trim() || !newPassword || !acceptTerms) {
      setLoginError('Please fill in all fields and accept the terms.');
      return;
    }

    if (!recoveryKey) {
      setLoginError('Please generate a recovery key before proceeding.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setLoginError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 4) {
      setLoginError('Password must be at least 4 characters.');
      return;
    }

    setIsSubmitting(true);
    setLoginError('');

    const newUser: UserProfile = {
      id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      username: customName.trim(),
      email: email.trim(),
      password: newPassword,
      role: 'user',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(customName.trim())}`,
      lifetimePoints: 0,
      draftedTeamIds: [],
      winnerPickId: null,
      isDraftLocked: false,
      isDraftExplicitlyUnlocked: false,
      joinedDate: new Date().toISOString().split('T')[0],
      weeklyPredictions: {},
      recoveryKey,
      paymentStatus: 'paid',
      isPaid: true,
      inventory: [],
      pointsHistory: []
    };

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });

      if (response.ok) {
        const created = await response.json();
        onLogin(created, true);
      } else {
        const err = await response.json().catch(() => ({}));
        setLoginError(err.error || 'Sign up failed. Please try again.');
        setIsSubmitting(false);
      }
    } catch {
      setLoginError('Sign up failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !loginPassword) return;

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: selectedUser.username, password: loginPassword })
      });

      if (response.ok) {
        const user = await response.json();
        onLogin(user);
      } else {
        const err = await response.json().catch(() => ({}));
        setLoginError(err.error || 'Incorrect password');
      }
    } catch {
      setLoginError('Login failed. Please try again.');
    }
  };

  const resetState = (returnToDoors: boolean = true) => {
    if (returnToDoors) {
      setShowManorWelcome(true);
      setIsOpeningDoors(false);
      setIsHoveringDoors(false);
    }
    setIsCreating(false);
    setIsResetting(false);
    setIsAdminLogin(false);
    setAdminUsername('');
    setAdminPassword('');
    setAdminError('');
    setSelectedUser(null);
    setLoginPassword('');
    setLoginError('');
    setCustomName('');
    setEmail('');
    setNewPassword('');
    setConfirmPassword('');
    setAcceptTerms(false);
    setIsDropdownOpen(false);
    setResetStep(1);
    setResetMethod('email');
    setResetUsername('');
    setResetUser(null);
    setResetAnswer('');
    setNewResetPassword('');
    setResetError('');
    setIsFindingUser(false);
  };

  const handleFindUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = resetUsername.trim().toLowerCase();
    if (!input) {
      setResetError('Please enter your username or registered email.');
      return;
    }

    setIsFindingUser(true);
    setResetError('');

    let user = availableUsers.find(
      (u) =>
        (u.username && u.username.trim().toLowerCase() === input) ||
        (u.email && u.email.trim().toLowerCase() === input)
    );

    if (!user) {
      try {
        const res = await fetch('/api/users');
        if (res.ok) {
          const serverUsers: UserProfile[] = await res.json();
          user = serverUsers.find(
            (u) =>
              (u.username && u.username.trim().toLowerCase() === input) ||
              (u.email && u.email.trim().toLowerCase() === input)
          );
        }
      } catch {
        // ignore
      }
    }

    setIsFindingUser(false);

    if (user) {
      setResetUser(user);
      setResetMethod(user.email ? 'email' : 'security');
      setResetStep(2);
      setResetError('');
    } else {
      setResetError('Account not found. Check your username or email.');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetUser || !onUpdateUser) return;

    const answer = resetAnswer.trim();

    if (resetMethod === 'email') {
      if (!resetUser.email || answer.toLowerCase() !== resetUser.email.trim().toLowerCase()) {
        setResetError('Email does not match the registered email for this account.');
        return;
      }
    } else {
      if (!resetUser.recoveryKey || answer.toUpperCase() !== resetUser.recoveryKey.trim().toUpperCase()) {
        setResetError('Incorrect recovery key.');
        return;
      }
    }

    if (newResetPassword.length < 4) {
      setResetError('Password must be at least 4 characters.');
      return;
    }

    const updatedUser = { ...resetUser, password: newResetPassword };

    try {
      await onUpdateUser(updatedUser);
      setIsResetting(false);
      setSelectedUser(updatedUser);
      setLoginPassword('');
      setLoginError('Password updated. Please sign in with your new password.');
      setNewResetPassword('');
      setResetAnswer('');
    } catch {
      setResetError('Failed to update password. Please try again.');
    }
  };

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUsername || !adminPassword) return;

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: adminUsername, password: adminPassword })
      });

      if (response.ok) {
        const user = await response.json();
        if (user.role === 'admin') {
          onLogin(user);
        } else {
          setAdminError('This account does not have admin access.');
        }
      } else {
        setAdminError('Incorrect username or password');
      }
    } catch {
      setAdminError('Login failed. Please try again.');
    }
  };

  const poolMembers = availableUsers.filter((u) => u.role !== 'admin' && !u.isDemo);

  const handleEnterManor = (destination: 'signin' | 'signup' | 'admin' = 'signin') => {
    if (isOpeningDoors) return;

    if (destination === 'signup' && !isRegistrationDisabled) {
      openRegistration();
    } else if (destination === 'admin') {
      setIsAdminLogin(true);
      setIsCreating(false);
      setIsResetting(false);
      setAdminError('');
    } else {
      setIsCreating(false);
      setIsResetting(false);
      setIsAdminLogin(false);
      setLoginError('');
    }

    setIsHoveringDoors(false);
    setIsOpeningDoors(true);
    window.setTimeout(() => {
      setShowManorWelcome(false);
      setIsOpeningDoors(false);
    }, 1420);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0E0908] font-sans relative overflow-hidden px-0 sm:px-4 py-0 sm:py-8">

      {/* Big Coco's Manor Physical 3D Double Doors Entrance */}
      <AnimatePresence>
        {showManorWelcome && (
          <motion.div
            key="manor-welcome"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-40 overflow-hidden select-none"
          >
            {/* Dark opaque veil behind doors when closed; dissolves as doors swing open to clearly show the hall */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0.94 }}
              animate={{ opacity: isOpeningDoors ? 0 : 0.94 }}
              transition={{
                duration: isOpeningDoors ? 0.7 : 0.3,
                delay: isOpeningDoors ? 0.22 : 0,
                ease: 'easeOut'
              }}
              className="pointer-events-none absolute inset-0 bg-[#070606]"
            />

            {/* DESKTOP & TABLET (sm+): Unified Architectural Facade with Stone Archway, Lanterns & 3D Oak Doors */}
            <motion.div
              initial={{ scale: 1, opacity: 1 }}
              animate={{
                scale: isOpeningDoors ? 1.24 : 1,
                opacity: isOpeningDoors ? 0 : 1
              }}
              transition={{
                scale: {
                  duration: 0.76,
                  delay: isOpeningDoors ? 0.62 : 0,
                  ease: [0.4, 0, 0.2, 1]
                },
                opacity: {
                  duration: 0.52,
                  delay: isOpeningDoors ? 0.86 : 0,
                  ease: 'easeOut'
                }
              }}
              className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                width: 'max(100vw, 133.9286dvh)',
                height: 'max(100dvh, 74.6667vw)',
                willChange: 'transform, opacity'
              }}
            >
              {/* Warm golden foyer light spilling through the doorway as the doors unlatch and open */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: isOpeningDoors ? [0, 0.85, 0.45, 0] : isHoveringDoors ? 0.5 : 0
                }}
                transition={{
                  duration: isOpeningDoors ? 1.12 : 0.35,
                  times: isOpeningDoors ? [0, 0.22, 0.65, 1] : undefined,
                  ease: 'easeOut'
                }}
                className="pointer-events-none absolute"
                style={{
                  left: '13.67%',
                  top: '9.82%',
                  width: '72.66%',
                  height: '83.60%',
                  background:
                    'radial-gradient(ellipse 60% 75% at 49.42% 50%, rgba(245,210,122,0.52) 0%, rgba(212,175,55,0.22) 45%, transparent 78%)'
                }}
              />

              {/* 3D Doorway Opening (pixel-exact match to manor_doors.jpg stone archway: 13.67%..86.33% W, 9.82%..93.42% H) */}
              <div
                onMouseEnter={() => !isOpeningDoors && setIsHoveringDoors(true)}
                onMouseLeave={() => setIsHoveringDoors(false)}
                onClick={() => handleEnterManor('signin')}
                role="button"
                tabIndex={0}
                aria-label="Open the doors to Big Coco's Manor"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleEnterManor('signin');
                  }
                }}
                className="absolute cursor-pointer"
                style={{
                  left: '13.67%',
                  top: '9.82%',
                  width: '72.66%',
                  height: '83.60%',
                  perspective: '1350px',
                  perspectiveOrigin: '49.42% 50%'
                }}
              >
                {/* Warm candlelight crack along the real center seam (49.42%) */}
                <motion.div
                  aria-hidden="true"
                  animate={{
                    opacity: isOpeningDoors ? 0 : isHoveringDoors ? 0.95 : 0.35,
                    scaleX: isHoveringDoors ? 2.5 : 1
                  }}
                  transition={{ duration: 0.3 }}
                  className="pointer-events-none absolute inset-y-0 -translate-x-1/2 w-[3px] bg-gradient-to-b from-amber-200/30 via-[#F5D27A] to-amber-200/20 blur-[2px]"
                  style={{ left: '49.42%' }}
                />

                {/* LEFT OAK DOOR LEAF (hinged on left stone pillar, swings inward 84deg) */}
                <motion.div
                  initial={{ rotateY: 0 }}
                  animate={{
                    rotateY: isOpeningDoors ? 84 : isHoveringDoors ? 6 : 0
                  }}
                  transition={{
                    duration: isOpeningDoors ? 1.08 : 0.32,
                    delay: isOpeningDoors ? 0.05 : 0,
                    ease: isOpeningDoors ? [0.32, 0.02, 0.18, 1] : 'easeOut'
                  }}
                  className="absolute inset-y-0 left-0 overflow-hidden border-r border-black/85 shadow-[inset_-14px_0_26px_rgba(0,0,0,0.7)]"
                  style={{
                    width: '49.42%',
                    transformOrigin: '0% 50%',
                    willChange: 'transform'
                  }}
                >
                  <img
                    src="/assets/manor_doors.jpg"
                    alt=""
                    draggable={false}
                    className="absolute max-w-none pointer-events-none"
                    style={{
                      width: '278.474%',
                      height: '119.617%',
                      left: '-38.067%',
                      top: '-11.746%'
                    }}
                  />
                  {/* Realistic lighting falloff as the heavy oak leaf rotates away from the lanterns */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ opacity: isOpeningDoors ? 0.58 : isHoveringDoors ? 0.08 : 0.04 }}
                    transition={{ duration: 0.85 }}
                    className="absolute inset-0 bg-gradient-to-r from-black/20 via-black/35 to-black/75 pointer-events-none"
                  />
                  {/* Thick dark-oak door bevel + brass glint along the center meeting edge */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 right-0 w-[4px] bg-gradient-to-l from-[#1C110B] via-[#4A2E1A] to-transparent pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 right-0 w-[1.5px] bg-gradient-to-b from-transparent via-[#E5C158]/50 to-transparent pointer-events-none"
                  />
                </motion.div>

                {/* RIGHT OAK DOOR LEAF (hinged on right stone pillar, swings inward -84deg) */}
                <motion.div
                  initial={{ rotateY: 0 }}
                  animate={{
                    rotateY: isOpeningDoors ? -84 : isHoveringDoors ? -6 : 0
                  }}
                  transition={{
                    duration: isOpeningDoors ? 1.08 : 0.32,
                    delay: isOpeningDoors ? 0.05 : 0,
                    ease: isOpeningDoors ? [0.32, 0.02, 0.18, 1] : 'easeOut'
                  }}
                  className="absolute inset-y-0 overflow-hidden border-l border-black/85 shadow-[inset_14px_0_26px_rgba(0,0,0,0.7)]"
                  style={{
                    left: '49.42%',
                    width: '50.58%',
                    transformOrigin: '100% 50%',
                    willChange: 'transform'
                  }}
                >
                  <img
                    src="/assets/manor_doors.jpg"
                    alt=""
                    draggable={false}
                    className="absolute max-w-none pointer-events-none"
                    style={{
                      width: '272.109%',
                      height: '119.617%',
                      left: '-134.912%',
                      top: '-11.746%'
                    }}
                  />
                  <motion.div
                    aria-hidden="true"
                    animate={{ opacity: isOpeningDoors ? 0.58 : isHoveringDoors ? 0.08 : 0.04 }}
                    transition={{ duration: 0.85 }}
                    className="absolute inset-0 bg-gradient-to-l from-black/20 via-black/35 to-black/75 pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[4px] bg-gradient-to-r from-[#1C110B] via-[#4A2E1A] to-transparent pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[1.5px] bg-gradient-to-b from-transparent via-[#E5C158]/50 to-transparent pointer-events-none"
                  />
                </motion.div>
              </div>

              {/* Stone Archway, Pillars, Wall Lanterns & Steps (locked to the exact same parent so hinges never detach) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                  clipPath:
                    'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 13.67% 9.82%, 13.67% 93.42%, 86.33% 93.42%, 86.33% 9.82%, 13.67% 9.82%)'
                }}
              >
                <img
                  src="/assets/manor_doors.jpg"
                  alt=""
                  draggable={false}
                  className="w-full h-full object-fill"
                />
                {/* Soft flickering amber wall-lantern halos */}
                <motion.div
                  animate={{ opacity: [0.3, 0.56, 0.38, 0.54, 0.3] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute rounded-full bg-amber-400/35 blur-2xl"
                  style={{ left: '4%', top: '22%', width: '10%', height: '18%' }}
                />
                <motion.div
                  animate={{ opacity: [0.42, 0.3, 0.58, 0.36, 0.42] }}
                  transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute rounded-full bg-amber-400/35 blur-2xl"
                  style={{ right: '4%', top: '22%', width: '10%', height: '18%' }}
                />
              </div>
            </motion.div>

            {/* MOBILE (< sm): Edge-Hinged 3D Double Doors so both brass knockers & oak panels swing visibly across narrow screens */}
            <motion.div
              initial={{ scale: 1, opacity: 1 }}
              animate={{
                scale: isOpeningDoors ? 1.18 : 1,
                opacity: isOpeningDoors ? 0 : 1
              }}
              transition={{
                scale: {
                  duration: 0.76,
                  delay: isOpeningDoors ? 0.62 : 0,
                  ease: [0.4, 0, 0.2, 1]
                },
                opacity: {
                  duration: 0.52,
                  delay: isOpeningDoors ? 0.86 : 0,
                  ease: 'easeOut'
                }
              }}
              className="sm:hidden absolute inset-0 overflow-hidden"
              style={{ willChange: 'transform, opacity' }}
            >
              {/* Warm golden foyer light spilling between the opening doors */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: isOpeningDoors ? [0, 0.85, 0.45, 0] : 0 }}
                transition={{
                  duration: 1.12,
                  times: [0, 0.22, 0.65, 1],
                  ease: 'easeOut'
                }}
                className="pointer-events-none absolute inset-x-0"
                style={{
                  top: '9.82%',
                  height: '83.60%',
                  background:
                    'radial-gradient(ellipse 65% 75% at 50% 50%, rgba(245,210,122,0.52) 0%, rgba(212,175,55,0.2) 45%, transparent 78%)'
                }}
              />

              {/* Mobile 3D Doorway Container (hinged at left/right screen edges for full dramatic swing) */}
              <div
                onClick={() => handleEnterManor('signin')}
                role="button"
                tabIndex={0}
                aria-label="Open the doors to Big Coco's Manor"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleEnterManor('signin');
                  }
                }}
                className="absolute inset-x-0 cursor-pointer"
                style={{
                  top: '9.82%',
                  height: '83.60%',
                  perspective: '960px',
                  perspectiveOrigin: '50% 50%'
                }}
              >
                {/* Candlelight seam down the center */}
                <motion.div
                  aria-hidden="true"
                  animate={{ opacity: isOpeningDoors ? 0 : 0.35 }}
                  transition={{ duration: 0.25 }}
                  className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-b from-amber-200/30 via-[#F5D27A] to-amber-200/20 blur-[2px]"
                />

                {/* Mobile Left Oak Leaf */}
                <motion.div
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: isOpeningDoors ? 84 : 0 }}
                  transition={{
                    duration: isOpeningDoors ? 1.08 : 0.3,
                    delay: isOpeningDoors ? 0.05 : 0,
                    ease: [0.32, 0.02, 0.18, 1]
                  }}
                  className="absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r border-black/85 shadow-[inset_-12px_0_22px_rgba(0,0,0,0.7)]"
                  style={{ transformOrigin: '0% 50%', willChange: 'transform' }}
                >
                  <img
                    src="/assets/manor_doors.jpg"
                    alt=""
                    draggable={false}
                    className="absolute max-w-none pointer-events-none"
                    style={{
                      width: '133.9286dvh',
                      height: '100dvh',
                      left: 'calc(50vw - 66.4018dvh)',
                      top: '-9.82dvh'
                    }}
                  />
                  <motion.div
                    aria-hidden="true"
                    animate={{ opacity: isOpeningDoors ? 0.55 : 0.04 }}
                    transition={{ duration: 0.85 }}
                    className="absolute inset-0 bg-gradient-to-r from-black/20 via-black/35 to-black/75 pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 right-0 w-[4px] bg-gradient-to-l from-[#1C110B] via-[#4A2E1A] to-transparent pointer-events-none"
                  />
                </motion.div>

                {/* Mobile Right Oak Leaf */}
                <motion.div
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: isOpeningDoors ? -84 : 0 }}
                  transition={{
                    duration: isOpeningDoors ? 1.08 : 0.3,
                    delay: isOpeningDoors ? 0.05 : 0,
                    ease: [0.32, 0.02, 0.18, 1]
                  }}
                  className="absolute inset-y-0 left-1/2 w-1/2 overflow-hidden border-l border-black/85 shadow-[inset_12px_0_22px_rgba(0,0,0,0.7)]"
                  style={{ transformOrigin: '100% 50%', willChange: 'transform' }}
                >
                  <img
                    src="/assets/manor_doors.jpg"
                    alt=""
                    draggable={false}
                    className="absolute max-w-none pointer-events-none"
                    style={{
                      width: '133.9286dvh',
                      height: '100dvh',
                      left: '-66.4018dvh',
                      top: '-9.82dvh'
                    }}
                  />
                  <motion.div
                    aria-hidden="true"
                    animate={{ opacity: isOpeningDoors ? 0.55 : 0.04 }}
                    transition={{ duration: 0.85 }}
                    className="absolute inset-0 bg-gradient-to-l from-black/20 via-black/35 to-black/75 pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[4px] bg-gradient-to-r from-[#1C110B] via-[#4A2E1A] to-transparent pointer-events-none"
                  />
                </motion.div>
              </div>

              {/* Mobile Stationary Top Carved Transom & Bottom Stone Threshold */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
                style={{
                  clipPath:
                    'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 0% 9.82%, 0% 93.42%, 100% 93.42%, 100% 9.82%, 0% 9.82%)'
                }}
              >
                <img
                  src="/assets/manor_doors.jpg"
                  alt=""
                  draggable={false}
                  className="absolute max-w-none pointer-events-none"
                  style={{
                    width: '133.9286dvh',
                    height: '100dvh',
                    left: 'calc(50vw - 66.4018dvh)',
                    top: 0
                  }}
                />
              </div>
            </motion.div>

            {/* Viewport UI Overlays: Top Brass Manor Plaque + Lower Center Open Trigger + Bottom Stone Threshold Bar */}
            <motion.div
              animate={{
                opacity: isOpeningDoors ? 0 : 1,
                y: isOpeningDoors ? -10 : 0
              }}
              transition={{ duration: 0.26, ease: 'easeOut' }}
              className="pointer-events-none relative z-20 h-full w-full flex flex-col items-center justify-between px-4 py-6 sm:py-8"
            >
              {/* Top Estate Logo Plaque */}
              <div className="pointer-events-auto relative px-6 py-4 sm:px-10 sm:py-5 rounded-[3px] bg-[#120C09]/95 border border-[#5A4527] shadow-[0_14px_36px_rgba(0,0,0,0.82)] text-center">
                <p className="text-[11px] font-medium text-[#C9A44C] mb-1">
                  Welcome to
                </p>
                <div className="w-[240px] sm:w-[340px] aspect-[2/1] mx-auto overflow-hidden flex items-center justify-center">
                  <img
                    src="/assets/aistudio/1796804160462_9dfa2d0e.png"
                    alt="Coco's Traitors Manor"
                    className="w-full h-auto shrink-0 drop-shadow-[0_6px_18px_rgba(0,0,0,0.92)]"
                  />
                </div>
                <p className="text-xs font-medium text-[#B8A58C] mt-1.5">
                  Traitors USA &middot; Season 5 Pool &middot; 1 Female + 1 Male Draft
                </p>
              </div>

              {/* Lower-Center Sign In & Sign Up Actions */}
              <div className="pointer-events-auto flex flex-col items-center gap-2.5 mt-auto mb-3 sm:mb-4 w-full max-w-[330px]">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full">
                  <button
                    type="button"
                    onMouseEnter={() => setIsHoveringDoors(true)}
                    onMouseLeave={() => setIsHoveringDoors(false)}
                    onClick={() => handleEnterManor('signin')}
                    className="group w-full sm:w-auto sm:min-w-[154px] px-6 py-3 rounded-[3px] manor-gold-button font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <span>Sign In</span>
                    <ArrowRight
                      size={15}
                      className="group-hover:translate-x-0.5 transition-transform"
                    />
                  </button>

                  {!isRegistrationDisabled && (
                    <button
                      type="button"
                      onMouseEnter={() => setIsHoveringDoors(true)}
                      onMouseLeave={() => setIsHoveringDoors(false)}
                      onClick={() => handleEnterManor('signup')}
                      className="w-full sm:w-auto sm:min-w-[138px] px-6 py-3 rounded-[3px] bg-[#140E0B] text-[#EFE6D7] border border-[#5A4527] font-semibold text-sm flex items-center justify-center hover:bg-[#1E1510] hover:border-[#9E7E3A] active:scale-[0.99] transition-all cursor-pointer"
                    >
                      Sign Up
                    </button>
                  )}
                </div>

                <p className="text-xs font-medium text-[#E6DAC6]/85">
                  Tap the doors to enter
                </p>
              </div>

              {/* Compact Bottom Threshold Bar */}
              <div className="pointer-events-auto w-full max-w-md px-4 py-2.5 rounded-[3px] bg-[#120C09]/95 border border-[#453520] shadow-[0_10px_28px_rgba(0,0,0,0.8)] flex flex-col sm:flex-row items-center justify-between gap-2.5">
                <div className="flex items-center gap-3 text-xs font-medium text-[#EFE6D7] tabular-nums">
                  <span className="inline-flex items-center gap-1.5 text-[#D8B45E]">
                    <Trophy size={13} />${currentPrizePot}
                  </span>
                  <span className="text-[#4E3D28]">|</span>
                  <span className="inline-flex items-center gap-1.5 text-[#B8A58C]">
                    <Users size={13} className="text-[#C9A44C]" />
                    {castCount} Cast
                  </span>
                  <span className="text-[#4E3D28]">|</span>
                  <span className="text-[#B8A58C]">
                    {poolMembers.length} {poolMembers.length === 1 ? 'Member' : 'Members'}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs font-medium text-[#A89882]">
                  <button
                    type="button"
                    onClick={() => setShowTerms(true)}
                    className="hover:text-[#F5EDE0] transition-colors"
                  >
                    Terms
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPrivacy(true)}
                    className="hover:text-[#F5EDE0] transition-colors"
                  >
                    Privacy
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEnterManor('admin')}
                    className="hover:text-[#D8B45E] transition-colors"
                  >
                    Admin
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        animate={{
          scale: showManorWelcome && !isOpeningDoors ? 0.96 : 1,
          opacity: showManorWelcome && !isOpeningDoors ? 0.3 : 1
        }}
        transition={{
          duration: 0.72,
          delay: isOpeningDoors ? 0.2 : 0,
          ease: [0.22, 1, 0.36, 1]
        }}
        className="relative z-20 w-full max-w-[420px] min-h-[100dvh] sm:min-h-0 sm:h-auto sm:rounded-[4px] bg-[#150F0C] border-0 sm:border border-[#453520] shadow-[0_24px_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col"
      >
        {/* FORM CONTAINER */}
        <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar">
          <div className="p-6 sm:p-8 flex-1 flex flex-col">
            <button
              type="button"
              onClick={() => (isResetting ? resetState(false) : resetState(true))}
              aria-label={isResetting ? 'Back to Sign In' : 'Back to Manor Doors'}
              className="mb-4 inline-flex items-center gap-1.5 self-start text-xs font-medium text-[#B8A58C] hover:text-[#F5EDE0] transition-colors"
            >
              <ArrowLeft size={14} strokeWidth={2} />
              <span>{isResetting ? 'Back to Sign In' : 'Back to Doors'}</span>
            </button>

            <div className="mb-5 pb-4 border-b border-[#342618] flex justify-center">
              <div className="w-[220px] sm:w-[270px] aspect-[2/1] overflow-hidden flex items-center justify-center">
                <img
                  src="/assets/aistudio/1796804160462_9dfa2d0e.png"
                  alt="Coco's Traitors Manor"
                  className="w-full h-auto shrink-0 drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]"
                />
              </div>
            </div>

            {/* ADMIN LOGIN */}
            {isAdminLogin && (
              <div className="flex-1 flex flex-col">
                <div className="mb-6">
                  <p className="text-xs font-medium text-[#C9A44C] mb-1">Host Access</p>
                  <h1 className="text-3xl font-display font-bold text-[#F5EDE0] leading-tight">
                    Admin Sign In
                  </h1>
                </div>

                <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#C8B8A2] block">
                      Username
                    </label>
                    <input
                      autoFocus
                      type="text"
                      placeholder="Enter username"
                      value={adminUsername}
                      onChange={(e) => {
                        setAdminUsername(e.target.value);
                        setAdminError('');
                      }}
                      className="w-full bg-[#0E0908] border border-[#3F301E] px-3.5 py-3 text-sm text-[#F5EDE0] placeholder-[#6E6050] focus:outline-none focus:border-[#C9A44C] rounded-[3px] transition-colors"
                    />
                  </div>
                  <div className="relative space-y-1.5">
                    <label className="text-xs font-medium text-[#C8B8A2] block">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showAdminPassword ? 'text' : 'password'}
                        placeholder="Enter password"
                        value={adminPassword}
                        onChange={(e) => {
                          setAdminPassword(e.target.value);
                          setAdminError('');
                        }}
                        className="w-full bg-[#0E0908] border border-[#3F301E] px-3.5 py-3 pr-11 text-sm text-[#F5EDE0] placeholder-[#6E6050] focus:outline-none focus:border-[#C9A44C] rounded-[3px] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAdminPassword(!showAdminPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A89882] hover:text-[#F5EDE0]"
                      >
                        {showAdminPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>
                  {adminError && (
                    <div className="px-3 py-2.5 bg-[#7D1922]/25 border border-[#A4303B] text-[#F5D6D9] text-xs font-medium rounded-[3px]">
                      {adminError}
                    </div>
                  )}

                  <div className="pt-3 space-y-2.5">
                    <button
                      type="submit"
                      disabled={!adminUsername || !adminPassword}
                      className="w-full py-3 manor-gold-button font-semibold text-sm rounded-[3px] disabled:opacity-40"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => resetState(true)}
                      className="w-full py-2 text-[#A89882] font-medium text-xs hover:text-[#F5EDE0] transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* SIGN IN */}
            {!isCreating && !isResetting && !isAdminLogin && (
              <div className="flex-1 flex flex-col">
                <div className="mb-6">
                  <h1 className="text-3xl font-display font-bold text-[#F5EDE0] leading-tight">
                    Sign In
                  </h1>
                  <p className="text-sm text-[#A89882] mt-1.5">
                    Choose your name and enter your password to access your draft.
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1.5 relative">
                    <label className="text-xs font-medium text-[#C8B8A2] block">
                      Member
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="w-full bg-[#0E0908] border border-[#3F301E] px-3.5 py-3 flex items-center justify-between text-left text-[#F5EDE0] text-sm rounded-[3px] hover:border-[#7A6034] focus:outline-none focus:border-[#C9A44C] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {selectedUser && (
                          <div className="w-6 h-6 rounded-full border border-[#594429] overflow-hidden shrink-0">
                            <AvatarDisplay user={selectedUser} />
                          </div>
                        )}
                        <span className={`truncate ${selectedUser ? 'text-[#F5EDE0] font-medium' : 'text-[#6E6050]'}`}>
                          {selectedUser ? selectedUser.username : 'Select your name'}
                        </span>
                      </div>
                      <ChevronDown
                        size={17}
                        className={`text-[#A89882] transition-transform shrink-0 ${
                          isDropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isDropdownOpen && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-[#1A130F] border border-[#4D3B23] shadow-2xl z-50 max-h-[240px] overflow-y-auto custom-scrollbar rounded-[3px]">
                        {poolMembers.map((member) => (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => {
                              setSelectedUser(member);
                              setIsDropdownOpen(false);
                              setLoginError('');
                            }}
                            className={`w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#261C15] transition-colors border-b border-[#2D2216] last:border-0 ${
                              member.isBanned ? 'opacity-50 cursor-not-allowed grayscale' : ''
                            }`}
                            disabled={member.isBanned}
                          >
                            <div className="w-7 h-7 rounded-full border border-[#594429] overflow-hidden shrink-0">
                              <AvatarDisplay user={member} className="w-full h-full object-cover" />
                            </div>
                            <div className="text-left flex-1 min-w-0">
                              <span
                                className={`text-sm font-medium truncate block ${
                                  member.isBanned ? 'text-[#E3757E] line-through' : 'text-[#F5EDE0]'
                                }`}
                              >
                                {member.username}
                              </span>
                            </div>
                            {member.isBanned && <Lock size={13} className="text-[#E3757E]" />}
                          </button>
                        ))}
                        {poolMembers.length === 0 && (
                          <div className="p-5 text-center text-[#A89882] text-xs">
                            No members yet — sign up below.
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-[#C8B8A2]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedUser(null);
                          setIsResetting(true);
                        }}
                        className="text-xs text-[#C9A44C] hover:text-[#E5C675] transition-colors"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        placeholder="Enter password"
                        value={loginPassword}
                        onChange={(e) => {
                          setLoginPassword(e.target.value);
                          setLoginError('');
                        }}
                        className={`w-full bg-[#0E0908] border ${
                          loginError ? 'border-[#A4303B]' : 'border-[#3F301E]'
                        } px-3.5 py-3 pr-11 text-sm text-[#F5EDE0] placeholder-[#6E6050] rounded-[3px] focus:outline-none focus:border-[#C9A44C] transition-colors`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A89882] hover:text-[#F5EDE0]"
                      >
                        {showLoginPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  {loginError && (
                    <div className="px-3 py-2.5 bg-[#7D1922]/25 border border-[#A4303B] text-[#F5D6D9] text-xs font-medium rounded-[3px]">
                      {loginError}
                    </div>
                  )}

                  <div className="pt-2 space-y-4">
                    <button
                      type="submit"
                      disabled={!selectedUser || !loginPassword}
                      className="w-full py-3 manor-gold-button font-semibold text-sm rounded-[3px] disabled:opacity-40"
                    >
                      Sign In
                    </button>

                    {!isRegistrationDisabled && (
                      <p className="text-center text-[#A89882] text-xs">
                        New to the pool?{' '}
                        <button
                          type="button"
                          onClick={openRegistration}
                          className="text-[#D8B45E] font-medium hover:underline underline-offset-4"
                        >
                          Create an account
                        </button>
                      </p>
                    )}
                  </div>
                </form>
              </div>
            )}

            {/* SIGN UP */}
            {isCreating && !isRegistrationDisabled && (
              <div className="flex-1 flex flex-col">
                <div className="mb-5">
                  <h1 className="text-3xl font-display font-bold text-[#F5EDE0] leading-tight">
                    Create Account
                  </h1>
                  <p className="text-sm text-[#A89882] mt-1">
                    Join the Season 5 pool to draft your team.
                  </p>
                </div>

                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#C8B8A2] block">
                      Name
                    </label>
                    <input
                      type="text"
                      placeholder="Your name or nickname"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      className="w-full bg-[#0E0908] border border-[#3F301E] px-3.5 py-2.5 text-sm text-[#F5EDE0] placeholder-[#6E6050] focus:outline-none focus:border-[#C9A44C] rounded-[3px]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#C8B8A2] block">
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#0E0908] border border-[#3F301E] px-3.5 py-2.5 text-sm text-[#F5EDE0] placeholder-[#6E6050] focus:outline-none focus:border-[#C9A44C] rounded-[3px]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#C8B8A2] block">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="At least 4 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-[#0E0908] border border-[#3F301E] px-3.5 py-2.5 pr-11 text-sm text-[#F5EDE0] placeholder-[#6E6050] focus:outline-none focus:border-[#C9A44C] rounded-[3px]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A89882] hover:text-[#F5EDE0]"
                      >
                        {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>
                  <PasswordStrengthIndicator password={newPassword} />

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#C8B8A2] block">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-[#0E0908] border border-[#3F301E] px-3.5 py-2.5 pr-11 text-sm text-[#F5EDE0] placeholder-[#6E6050] focus:outline-none focus:border-[#C9A44C] rounded-[3px]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A89882] hover:text-[#F5EDE0]"
                      >
                        {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <label className="text-xs font-medium text-[#C8B8A2] block">
                      Account Recovery Key
                    </label>
                    {!recoveryKey ? (
                      <button
                        type="button"
                        onClick={generateRecoveryKey}
                        className="w-full bg-[#1A130F] border border-[#5A4527] hover:border-[#C9A44C] px-3.5 py-2.5 text-[#E5C675] font-medium rounded-[3px] flex items-center justify-center gap-2 text-xs transition-colors"
                      >
                        <KeyRound size={15} /> Generate Recovery Key
                      </button>
                    ) : (
                      <div className="bg-[#0E0908] border border-[#6E562C] rounded-[3px] p-3 text-center">
                        <p className="text-[#F5EDE0] font-mono text-base font-semibold tracking-[0.14em]">
                          {recoveryKey}
                        </p>
                        <p className="text-xs text-[#B8A58C] mt-1">
                          Save this key to reset your password later.
                        </p>
                      </div>
                    )}
                  </div>

                  <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded-[2px] border border-[#5A4527] bg-[#0E0908] accent-[#C9A44C] cursor-pointer"
                    />
                    <span className="text-xs text-[#A89882] leading-relaxed">
                      I agree to the{' '}
                      <button
                        type="button"
                        onClick={() => setShowTerms(true)}
                        className="text-[#D8B45E] hover:underline"
                      >
                        Terms
                      </button>{' '}
                      and{' '}
                      <button
                        type="button"
                        onClick={() => setShowPrivacy(true)}
                        className="text-[#D8B45E] hover:underline"
                      >
                        Privacy Policy
                      </button>
                    </span>
                  </label>

                  {loginError && (
                    <div className="px-3 py-2.5 bg-[#7D1922]/25 border border-[#A4303B] text-[#F5D6D9] text-xs font-medium rounded-[3px]">
                      {loginError}
                    </div>
                  )}

                  <div className="pt-2 space-y-3">
                    <button
                      type="submit"
                      disabled={!customName || !email || !newPassword || !acceptTerms || isSubmitting}
                      className="w-full py-3 manor-gold-button font-semibold text-sm rounded-[3px] disabled:opacity-40 flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="animate-spin" size={16} />
                          Creating Account...
                        </>
                      ) : (
                        'Create Account'
                      )}
                    </button>

                    <p className="text-center text-[#A89882] text-xs">
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreating(false);
                          setIsResetting(false);
                          setIsAdminLogin(false);
                        }}
                        className="text-[#D8B45E] font-medium hover:underline underline-offset-4"
                      >
                        Sign in
                      </button>
                    </p>
                  </div>
                </form>
              </div>
            )}

            {/* RESET PASSWORD */}
            {isResetting && (
              <div className="flex-1 flex flex-col">
                <div className="mb-6">
                  <p className="text-xs font-medium text-[#C9A44C] mb-1">
                    Step {resetStep} of 3
                  </p>
                  <h1 className="text-3xl font-display font-bold text-[#F5EDE0] leading-tight">
                    Reset Password
                  </h1>
                </div>

                {resetStep === 1 && (
                  <form onSubmit={handleFindUser} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#C8B8A2] block">
                        Username or Email
                      </label>
                      <input
                        autoFocus
                        type="text"
                        placeholder="Enter username or email"
                        value={resetUsername}
                        onChange={(e) => {
                          setResetUsername(e.target.value);
                          setResetError('');
                        }}
                        className="w-full bg-[#0E0908] border border-[#3F301E] px-3.5 py-3 text-sm text-[#F5EDE0] placeholder-[#6E6050] focus:outline-none focus:border-[#C9A44C] rounded-[3px]"
                      />
                    </div>
                    {resetError && (
                      <p className="px-3 py-2.5 bg-[#7D1922]/25 border border-[#A4303B] text-[#F5D6D9] text-xs font-medium rounded-[3px]">
                        {resetError}
                      </p>
                    )}
                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isFindingUser}
                        className="w-full py-3 manor-gold-button font-semibold text-sm rounded-[3px] disabled:opacity-40"
                      >
                        {isFindingUser ? 'Searching...' : 'Find Account'}
                      </button>
                    </div>
                  </form>
                )}

                {resetStep === 2 && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-[#F5EDE0] font-medium">
                        Account: <span className="text-[#D8B45E]">{resetUser?.username}</span>
                      </p>
                      <p className="text-xs text-[#A89882] mt-1">
                        Choose how to verify your account:
                      </p>
                    </div>
                    <div className="space-y-2.5">
                      {resetUser?.email && (
                        <button
                          type="button"
                          onClick={() => setResetMethod('email')}
                          className={`w-full p-3.5 border rounded-[3px] transition-colors text-left ${
                            resetMethod === 'email'
                              ? 'bg-[#221912] border-[#C9A44C]'
                              : 'bg-[#0E0908] border-[#3F301E] hover:border-[#6E562C]'
                          }`}
                        >
                          <p className="text-[#F5EDE0] font-medium text-sm">
                            Registered Email
                          </p>
                          <p className="text-xs text-[#A89882] mt-0.5">
                            Confirm your registered email address
                          </p>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setResetMethod('security')}
                        className={`w-full p-3.5 border rounded-[3px] transition-colors text-left ${
                          resetMethod === 'security'
                            ? 'bg-[#221912] border-[#C9A44C]'
                            : 'bg-[#0E0908] border-[#3F301E] hover:border-[#6E562C]'
                        }`}
                      >
                        <p className="text-[#F5EDE0] font-medium text-sm">
                          Recovery Key
                        </p>
                        <p className="text-xs text-[#A89882] mt-0.5">
                          Enter the recovery key saved during sign up
                        </p>
                      </button>
                    </div>
                    <div className="pt-2 space-y-2">
                      <button
                        type="button"
                        onClick={() => {
                          setResetAnswer('');
                          setResetStep(3);
                        }}
                        className="w-full py-3 manor-gold-button font-semibold text-sm rounded-[3px]"
                      >
                        Continue
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetStep(1)}
                        className="w-full py-2 text-[#A89882] hover:text-[#F5EDE0] text-xs font-medium text-center"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}

                {resetStep === 3 && (
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#C8B8A2] block">
                        {resetMethod === 'email' ? 'Confirm Registered Email' : 'Recovery Key'}
                      </label>
                      <input
                        autoFocus
                        type={resetMethod === 'email' ? 'email' : 'text'}
                        placeholder={
                          resetMethod === 'email' ? 'you@example.com' : 'e.g. TR-A8X9-4F2B'
                        }
                        value={resetAnswer}
                        onChange={(e) => {
                          setResetAnswer(e.target.value);
                          setResetError('');
                        }}
                        className="w-full bg-[#0E0908] border border-[#3F301E] px-3.5 py-3 text-sm text-[#F5EDE0] placeholder-[#6E6050] focus:outline-none focus:border-[#C9A44C] rounded-[3px]"
                      />
                    </div>
                    {resetError && (
                      <p className="px-3 py-2.5 bg-[#7D1922]/25 border border-[#A4303B] text-[#F5D6D9] text-xs font-medium rounded-[3px]">
                        {resetError}
                      </p>
                    )}
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#C8B8A2] block">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showResetPassword ? 'text' : 'password'}
                          placeholder="At least 4 characters"
                          value={newResetPassword}
                          onChange={(e) => {
                            setNewResetPassword(e.target.value);
                            setResetError('');
                          }}
                          className="w-full bg-[#0E0908] border border-[#3F301E] px-3.5 py-3 pr-11 text-sm text-[#F5EDE0] placeholder-[#6E6050] focus:outline-none focus:border-[#C9A44C] rounded-[3px]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowResetPassword(!showResetPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A89882] hover:text-[#F5EDE0]"
                        >
                          {showResetPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                    </div>
                    <PasswordStrengthIndicator password={newResetPassword} />
                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full py-3 manor-gold-button font-semibold text-sm rounded-[3px]"
                      >
                        Update Password
                      </button>
                    </div>
                  </form>
                )}

                <button
                  onClick={() => resetState(false)}
                  className="mt-4 w-full py-2 text-[#A89882] hover:text-[#F5EDE0] font-medium text-xs flex items-center justify-center gap-1.5"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer links */}
        <div className="px-6 py-4 border-t border-[#2D2216] bg-[#120C09] flex items-center justify-center gap-5 relative z-20">
          <button
            onClick={() => setShowTerms(true)}
            className="text-xs font-medium text-[#9A8B78] hover:text-[#F5EDE0] transition-colors"
          >
            Terms
          </button>
          <button
            onClick={() => setShowPrivacy(true)}
            className="text-xs font-medium text-[#9A8B78] hover:text-[#F5EDE0] transition-colors"
          >
            Privacy
          </button>
          <button
            onClick={() => setIsAdminLogin(true)}
            className="text-xs font-medium text-[#9A8B78] hover:text-[#D8B45E] transition-colors"
          >
            Admin
          </button>
        </div>
      </motion.div>

      {/* Terms Modal */}
      {showTerms && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80">
          <div className="bg-[#150F0C] border border-[#453520] max-w-lg w-full max-h-[85vh] overflow-hidden flex flex-col rounded-[4px] shadow-2xl">
            <div className="px-6 py-4 bg-[#1A130F] border-b border-[#3D2E1D] flex justify-between items-center">
              <h3 className="text-[#F5EDE0] font-display font-bold text-xl">
                Terms of Service
              </h3>
              <button
                onClick={() => setShowTerms(false)}
                className="text-xs font-medium text-[#A89882] hover:text-[#F5EDE0]"
              >
                Close
              </button>
            </div>
            <div className="p-6 overflow-y-auto text-[#B8A58C] space-y-5 text-sm leading-relaxed">
              <div>
                <p className="font-semibold text-[#F5EDE0] text-sm mb-1">
                  1. Pool Rules
                </p>
                <p>
                  Each member drafts 1 female player and 1 male player from the Traitors USA Season 5 cast. Every player can only be picked by one member.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#F5EDE0] text-sm mb-1">
                  2. Fair Play
                </p>
                <p>
                  Use your own account and keep picks fair. The pool admin can unlock picks or remove accounts that break pool rules.
                </p>
              </div>
            </div>
            <div className="p-4 border-t border-[#3D2E1D] flex justify-end">
              <button
                onClick={() => setShowTerms(false)}
                className="px-5 py-2.5 manor-gold-button font-semibold text-xs rounded-[3px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Modal */}
      {showPrivacy && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80">
          <div className="bg-[#150F0C] border border-[#453520] max-w-lg w-full max-h-[85vh] overflow-hidden flex flex-col rounded-[4px] shadow-2xl">
            <div className="px-6 py-4 bg-[#1A130F] border-b border-[#3D2E1D] flex justify-between items-center">
              <h3 className="text-[#F5EDE0] font-display font-bold text-xl">
                Privacy Policy
              </h3>
              <button
                onClick={() => setShowPrivacy(false)}
                className="text-xs font-medium text-[#A89882] hover:text-[#F5EDE0]"
              >
                Close
              </button>
            </div>
            <div className="p-6 overflow-y-auto text-[#B8A58C] space-y-5 text-sm leading-relaxed">
              <div>
                <p className="font-semibold text-[#F5EDE0] text-sm mb-1">
                  1. Account Info
                </p>
                <p>
                  We store your username, email, password, recovery key, and your drafted Female and Male member picks so the pool knows which players are taken.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#F5EDE0] text-sm mb-1">
                  2. Usage
                </p>
                <p>
                  Your information is only used to run this Traitors USA Season 5 draft pool and is not shared with outside parties.
                </p>
              </div>
            </div>
            <div className="p-4 border-t border-[#3D2E1D] flex justify-end">
              <button
                onClick={() => setShowPrivacy(false)}
                className="px-5 py-2.5 manor-gold-button font-semibold text-xs rounded-[3px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
