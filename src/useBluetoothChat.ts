import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { Haptics } from '@capacitor/haptics';
import { useEffect, useState } from 'react';
import { BluetoothChat, type ChatPayload, type ConnectionState } from './bluetooth';

interface Message {
  payload: ChatPayload;
  direction: 'sent' | 'received';
  timestamp: number;
}

const initialState: ConnectionState = { phase: 'idle', devices: [], sessionId: 0 };

function describeError(error: unknown) {
  return error instanceof Error ? error.message : 'L’operació no s’ha pogut completar.';
}

export function useBluetoothChat() {
  const native = Capacitor.getPlatform() === 'android';
  const [{ connection, messages }, setChat] = useState({
    connection: initialState,
    messages: [] as Message[],
  });
  const [available, setAvailable] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!native) return;

    let active = true;
    let activeSession: number | null = null;
    const listeners: PluginListenerHandle[] = [];

    const updateConnection = (state: ConnectionState) => {
      activeSession = state.phase === 'connected' ? state.sessionId : null;
      setChat((previous) => ({
        connection: state,
        messages: previous.connection.sessionId === state.sessionId ? previous.messages : [],
      }));
    };

    async function subscribe() {
      const stateListener = await BluetoothChat.addListener('state', updateConnection);
      if (!active) return void stateListener.remove();
      listeners.push(stateListener);

      const messageListener = await BluetoothChat.addListener('message', ({ sessionId, message }) => {
        if (!active || activeSession !== sessionId) return;
        const timestamp = Date.now();
        setChat((previous) => previous.connection.sessionId === sessionId ? {
          ...previous,
          messages: [...previous.messages, { payload: message, direction: 'received', timestamp }],
        } : previous);
        void Haptics.vibrate({ duration: 80 }).catch(() => {
          // Receiving a message still works on Android devices without haptic feedback.
        });
      });
      if (!active) return void messageListener.remove();
      listeners.push(messageListener);

      const state = await BluetoothChat.getState();
      if (active) {
        updateConnection(state);
        setAvailable(true);
      }
    }

    void subscribe().catch((failure) => {
      if (active) setError(describeError(failure));
    });
    return () => {
      active = false;
      listeners.forEach((listener) => void listener.remove());
    };
  }, [native]);

  async function run(operation: () => Promise<void>) {
    setError('');
    try {
      await operation();
    } catch (failure) {
      setError(describeError(failure));
    }
  }

  async function send(payload: ChatPayload) {
    setError('');
    try {
      const { sessionId } = await BluetoothChat.send({ message: payload });
      const timestamp = Date.now();
      setChat((previous) => previous.connection.sessionId === sessionId ? {
        ...previous,
        messages: [...previous.messages, { payload, direction: 'sent', timestamp }],
      } : previous);
      return true;
    } catch (failure) {
      setError(describeError(failure));
      return false;
    }
  }

  return {
    connection,
    messages,
    available,
    error: native ? error || connection.error : 'El xat Bluetooth està disponible a l’APK d’Android.',
    host: () => run(() => BluetoothChat.start({ mode: 'host' })),
    search: () => run(() => BluetoothChat.start({ mode: 'search' })),
    connect: (address: string) => run(() => BluetoothChat.connect({ address })),
    stop: () => run(() => BluetoothChat.stop()),
    send,
  };
}

export type BluetoothChatState = ReturnType<typeof useBluetoothChat>;
