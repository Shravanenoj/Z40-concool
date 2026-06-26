import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Volume2, 
  Settings, 
  BatteryFull, 
  BatteryMedium, 
  BatteryLow,
  Mic2,
  Zap,
  ShieldCheck,
  Cpu,
  Home,
  Sliders,
  User,
  Bluetooth,
  Activity,
  Waves,
  Ear,
  Wind,
  ChevronRight
} from 'lucide-react';
import { Gesture, Action, ButtonMapping, DeviceStatus, ACTIONS } from './types';

const GESTURES: { value: Gesture; label: string }[] = [
  { value: 'single_tap', label: 'Single Tap' },
  { value: 'double_tap', label: 'Double Tap' },
  { value: 'triple_tap', label: 'Triple Tap' },
  { value: 'long_press', label: 'Long Press' },
];

const MODES = [
  { id: 'anc', label: 'ANC', icon: ShieldCheck, color: 'text-orange-500' },
  { id: 'transparency', label: 'Transparency', icon: Wind, color: 'text-cyan-400' },
  { id: 'normal', label: 'Normal', icon: Waves, color: 'text-white/60' },
];

const EQ_PRESETS = [
  { id: 'boom', label: 'Boom Bass', icon: Activity },
  { id: 'vocal', label: 'Vocal', icon: Mic2 },
  { id: 'balanced', label: 'Balanced', icon: Waves },
  { id: 'rock', label: 'Rock', icon: Zap },
];

const STARTUP_NOISES = [
  { id: 'classic', label: 'Classic Boult', description: 'The original signature sound' },
  { id: 'synth', label: 'Future Synth', description: 'Modern electronic startup' },
  { id: 'minimal', label: 'Minimal', description: 'A subtle, clean chime' },
];

