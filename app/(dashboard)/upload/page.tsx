'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { createActivity } from '@/lib/firebase/firestore';
import { parseGPX, encodePolyline } from '@/lib/gpx/parser';
import { formatDistance, formatDuration, formatPace } from '@/lib/utils';
import { Timestamp } from 'firebase/firestore';
import { 
  Upload, 
  FileText, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  ArrowLeft,
  Activity as ActivityIcon,
  Map as MapIcon,
  Zap
} from 'lucide-react';
import MapView from '@/components/maps/MapView';

export default function UploadPage() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parsedData, setParsedData] = useState<any>(null);
  const [error, setError] = useState('');
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [activityType, setActivityType] = useState<'run' | 'ride' | 'hike'>('run');
  const [isSaving, setIsSaving] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith('.gpx')) {
      setError('Only .gpx files are supported for now.');
      return;
    }

    setFile(selectedFile);
    setError('');
    setParsing(true);

    try {
      const content = await selectedFile.text();
      const parsed = parseGPX(content);
      setParsedData(parsed);
      setTitle(selectedFile.name.replace(/\.gpx$/i, ''));
    } catch (err: any) {
      console.error('GPX Parse Error:', err);
      setError(err.message || 'Failed to parse GPX file.');
      setFile(null);
    } finally {
      setParsing(false);
    }
  };

  const handleSave = async () => {
    if (!user || !profile || !parsedData) return;

    setIsSaving(true);
    try {
      const polyline = encodePolyline(parsedData.trackPoints.map((p: any) => ({ lat: p.lat, lng: p.lng })));

      await createActivity({
        userId: user.uid,
        athleteName: profile.displayName,
        athletePhoto: profile.photoURL,
        type: activityType,
        title: title || 'New Activity',
        description,
        startTime: Timestamp.fromDate(new Date(parsedData.startTime || Date.now())),
        duration: Math.round(parsedData.totalDuration),
        distance: Math.round(parsedData.totalDistance),
        elevationGain: Math.round(parsedData.elevationGain),
        elevationLoss: Math.round(parsedData.elevationLoss),
        avgPace: parsedData.avgPace,
        polyline,
        startLatLng: parsedData.startLatLng,
        endLatLng: parsedData.endLatLng,
        splits: parsedData.splits,
        bestEfforts: parsedData.bestEfforts,
        kudosCount: 0,
        commentCount: 0,
        isManual: false,
      });

      router.push('/feed');
    } catch (err: any) {
      console.error('Save failed:', err);
      setError(err.message || 'Failed to save activity.');
      setIsSaving(false);
    }
  };

  const reset = () => {
    setFile(null);
    setParsedData(null);
    setError('');
    setTitle('');
    setDescription('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link 
          href="/feed" 
          className="p-2 rounded-lg text-[#888888] hover:text-[#F5F5F5] hover:bg-[#1A1A1A] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Upload Activity</h1>
      </div>

      {!file ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="card text-center py-20 border-dashed border-2 border-[#2C2C2C] bg-transparent hover:border-[#FF4D00]/50 hover:bg-[#FF4D00]/5 transition-all cursor-pointer group"
        >
          <div className="w-20 h-20 bg-[#1A1A1A] rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
            <Upload className="w-10 h-10 text-[#FF4D00]" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#F5F5F5] mb-2">
            Choose GPX file
          </h2>
          <p className="text-[#888888] text-sm mb-8">
            or drag and drop your activity file here
          </p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".gpx" 
            className="hidden" 
          />
          <button className="btn-primary py-3 px-8 text-sm">
            Select File
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
          {/* Parsing State */}
          {parsing ? (
            <div className="card text-center py-12">
              <Loader2 className="w-10 h-10 text-[#FF4D00] animate-spin mx-auto mb-4" />
              <p className="text-[#F5F5F5] font-medium">Processing activity data...</p>
            </div>
          ) : parsedData ? (
            <>
              {/* File Info */}
              <div className="card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#FF4D00]/10 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-[#00CC6A]" />
                  </div>
                  <div>
                    <h3 className="text-[#F5F5F5] font-semibold">{file.name}</h3>
                    <p className="text-[#888888] text-xs">{(file.size / 1024).toFixed(1)} KB · Ready to save</p>
                  </div>
                </div>
                <button 
                  onClick={reset}
                  className="p-2 text-[#888888] hover:text-red-400 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Form */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#888888] uppercase tracking-wider">Title</label>
                    <input 
                      type="text" 
                      value={title} 
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Morning Run"
                      className="input w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#888888] uppercase tracking-wider">Activity Type</label>
                    <div className="flex gap-2">
                      {(['run', 'ride', 'hike'] as const).map((t) => (
                        <button
                          key={t}
                          onClick={() => setActivityType(t)}
                          className={`flex-1 py-2 rounded-lg text-sm font-medium border capitalize transition-all ${
                            activityType === t 
                              ? 'bg-[#FF4D00]/10 text-[#FF4D00] border-[#FF4D00]/30' 
                              : 'bg-[#1A1A1A] text-[#888888] border-[#2C2C2C] hover:text-[#F5F5F5]'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#888888] uppercase tracking-wider">Description</label>
                    <textarea 
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="How did it feel?"
                      rows={4}
                      className="input w-full resize-none"
                    />
                  </div>
                </div>

                {/* Stats & Preview */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="card text-center py-4 bg-[#1A1A1A]">
                      <Zap className="w-5 h-5 text-[#FF4D00] mx-auto mb-2" />
                      <p className="text-[#888888] text-[10px] uppercase">Distance</p>
                      <p className="font-mono text-xl font-bold text-[#F5F5F5]">
                        {formatDistance(parsedData.totalDistance)}
                      </p>
                    </div>
                    <div className="card text-center py-4 bg-[#1A1A1A]">
                      <ArrowLeft className="w-5 h-5 text-blue-400 mx-auto mb-2 rotate-180" />
                      <p className="text-[#888888] text-[10px] uppercase">Time</p>
                      <p className="font-mono text-xl font-bold text-[#F5F5F5]">
                        {formatDuration(parsedData.totalDuration)}
                      </p>
                    </div>
                  </div>

                  {parsedData.trackPoints.length > 0 && (
                    <div className="rounded-xl overflow-hidden border border-[#2C2C2C] h-[200px]">
                      <MapView 
                        polyline={encodePolyline(parsedData.trackPoints.map((p: any) => ({ lat: p.lat, lng: p.lng })))}
                        height="200px"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Action */}
              <div className="flex items-center gap-4 pt-4 border-t border-[#2C2C2C]">
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="btn-primary flex-1 py-4 text-base font-bold shadow-xl shadow-[#FF4D00]/20"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Saving Activity...
                    </>
                  ) : (
                    'Save Activity'
                  )}
                </button>
              </div>
            </>
          ) : null}

          {error && (
            <div className="card border-red-500/30 bg-red-500/5 flex items-start gap-3 p-4">
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
              <div>
                <h3 className="text-red-500 font-semibold mb-1">Error</h3>
                <p className="text-red-400/80 text-sm">{error}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
