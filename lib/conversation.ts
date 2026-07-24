import { Track } from './types';

// Replace with your deployed proxy's URL after running `vercel --prod` in
// adventurer-handbook-proxy/ (see that project's README).
export const PROXY_URL = 'https://adventurer-handbook-proxy.vercel.app/api/chat';

export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ChatReply = {
  reply_hanzi: string;
  reply_reading: string;
  reply_english: string;
  correction: string | null;
};

export type ConversationMode = 'scenario' | 'free';

export class ConversationError extends Error {}

export async function sendMessage(
  track: Track,
  mode: ConversationMode,
  scenarioPrompt: string | undefined,
  messages: ChatMessage[]
): Promise<ChatReply> {
  let response: Response;
  try {
    response = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ track, mode, scenario: scenarioPrompt, messages }),
    });
  } catch {
    throw new ConversationError('Could not reach the conversation server. Check your connection.');
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}) as { error?: string });
    throw new ConversationError(body.error ?? `Request failed (${response.status}).`);
  }

  return response.json();
}
