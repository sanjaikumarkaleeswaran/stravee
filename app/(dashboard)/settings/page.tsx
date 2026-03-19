'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { updateUserProfile } from '@/lib/firebase/firestore';
import { uploadAvatar } from '@/lib/firebase/storage';
import type { PrivacySetting, SportType } from '@/types';
import {
  Save,
  Camera,
  MapPin,
  Shield,
  Dumbbell,
  CheckCircle,
} from 'lucide-react';

const sportOptions: SportType[] = ['running', 'cycling', 'hiking', 'swimming', 'triathlon'];
const privacyOptions: { value: PrivacySetting; label: string; desc: string }[] = [
  { value: 'public', label: 'Public', desc: 'Anyone can see your activities' },
  { value: 'followers', label: 'Followers Only', desc: 'Only followers can see your activities' },
  { value: 'private', label: 'Private', desc: 'Only you can see your activities' },
];

export default function SettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [sports, setSports] = useState<SportType[]>([]);
  const [privacy, setPrivacy] = useState<PrivacySetting>('public');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setBio(profile.bio || '');
      setLocation(profile.location || '');
      setSports(profile.sports || []);
      setPrivacy(profile.privacySetting || 'public');
      setAvatarPreview(profile.photoURL || '');
    }
  }, [profile]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const toggleSport = (sport: SportType) => {
    setSports((prev) =>
      prev.includes(sport) ? prev.filter((s) => s !== sport) : [...prev, sport]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaved(false);

    try {
      let photoURL = profile?.photoURL || '';

      if (avatarFile) {
        photoURL = await uploadAvatar(user.uid, avatarFile);
      }

      await updateUserProfile(user.uid, {
        displayName,
        bio,
        location,
        sports,
        privacySetting: privacy,
        photoURL,
      });

      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      console.error('Failed to save settings:', err);
      if (err.message?.includes('offline') || err.code === 'unavailable') {
        alert("Firestore connection failed. Your browser or ad-blocker might be blocking Google services.");
      } else {
        alert("Failed to save changes. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Settings</h1>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Avatar */}
        <div className="card">
          <h2 className="font-display text-lg font-bold text-[#F5F5F5] mb-4 flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#FF4D00]" />
            Profile Photo
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-full overflow-hidden bg-[#2C2C2C] flex-shrink-0 ring-2 ring-[#2C2C2C]">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold text-[#888888] flex items-center justify-center w-full h-full">
                  {displayName[0]?.toUpperCase() || '?'}
                </span>
              )}
            </div>
            <label className="btn-secondary py-2 px-4 text-sm cursor-pointer">
              Change Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
                aria-label="Upload profile photo"
              />
            </label>
          </div>
        </div>

        {/* Basic Info */}
        <div className="card">
          <h2 className="font-display text-lg font-bold text-[#F5F5F5] mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#FF4D00]" />
            Profile Info
          </h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="settings-name" className="block text-sm text-[#888888] mb-1.5">
                Display Name
              </label>
              <input
                id="settings-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="input"
                required
                aria-label="Display name"
              />
            </div>
            <div>
              <label htmlFor="settings-bio" className="block text-sm text-[#888888] mb-1.5">
                Bio
              </label>
              <textarea
                id="settings-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="input min-h-[80px] resize-none"
                placeholder="Tell us about yourself..."
                maxLength={300}
                aria-label="Bio"
              />
              <p className="text-xs text-[#888888] mt-1">{bio.length}/300</p>
            </div>
            <div>
              <label htmlFor="settings-location" className="block text-sm text-[#888888] mb-1.5">
                Location
              </label>
              <input
                id="settings-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="input"
                placeholder="San Francisco, CA"
                aria-label="Location"
              />
            </div>
          </div>
        </div>

        {/* Sports */}
        <div className="card">
          <h2 className="font-display text-lg font-bold text-[#F5F5F5] mb-4 flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-[#FF4D00]" />
            Sports
          </h2>
          <div className="flex flex-wrap gap-2">
            {sportOptions.map((sport) => (
              <button
                key={sport}
                type="button"
                onClick={() => toggleSport(sport)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                  sports.includes(sport)
                    ? 'bg-[#FF4D00] text-white'
                    : 'bg-[#242424] text-[#888888] hover:text-[#F5F5F5] border border-[#2C2C2C]'
                }`}
                aria-label={`Toggle ${sport}`}
                aria-pressed={sports.includes(sport)}
              >
                {sport}
              </button>
            ))}
          </div>
        </div>

        {/* Privacy */}
        <div className="card">
          <h2 className="font-display text-lg font-bold text-[#F5F5F5] mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#FF4D00]" />
            Privacy
          </h2>
          <div className="space-y-3">
            {privacyOptions.map((option) => (
              <label
                key={option.value}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors border ${
                  privacy === option.value
                    ? 'border-[#FF4D00] bg-[#FF4D00]/5'
                    : 'border-[#2C2C2C] hover:border-[#888888]'
                }`}
              >
                <input
                  type="radio"
                  name="privacy"
                  value={option.value}
                  checked={privacy === option.value}
                  onChange={() => setPrivacy(option.value)}
                  className="sr-only"
                />
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    privacy === option.value ? 'border-[#FF4D00]' : 'border-[#888888]'
                  }`}
                >
                  {privacy === option.value && (
                    <div className="w-2 h-2 rounded-full bg-[#FF4D00]" />
                  )}
                </div>
                <div>
                  <p className="text-[#F5F5F5] text-sm font-medium">{option.label}</p>
                  <p className="text-[#888888] text-xs">{option.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Save Button */}
        <button
          type="submit"
          disabled={saving}
          className="btn-primary w-full py-3 text-sm"
          id="save-settings-btn"
        >
          {saving ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving...
            </span>
          ) : saved ? (
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Saved!
            </span>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </button>
      </form>
    </div>
  );
}
