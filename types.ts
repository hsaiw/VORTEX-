
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  code?: string;
  sources?: Array<{
    title: string;
    uri: string;
  }>;
  isStreaming?: boolean;
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}
