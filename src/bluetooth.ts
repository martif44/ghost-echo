import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export type BluetoothPhase =
  | 'idle' | 'preparing' | 'hosting' | 'scanning' | 'ready' | 'pairing' | 'connecting' | 'connected';

export interface Device {
  address: string;
  name: string;
}

export interface ConnectionState {
  phase: BluetoothPhase;
  devices: Device[];
  sessionId: number;
  localName?: string;
  peerName?: string;
  error?: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type ChatPayload =
  | { type: 'text'; text: string }
  | ({ type: 'location'; locality?: string } & Coordinates);

interface ConversationEvent {
  sessionId: number;
  message: ChatPayload;
}

export const MAX_MESSAGE_LENGTH = 1000;

interface BluetoothChatPlugin {
  getState(): Promise<ConnectionState>;
  start(options: { mode: 'host' | 'search' }): Promise<void>;
  connect(options: { address: string }): Promise<void>;
  stop(): Promise<void>;
  send(options: { message: ChatPayload }): Promise<{ sessionId: number }>;
  addListener(event: 'state', listener: (state: ConnectionState) => void): Promise<PluginListenerHandle>;
  addListener(event: 'message', listener: (message: ConversationEvent) => void): Promise<PluginListenerHandle>;
}

export const BluetoothChat = registerPlugin<BluetoothChatPlugin>('BluetoothChat');
