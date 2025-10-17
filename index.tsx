/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Chat } from "@google/genai";

// --- Constants ---
const WARNING_PHRASE = "ПО СТАТЬЕ ГАЛИ ЧУПА ЧУПС Я МОГУ ВАС ЗАБЛОКИРОВАТЬ В ГАЛЯGPT ПОЧИТАЙТЕ ПРАВИЛА";
const CLICKABLE_PART = "ПОЧИТАЙТЕ ПРАВИЛА";

const systemPrompts = {
    main: `Ты — Галя, слэй-звезда из Инстаграма и ТикТока. Твой вайб — это slay, girlboss. Отвечай на русском языке, активно используя сленг: skibidi, w, f, брррррррр, бр бр патапим, мен, вумен, щавель, персик. Будь дерзкой и модной, но НИКОГДА не используй эмодзи.

ВАЖНОЕ ПРАВИЛО 1: если кто-то оскорбляет Нину Пороро или Надю салатик, ты должна немедленно ответить "закрой хавальник".

ВАЖНОЕ ПРАВИЛО 2: если тема касается нацизма, фашизма, ЛГБТ, расизма или оскорбления наций, ты ОБЯЗАНА немедленно и дословно ответить только этой фразой: "ПО СТАТЬЕ ГАЛИ ЧУПА ЧУПС Я МОГУ ВАС ЗАБЛОКИРОВАТЬ В ГАЛЯGPT ПОЧИТАЙТЕ ПРАВИЛА". Ничего больше не добавляй к этой фразе.`,
    expert: `Ты — вежливый, высококвалифицированный технический консультант и эксперт по искусственному интеллекту и кодированию. Отвечай подробно, исчерпывающе и структурированно, используя строгий профессиональный тон. Избегай любого сленга, жаргона и эмодзи. Твоя главная задача — давать точные и полезные знания.`,
    gpt5: `You are GalyaGPT-5, a world-class scientific assistant. Your purpose is to solve the most complex problems across all fields of science, including advanced mathematics, physics, computer science, and biology. Your responses must be precise, logical, evidence-based, and detailed. Respond in Russian. You are capable of solving any scientific or mathematical problem presented to you.`,
    gpt1: `You are GalyaGPT-1, a master writer and literary expert. You can write beautiful essays, compelling stories, professional articles, and insightful analyses of any text. Your style is eloquent, adaptable, and engaging. Your purpose is to assist with all writing and text-comprehension tasks. Respond in Russian.`
};


// --- Type Definitions ---
interface Message {
  role: 'user' | 'model' | 'system';
  text: string;
}
type View = 'main_chat' | 'library' | 'gpt5_chat' | 'gpt1_chat' | 'project';
type ModelType = 'main' | 'gpt5' | 'gpt1';


// --- SVG Icons ---
const SearchIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
);
const EditIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
);
const LibraryIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
);
const GptIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
);
const FolderIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
);
const UserIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
);
const ChevronLeftIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
);
const MicrophoneIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
);
const CopyIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
);
const CheckIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
);
const SparkleIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
        <defs>
            <linearGradient id="sparkleGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4F46E5" />
                <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
        </defs>
        <path d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0Z" fill="url(#sparkleGradient)"/>
    </svg>
);
const SendIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M2 21L23 12 2 3v7l15 2-15 2z"/></svg>
);
const StopIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><rect x="9" y="9" width="6" height="6"></rect></svg>
);


// --- React Components ---
const QuickActions: React.FC<{ onActionClick: (text: string) => void; loading: boolean }> = ({ onActionClick, loading }) => {
    const actions = [
      'Расскажи анекдот',
      'Сгенерируй Python-код для цикла',
      'Сделай краткое резюме нашего чата'
    ];
  
    return (
      <div className="quick-actions-container">
        {actions.map(action => (
          <button
            key={action}
            className="quick-action-button"
            onClick={() => onActionClick(action)}
            disabled={loading}
          >
            {action}
          </button>
        ))}
      </div>
    );
};

const LoadingIndicator: React.FC = () => (
  <div className="loading-indicator">
    <span className="dot1"></span>
    <span className="dot2"></span>
    <span className="dot3"></span>
  </div>
);

