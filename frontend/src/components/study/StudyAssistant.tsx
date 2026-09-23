import { useState } from 'react';
import { Bot, Send, Loader2, BookOpen, FileText } from 'lucide-react';
import { queryRag } from '@/services/aiApi';

export function StudyAssistant() {
  const [query, setQuery] = useState('');
  const [conversation, setConversation] = useState<{ role: 'user' | 'assistant'; text: string; context?: string[] }[]>([
    { role: 'assistant', text: 'Hi! Ask me any question based on your uploaded study notes.' }
  ]);
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!query.trim()) return;
    
    const userMessage = query.trim();
    setQuery('');
    setConversation(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);
    
    try {
      const result = await queryRag(userMessage);
      if (result.error) {
        setConversation(prev => [...prev, { role: 'assistant', text: result.error }]);
      } else {
        setConversation(prev => [...prev, { role: 'assistant', text: result.answer, context: result.context }]);
      }
    } catch {
      setConversation(prev => [...prev, { role: 'assistant', text: 'Sorry, I encountered an error answering your question.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1f] border border-[#343435] rounded-2xl shadow-2xl overflow-hidden font-sans text-white">
      <div className="p-4 sm:p-5 border-b border-[#343435] flex items-center gap-2.5 bg-white/[0.02]">
        <div className="w-8 h-8 rounded-xl bg-white/10 text-white flex items-center justify-center border border-white/10">
          <Bot className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">StudyAlone AI Notes Assistant</h3>
          <p className="text-[11px] text-white/50 font-normal">Context-aware RAG notes retrieval</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[480px]">
        {conversation.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed font-medium ${
              msg.role === 'user' 
                ? 'bg-white text-black rounded-br-none shadow-md font-semibold' 
                : 'bg-white/5 border border-white/10 text-white/90 rounded-bl-none'
            }`}>
              <div className="whitespace-pre-wrap">{msg.text}</div>
              {msg.context && msg.context.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] text-white/60 space-y-1.5">
                  <p className="font-semibold flex items-center gap-1 text-white/80">
                    <BookOpen className="h-3 w-3 text-white/60" /> Retrieved Context:
                  </p>
                  {msg.context.map((c, j) => (
                    <div key={j} className="flex gap-2 items-start bg-black/40 p-2 rounded-xl border border-white/10">
                      <FileText className="h-3 w-3 shrink-0 mt-0.5 text-white/40" />
                      <span className="italic text-white/80">"{c}"</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span className="text-xs text-white/50 font-normal">Reading document index...</span>
            </div>
          </div>
        )}
      </div>
      
      <div className="p-4 border-t border-white/10 bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <input 
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAsk()}
            placeholder="Ask a question about your uploaded notes..."
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs font-medium text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
            disabled={loading}
          />
          <button
            onClick={handleAsk}
            disabled={loading || !query.trim()}
            className="bg-white hover:bg-white/90 text-black p-2.5 rounded-xl transition-colors disabled:opacity-40 cursor-pointer shrink-0 shadow-md"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
