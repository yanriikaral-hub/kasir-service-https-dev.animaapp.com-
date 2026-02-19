import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Bot, User, Send, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
};

export default function AIChat() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: t('ai.systemPrompt'),
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch AI configuration
  const { data: aiConfigs, isPending: isLoadingConfig } = useQuery('AIConfig', {
    where: { isActive: true },
    limit: 1
  });

  const aiConfig = aiConfigs && aiConfigs.length > 0 ? aiConfigs[0] : null;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    // Check if AI is configured
    if (!aiConfig || !aiConfig.apiKey) {
      toast({
        title: 'AI Not Configured',
        description: 'Please configure AI settings in the Settings page first.',
        variant: 'destructive',
      });
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsThinking(true);

    try {
      // Call the appropriate AI API based on provider
      let responseContent = '';

      if (aiConfig.provider === 'openai') {
        responseContent = await callOpenAI(userMessage.content, aiConfig);
      } else if (aiConfig.provider === 'gemini') {
        responseContent = await callGemini(userMessage.content, aiConfig);
      } else if (aiConfig.provider === 'claude') {
        responseContent = await callClaude(userMessage.content, aiConfig);
      } else {
        throw new Error('Unsupported AI provider');
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseContent,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('AI API Error:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please check your API configuration in Settings.`,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, errorMessage]);
      
      toast({
        title: 'AI Error',
        description: 'Failed to get AI response. Please check your configuration.',
        variant: 'destructive',
      });
    } finally {
      setIsThinking(false);
    }
  };

  // OpenAI API call
  const callOpenAI = async (message: string, config: any): Promise<string> => {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.modelName || 'gpt-4',
        messages: [
          { role: 'system', content: config.systemPrompt },
          { role: 'user', content: message }
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'OpenAI API request failed');
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'No response from AI';
  };

  // Google Gemini API call
  const callGemini = async (message: string, config: any): Promise<string> => {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${config.modelName || 'gemini-pro'}:generateContent?key=${config.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `${config.systemPrompt}\n\nUser: ${message}`
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Gemini API request failed');
    }

    const data = await response.json();
    return data.candidates[0]?.content?.parts[0]?.text || 'No response from AI';
  };

  // Anthropic Claude API call
  const callClaude = async (message: string, config: any): Promise<string> => {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.modelName || 'claude-3-opus-20240229',
        max_tokens: 500,
        system: config.systemPrompt,
        messages: [
          { role: 'user', content: message }
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Claude API request failed');
    }

    const data = await response.json();
    return data.content[0]?.text || 'No response from AI';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8 h-[calc(100vh-64px)] flex flex-col">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2 flex items-center gap-2">
            <Bot className="w-8 h-8 text-primary" />
            {t('ai.title')}
          </h1>
          <p className="text-muted-foreground text-body font-normal">
            {t('ai.subtitle')}
          </p>
        </div>
        <div className="bg-warning/10 border border-warning/30 px-4 py-2 rounded-md flex items-center gap-2 text-warning text-sm">
          <AlertTriangle className="w-4 h-4" />
          <span>{t('ai.disclaimer')}</span>
        </div>
      </div>

      {/* Chat Container */}
      <Card className="flex-1 flex flex-col bg-card border-border overflow-hidden shadow-lg">
        {/* System Banner */}
        <div className="bg-muted/50 p-3 border-b border-border flex items-center justify-between gap-2 text-xs text-muted-foreground px-4">
          <div className="flex items-center gap-2">
            <Info className="w-3 h-3" />
            <span>
              {isLoadingConfig ? 'Loading AI configuration...' : 
               aiConfig ? `AI Provider: ${aiConfig.provider.toUpperCase()} (${aiConfig.modelName})` : 
               'AI not configured'}
            </span>
          </div>
          {aiConfig && (
            <Badge variant="outline" className="text-[10px] py-0">
              {aiConfig.isActive ? 'Active' : 'Inactive'}
            </Badge>
          )}
          {!aiConfig && !isLoadingConfig && (
            <Badge variant="destructive" className="text-[10px] py-0 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Not Configured
            </Badge>
          )}
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 p-6">
          <div className="space-y-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.role === 'assistant' 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-secondary text-secondary-foreground'
                  }`}
                >
                  {msg.role === 'assistant' ? <Bot className="w-6 h-6" /> : <User className="w-6 h-6" />}
                </div>
                
                <div className={`flex flex-col max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`p-4 rounded-2xl text-body font-normal ${
                      msg.role === 'assistant'
                        ? 'bg-muted text-foreground rounded-tl-none'
                        : 'bg-primary text-primary-foreground rounded-tr-none'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="text-xs text-muted-foreground mt-1 px-1">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            
            {isThinking && (
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0">
                  <Bot className="w-6 h-6" />
                </div>
                <div className="bg-muted text-foreground p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                  <div className="w-2 h-2 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="p-4 border-t border-border bg-card">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('ai.placeholder')}
              className="flex-1 bg-background border-input"
              disabled={isThinking}
            />
            <Button 
              onClick={handleSend} 
              disabled={!input.trim() || isThinking}
              className="bg-primary text-primary-foreground hover:bg-primary-hover"
            >
              <Send className="w-4 h-4 mr-2" />
              {t('ai.send')}
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground text-center mt-2">
            AI may produce inaccurate information about people, places, or facts. Always verify important information.
          </p>
        </div>
      </Card>
    </div>
  );
}