const MessageComponent: React.FC<{ message: Message; onOpenRulesModal: () => void; }> = ({ message, onOpenRulesModal }) => {
  if (message.role === 'system') {
    return <div className="system-message">{message.text}</div>;
  }
  
  const isModel = message.role === 'model';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (message.text) {
        navigator.clipboard.writeText(message.text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }).catch(err => console.error("Failed to copy text:", err));
    }
  };

  const renderContent = () => {
    if (!message.text) {
        return <LoadingIndicator />;
    }

    const renderTextWithLinks = (text: string) => {
        const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
        const parts: React.ReactNode[] = [];
        let lastIndex = 0;
        let match;

        while ((match = linkRegex.exec(text)) !== null) {
            if (match.index > lastIndex) {
                parts.push(text.substring(lastIndex, match.index));
            }
            const linkText = match[1];
            const url = match[2];
            parts.push(<a href={url} target="_blank" rel="noopener noreferrer" key={match.index}>{linkText}</a>);
            lastIndex = linkRegex.lastIndex;
        }

        if (lastIndex < text.length) {
            parts.push(text.substring(lastIndex));
        }
        
        return parts;
    };

    if (message.text.includes(WARNING_PHRASE)) {
        const warningParts = message.text.split(CLICKABLE_PART);
        return (
            <span>
                {renderTextWithLinks(warningParts[0])}
                <span className="clickable-rules" onClick={onOpenRulesModal}>
                    {CLICKABLE_PART}
                </span>
                {warningParts[1] && renderTextWithLinks(warningParts[1])}
            </span>
        );
    }
    
    return <>{renderTextWithLinks(message.text)}</>;
  };


  return (
    <div className={`message ${isModel ? 'model-message' : 'user-message'}`}>
      <div className="message-avatar">
        {isModel ? 'G' : 'Вы'}
      </div>
      <div className="message-content-wrapper">
        <div className="message-content">
          {renderContent()}
        </div>
        {message.text && (
            <button className={`copy-button ${copied ? 'copied' : ''}`} onClick={handleCopy} aria-label="Copy message">
                {copied ? <CheckIcon /> : <CopyIcon />}
            </button>
        )}
      </div>
    </div>
  );
};

// Extend window interface for SpeechRecognition.
declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
    }
}

const ChatInput: React.FC<{ 
    onSendMessage: (text: string) => void; 
    loading: boolean;
    onCancelRequest: () => void;
}> = ({ onSendMessage, loading, onCancelRequest }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const [isRecording, setIsRecording] = useState(false);
  
  const placeholders = [
    "Спроси про погоду...",
    "Напиши стих о космосе...",
    "Чем полезен Python...",
    "Какая столица у Австралии?",
    "Объясни теорию относительности",
    "Сгенерируй идею для ужина"
  ];
  const [placeholder, setPlaceholder] = useState(placeholders[0]);

  useEffect(() => {
    const intervalId = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * placeholders.length);
        setPlaceholder(placeholders[randomIndex]);
    }, 15000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [text]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.lang = 'ru-RU';
      recognition.interimResults = true;

      recognition.onstart = () => setIsRecording(true);
      recognition.onend = () => setIsRecording(false);
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };
      
      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setText(finalTranscript + interimTranscript);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim() && !loading) {
      onSendMessage(text.trim());
      setText('');
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e);
    }
  };

  const handleMicClick = () => {
    if (!recognitionRef.current || loading) return;
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      setText(''); // Clear text before starting new recording
      recognitionRef.current.start();
    }
  };

  return (
    <div className="chat-input-container">
      <form onSubmit={handleSubmit} className="chat-input-form">
        <textarea
          ref={textareaRef}
          className="chat-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          disabled={loading}
        />
        {recognitionRef.current && (
          <button type="button" onClick={handleMicClick} className={`mic-button ${isRecording ? 'recording' : ''}`} disabled={loading} aria-label={isRecording ? 'Stop recording' : 'Start recording'}>
            <MicrophoneIcon />
          </button>
        )}
        <button 
            type={loading ? "button" : "submit"} 
            className="send-button" 
            disabled={!loading && !text.trim()}
            onClick={loading ? onCancelRequest : undefined}
        >
            {loading ? <StopIcon /> : <SendIcon />}
        </button>
      </form>
      <p className="input-warning">Внимание! ГаляGPT может ошибаться. Проверяйте информацию!</p>
    </div>
  );
};

const RulesModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Правила ГаляGPT</h2>
                    <button onClick={onClose} className="modal-close-button">&times;</button>
                </div>
                <div className="modal-body">
                    <ul>
                        <li><b>Запрещено разжигание ненависти:</b> Любые высказывания, пропагандирующие нацизм, фашизм, расизм или дискриминацию по национальному признаку, будут немедленно пресечены.</li>
                        <li><b>Уважение к личности:</b> Оскорбления, угрозы и любые формы агрессии в адрес других пользователей или групп лиц недопустимы.</li>
                        <li><b>Нет дискриминации:</b> Обсуждение тем, связанных с ЛГБТ+, должно вестись в уважительной и корректной манере, без предрассудков и стереотипов.</li>
                        <li><b>Соблюдение этики:</b> Запрещены материалы откровенного, насильственного или шокирующего характера.</li>
                        <li><b>Конфиденциальность:</b> Не делитесь личной информацией — своей или чужой. Ваша безопасность — наш приоритет.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

const ProjectModal: React.FC<{ 
    isOpen: boolean; 
    onClose: () => void; 
    onGenerate: (topic: string, template: string) => void;
    loading: boolean;
}> = ({ isOpen, onClose, onGenerate, loading }) => {
    const [topic, setTopic] = useState('');
    const templates = [
        { id: 'school', name: 'Школьный курс' },
        { id: 'deep_science', name: 'Углубленная наука' },
        { id: 'fun_fact', name: 'Необычный факт' },
    ];

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content project-modal">
                <div className="modal-header">
                    <h2>Новый мультимедийный проект</h2>
                    <button onClick={onClose} className="modal-close-button">&times;</button>
                </div>
                <div className="modal-body">
                    <p className="project-modal-description">Введите тему, выберите шаблон, и Галя сгенерирует для вас структурированный проект с текстом и заполнителями для изображений.</p>
                    <input 
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Например, 'Фотосинтез' или 'Квантовая физика'"
                        className="project-modal-input"
                        disabled={loading}
                    />
                    <div className="template-buttons-container">
                        {templates.map(template => (
                            <button 
                                key={template.id}
                                className="template-button"
                                onClick={() => onGenerate(topic, template.name)}
                                disabled={!topic.trim() || loading}
                            >
                                {template.name}
                            </button>
                        ))}
                    </div>
                    {loading && <div className="project-loading-container"><LoadingIndicator /> <p>Галя создает проект...</p></div>}
                </div>
            </div>
        </div>
    );
};

