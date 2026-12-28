import React, { useState } from 'react';
import { Bell, LogIn, LogOut, Save } from 'lucide-react';
import { UserProfile } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  profile: UserProfile;
  userEmail?: string | null;
  isSignedIn: boolean;
  onSaveProfile: (updates: Partial<UserProfile>) => Promise<void>;
  onSignIn: () => void;
  onSignOut: () => void;
  onEnableNotifications: () => void;
  onTestPush: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  userEmail,
  isSignedIn,
  onSaveProfile,
  onSignIn,
  onSignOut,
  onEnableNotifications,
  onTestPush,
}) => {
  const [studentName, setStudentName] = useState(profile.studentName);
  const [dailyTarget, setDailyTarget] = useState(profile.dailyTarget);
  const [voiceSpeed, setVoiceSpeed] = useState(profile.voiceSpeed);
  const [reminderTime, setReminderTime] = useState(profile.reminderTime);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveProfile({
        studentName: studentName.trim() || 'Sachee',
        dailyTarget: Math.min(100, Math.max(5, Number(dailyTarget) || 15)),
        voiceSpeed: Number(voiceSpeed) || 1.0,
        reminderTime,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="hs-profile space-y-6 pb-8 max-w-2xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Study Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Customize Sachee’s daily question target, Sri Lankan voice speed, and phone notifications.
        </p>
      </div>

      {/* Account Card */}
      <div className="hs-profile-card bg-white rounded-3xl border border-slate-200/90 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Cloud Sync (Firebase)</p>
          <h2 className="mt-1 text-base font-bold text-slate-900">
            {isSignedIn ? userEmail || 'Signed in with Google' : 'Guest Preview Mode'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isSignedIn
              ? 'All progress, weak topics, and uploaded textbook lessons sync automatically.'
              : 'Sign in with Google to save Sachee’s progress safely across phone and laptop.'}
          </p>
        </div>

        {isSignedIn ? (
          <button
            onClick={onSignOut}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        ) : (
          <button
            onClick={onSignIn}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 rounded-xl bg-[#E9843E] text-white text-sm font-semibold hover:bg-[#D97532] cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign in with Google</span>
          </button>
        )}
      </div>

      {/* Target & Voice Settings */}
      <div className="hs-profile-card bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
        <label className="block">
          <span className="text-xs font-semibold text-slate-600">Student Name</span>
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            maxLength={80}
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900"
          />
        </label>

        <label className="block">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Daily Question Target</span>
            <span className="font-mono tabular-nums text-[#1D4ED8]">{dailyTarget} questions / day</span>
          </div>
          <input
            type="range"
            min={5}
            max={50}
            step={5}
            value={dailyTarget}
            onChange={(e) => setDailyTarget(Number(e.target.value))}
            className="mt-2 w-full accent-[#1D4ED8]"
          />
        </label>

        <div>
          <span className="text-xs font-semibold text-slate-600">Sinhala + English Voice Speed</span>
          <div className="mt-2 flex items-center gap-2">
            {[
              { val: 0.85, label: 'Slow (0.85x)' },
              { val: 1.0, label: 'Normal (1.0x)' },
              { val: 1.15, label: 'Fast (1.15x)' },
            ].map((item) => (
              <button
                key={item.val}
                onClick={() => setVoiceSpeed(item.val)}
                className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  voiceSpeed === item.val
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="text-xs font-semibold text-slate-600">Daily Study Reminder Time</span>
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="mt-1.5 min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-mono tabular-nums text-slate-900"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-xl bg-[#E9843E] text-white text-sm font-semibold hover:bg-[#D97532] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      {/* Push Notifications & PWA Install */}
      <div className="hs-profile-card bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Phone App & Push Notifications</h2>
        <p className="text-xs text-slate-600">
          Install Hello Sachee on your phone’s home screen and enable notifications so Sachee gets a daily reminder at {reminderTime}.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onEnableNotifications}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span>{profile.notificationsEnabled ? 'Notifications Enabled' : 'Enable Push Notifications'}</span>
          </button>
          <button
            onClick={onTestPush}
            className="min-h-[44px] px-4 rounded-xl border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
          >
            Send Test Notification
          </button>
          <PWAInstallButton />
        </div>
      </div>
    </div>
  );
};
