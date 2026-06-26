
export type Gesture = 'single_tap' | 'double_tap' | 'triple_tap' | 'long_press';
export type Action = 'play_pause' | 'next_track' | 'prev_track' | 'volume_up' | 'volume_down' | 'voice_assistant' | 'anc_toggle' | 'none';

export interface ButtonMapping {
  left: Record<Gesture, Action>;
  right: Record<Gesture, Action>;
}

export interface DeviceStatus {
  name: string;
  connected: boolean;
  batteryLeft: number;
  batteryRight: number;
  batteryCase: number;
  firmware: string;
}

export const ACTIONS: { value: Action; label: string }[] = [
  { value: 'play_pause', label: 'Play / Pause' },
  { value: 'next_track', label: 'Next Track' },
  { value: 'prev_track', label: 'Previous Track' },
  { value: 'volume_up', label: 'Volume Up' },
  { value: 'volume_down', label: 'Volume Down' },
  { value: 'voice_assistant', label: 'Voice Assistant' },
  { value: 'anc_toggle', label: 'ANC Toggle' },
  { value: 'none', label: 'No Action' },
];