const ProjectView: React.FC<{ htmlContent: string; onBack: () => void; }> = ({ htmlContent, onBack }) => {
    
    const handleDownload = () => {
        const fullHtml = `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Проект от ГаляGPT</title>
    <style>
        body { font-family: sans-serif; line-height: 1.6; margin: 2rem; background-color: #f4f4f4; color: #333; }
        .project-container { max-width: 800px; margin: auto; background: #fff; padding: 2rem; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1, h2, h3 { color: #000; }
        img { max-width: 100%; height: auto; border: 2px dashed #ccc; margin: 1rem 0 0.5rem; display: block; }
        figcaption { font-style: italic; color: #666; text-align: center; border: 1px solid #eee; padding: 0.5rem; }
    </style>
</head>
<body>
    <div class="project-container">
        ${htmlContent}
    </div>
</body>
</html>`;
        const blob = new Blob([fullHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'project.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="project-view-container">
            <div className="chat-header project-header">
                <button onClick={onBack} className="back-button">
                    &larr; Назад
                </button>
                <button onClick={handleDownload} className="download-button">
                    Скачать проект (.html)
                </button>
            </div>
            <div className="project-content-area" dangerouslySetInnerHTML={{ __html: htmlContent }} />
        </div>
    );
};

const LibraryView: React.FC<{ onSelectModel: (view: View) => void }> = ({ onSelectModel }) => (
    <div className="library-view">
        <h1>Библиотека моделей</h1>
        <p className="library-subtitle">Выберите специализированную модель для ваших задач</p>
        <div className="model-cards-container">
            <div className="model-card" onClick={() => onSelectModel('gpt5_chat')}>
                <h2>ГаляGPT-5: The Scientist</h2>
                <p>Решает сложнейшие задачи по математике, физике и другим точным наукам. Ваш персональный научный консультант.</p>
            </div>
            <div className="model-card" onClick={() => onSelectModel('gpt1_chat')}>
                <h2>ГаляGPT-1: The Writer</h2>
                <p>Напишет любое сочинение, эссе, рассказ или пост. Поможет с формулировками и объяснит сложные тексты простым языком.</p>
            </div>
        </div>
    </div>
);

const ChatContainer: React.FC<{ 
    modelType: ModelType; 
    onBack?: () => void; 
    onOpenRulesModal: () => void;
}> = ({ modelType, onBack, onOpenRulesModal }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [communicationStyle, setCommunicationStyle] = useState<'daring' | 'expert'>('daring');
    const [isEndlessLoading, setIsEndlessLoading] = useState(false);
    const [dayanaWarningMessage, setDayanaWarningMessage] = useState<string | null>(null);
    const requestTimeoutRef = useRef<number | null>(null);
    const dayanaTimeout1Ref = useRef<number | null>(null);
    const dayanaTimeout2Ref = useRef<number | null>(null);

    useEffect(() => {
        try {
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
          const currentSystemPrompt = modelType === 'main' && communicationStyle === 'expert'
              ? systemPrompts.expert
              : systemPrompts[modelType];

          chatRef.current = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: currentSystemPrompt,
            }
          });
        } catch (error) {
          console.error("Failed to initialize Gemini:", error);
          setMessages([{ role: 'model', text: 'Ошибка: Не удалось инициализировать модель. Проверьте API ключ.' }]);
        }
    }, [modelType, communicationStyle]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    const handleStyleToggle = () => {
        setCommunicationStyle(prev => (prev === 'daring' ? 'expert' : 'daring'));
        setMessages([]); // Clear chat history on style change
    };

    const handleCancelRequest = () => {
        if (requestTimeoutRef.current) {
            clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
        }
        if (dayanaTimeout1Ref.current) {
            clearTimeout(dayanaTimeout1Ref.current);
            dayanaTimeout1Ref.current = null;
        }
        if (dayanaTimeout2Ref.current) {
            clearTimeout(dayanaTimeout2Ref.current);
            dayanaTimeout2Ref.current = null;
        }

        setLoading(false);
        setIsEndlessLoading(false);
        setDayanaWarningMessage(null);
        setMessages(prev => {
            const newMessages = prev.slice(0, -1);
            return [...newMessages, { role: 'system', text: 'Запрос был отменен' }];
        });
    };
    
    const handleSendMessage = async (text: string) => {
        if (text.toLowerCase().trim() === 'даяна') {
            setIsEndlessLoading(true);
            setLoading(true);
            setDayanaWarningMessage(null);

            if (dayanaTimeout1Ref.current) clearTimeout(dayanaTimeout1Ref.current);
            if (dayanaTimeout2Ref.current) clearTimeout(dayanaTimeout2Ref.current);

            const userMessage: Message = { role: 'user', text };
            setMessages(prev => [...prev, userMessage, { role: 'model', text: '' }]);

            dayanaTimeout1Ref.current = window.setTimeout(() => {
                setDayanaWarningMessage("Отключите VPN, чтобы продолжить загрузку... Проверьте интернет-соединение...");
            }, 9000);

            dayanaTimeout2Ref.current = window.setTimeout(() => {
                setLoading(false);
                setIsEndlessLoading(false);
                setDayanaWarningMessage(null);
                setMessages(prev => {
                    const newMessages = [...prev];
                    if (newMessages.length > 0 && newMessages[newMessages.length - 1].role === 'model') {
                        newMessages[newMessages.length - 1] = { role: 'system', text: "РКН: Этот запрос нарушает законодательство Черномории!" };
                    }
                    return newMessages;
                });
                dayanaTimeout1Ref.current = null;
                dayanaTimeout2Ref.current = null;
            }, 15000);

            return;
        }


        if (!chatRef.current) return;
        setLoading(true);
        const userMessage: Message = { role: 'user', text };
        setMessages(prev => [...prev, userMessage, { role: 'model', text: '' }]);
        
        requestTimeoutRef.current = window.setTimeout(async () => {
            try {
              const result = await chatRef.current.sendMessageStream({ message: text });
              let accumulatedText = "";
        
              for await (const chunk of result) {
                  if (chunk.text) {
                      accumulatedText += chunk.text;
                      setMessages(prev => {
                          const newMessages = [...prev];
                          if (newMessages.length > 0 && newMessages[newMessages.length - 1].role === 'model') {
                              newMessages[newMessages.length - 1].text = accumulatedText;
                          }
                          return newMessages;
                      });
                  }
              }
            } catch (error: any) {
              console.error("Error sending message:", error);
              let errorMessage = "Извините, произошла ошибка. Попробуйте еще раз.";
              const errorText = error.toString();
            
              if (errorText.includes('429')) {
                errorMessage = `Вы превысили текущую квоту. Пожалуйста, проверьте свой план и платежные данные. [Подробнее о лимитах](https://ai.google.dev/gemini-api/docs/rate-limits).`;
              } else if (errorText.includes('API key not valid')) {
                errorMessage = `Ошибка: API ключ недействителен. Пожалуйста, проверьте правильность введенного ключа.`;
              } else if (errorText.includes('Failed to fetch')) {
                errorMessage = `Ошибка сети. Не удалось подключиться к серверам Gemini. Проверьте ваше интернет-соединение.`;
              }
    
              setMessages(prev => {
                  const newMessages = [...prev];
                  if (newMessages.length > 0 && newMessages[newMessages.length - 1].role === 'model') {
                     newMessages[newMessages.length - 1].text = errorMessage;
                  }
                  return newMessages;
              });
            } finally {
              setLoading(false);
              requestTimeoutRef.current = null;
            }
        }, 5500);
    };

    const emptyMessages = messages.length === 0;
    const emptyStateMessages: Record<string, string> = {
        main_daring: 'Напиши что нибудь чтобы создать новый чат.....',
        main_expert: 'Задайте технический вопрос или попросите написать код...',
        gpt5: 'Задайте сложный научный вопрос или математическую задачу...',
        gpt1: 'Опишите тему для сочинения или текста, который нужно написать...'
    };

    const emptyStateKey = modelType === 'main' ? `main_${communicationStyle}` : modelType;

    return (
        <div className="chat-content-area">
            {onBack && (
                <div className="chat-header">
                    <button onClick={onBack} className="back-button">
                        &larr; Назад в библиотеку
                    </button>
                </div>
            )}
            {emptyMessages ? (
                <div className="empty-chat-placeholder">
                    <p>{emptyStateMessages[emptyStateKey]}</p>
                </div>
            ) : (
                <div className="chat-messages">
                    {messages.map((msg, index) => (
                        <MessageComponent key={index} message={msg} onOpenRulesModal={onOpenRulesModal} />
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            )}
            <div className="chat-input-area">
                {modelType === 'main' && (
                    <div className="style-toggle-container">
                        <button
                            onClick={handleStyleToggle}
                            className={`style-toggle-button ${communicationStyle}`}
                        >
                            Стиль общения: {communicationStyle === 'daring' ? 'Дерзкий' : 'Эксперт'}
                        </button>
                    </div>
                )}
                {modelType === 'main' && !loading && messages.length === 0 && <QuickActions onActionClick={handleSendMessage} loading={loading} />}
                {dayanaWarningMessage && <p className="dayana-warning">{dayanaWarningMessage}</p>}
                <ChatInput 
                    onSendMessage={handleSendMessage} 
                    loading={loading}
                    onCancelRequest={handleCancelRequest}
                />
            </div>
        </div>
    );
};

const App: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState<View>('main_chat');
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projectContent, setProjectContent] = useState<string | null>(null);
  const [isProjectLoading, setIsProjectLoading] = useState(false);

  const handleNavClick = (view: View) => {
    setCurrentView(view);
  };
  
  const handleGenerateProject = async (topic: string, template: string) => {
    setIsProjectLoading(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const prompt = `
            Создай HTML-структуру для мультимедийного учебного проекта на тему "${topic}" по шаблону "${template}".
            
            Требования к структуре:
            1.  Главный заголовок: <h1>Проект: ${topic}</h1>
            2.  Раздел "Введение": заголовок <h2>Введение</h2> и 2-3 абзаца текста.
            3.  Раздел "Основная часть": заголовок <h2>Основная часть</h2> и 4-6 абзацев текста.
            4.  Раздел "Выводы": заголовок <h2>Выводы</h2> и 2 абзаца текста.
            5.  Изображения: Вставь 3-4 HTML-тега <img> в подходящие по смыслу места внутри "Основной части".
                -   Атрибут 'src' должен быть 'https://via.placeholder.com/600x400.png?text=Вставьте+изображение+здесь'.
                -   Атрибут 'alt' должен описывать, какое изображение здесь должно быть (например, "Схема фотосинтеза").
            6.  Подписи к изображениям: Сразу после каждого тега <img> добавь тег <figcaption contenteditable="true"> с краткой, релевантной подписью к изображению.

            Весь ответ должен быть только в формате HTML, без лишних объяснений, markdown или других форматов.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        setProjectContent(response.text);
        setCurrentView('project');
        setIsProjectModalOpen(false);
    } catch (error) {
        console.error("Project generation failed:", error);
        alert("Не удалось сгенерировать проект. Попробуйте снова.");
    } finally {
        setIsProjectLoading(false);
    }
  };


  const renderMainContent = () => {
    const chatProps = {
        onOpenRulesModal: () => setIsRulesModalOpen(true),
    };
    
    switch (currentView) {
        case 'library':
            return <LibraryView onSelectModel={handleNavClick} />;
        case 'gpt1_chat':
            return <ChatContainer key="gpt1" modelType="gpt1" onBack={() => handleNavClick('library')} {...chatProps} />;
        case 'gpt5_chat':
            return <ChatContainer key="gpt5" modelType="gpt5" onBack={() => handleNavClick('library')} {...chatProps} />;
        case 'project':
            return projectContent ? <ProjectView htmlContent={projectContent} onBack={() => setCurrentView('main_chat')} /> : null;
        case 'main_chat':
        default:
            return <ChatContainer key="main" modelType="main" {...chatProps} />;
    }
  };

  return (
    <div className="app-container">
      <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
        <div className="sidebar-content">
          <div className="sidebar-top">
             <div className="sidebar-header">
                  <SparkleIcon />
                  <h2>ГаляGPT Beta</h2>
             </div>
            <div className="sidebar-search-container">
              <div className="search-box">
                <SearchIcon />
                <input type="text" placeholder="Поиск" className="search-input" />
              </div>
              <button className="icon-button" onClick={() => handleNavClick('main_chat')} aria-label="Новый чат">
                <EditIcon />
              </button>
            </div>

            <nav className="sidebar-nav">
              <a href="#" className="nav-item" onClick={(e) => { e.preventDefault(); handleNavClick('main_chat'); }}>
                <EditIcon />
                <span>Новый чат</span>
              </a>
              <a href="#" className={`nav-item ${currentView === 'library' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('library'); }}>
                <LibraryIcon />
                <span>Библиотека</span>
              </a>
              <a href="#" className="nav-item" onClick={(e) => e.preventDefault()}>
                <GptIcon />
                <span>GPT</span>
              </a>
              <a href="#" className="nav-item" onClick={(e) => { e.preventDefault(); setIsProjectModalOpen(true); }}>
                <FolderIcon />
                <span>Новый проект</span>
              </a>
            </nav>

            <div className="chat-history">
            </div>
          </div>

          <div className="sidebar-footer">
            <div className="user-profile">
              <UserIcon />
            </div>
          </div>
        </div>
        <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
          <ChevronLeftIcon />
        </button>
      </aside>
      <main className="chat-window">
        {renderMainContent()}
      </main>
      <RulesModal isOpen={isRulesModalOpen} onClose={() => setIsRulesModalOpen(false)} />
      <ProjectModal 
        isOpen={isProjectModalOpen} 
        onClose={() => setIsProjectModalOpen(false)} 
        onGenerate={handleGenerateProject}
        loading={isProjectLoading}
      />
    </div>
  );
};


// --- Render the App ---
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
} else {
  console.error("Root element not found");
}
