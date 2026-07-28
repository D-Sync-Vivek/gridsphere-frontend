import { apiClient } from "./client";
import { ChatMessage } from "../types";

export async function getChatHistory(deviceId: number): Promise<ChatMessage[]> {
  const { data } = await apiClient.get(`/devices/${deviceId}/chat`);
  return data.data;
}

/**
 * Sends a message to the AI Chat Assistant for a device. Calls DeepSeek
 * on every request (not cached) since this is an explicit interactive
 * action, not something that should silently reuse a stale answer.
 */
export async function sendChatMessage(deviceId: number, message: string): Promise<{ userMessage: ChatMessage; assistantMessage: ChatMessage }> {
  const { data } = await apiClient.post(`/devices/${deviceId}/chat`, { message });
  return data.data;
}
