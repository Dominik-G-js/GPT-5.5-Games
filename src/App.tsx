import { useCallback, useEffect, useRef, useState } from 'react';
import { ambientMessage, eventMessages, initialChat } from './game/chat';
import { InputController } from './game/input';
import { renderGame } from './game/render';
import { createGameState, startGame, stepGame } from './game/simulation';
import { ChatMessage, GameState } from './game/types';

declare global {
  interface Window {
    __NSD_DEBUG__?: {
      getState: () => GameState;
    };
  }
}

function meterStyle(value: number) {
  return { width: `${Math.max(0, Math.min(100, value))}%` };
}

export function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<InputController | null>(null);
  const stateRef = useRef<GameState>(createGameState());
  const lastEventRef = useRef<string>('');
  const ambientTimerRef = useRef(0);
  const [game, setGame] = useState<GameState>(stateRef.current);
  const [chat, setChat] = useState<ChatMessage[]>(initialChat());

  const syncState = useCallback((next: GameState) => {
    stateRef.current = next;
    setGame(next);
  }, []);

  const pushMessages = useCallback((messages: ChatMessage[]) => {
    setChat((current) => [...current, ...messages].slice(-11));
  }, []);

  const begin = useCallback(() => {
    setChat(initialChat());
    lastEventRef.current = '';
    ambientTimerRef.current = 0;
    syncState(startGame());
  }, [syncState]);

  const restart = useCallback(() => {
    begin();
  }, [begin]);

  useEffect(() => {
    const input = new InputController();
    input.mount();
    inputRef.current = input;
    window.__NSD_DEBUG__ = { getState: () => stateRef.current };
    return () => {
      input.unmount();
      window.__NSD_DEBUG__ = undefined;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const input = inputRef.current?.snapshot();
      let next = stateRef.current;

      if (input?.pause) {
        if (next.phase === 'playing') {
          next = { ...next, phase: 'paused' };
          syncState(next);
        } else if (next.phase === 'paused') {
          next = { ...next, phase: 'playing' };
          syncState(next);
        }
      }

      if (next.phase === 'playing' && input) {
        next = stepGame(next, input, dt);
        syncState(next);
      }

      if (next.lastEvent) {
        const eventKey = JSON.stringify(next.lastEvent) + next.elapsed.toFixed(2);
        if (eventKey !== lastEventRef.current) {
          lastEventRef.current = eventKey;
          pushMessages(eventMessages(next.lastEvent));
        }
      }

      ambientTimerRef.current += dt;
      if (next.phase === 'playing' && ambientTimerRef.current > 5.5) {
        ambientTimerRef.current = 0;
        pushMessages([ambientMessage()]);
      }

      renderGame(ctx, next, canvas.clientWidth, canvas.clientHeight);
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [pushMessages, syncState]);

  const statusClass = game.phase !== 'playing' ? 'is-muted' : '';

  return (
    <main className="game-shell">
      <section className="stage">
        <canvas ref={canvasRef} className="game-canvas" aria-label="Night Shift city playfield" />
        <div className={`hud ${statusClass}`} data-testid="hud">
          <div className="brand">
            <span className="live-dot" />
            <strong>Night Shift: Streamer Delivery</strong>
          </div>
          <div className="meters">
            <Meter label="Health" value={game.player.health} kind="health" />
            <Meter label="Sanity" value={game.player.sanity} kind="sanity" />
            <Meter label="Battery" value={game.player.battery} kind="battery" />
            <Meter label="Chat corruption" value={game.corruption} kind="corruption" />
          </div>
          <div className="objective" data-testid="objective">
            <span>{game.objective}</span>
            {game.interactionHint && <strong>{game.interactionHint}</strong>}
          </div>
          <div className="stats">
            <span data-testid="delivery-counter">Drops {game.completedDeliveries}/5</span>
            <span>${game.player.money}</span>
            <span>{game.player.followers.toLocaleString()} followers</span>
          </div>
        </div>

        {game.phase === 'start' && (
          <Screen title="Night Shift: Streamer Delivery" testId="start-screen">
            <img src="/assets/visual-direction.png" alt="" className="concept-thumb" />
            <p>Deliver five cursed meme packages, keep the stream from eating your head, then kill the final tower.</p>
            <button onClick={begin} data-testid="start-button">Start Shift</button>
          </Screen>
        )}

        {game.phase === 'paused' && (
          <Screen title="Paused" testId="pause-screen">
            <p>The city is still buffering behind the menu.</p>
            <button onClick={() => syncState({ ...game, phase: 'playing' })}>Resume</button>
          </Screen>
        )}

        {game.phase === 'lost' && (
          <Screen title="Stream Failed" testId="game-over-screen">
            <p>{game.loseReason}</p>
            <button onClick={restart}>Restart Shift</button>
          </Screen>
        )}

        {game.phase === 'won' && (
          <Screen title="Broadcast Terminated" testId="victory-screen">
            <p>You delivered the cursed queue and shut down the tower before chat became permanent.</p>
            <button onClick={restart}>Run Another Shift</button>
          </Screen>
        )}
      </section>

      <aside className="chat-panel" aria-label="Fake live chat">
        <div className="chat-header">
          <span className="live-dot" />
          LIVE CHAT
        </div>
        <div className="chat-lines" data-testid="chat-panel">
          {chat.map((message) => (
            <p key={message.id} className={`chat-line ${message.tone}`}>
              <span>{message.author}</span>
              {message.body}
            </p>
          ))}
        </div>
      </aside>
    </main>
  );
}

function Meter({ label, value, kind }: { label: string; value: number; kind: string }) {
  return (
    <div className="meter">
      <div className="meter-label">
        <span>{label}</span>
        <span>{Math.round(value)}%</span>
      </div>
      <div className="meter-track">
        <div className={`meter-fill ${kind}`} style={meterStyle(value)} />
      </div>
    </div>
  );
}

function Screen({ title, testId, children }: { title: string; testId: string; children: React.ReactNode }) {
  return (
    <div className="screen" data-testid={testId}>
      <div className="screen-panel">
        <h1>{title}</h1>
        {children}
        <div className="controls">
          WASD move / Shift sprint / E interact / F flashlight / Space dodge / Esc pause
        </div>
      </div>
    </div>
  );
}
