import { ChatMessage, GameEvent } from './types';

const ambient = [
  ['lurker_404', 'why is the street buffering'],
  ['mod_queue', 'package flagged: cursed'],
  ['nightbot', 'remember to hydrate. or do not.'],
  ['clip_fiend', 'saw movement behind you'],
  ['lowlatency', 'stream delay is screaming'],
  ['null_user', 'deliver it before it learns your route']
] as const;

let id = 1;

export function initialChat(): ChatMessage[] {
  return [
    { id: id++, author: 'system', body: 'LIVE: night shift started', tone: 'system' },
    { id: id++, author: 'dispatch', body: 'five cursed drops. tower after.', tone: 'normal' },
    { id: id++, author: 'mod_queue', body: 'chat integrity unstable', tone: 'bad' }
  ];
}

export function ambientMessage(): ChatMessage {
  const [author, body] = ambient[Math.floor(Math.random() * ambient.length)];
  return { id: id++, author, body, tone: 'normal' };
}

export function eventMessages(event: GameEvent): ChatMessage[] {
  if (event.type === 'delivery') {
    return [
      { id: id++, author: 'dispatch', body: `drop confirmed: ${event.label}`, tone: 'good' },
      { id: id++, author: 'clip_fiend', body: '+followers but the feed got louder', tone: 'normal' }
    ];
  }
  if (event.type === 'wraith') {
    return [{ id: id++, author: 'system', body: 'CHAT WRAITH entered the stream', tone: 'bad' }];
  }
  if (event.type === 'lowSanity') {
    return [{ id: id++, author: 'null_user', body: 'your thoughts are desyncing', tone: 'bad' }];
  }
  if (event.type === 'lowBattery') {
    return [{ id: id++, author: 'nightbot', body: 'battery low. darkness upvotes fast.', tone: 'bad' }];
  }
  if (event.type === 'towerUnlocked') {
    return [{ id: id++, author: 'dispatch', body: 'tower unlocked. end the broadcast.', tone: 'system' }];
  }
  if (event.type === 'damage') {
    return [{ id: id++, author: 'clip_fiend', body: 'it touched the signal', tone: 'bad' }];
  }
  if (event.type === 'victory') {
    return [{ id: id++, author: 'system', body: 'broadcast terminated. chat archived.', tone: 'good' }];
  }
  return [{ id: id++, author: 'system', body: `stream ended: ${event.reason}`, tone: 'bad' }];
}