const SYSTEM_VOICES = [
  { id: 'default', label: 'Default Female', description: 'Clear and professional' },
  { id: 'deep', label: 'Deep Male', description: 'Resonant and authoritative' },
  { id: 'robot', label: 'Cybernetic', description: 'Futuristic robotic voice' },
  { id: 'cheerful', label: 'Cheerful', description: 'Bright and energetic' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'eq' | 'profile'>('home');
  const [activeMode, setActiveMode] = useState('normal');
  const [activeEq, setActiveEq] = useState('balanced');
  const [startupNoise, setStartupNoise] = useState('classic');
  const [systemVoice, setSystemVoice] = useState('default');
  const [volume, setVolume] = useState(70);
  const [activeSide, setActiveSide] = useState<'left' | 'right'>('left');

  const playStartupSound = (id: string) => {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(volume / 200, now + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1);

    if (id === 'classic') {
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(440, now);
      oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.2);
    } else if (id === 'synth') {
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(220, now);
      oscillator.frequency.linearRampToValueAtTime(440, now + 0.5);
    } else {
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(880, now);
      oscillator.frequency.exponentialRampToValueAtTime(440, now + 0.1);
    }

    oscillator.start(now);
    oscillator.stop(now + 1);
  };

  const playVoiceFeedback = (id: string) => {
    const utterance = new SpeechSynthesisUtterance("Ready to connect");
    const voices = window.speechSynthesis.getVoices();
    
    if (id === 'deep') {
      utterance.pitch = 0.5;
      utterance.rate = 0.8;
    } else if (id === 'robot') {
      utterance.pitch = 2;
      utterance.rate = 1.2;
    } else if (id === 'cheerful') {
      utterance.pitch = 1.5;
      utterance.rate = 1.1;
    } else {
      utterance.pitch = 1;
      utterance.rate = 1;
    }

    window.speechSynthesis.speak(utterance);
  };

  const [mapping, setMapping] = useState<ButtonMapping>({
    left: {
      single_tap: 'play_pause',
      double_tap: 'prev_track',
      triple_tap: 'volume_down',
      long_press: 'anc_toggle',
    },
    right: {
      single_tap: 'play_pause',
      double_tap: 'next_track',
      triple_tap: 'volume_up',
      long_press: 'voice_assistant',
    }
  });

  const [status] = useState<DeviceStatus>({
    name: "BOULT Z40",
    connected: true,
    batteryLeft: 100,
    batteryRight: 100,
    batteryCase: 100,
    firmware: "v4.2.0"
  });

  const handleMappingChange = (gesture: Gesture, action: Action) => {
    setMapping(prev => ({
      ...prev,
      [activeSide]: {
        ...prev[activeSide],
        [gesture]: action
      }
    }));
  };

  const BatteryIcon = ({ level }: { level: number }) => {
    if (level > 80) return <BatteryFull size={12} className="text-emerald-500" />;
    if (level > 40) return <BatteryMedium size={12} className="text-yellow-500" />;
    return <BatteryLow size={12} className="text-red-500" />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-black text-white font-sans max-w-md mx-auto relative pb-24">
      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center font-black text-black italic text-xl">
            B
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">{status.name}</h1>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 active-glow" />
              <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Connected</span>
            </div>
          </div>
        </div>
        <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
          <Settings size={18} className="text-white/60" />
        </button>
      </header>

      <main className="flex-1 px-6 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col gap-8"
            >
              {/* Product Visual */}
              <div className="relative py-8 flex justify-center items-center">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-64 h-64 rounded-full border border-white/5 animate-spin-slow" />
                  <div className="absolute w-48 h-48 rounded-full border border-white/10" />
                </div>
                
                <div className="flex gap-16 relative z-10">
                  {/* Left Bud */}
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-36 bg-[#111] rounded-t-[30px] rounded-b-[15px] border border-white/10 flex flex-col items-center relative overflow-hidden boult-shadow">
                      <div className="w-16 h-16 bg-gradient-to-b from-white/5 to-transparent rounded-full mt-1 flex items-center justify-center">
                        <Zap size={20} className="text-orange-500" />
                      </div>
                      <div className="w-4 h-20 bg-gradient-to-b from-white/10 to-transparent rounded-full mt-2" />
                      <span className="absolute bottom-3 text-[10px] font-bold text-white/20">L</span>
                    </div>
                    <div className="flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded-full">
                      <BatteryIcon level={status.batteryLeft} />
                      <span className="text-[10px] font-bold">{status.batteryLeft}%</span>
                    </div>
                  </div>

                  {/* Right Bud */}
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-36 bg-[#111] rounded-t-[30px] rounded-b-[15px] border border-white/10 flex flex-col items-center relative overflow-hidden boult-shadow">
                      <div className="w-16 h-16 bg-gradient-to-b from-white/5 to-transparent rounded-full mt-1 flex items-center justify-center">
                        <Zap size={20} className="text-orange-500" />
                      </div>
                      <div className="w-4 h-20 bg-gradient-to-b from-white/10 to-transparent rounded-full mt-2" />
                      <span className="absolute bottom-3 text-[10px] font-bold text-white/20">R</span>
                    </div>
                    <div className="flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded-full">
                      <BatteryIcon level={status.batteryRight} />
                      <span className="text-[10px] font-bold">{status.batteryRight}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mode Selector */}
              <div className="grid grid-cols-3 gap-3">
                {MODES.map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setActiveMode(mode.id)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-3xl border transition-all ${
                      activeMode === mode.id 
                        ? 'bg-orange-500/10 border-orange-500/50' 
                        : 'bg-white/5 border-white/5'
                    }`}
                  >
                    <mode.icon size={20} className={activeMode === mode.id ? 'text-orange-500' : 'text-white/40'} />
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${activeMode === mode.id ? 'text-white' : 'text-white/40'}`}>
                      {mode.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Quick Toggles */}
              <div className="grid grid-cols-2 gap-3">
                <button className="bg-[#111] border border-white/5 rounded-3xl p-4 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center">
                      <Cpu size={16} className="text-orange-500" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest">Gaming Mode</span>
                  </div>
                  <div className="w-8 h-4 bg-white/10 rounded-full relative">
                    <div className="absolute right-1 top-1 w-2 h-2 bg-orange-500 rounded-full" />
                  </div>
                </button>
                <button className="bg-[#111] border border-white/5 rounded-3xl p-4 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center">
                      <Bluetooth size={16} className="text-cyan-400" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest">Find Buds</span>
                  </div>
                  <ChevronRight size={14} className="text-white/20" />
                </button>
              </div>

              {/* Volume Slider */}
              <div className="bg-[#111] rounded-3xl p-6 border border-white/5">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Master Volume</span>
                  <span className="text-lg font-bold text-orange-500">{volume}%</span>
                </div>
                <div className="relative h-1.5 bg-white/5 rounded-full">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${volume}%` }}
                    className="absolute inset-y-0 left-0 bg-orange-500 rounded-full boult-shadow"
                  />
                  <input 
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => setVolume(parseInt(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              {/* Controls Mapping Preview */}
              <div className="bg-[#111] rounded-3xl p-6 border border-white/5 mb-4">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Touch Controls</span>
                  <div className="flex bg-black p-1 rounded-xl border border-white/10">
                    <button 
                      onClick={() => setActiveSide('left')}
                      className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${activeSide === 'left' ? 'bg-orange-500 text-black' : 'text-white/40'}`}
                    >
                      LEFT
                    </button>
                    <button 
                      onClick={() => setActiveSide('right')}
                      className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${activeSide === 'right' ? 'bg-orange-500 text-black' : 'text-white/40'}`}
                    >
                      RIGHT
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  {GESTURES.map((gesture) => (
                    <div key={gesture.value} className="flex items-center justify-between">
                      <span className="text-xs text-white/60">{gesture.label}</span>
                      <select 
                        value={mapping[activeSide][gesture.value]}
                        onChange={(e) => handleMappingChange(gesture.value, e.target.value as Action)}
                        className="bg-transparent text-xs font-bold text-orange-500 outline-none text-right"
                      >
                        {ACTIONS.map(action => (
                          <option key={action.value} value={action.value} className="bg-[#111] text-white">
                            {action.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'eq' && (
            <motion.div 
              key="eq"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col gap-6"
            >
              <div className="text-center py-4">
                <h2 className="text-2xl font-bold italic">Equalizer</h2>
                <p className="text-xs text-white/40 uppercase tracking-widest mt-1">Select your sound signature</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {EQ_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setActiveEq(preset.id)}
                    className={`flex flex-col items-center gap-4 p-8 rounded-[40px] border transition-all ${
                      activeEq === preset.id 
                        ? 'bg-orange-500 border-orange-500 boult-shadow' 
                        : 'bg-[#111] border-white/5'
                    }`}
                  >
                    <preset.icon size={32} className={activeEq === preset.id ? 'text-black' : 'text-orange-500'} />
                    <span className={`text-xs font-black uppercase tracking-tighter ${activeEq === preset.id ? 'text-black' : 'text-white'}`}>
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>

              <div className="bg-[#111] rounded-3xl p-8 border border-white/5 mt-4">
                <div className="flex justify-between items-end h-32 gap-2">
                  {[40, 60, 80, 50, 70, 90, 60, 40].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2">
                      <div 
                        className={`w-full rounded-full transition-all duration-500 ${activeEq === 'boom' ? 'bg-orange-500' : 'bg-white/10'}`} 
                        style={{ height: `${h}%` }} 
                      />
                      <span className="text-[8px] text-white/20 font-mono">{i+1}k</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col gap-8"
            >
              <div className="text-center py-4">
                <div className="w-20 h-20 rounded-full bg-orange-500 mx-auto flex items-center justify-center mb-4 boult-shadow">
                  <User size={40} className="text-black" />
                </div>
                <h2 className="text-xl font-bold">User Profile</h2>
                <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">Manage your device settings</p>
              </div>

              {/* Startup Noise Selection */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 px-2">
                  <Waves size={16} className="text-orange-500" />
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Startup Noise</span>
                </div>
                <div className="grid gap-2">
                  {STARTUP_NOISES.map((noise) => (
                    <button
                      key={noise.id}
                      onClick={() => {
                        setStartupNoise(noise.id);
                        playStartupSound(noise.id);
                      }}
                      className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                        startupNoise === noise.id 
                          ? 'bg-orange-500/10 border-orange-500/50' 
                          : 'bg-[#111] border-white/5'
                      }`}
                    >
                      <div className="flex flex-col items-start">
                        <span className={`text-xs font-bold ${startupNoise === noise.id ? 'text-white' : 'text-white/60'}`}>
                          {noise.label}
                        </span>
                        <span className="text-[9px] text-white/30">{noise.description}</span>
                      </div>
                      {startupNoise === noise.id && (
                        <div className="w-4 h-4 rounded-full bg-orange-500 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-black" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* System Voice Selection */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 px-2">
                  <Mic2 size={16} className="text-cyan-400" />
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">System Voice</span>
                </div>
                <div className="grid gap-2">
                  {SYSTEM_VOICES.map((voice) => (
                    <button
                      key={voice.id}
                      onClick={() => {
                        setSystemVoice(voice.id);
                        playVoiceFeedback(voice.id);
                      }}
                      className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                        systemVoice === voice.id 
                          ? 'bg-cyan-500/10 border-cyan-500/50' 
                          : 'bg-[#111] border-white/5'
                      }`}
                    >
                      <div className="flex flex-col items-start">
                        <span className={`text-xs font-bold ${systemVoice === voice.id ? 'text-white' : 'text-white/60'}`}>
                          {voice.label}
                        </span>
                        <span className="text-[9px] text-white/30">{voice.description}</span>
                      </div>
                      {systemVoice === voice.id && (
                        <div className="w-4 h-4 rounded-full bg-cyan-400 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-black" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Device Info */}
              <div className="bg-[#111] rounded-3xl p-6 border border-white/5 mb-8">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Device Info</span>
                  <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest">Update Available</span>
                </div>
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-white/40">Firmware Version</span>
                    <span className="font-mono">{status.firmware}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-white/40">Serial Number</span>
                    <span className="font-mono">BLT-AMP-2024-X1</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-black/80 backdrop-blur-xl border-t border-white/10 px-8 py-4 flex justify-between items-center z-50">
        <button 
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-orange-500' : 'text-white/40'}`}
        >
          <Home size={24} />
          <span className="text-[9px] font-bold uppercase">Home</span>
        </button>
        <button 
          onClick={() => setActiveTab('eq')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'eq' ? 'text-orange-500' : 'text-white/40'}`}
        >
          <Sliders size={24} />
          <span className="text-[9px] font-bold uppercase">Equalizer</span>
        </button>
        <button 
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'profile' ? 'text-orange-500' : 'text-white/40'}`}
        >
          <User size={24} />
          <span className="text-[9px] font-bold uppercase">Profile</span>
        </button>
      </nav>
    </div>
  );
}
