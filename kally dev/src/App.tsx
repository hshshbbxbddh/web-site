import { useState, useEffect, useRef } from "react";

// Прелоадер компонент - стиль терминала/программирования
const Preloader = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [currentLineIndex, setCurrentLineIndex] = useState(0);

  const codeLines = [
    { prefix: "~", text: "npm install kally.dev", color: "text-white", delay: 800 },
    { prefix: ">", text: "Initializing modules...", color: "text-gray-500", delay: 600 },
    { prefix: ">", text: "Loading dependencies...", color: "text-gray-500", delay: 700 },
    { prefix: ">", text: "Compiling builds...", color: "text-gray-500", delay: 800 },
    { prefix: ">", text: "Loading DLC packs...", color: "text-gray-500", delay: 600 },
    { prefix: ">", text: "Loading systems...", color: "text-gray-500", delay: 500 },
    { prefix: ">", text: "Optimizing assets...", color: "text-gray-500", delay: 700 },
    { prefix: "✓", text: "Build complete", color: "text-emerald-400", delay: 400 },
    { prefix: "→", text: "Starting server...", color: "text-cyan-400", delay: 500 },
  ];

  // Эффект печатания текста
  useEffect(() => {
    if (currentLineIndex >= codeLines.length) return;
    
    const line = codeLines[currentLineIndex];
    let charIndex = 0;
    setCurrentText("");
    
    const typeInterval = setInterval(() => {
      if (charIndex < line.text.length) {
        setCurrentText(line.text.slice(0, charIndex + 1));
        charIndex++;
      } else {
        clearInterval(typeInterval);
        // Переход к следующей строке после задержки
        setTimeout(() => {
          setVisibleLines(prev => prev + 1);
          setCurrentLineIndex(prev => prev + 1);
        }, line.delay);
      }
    }, 35); // Скорость печатания каждого символа

    return () => clearInterval(typeInterval);
  }, [currentLineIndex]);

  // Прогресс бар
  useEffect(() => {
    const targetProgress = Math.min((visibleLines / codeLines.length) * 100, 100);
    
    if (progress < targetProgress) {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= targetProgress) {
            clearInterval(interval);
            return targetProgress;
          }
          return prev + 0.5;
        });
      }, 20);
      return () => clearInterval(interval);
    }
  }, [visibleLines, progress, codeLines.length]);

  // Завершение прелоадера
  useEffect(() => {
    if (currentLineIndex >= codeLines.length && !fadeOut) {
      setTimeout(() => setFadeOut(true), 800);
      setTimeout(() => onComplete(), 1500);
    }
  }, [currentLineIndex, codeLines.length, fadeOut, onComplete]);

  return (
    <div className={`fixed inset-0 z-[200] bg-[#0a0a0a] flex items-center justify-center transition-all duration-500 ${fadeOut ? 'opacity-0 scale-105' : 'opacity-100 scale-100'}`}>
      <div className="w-full max-w-xl mx-4">
        {/* Terminal window */}
        <div className="bg-[#0d0d0d] rounded-xl border border-white/10 overflow-hidden shadow-2xl">
          {/* Terminal header */}
          <div className="flex items-center gap-2 px-4 py-3 bg-[#080808] border-b border-white/5">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
              <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
              <div className="w-3 h-3 rounded-full bg-[#27ca40]" />
            </div>
            <span className="ml-4 text-white/30 text-xs font-mono">kally.dev — terminal</span>
          </div>
          
          {/* Terminal content */}
          <div className="p-5 font-mono text-sm min-h-[280px] bg-[#0d0d0d]">
            {/* Завершённые строки */}
            {codeLines.slice(0, visibleLines).map((line, index) => (
              <div
                key={index}
                className="flex items-center gap-2 mb-2 animate-fade-in"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <span className={`${line.prefix === "✓" ? "text-emerald-400" : line.prefix === "→" ? "text-cyan-400" : "text-gray-600"}`}>
                  {line.prefix}
                </span>
                <span className={line.color}>{line.text}</span>
              </div>
            ))}
            
            {/* Текущая печатающаяся строка */}
            {currentLineIndex < codeLines.length && (
              <div className="flex items-center gap-2 mb-2">
                <span className={`${codeLines[currentLineIndex].prefix === "✓" ? "text-emerald-400" : codeLines[currentLineIndex].prefix === "→" ? "text-cyan-400" : "text-gray-600"}`}>
                  {codeLines[currentLineIndex].prefix}
                </span>
                <span className={codeLines[currentLineIndex].color}>
                  {currentText}
                  <span className="animate-pulse text-white ml-0.5">▋</span>
                </span>
              </div>
            )}
            
            {currentLineIndex >= codeLines.length && (
              <div className="mt-4 flex items-center gap-2 animate-fade-in">
                <span className="text-emerald-400">✓</span>
                <span className="text-emerald-400">Ready at</span>
                <span className="text-white underline decoration-emerald-400/50">kally.dev</span>
              </div>
            )}
          </div>
          
          {/* Progress bar */}
          <div className="px-5 pb-5 bg-[#0d0d0d]">
            <div className="flex justify-between text-[10px] text-white/20 font-mono mb-2 uppercase tracking-wider">
              <span>progress</span>
              <span>{Math.min(Math.floor(progress), 100)}%</span>
            </div>
            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500/70 via-emerald-400 to-cyan-400 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
            <div className="mt-3 text-[10px] text-white/10 font-mono">
              {currentLineIndex < codeLines.length 
                ? `Processing ${currentLineIndex + 1}/${codeLines.length}...` 
                : "Complete"
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Хук для анимации при скролле
const useScrollAnimation = (threshold = 0.1) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold, rootMargin: '0px 0px -80px 0px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isVisible };
};

// Типы анимаций
type AnimationType = 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'scale' | 'blur' | 'slide-up';

// Компонент секции с анимацией
const AnimatedSection = ({ 
  children, 
  className = "", 
  delay = 0, 
  animation = 'fade-up',
  duration = 700
}: { 
  children: React.ReactNode; 
  className?: string; 
  delay?: number;
  animation?: AnimationType;
  duration?: number;
}) => {
  const { ref, isVisible } = useScrollAnimation();

  const getAnimationStyles = () => {
    const baseStyles = {
      transitionDelay: `${delay}ms`,
      transitionDuration: `${duration}ms`,
    };

    switch (animation) {
      case 'fade-up':
        return {
          ...baseStyles,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(50px)',
        };
      case 'fade-down':
        return {
          ...baseStyles,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(-50px)',
        };
      case 'fade-left':
        return {
          ...baseStyles,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateX(0)' : 'translateX(50px)',
        };
      case 'fade-right':
        return {
          ...baseStyles,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateX(0)' : 'translateX(-50px)',
        };
      case 'scale':
        return {
          ...baseStyles,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'scale(1)' : 'scale(0.9)',
        };
      case 'blur':
        return {
          ...baseStyles,
          opacity: isVisible ? 1 : 0,
          filter: isVisible ? 'blur(0)' : 'blur(10px)',
          transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
        };
      case 'slide-up':
        return {
          ...baseStyles,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0) scale(1)' : 'translateY(80px) scale(0.95)',
        };
      default:
        return baseStyles;
    }
  };

  return (
    <div 
      ref={ref}
      className={`transition-all ease-out ${className}`}
      style={getAnimationStyles()}
    >
      {children}
    </div>
  );
};

// Иконка поиска
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

// Иконки как SVG компоненты
// GithubIcon removed

const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const MessageIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const LayoutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="9" y1="21" x2="9" y2="9" />
  </svg>
);

const CodeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </svg>
);

const DatabaseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
  </svg>
);

// StarIcon removed - using dot indicators instead

const ChevronDownIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const ExternalLinkIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

// CheckIcon removed

const MenuIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

// Build icons
const BuildIcon = ({ type, className = "w-10 h-10" }: { type: string; className?: string }) => {
  switch (type) {
    case "flame":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
        </svg>
      );
    case "globe":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
    case "circle":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      );
    case "bolt":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    case "droplet":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      );
    case "shadow":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="12" r="5" />
          <path d="M12 1v2" />
          <path d="M12 21v2" />
          <path d="M4.22 4.22l1.42 1.42" />
          <path d="M18.36 18.36l1.42 1.42" />
          <path d="M1 12h2" />
          <path d="M21 12h2" />
          <path d="M4.22 19.78l1.42-1.42" />
          <path d="M18.36 5.64l1.42-1.42" />
        </svg>
      );
    case "crown":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" />
          <path d="M3 20h18" />
        </svg>
      );
    case "diamond":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 3h12l4 6-10 13L2 9z" />
          <path d="M2 9h20" />
          <path d="M12 22L6 9" />
          <path d="M12 22l6-13" />
        </svg>
      );
    case "gamepad":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <line x1="6" y1="12" x2="10" y2="12" />
          <line x1="8" y1="10" x2="8" y2="14" />
          <circle cx="15" cy="13" r="1" />
          <circle cx="18" cy="11" r="1" />
          <rect x="2" y="6" width="20" height="12" rx="2" />
        </svg>
      );
    case "handcuffs":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="7" cy="12" r="4" />
          <circle cx="17" cy="12" r="4" />
          <path d="M11 12h2" />
          <path d="M7 8v-2" />
          <path d="M17 8v-2" />
        </svg>
      );
    case "dice":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8" cy="8" r="1" fill="currentColor" />
          <circle cx="16" cy="8" r="1" fill="currentColor" />
          <circle cx="8" cy="16" r="1" fill="currentColor" />
          <circle cx="16" cy="16" r="1" fill="currentColor" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case "menu":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <line x1="7" y1="8" x2="17" y2="8" />
          <line x1="7" y1="12" x2="17" y2="12" />
          <line x1="7" y1="16" x2="13" y2="16" />
        </svg>
      );
    case "weapon":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="M9 15l2-2 4 4" />
          <circle cx="10" cy="12" r="1" />
        </svg>
      );
    case "database":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        </svg>
      );
    case "server":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
          <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
          <line x1="6" y1="6" x2="6.01" y2="6" />
          <line x1="6" y1="18" x2="6.01" y2="18" />
        </svg>
      );
    case "code":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case "terminal":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polyline points="4 17 10 11 4 5" />
          <line x1="12" y1="19" x2="20" y2="19" />
        </svg>
      );
    case "git":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="18" cy="18" r="3" />
          <circle cx="6" cy="6" r="3" />
          <path d="M6 21V9a9 9 0 0 0 9 9" />
        </svg>
      );
    case "folder":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "download":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      );
    case "package":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      );
    case "tool":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        </svg>
      );
  }
};

// Animated counter component
const AnimatedCounter = ({ target, suffix = "" }: { target: number; suffix?: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    let current = 0;
    const step = Math.ceil(target / 40);
    const interval = setInterval(() => {
      current += step;
      if (current >= target) {
        setCount(target);
        clearInterval(interval);
      } else {
        setCount(current);
      }
    }, 30);
    return () => clearInterval(interval);
  }, [started, target]);

  return (
    <div ref={ref} className="text-4xl font-bold gradient-text">
      {count}{suffix}
    </div>
  );
};

// Smooth randomly changing counter (0 to 30,000,000)
const RandomCounter = () => {
  const [displayCount, setDisplayCount] = useState(15000000);
  const [targetCount, setTargetCount] = useState(15000000);
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [started]);

  // Set new random target every 3 seconds
  useEffect(() => {
    if (!started) return;
    const interval = setInterval(() => {
      setTargetCount(Math.floor(Math.random() * 30000001));
    }, 3000);
    return () => clearInterval(interval);
  }, [started]);

  // Smoothly animate towards target
  useEffect(() => {
    if (!started) return;
    const interval = setInterval(() => {
      setDisplayCount(prev => {
        const diff = targetCount - prev;
        if (Math.abs(diff) < 100) return targetCount;
        // Smooth easing - move 3% of remaining distance
        return Math.round(prev + diff * 0.03);
      });
    }, 16); // ~60fps
    return () => clearInterval(interval);
  }, [started, targetCount]);

  return (
    <div ref={ref} className="text-4xl font-bold gradient-text font-mono tabular-nums transition-all duration-100">
      {displayCount.toLocaleString()}
    </div>
  );
};

// Particle and Glowing effects removed to fix white lines artifact

// Smooth scroll function
const smoothScrollTo = (elementId: string) => {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }
};

// Переводы
const translations = {
  ru: {
    // Navigation
    services: "Услуги",
    useful: "Полезно",
    updates: "Обновления",
    reviews: "Отзывы",
    donate: "Донат",
    contact: "Связаться",
    // Hero
    available: "Доступен для заказов",
    heroTitle1: "Создаю будущее",
    heroTitle2: "RAGE:MP",
    heroDesc: "Профессиональная разработка игровых систем, интерфейсов и серверной логики. Чистый код, высокая оптимизация и внимание к деталям.",
    orderProject: "Заказать проект",
    myWorks: "Мои работы",
    // Welcome
    welcomeTitle: "Всё в одном месте",
    welcomeDesc: "Я собрал лучшие сборки, DLC, системы и программы из открытых источников — всё в одном месте, чтобы вы могли сосредоточиться на создании своего проекта, а не на поиске файлов по всему интернету.",
    verifiedBuilds: "Проверенные сборки",
    detailedInstructions: "Подробные инструкции",
    regularUpdates: "Регулярные обновления",
    // Stats
    projects: "Проектов",
    yearExp: "Год опыта",
    linesOfCode: "Строк кода",
    clients: "Клиентов",
    // Services
    whatIDo: "Что я делаю",
    techStack: "Стек технологий",
    frontend: "Frontend (CEF)",
    frontendDesc: "React, TypeScript, Redux. Современные интерфейсы с плавной анимацией и высокой производительностью.",
    backend: "Backend",
    backendDesc: "C#, .NET Core, Node.js. Сложная серверная логика, API, высокая производительность и масштабируемость.",
    databases: "Базы данных",
    databasesDesc: "MySQL, PostgreSQL, Redis. Проектирование структур данных, оптимизация запросов, кэширование.",
    // Useful modal
    usefulTitle: "Полезное",
    usefulDesc: "Готовые сборки и DLC паки",
    search: "Поиск...",
    builds: "Сборки",
    dlcPacks: "DLC Паки",
    systems: "Системы",
    programs: "Программы",
    download: "Скачать",
    nothingFound: "Ничего не найдено по запросу",
    installation: "Установка",
    demoWork: "Демонстрация работы",
    videoTutorial: "Видео тутор установки",
    // How I work
    howIWork: "Как я работаю",
    howIWorkDesc: "Простой подход — делаю хорошо или не берусь",
    speed: "Скорость",
    speedDesc: "Результат в срок. Без переносов.",
    quality: "Качество",
    qualityDesc: "Код, который не стыдно показать.",
    stability: "Стабильность",
    stabilityDesc: "Работает и не падает. Точка.",
    support: "Поддержка",
    supportDesc: "Баг после сдачи — фикшу. Вопрос по коду — отвечу. Не бросаю проект после оплаты.",
    noWater: "Без воды",
    noWaterDesc: "Не обещаю того, что не смогу сделать. Говорю как есть, делаю как договорились.",
    // Changelog
    changelog: "Changelog",
    changelogDesc: "История обновлений сайта",
    // Reviews
    reviewsTitle: "Отзывы",
    fromUsers: "От пользователей",
    // Donate
    donateTitle: "Поддержать проект",
    donateDesc: "Если мои сборки и материалы были вам полезны, вы можете поддержать развитие проекта",
    donateCard: "Карта Тбанк",
    donateCrypto: "Криптовалюта",
    donateCardDesc: "Перевод на карту",
    donateCopied: "Скопировано!",
    donateCopy: "Копировать",
    thankYou: "Спасибо за поддержку!",
    thankYouDesc: "Каждый донат помогает развивать проект и добавлять новые сборки",
    // Contact
    contacts: "Контакты",
    workTogether: "Давайте работать вместе",
    contactDesc: "Свяжитесь со мной для обсуждения вашего проекта",
    mainAccount: "основной",
    secondAccount: "второй аккаунт",
    copied: "Скопировано",
    copy: "Копировать",
    // Footer
    allRights: "Все права защищены.",
    // Notifications
    linkCopied: "Ссылка скопирована",
    forDiscord: "для Discord",
  },
  en: {
    // Navigation
    services: "Services",
    useful: "Useful",
    updates: "Updates",
    reviews: "Reviews",
    donate: "Donate",
    contact: "Contact",
    // Hero
    available: "Available for orders",
    heroTitle1: "Creating the future of",
    heroTitle2: "RAGE:MP",
    heroDesc: "Professional development of game systems, interfaces and server logic. Clean code, high optimization and attention to detail.",
    orderProject: "Order project",
    myWorks: "My works",
    // Welcome
    welcomeTitle: "All in one place",
    welcomeDesc: "I've collected the best builds, DLCs, systems and programs from open sources — all in one place, so you can focus on creating your project instead of searching for files all over the internet.",
    verifiedBuilds: "Verified builds",
    detailedInstructions: "Detailed instructions",
    regularUpdates: "Regular updates",
    // Stats
    projects: "Projects",
    yearExp: "Year of exp",
    linesOfCode: "Lines of code",
    clients: "Clients",
    // Services
    whatIDo: "What I do",
    techStack: "Tech Stack",
    frontend: "Frontend (CEF)",
    frontendDesc: "React, TypeScript, Redux. Modern interfaces with smooth animations and high performance.",
    backend: "Backend",
    backendDesc: "C#, .NET Core, Node.js. Complex server logic, API, high performance and scalability.",
    databases: "Databases",
    databasesDesc: "MySQL, PostgreSQL, Redis. Data structure design, query optimization, caching.",
    // Useful modal
    usefulTitle: "Useful",
    usefulDesc: "Ready builds and DLC packs",
    search: "Search...",
    builds: "Builds",
    dlcPacks: "DLC Packs",
    systems: "Systems",
    programs: "Programs",
    download: "Download",
    nothingFound: "Nothing found for",
    installation: "Installation",
    demoWork: "Demo",
    videoTutorial: "Video tutorial",
    // How I work
    howIWork: "How I work",
    howIWorkDesc: "Simple approach — do it well or don't do it at all",
    speed: "Speed",
    speedDesc: "Result on time. No delays.",
    quality: "Quality",
    qualityDesc: "Code that I'm not ashamed to show.",
    stability: "Stability",
    stabilityDesc: "Works and doesn't crash. Period.",
    support: "Support",
    supportDesc: "Bug after delivery — I fix it. Question about code — I answer. I don't abandon the project after payment.",
    noWater: "No fluff",
    noWaterDesc: "I don't promise what I can't do. I say it as it is, I do as agreed.",
    // Changelog
    changelog: "Changelog",
    changelogDesc: "Site update history",
    // Reviews
    reviewsTitle: "Reviews",
    fromUsers: "From users",
    // Donate
    donateTitle: "Support the project",
    donateDesc: "If my builds and materials were useful to you, you can support the project development",
    donateCard: "Tbank Card",
    donateCrypto: "Cryptocurrency",
    donateCardDesc: "Transfer to card",
    donateCopied: "Copied!",
    donateCopy: "Copy",
    thankYou: "Thank you for your support!",
    thankYouDesc: "Every donation helps develop the project and add new builds",
    // Contact
    contacts: "Contacts",
    workTogether: "Let's work together",
    contactDesc: "Contact me to discuss your project",
    mainAccount: "main",
    secondAccount: "second account",
    copied: "Copied",
    copy: "Copy",
    // Footer
    allRights: "All rights reserved.",
    // Notifications
    linkCopied: "Link copied",
    forDiscord: "for Discord",
  }
};

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMenuClosing, setMobileMenuClosing] = useState(false);
  const [usefulModalOpen, setUsefulModalOpen] = useState(false);
  const [modalClosing, setModalClosing] = useState(false);
  const [changelogModalOpen, setChangelogModalOpen] = useState(false);
  const [changelogModalClosing, setChangelogModalClosing] = useState(false);
  const [activeTab, setActiveTab] = useState<'builds' | 'dlc' | 'systems' | 'programs'>('builds');
  const [scrollY, setScrollY] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [shareNotification, setShareNotification] = useState<string | null>(null);
  const [language, setLanguage] = useState<'ru' | 'en'>('ru');
  const [donateModalOpen, setDonateModalOpen] = useState(false);
  const [donateModalClosing, setDonateModalClosing] = useState(false);
  // Получаем переводы
  const t = translations[language];

  // Закрытие модального окна доната
  const closeDonateModal = () => {
    setDonateModalClosing(true);
    setTimeout(() => {
      setDonateModalOpen(false);
      setDonateModalClosing(false);
    }, 300);
  };

  // Поделиться в Telegram
  const shareToTelegram = (title: string, type: string) => {
    const text = `${title} (${type}) — скачать на kally.dev`;
    const url = window.location.href;
    window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, '_blank');
  };

  // Поделиться в Discord (копирование)
  const shareToDiscord = (title: string, type: string) => {
    const text = `**${title}** (${type}) — скачать на kally.dev\n${window.location.href}`;
    navigator.clipboard.writeText(text).then(() => {
      setShareNotification(title);
      setTimeout(() => setShareNotification(null), 3000);
    }).catch(() => {
      // Fallback для старых браузеров
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setShareNotification(title);
      setTimeout(() => setShareNotification(null), 3000);
    });
  };

  // Копирование Discord в буфер обмена
  const copyDiscord = () => {
    navigator.clipboard.writeText("aurawalls");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Плавное закрытие мобильного меню
  const closeMobileMenu = () => {
    setMobileMenuClosing(true);
    setTimeout(() => {
      setMobileMenuOpen(false);
      setMobileMenuClosing(false);
    }, 300);
  };

  // Плавное закрытие модального окна
  const closeModal = () => {
    setModalClosing(true);
    setTimeout(() => {
      setUsefulModalOpen(false);
      setModalClosing(false);
      setSearchQuery("");
    }, 300);
  };

  // Плавное закрытие модального окна Changelog
  const closeChangelogModal = () => {
    setChangelogModalClosing(true);
    setTimeout(() => {
      setChangelogModalOpen(false);
      setChangelogModalClosing(false);
    }, 300);
  };

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    
    // Add smooth scroll behavior to html
    document.documentElement.style.scrollBehavior = 'smooth';
    
    // Защита от копирования
    const preventCopy = (e: Event) => e.preventDefault();
    const preventContextMenu = (e: MouseEvent) => e.preventDefault();
    const preventKeyboard = (e: KeyboardEvent) => {
      // Ctrl+C, Ctrl+U, Ctrl+S, F12
      if ((e.ctrlKey && (e.key === 'c' || e.key === 'u' || e.key === 's')) || e.key === 'F12') {
        e.preventDefault();
      }
    };
    
    document.addEventListener('copy', preventCopy);
    document.addEventListener('cut', preventCopy);
    document.addEventListener('contextmenu', preventContextMenu);
    document.addEventListener('keydown', preventKeyboard);
    
    // Отключаем выделение текста через CSS
    document.body.style.userSelect = 'none';
    document.body.style.webkitUserSelect = 'none';
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.documentElement.style.scrollBehavior = '';
      document.removeEventListener('copy', preventCopy);
      document.removeEventListener('cut', preventCopy);
      document.removeEventListener('contextmenu', preventContextMenu);
      document.removeEventListener('keydown', preventKeyboard);
      document.body.style.userSelect = '';
      document.body.style.webkitUserSelect = '';
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    smoothScrollTo(sectionId);
    setMobileMenuOpen(false);
  };

  const builds = [
    {
      id: "calamity-rp",
      title: "Calamity RP",
      type: "RolePlay",
      description: "Полноценная RolePlay сборка с проработанной экономикой, системой фракций, бизнесов, домов и транспорта. Включает все необходимые системы для запуска сервера.",
      tags: ["RolePlay", "C#", "React", "MySQL", "Full Systems"],
      icon: "flame",
      gradient: "from-white/10 to-gray-500/10",
      accentColor: "white",
      stats: { systems: "50+", players: "500+", rating: 5.0 },
      warning: "Могут быть баги, не фиксил",
      downloads: [
        { label: "Скачать", url: "https://drive.google.com/file/d/1IAGHMSve-4sDToiO8ZhhQJqFT2feh7h2/view" }
      ],
      dateAdded: "2024-12-15",
      popularity: 85,
    },
    {
      id: "planet-dm",
      title: "Planet DM",
      type: "DeathMatch",
      description: "Динамичная DeathMatch сборка с уникальными режимами игры, системой рангов, кастомным оружием и картами. Оптимизирована для высокого онлайна.",
      tags: ["DeathMatch", "C#", "TypeScript", "Fast-Paced", "PvP"],
      icon: "globe",
      gradient: "from-gray-400/10 to-white/10",
      accentColor: "gray",
      stats: { modes: "15+", maps: "30+", rating: 4.9 },
      downloads: [
        { label: "Скачать", url: "https://www.mediafire.com/folder/f3igohdfre05o/Planet+DM" }
      ],
      dateAdded: "2024-11-20",
      popularity: 72,
    },
    {
      id: "redage-v3",
      title: "RedAge V3",
      type: "RolePlay",
      description: "Продвинутая версия RedAge с улучшенной оптимизацией, новыми системами и полным рефакторингом кода. Стабильная работа на высоком онлайне.",
      tags: ["RolePlay", "C#", "React", "Redux", "Optimized"],
      icon: "circle",
      gradient: "from-white/10 to-gray-400/10",
      accentColor: "white",
      stats: { version: "V3", uptime: "99.9%", rating: 5.0 },
      videoTutorial: "https://www.youtube.com/watch?v=LzkXVzAZVKo&list=LL&index=3",
      downloads: [
        { label: "Скачать", url: "https://github.com/ragemp-pro/redage_v3" }
      ],
      dateAdded: "2025-01-10",
      popularity: 98,
    },
    {
      id: "storm-dm",
      title: "Storm DM",
      type: "DeathMatch",
      description: "Новейшая DeathMatch сборка с полным фиксом всех багов. Включает уникальные режимы, систему турниров и продвинутую античит защиту.",
      tags: ["DeathMatch", "NEW", "Full Fix", "Anti-Cheat", "Tournaments"],
      icon: "bolt",
      gradient: "from-gray-500/10 to-white/10",
      accentColor: "gray",
      stats: { fixes: "100%", features: "NEW", rating: 5.0 },
      downloads: [
        { label: "Скачать", url: "https://www.mediafire.com/folder/l6o9y6ahinpsr/storm+dm+(new,+full+fix)" }
      ],
      dateAdded: "2025-01-15",
      popularity: 95,
    },
    {
      id: "astra-fix",
      title: "Astra Fix",
      type: "RolePlay",
      description: "Полностью исправленная и оптимизированная RolePlay сборка. Все баги устранены, добавлены новые системы и улучшена производительность. Идеальна для стабильного сервера.",
      tags: ["RolePlay", "Full Fix", "C#", "Optimized", "Stable"],
      icon: "star",
      gradient: "from-white/10 to-gray-500/10",
      accentColor: "white",
      stats: { fixes: "100%", stability: "MAX", rating: 5.0 },
      downloads: [
        { label: "Скачать", url: "https://drive.google.com/file/d/13HFt7YFp6uodb5rk-KhpZBY6EG73CRM3/view?usp=sharing" }
      ],
      dateAdded: "2025-01-05",
      popularity: 88,
    },
    {
      id: "aqua",
      title: "Aqua",
      type: "RolePlay",
      description: "RolePlay сборка от Sidney. Полная сборка с базой данных, готовая к развёртыванию. Качественный код и стабильная работа.",
      tags: ["RolePlay", "Full Build", "C#", "by Sidney"],
      icon: "droplet",
      gradient: "from-white/10 to-gray-500/10",
      accentColor: "white",
      stats: { author: "Sidney", build: "Full", rating: 5.0 },
      downloads: [
        { label: "Скачать", url: "https://disk.yandex.ru/d/1PV2rnaD75xgug" },
        { label: "Запасная", url: "https://drive.google.com/file/d/1FPJPZzX5Fw47WuENV4TeaTVF-ygDBr6e/view?usp=sharing" },
        { label: "База данных", url: "https://disk.yandex.ru/d/bnJYBPxR33ivkA" },
      ],
      dateAdded: "2025-01-12",
      popularity: 76,
    },
    {
      id: "shadow",
      title: "Shadow",
      type: "RolePlay",
      description: "Качественная RolePlay сборка с проработанными системами. Стабильная работа и оптимизированный код для комфортной игры.",
      tags: ["RolePlay", "Stable", "C#", "Optimized"],
      icon: "shadow",
      gradient: "from-gray-400/10 to-white/10",
      accentColor: "gray",
      stats: { quality: "High", stability: "MAX", rating: 5.0 },
      downloads: [
        { label: "Скачать", url: "https://drive.google.com/file/d/1qQSlOh0cEUbxnUISZZ82C7P9tx-qHprh/view" },
      ],
      dateAdded: "2025-01-18",
      popularity: 82,
    },
  ];

  const dlcPacks = [
    {
      title: "DLC ASTRA RP",
      date: "2024",
      description: "DLC пак от ASTRA RP с качественными моделями транспорта, одежды и аксессуарами для RolePlay серверов.",
      icon: "star",
      gradient: "from-white/10 to-gray-500/10",
      tags: ["RolePlay", "Vehicles", "Clothes", "ASTRA"],
      downloads: [
        { label: "Скачать", url: "https://mega.nz/file/PtwAVD7B#0j_HB89fExOAFULfFMCfWkp0LILvb7ZV5-q5UWl12h4" }
      ],
    },
    {
      title: "DLC Galaxy DM",
      date: "2024",
      description: "DLC пак для DeathMatch серверов Galaxy. Включает модели оружия, транспорта и другой контент для DM.",
      icon: "globe",
      gradient: "from-gray-400/10 to-white/10",
      tags: ["DeathMatch", "Weapons", "Vehicles", "Galaxy"],
      downloads: [
        { label: "Скачать", url: "https://drive.google.com/file/d/1pJ4HCb9OC6kXRGYiPyl-uk529Kcu9eyR/view" }
      ],
    },
    {
      title: "Dlcpacks Majestic",
      date: "01.07.2024",
      description: "Полный пак DLC контента от Majestic. Включает эксклюзивные модели транспорта, одежды и аксессуаров для вашего сервера.",
      icon: "crown",
      gradient: "from-white/10 to-gray-500/10",
      tags: ["Vehicles", "Clothes", "Accessories", "Premium"],
      downloads: [
        { label: "Скачать", url: "https://disk.yandex.ru/d/VCiHOtpbSprWHA" }
      ],
    },
    {
      title: "CrystalRP-DLC",
      date: "2024",
      description: "DLC пак от CrystalRP с уникальным контентом. Качественные модели и текстуры для улучшения визуальной составляющей сервера.",
      icon: "diamond",
      gradient: "from-gray-400/10 to-white/10",
      tags: ["Models", "Textures", "Quality", "Unique"],
      downloads: [
        { label: "Скачать", url: "https://cloud.mail.ru/public/3xS4/yeMtAgL3t" }
      ],
    },
    {
      title: "GTA 5 RP DLC",
      date: "2024",
      description: "Масштабный DLC пак для GTA 5 RP серверов. Разделён на 3 части для удобства скачивания. Содержит огромное количество контента.",
      icon: "gamepad",
      gradient: "from-white/10 to-gray-400/10",
      tags: ["Massive", "3 Parts", "RP Content", "Full Pack"],
      downloads: [
        { label: "Часть 1", url: "https://drive.usercontent.google.com/download?id=1GSYOi93KIOAq3sceUaihLnZMGgAXq8wg&export=download&authuser=0" },
        { label: "Часть 2", url: "https://drive.usercontent.google.com/download?id=1viizJbdBUDA9PH0T6TTWAPkhhjWACtsP&export=download&authuser=0" },
        { label: "Часть 3", url: "https://drive.usercontent.google.com/download?id=15w8IkpwsaDsYtqrH6pDl1Wl5CIoXxbBT&export=download&authuser=0" },
      ],
    },
  ];

  const systems = [
    {
      title: "Залом в наручники",
      subtitle: "Как на Majestic RP",
      description: "Система залома человека в наручники как на Majestic RP.",
      icon: "handcuffs",
      tags: ["Majestic", "Fractions", "RedAge V3"],
      tutorial: "arrestSuspect.js → client_packages, в index.js добавить require(\"./arrestSuspect.js\"); FractionCommands.cs → redage_v3/dotnet/resources/NeptuneEvo/Fractions",
      downloads: [
        { label: "GitHub", url: "https://github.com/Swychs/zalom-majestic-by-soaw" }
      ],
    },
    {
      title: "Majestic Dice",
      subtitle: "RedAge V3",
      description: "Система для RedAge V3 — бросай кубики и получай деньги.",
      icon: "dice",
      tags: ["Casino", "Dice", "RedAge V3", "Money"],
      downloads: [
        { label: "Скачать", url: "https://drive.google.com/file/d/1bhrxUhxkBxNeaxfYmOyRgbo6holfG2yA/view" }
      ],
    },
    {
      title: "F2 Majestic",
      subtitle: "RedAge V3",
      description: "Меню F2 как на Majestic RP для RedAge V3.",
      icon: "menu",
      tags: ["Majestic", "Menu", "RedAge V3", "F2"],
      warning: "Тутор на установку внутри файла",
      downloads: [
        { label: "Скачать", url: "https://www.mediafire.com/file/ntoo9gqaferco3k/%25D1%2581%25D0%25BB%25D0%25B8%25D0%25B2_f2_majestic__redage_v3_fix_%25282%2529.rar/file" }
      ],
    },
    {
      title: "Оружие за спиной",
      subtitle: "RedAge V3",
      description: "Скрипт для прикрепления неактивного оружия к телу персонажа на сервере RAGE Multiplayer.",
      icon: "weapon",
      tags: ["RedAge V3", "Weapon", "Attachment", "Script"],
      warning: "Нужно сделать дополнительную доработку скрипта",
      tutorial: "1. Распаковать архив в папку сервера\n2. В конце src_client/index.js добавить:\nrequire('./player/attachment/body.js');\nrequire('./player/attachment/sync.js');\n3. В conf.json: \"enable-nodejs\": true\n4. Билд: npm run build в папке src_client",
      demo: "https://imgur.com/GSJJap8",
      downloads: [
        { label: "Скачать", url: "https://drive.google.com/file/d/1wTy1-54b63v_zclM4aHxTDNc9zXxO9nJ/view" }
      ],
    },
  ];

  const programs = [
    {
      title: "NVM (Node Version Manager)",
      description: "Менеджер версий Node.js. Позволяет легко устанавливать и переключаться между разными версиями Node.js.",
      icon: "terminal",
      category: "Version Manager",
      tags: ["Node.js", "NPM", "CLI", "Version"],
      links: [
        { label: "Windows", url: "https://github.com/coreybutler/nvm-windows/releases" },
        { label: "Linux/Mac", url: "https://github.com/nvm-sh/nvm" },
      ],
    },
    {
      title: "HeidiSQL",
      description: "Бесплатный и мощный клиент для работы с базами данных MySQL, MariaDB, PostgreSQL, SQLite и MS SQL.",
      icon: "database",
      category: "База данных",
      tags: ["MySQL", "MariaDB", "PostgreSQL", "Free"],
      links: [
        { label: "Скачать", url: "https://www.heidisql.com/download.php" },
        { label: "Сайт", url: "https://www.heidisql.com/" },
      ],
    },
    {
      title: "MariaDB",
      description: "Быстрая и надёжная SQL база данных. Форк MySQL с открытым исходным кодом и улучшенной производительностью.",
      icon: "server",
      category: "База данных",
      tags: ["SQL", "Database", "Open Source", "Server"],
      links: [
        { label: "Скачать", url: "https://mariadb.org/download/" },
        { label: "Документация", url: "https://mariadb.com/kb/en/" },
      ],
    },
    {
      title: "Redis",
      description: "In-memory хранилище данных. Используется для кэширования, сессий и очередей сообщений.",
      icon: "database",
      category: "Кэширование",
      tags: ["Cache", "NoSQL", "In-Memory", "Fast"],
      links: [
        { label: "Windows", url: "https://github.com/microsoftarchive/redis/releases" },
        { label: "Сайт", url: "https://redis.io/" },
      ],
    },
    {
      title: "Visual Studio Code",
      description: "Лёгкий и мощный редактор кода от Microsoft. Поддержка множества языков и расширений.",
      icon: "code",
      category: "Редактор",
      tags: ["Editor", "Free", "Extensions", "Microsoft"],
      links: [
        { label: "Скачать", url: "https://code.visualstudio.com/download" },
      ],
    },
    {
      title: "Visual Studio 2022",
      description: "Полноценная IDE для разработки на C#, .NET и других языках. Необходима для работы с RAGE:MP серверами.",
      icon: "code",
      category: "IDE",
      tags: ["C#", ".NET", "IDE", "Microsoft"],
      links: [
        { label: "Скачать", url: "https://visualstudio.microsoft.com/downloads/" },
      ],
    },
    {
      title: "Node.js",
      description: "JavaScript runtime для серверной разработки. Необходим для работы с клиентскими скриптами RAGE:MP.",
      icon: "terminal",
      category: "Runtime",
      tags: ["JavaScript", "NPM", "Backend", "Runtime"],
      links: [
        { label: "Скачать", url: "https://nodejs.org/en/download/" },
      ],
    },
    {
      title: ".NET SDK",
      description: "SDK для разработки на C# и .NET. Обязателен для компиляции серверной части RAGE:MP.",
      icon: "package",
      category: "SDK",
      tags: ["C#", ".NET", "SDK", "Microsoft"],
      links: [
        { label: "Скачать", url: "https://dotnet.microsoft.com/download" },
      ],
    },
    {
      title: "Git",
      description: "Система контроля версий. Используется для управления кодом и совместной разработки.",
      icon: "git",
      category: "Version Control",
      tags: ["Git", "GitHub", "Version Control", "Free"],
      links: [
        { label: "Скачать", url: "https://git-scm.com/downloads" },
      ],
    },
    {
      title: "FileZilla",
      description: "FTP клиент для загрузки файлов на сервер. Поддержка FTP, SFTP и FTPS.",
      icon: "folder",
      category: "FTP",
      tags: ["FTP", "SFTP", "Upload", "Free"],
      links: [
        { label: "Скачать", url: "https://filezilla-project.org/download.php" },
      ],
    },
    {
      title: "7-Zip",
      description: "Бесплатный архиватор с высокой степенью сжатия. Поддержка RAR, ZIP, 7z и других форматов.",
      icon: "folder",
      category: "Архиватор",
      tags: ["Archive", "ZIP", "RAR", "Free"],
      links: [
        { label: "Скачать", url: "https://www.7-zip.org/download.html" },
      ],
    },
    {
      title: "Notepad++",
      description: "Продвинутый текстовый редактор с подсветкой синтаксиса. Лёгкий и быстрый.",
      icon: "code",
      category: "Редактор",
      tags: ["Editor", "Lightweight", "Free", "Windows"],
      links: [
        { label: "Скачать", url: "https://notepad-plus-plus.org/downloads/" },
      ],
    },
    {
      title: "PuTTY",
      description: "SSH клиент для подключения к удалённым серверам. Необходим для управления VPS/VDS.",
      icon: "terminal",
      category: "SSH",
      tags: ["SSH", "Terminal", "Remote", "Free"],
      links: [
        { label: "Скачать", url: "https://www.putty.org/" },
      ],
    },
  ];

  const reviews = [
    { name: "whxami", role: "Developer", text: "Сборки работают стабильно. Без лагов.", rating: 5 },
    { name: "m1rage", role: "Server Owner", text: "Поднял сервер за вечер. Всё из коробки.", rating: 5 },
    { name: "kxzex", role: "Scripter", text: "Чистый код, легко кастомизировать.", rating: 5 },
    { name: "void_", role: "Admin", text: "DLC работают. Установка 5 минут.", rating: 5 },
  ];

  const changelog = [
    {
      date: "28.01.2025",
      version: "v2.9",
      title: "Кнопки поделиться",
      changes: [
        "Кнопки «Поделиться» в Telegram и Discord",
        "Улучшен поиск по всем категориям",
      ],
      type: "feature",
    },
    {
      date: "25.01.2025",
      version: "v2.8",
      title: "Новые DLC паки",
      changes: [
        "Добавлен DLC ASTRA RP — пак для RolePlay серверов",
        "Добавлен DLC Galaxy DM — пак для DeathMatch серверов",
        "Ссылки на Mega и Google Drive",
      ],
      type: "content",
    },
    {
      date: "22.01.2025",
      version: "v2.7",
      title: "NVM добавлен в программы",
      changes: [
        "Добавлен NVM (Node Version Manager) в раздел «Программы»",
        "Ссылки для Windows и Linux/Mac",
        "Менеджер версий Node.js",
      ],
      type: "feature",
    },
    {
      date: "20.01.2025",
      version: "v2.6",
      title: "Программы и утилиты",
      changes: [
        "Добавлен раздел «Программы» с полезными утилитами",
        "HeidiSQL, MariaDB, Redis — работа с БД",
        "VS Code, Visual Studio, Node.js — разработка",
        "Git, FileZilla, PuTTY — инструменты",
      ],
      type: "feature",
    },
    {
      date: "15.01.2025",
      version: "v2.5",
      title: "Новые системы",
      changes: [
        "Добавлена система «Оружие за спиной»",
        "Добавлена система «F2 Majestic»",
        "Добавлена система «Majestic Dice»",
      ],
      type: "feature",
    },
    {
      date: "10.01.2025",
      version: "v2.4",
      title: "Новые сборки",
      changes: [
        "Добавлена сборка Shadow (RolePlay)",
        "Добавлена сборка Aqua by Sidney",
        "Видео-тутор для RedAge V3",
      ],
      type: "feature",
    },
    {
      date: "05.01.2025",
      version: "v2.3",
      title: "DLC Паки",
      changes: [
        "Добавлен GTA 5 RP DLC (3 части)",
        "Добавлен CrystalRP-DLC",
        "Добавлен Dlcpacks Majestic",
      ],
      type: "content",
    },
    {
      date: "01.01.2025",
      version: "v2.0",
      title: "Редизайн сайта",
      changes: [
        "Полный редизайн в чёрно-белом стиле",
        "Добавлен прелоадер-терминал",
        "Плавные анимации при скролле",
        "Поиск по сборкам и DLC",
      ],
      type: "update",
    },
  ];

  // Form submit removed

  // Фильтрация по поиску
  const filteredBuilds = builds.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  
  const filteredDLC = dlcPacks.filter(d => 
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  
  const filteredSystems = systems.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredPrograms = programs.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Показать прелоадер
  if (loading) {
    return <Preloader onComplete={() => setLoading(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-white/20 selection:text-white">
      <style>{`
        * {
          scroll-behavior: smooth;
        }
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes glow-pulse {
          0%, 100% { box-shadow: 0 0 20px rgba(255, 255, 255, 0.1); }
          50% { box-shadow: 0 0 40px rgba(255, 255, 255, 0.2); }
        }
        @keyframes tab-switch {
          0% { opacity: 0; transform: translateX(-10px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes pulse-glow {
          0%, 100% { filter: drop-shadow(0 0 10px rgba(255,255,255,0.1)); }
          50% { filter: drop-shadow(0 0 25px rgba(255,255,255,0.3)); }
        }
        .animate-slide-up { animation: slide-up 0.8s ease-out forwards; }
        .animate-bounce-slow { animation: bounce-slow 3s ease-in-out infinite; }
        .animate-pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
        .animate-slide-up-delay { animation: slide-up 0.8s ease-out 0.2s forwards; opacity: 0; }
        .animate-slide-up-delay2 { animation: slide-up 0.8s ease-out 0.4s forwards; opacity: 0; }
        .animate-fade-in { animation: fade-in 1s ease-out forwards; }
        .animate-tab-switch { animation: tab-switch 0.4s ease-out forwards; }
        .gradient-text {
          background: linear-gradient(90deg, #ffffff, #a0a0a0, #ffffff, #c0c0c0, #ffffff);
          background-size: 300% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
        }
        .gradient-text-static {
          background: linear-gradient(135deg, #ffffff 0%, #888888 50%, #ffffff 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: gradient-shift 3s ease infinite;
        }
        .card-hover { 
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); 
        }
        .card-hover:hover { 
          transform: translateY(-5px); 
          border-color: rgba(255, 255, 255, 0.2); 
          box-shadow: 0 20px 40px rgba(0,0,0,0.5); 
        }
        .glass { 
          background: rgba(10, 10, 10, 0.9); 
          backdrop-filter: blur(20px); 
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .btn-shine {
          position: relative;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .btn-download {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #ffffff 0%, #e0e0e0 25%, #1a1a1a 50%, #333333 75%, #ffffff 100%);
          background-size: 300% 300%;
          animation: download-gradient 4s ease infinite;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        @keyframes download-gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        /* download-shine removed - hover only */
        .nav-link {
          position: relative;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .project-tab {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .project-tab:hover {
          transform: translateX(5px);
        }
        .project-details {
          transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .mobile-menu {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .section-fade {
          opacity: 0;
          transform: translateY(20px);
          transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .section-fade.visible {
          opacity: 1;
          transform: translateY(0);
        }
      `}</style>

      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${scrollY > 50 ? "glass border-b border-white/5" : ""}`}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold gradient-text cursor-pointer transition-all duration-300 hover:scale-105">
            kally.dev
          </h1>
          {/* Desktop Navigation - всегда видимые кнопки */}
          <div className="flex items-center space-x-4 md:space-x-8">
            <a href="#services" onClick={(e) => handleNavClick(e, 'services')} className="nav-link text-gray-500 hover:text-white text-xs md:text-sm uppercase tracking-wider hidden sm:block">{t.services}</a>
            <button onClick={() => setUsefulModalOpen(true)} className="nav-link text-gray-500 hover:text-white text-xs md:text-sm uppercase tracking-wider hidden sm:block transition-all duration-300 hover:scale-105">{t.useful}</button>
            <button onClick={() => setChangelogModalOpen(true)} className="nav-link text-gray-500 hover:text-white text-xs md:text-sm uppercase tracking-wider hidden sm:block transition-all duration-300 hover:scale-105">{t.updates}</button>
            <a href="#reviews" onClick={(e) => handleNavClick(e, 'reviews')} className="nav-link text-gray-500 hover:text-white text-xs md:text-sm uppercase tracking-wider hidden sm:block">{t.reviews}</a>
            <button onClick={() => setDonateModalOpen(true)} className="nav-link text-gray-500 hover:text-white text-xs md:text-sm uppercase tracking-wider hidden sm:block transition-all duration-300 hover:scale-105">{t.donate}</button>
            {/* Переключатель языка */}
            <button 
              onClick={() => setLanguage(language === 'ru' ? 'en' : 'ru')} 
              className="text-gray-500 hover:text-white text-xs font-medium uppercase tracking-wider hidden sm:flex items-center gap-1 transition-all duration-300 hover:scale-105 bg-white/5 px-2 py-1 rounded-lg border border-white/10 hover:border-white/20"
            >
              {language === 'ru' ? 'EN' : 'RU'}
            </button>
            <a href="#contact" onClick={(e) => handleNavClick(e, 'contact')} className="bg-white text-black hover:bg-gray-200 px-3 md:px-5 py-2 rounded-lg text-xs md:text-sm font-medium transition-all duration-300 btn-shine hover:shadow-lg hover:shadow-white/10">
              {t.contact}
            </a>
            {/* Mobile menu button */}
            <button className="sm:hidden text-gray-400 hover:text-white transition-all duration-300" onClick={() => mobileMenuOpen ? closeMobileMenu() : setMobileMenuOpen(true)}>
              {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile menu - показывается только на маленьких экранах */}
        {mobileMenuOpen && (
          <div className={`sm:hidden glass border-t border-white/5 mobile-menu overflow-hidden transition-all duration-300 ${mobileMenuClosing ? 'max-h-0 opacity-0' : 'max-h-64 opacity-100'}`}>
            <div className="px-6 py-4 space-y-4">
              <a href="#services" onClick={(e) => { handleNavClick(e, 'services'); closeMobileMenu(); }} className="block text-gray-400 hover:text-white transition-all duration-300 hover:translate-x-2">{t.services}</a>
              <button onClick={() => { setUsefulModalOpen(true); closeMobileMenu(); }} className="block text-gray-400 hover:text-white transition-all duration-300 hover:translate-x-2 text-left w-full">{t.useful}</button>
              <button onClick={() => { setChangelogModalOpen(true); closeMobileMenu(); }} className="block text-gray-400 hover:text-white transition-all duration-300 hover:translate-x-2 text-left w-full">{t.updates}</button>
              <a href="#reviews" onClick={(e) => { handleNavClick(e, 'reviews'); closeMobileMenu(); }} className="block text-gray-400 hover:text-white transition-all duration-300 hover:translate-x-2">{t.reviews}</a>
              <button onClick={() => { setDonateModalOpen(true); closeMobileMenu(); }} className="block text-gray-400 hover:text-white transition-all duration-300 hover:translate-x-2 text-left w-full">{t.donate}</button>
              {/* Переключатель языка в мобильном меню */}
              <button 
                onClick={() => { setLanguage(language === 'ru' ? 'en' : 'ru'); closeMobileMenu(); }} 
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-all duration-300"
              >
                <span className="text-xs bg-white/10 px-2 py-1 rounded">{language === 'ru' ? 'RU' : 'EN'}</span>
                <span className="text-sm">{language === 'ru' ? 'Switch to English' : 'Переключить на русский'}</span>
              </button>
              <a href="#contact" onClick={(e) => { handleNavClick(e, 'contact'); closeMobileMenu(); }} className="block bg-white text-black text-center py-2 rounded-lg font-medium transition-all duration-300 hover:bg-gray-200">{t.contact}</a>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <AnimatedSection animation="blur" duration={800}>
            <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2 mb-8 transition-all duration-300 hover:bg-white/10 hover:border-white/20">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-sm text-gray-400">{t.available}</span>
            </div>
          </AnimatedSection>

          <AnimatedSection animation="slide-up" delay={100} duration={900}>
            <h2 className="text-5xl md:text-7xl lg:text-8xl font-extrabold mb-6 leading-tight">
              {t.heroTitle1}
              <br />
              <span className="gradient-text">{t.heroTitle2}</span>
            </h2>
          </AnimatedSection>

          <AnimatedSection animation="fade-up" delay={300} duration={800}>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg md:text-xl mb-10 leading-relaxed">
              {t.heroDesc}
            </p>
          </AnimatedSection>

          <AnimatedSection animation="fade-up" delay={500} duration={800}>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <a href="#contact" onClick={(e) => handleNavClick(e, 'contact')} className="group relative bg-white text-black hover:bg-gray-100 px-8 py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 btn-shine hover:shadow-xl hover:shadow-white/10 hover:scale-105">
                <span>{t.orderProject}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </a>
              <button onClick={() => setUsefulModalOpen(true)} className="border border-white/20 hover:border-white/40 hover:bg-white/5 px-8 py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 hover:scale-105">
                <span>{t.myWorks}</span>
                <ChevronDownIcon />
              </button>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Welcome Text - Приветственный блок */}
      <section className="py-16 max-w-4xl mx-auto px-4">
        <AnimatedSection animation="fade-up" delay={100} duration={800}>
          <div className="bg-gradient-to-br from-white/[0.03] to-transparent rounded-2xl border border-white/5 p-8 md:p-10 relative overflow-hidden group hover:border-white/10 transition-all duration-500">
            {/* Декоративный элемент */}
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-white/40 via-white/20 to-transparent rounded-full" />
            
            <div className="pl-6">
              <h3 className="text-2xl md:text-3xl font-bold mb-4 gradient-text-static">{t.welcomeTitle}</h3>
              <p className="text-gray-400 leading-relaxed mb-6 text-lg">
                {t.welcomeDesc}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 text-gray-500 group-hover:text-gray-400 transition-colors duration-500">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 text-emerald-400">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span className="text-sm">{t.verifiedBuilds}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-500 group-hover:text-gray-400 transition-colors duration-500">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 text-emerald-400">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span className="text-sm">{t.detailedInstructions}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-500 group-hover:text-gray-400 transition-colors duration-500">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 text-emerald-400">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span className="text-sm">{t.regularUpdates}</span>
                </div>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* Stats */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <AnimatedSection delay={0} animation="scale" duration={600}>
            <div className="transition-all duration-500 hover:scale-110 cursor-default group">
              <AnimatedCounter target={15} suffix="+" />
              <p className="text-gray-600 mt-2 group-hover:text-gray-400 transition-colors">{t.projects}</p>
            </div>
          </AnimatedSection>
          <AnimatedSection delay={150} animation="scale" duration={600}>
            <div className="transition-all duration-500 hover:scale-110 cursor-default group">
              <AnimatedCounter target={1} suffix="+" />
              <p className="text-gray-600 mt-2 group-hover:text-gray-400 transition-colors">{t.yearExp}</p>
            </div>
          </AnimatedSection>
          <AnimatedSection delay={300} animation="scale" duration={600}>
            <div className="transition-all duration-500 hover:scale-110 cursor-default group">
              <RandomCounter />
              <p className="text-gray-600 mt-2 group-hover:text-gray-400 transition-colors">{t.linesOfCode}</p>
            </div>
          </AnimatedSection>
          <AnimatedSection delay={450} animation="scale" duration={600}>
            <div className="transition-all duration-500 hover:scale-110 cursor-default group">
              <AnimatedCounter target={30} suffix="+" />
              <p className="text-gray-600 mt-2 group-hover:text-gray-400 transition-colors">{t.clients}</p>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-24 max-w-6xl mx-auto px-4 scroll-mt-20">
        <AnimatedSection animation="blur" duration={800}>
          <div className="text-center mb-16">
            <h3 className="text-sm uppercase tracking-widest text-gray-500 mb-4">{t.whatIDo}</h3>
            <h2 className="text-4xl md:text-5xl font-bold gradient-text-static">{t.techStack}</h2>
          </div>
        </AnimatedSection>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <AnimatedSection delay={0} animation="fade-right" duration={700}>
            <div className="bg-[#0a0a0a] p-8 rounded-2xl border border-white/5 card-hover group h-full">
              <div className="text-white/80 mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                <LayoutIcon />
              </div>
              <h3 className="text-xl font-bold mb-3 group-hover:text-white/90 transition-colors">{t.frontend}</h3>
              <p className="text-gray-500 leading-relaxed mb-4 group-hover:text-gray-400 transition-colors">{t.frontendDesc}</p>
              <div className="flex flex-wrap gap-2">
                {["React", "TypeScript", "Redux", "SCSS"].map((t, i) => (
                  <span key={t} className="text-xs bg-white/5 text-gray-400 px-3 py-1 rounded-full border border-white/10 transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:scale-105" style={{ transitionDelay: `${i * 50}ms` }}>{t}</span>
                ))}
              </div>
            </div>
          </AnimatedSection>
          <AnimatedSection delay={150} animation="fade-up" duration={700}>
            <div className="bg-[#0a0a0a] p-8 rounded-2xl border border-white/5 card-hover group h-full">
              <div className="text-white/80 mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                <CodeIcon />
              </div>
              <h3 className="text-xl font-bold mb-3 group-hover:text-white/90 transition-colors">{t.backend}</h3>
              <p className="text-gray-500 leading-relaxed mb-4 group-hover:text-gray-400 transition-colors">{t.backendDesc}</p>
              <div className="flex flex-wrap gap-2">
                {["C#", ".NET", "Node.js", "REST API"].map((t, i) => (
                  <span key={t} className="text-xs bg-white/5 text-gray-400 px-3 py-1 rounded-full border border-white/10 transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:scale-105" style={{ transitionDelay: `${i * 50}ms` }}>{t}</span>
                ))}
              </div>
            </div>
          </AnimatedSection>
          <AnimatedSection delay={300} animation="fade-left" duration={700}>
            <div className="bg-[#0a0a0a] p-8 rounded-2xl border border-white/5 card-hover group h-full">
              <div className="text-white/80 mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                <DatabaseIcon />
              </div>
              <h3 className="text-xl font-bold mb-3 group-hover:text-white/90 transition-colors">{t.databases}</h3>
              <p className="text-gray-500 leading-relaxed mb-4 group-hover:text-gray-400 transition-colors">{t.databasesDesc}</p>
              <div className="flex flex-wrap gap-2">
                {["MySQL", "PostgreSQL", "Redis", "ORM"].map((t, i) => (
                  <span key={t} className="text-xs bg-white/5 text-gray-400 px-3 py-1 rounded-full border border-white/10 transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:scale-105" style={{ transitionDelay: `${i * 50}ms` }}>{t}</span>
                ))}
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Useful Modal */}
      {usefulModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          {/* Backdrop */}
          <div 
            className={`absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300 ${modalClosing ? 'opacity-0' : 'opacity-100 animate-fade-in'}`}
            onClick={closeModal}
          />
          
          {/* Modal */}
          <div className={`relative z-10 w-full max-w-5xl max-h-[90vh] mx-4 bg-[#0a0a0a] rounded-2xl border border-white/10 overflow-hidden transition-all duration-300 ${modalClosing ? 'opacity-0 scale-95 translate-y-4' : 'opacity-100 scale-100 translate-y-0 animate-slide-up'}`}>
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div>
                <h2 className="text-2xl font-bold gradient-text">{t.usefulTitle}</h2>
                <p className="text-gray-500 text-sm mt-1">{t.usefulDesc}</p>
              </div>
              <div className="flex items-center gap-3">
                {/* Поиск */}
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.search}
                    className="w-40 md:w-56 bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-white/30 transition-all duration-300"
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    <SearchIcon />
                  </div>
                </div>
                <button 
                  onClick={closeModal}
                  className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-300"
                >
                  <CloseIcon />
                </button>
              </div>
            </div>
            
            {/* Сортировка и фильтры убраны */}

            {/* Tabs - скрыты при поиске */}
            {!searchQuery && (
              <div className="flex border-b border-white/5">
                <button 
                  onClick={() => setActiveTab('builds')}
                  className={`flex-1 py-4 text-sm font-medium transition-all duration-300 relative ${
                    activeTab === 'builds' 
                      ? 'text-white' 
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {t.builds}
                  {activeTab === 'builds' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />
                  )}
                </button>
                <button 
                  onClick={() => setActiveTab('dlc')}
                  className={`flex-1 py-4 text-sm font-medium transition-all duration-300 relative ${
                    activeTab === 'dlc' 
                      ? 'text-white' 
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {t.dlcPacks}
                  {activeTab === 'dlc' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />
                  )}
                </button>
                <button 
                  onClick={() => setActiveTab('systems')}
                  className={`flex-1 py-4 text-sm font-medium transition-all duration-300 relative ${
                    activeTab === 'systems' 
                      ? 'text-white' 
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {t.systems}
                  {activeTab === 'systems' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />
                  )}
                </button>
                <button 
                  onClick={() => setActiveTab('programs')}
                  className={`flex-1 py-4 text-sm font-medium transition-all duration-300 relative ${
                    activeTab === 'programs' 
                      ? 'text-white' 
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {t.programs}
                  {activeTab === 'programs' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />
                  )}
                </button>
              </div>
            )}

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              {/* Режим поиска - показываем все категории */}
              {searchQuery ? (
                <div className="space-y-8 animate-tab-switch">
                  {/* Результаты ничего не найдено */}
                  {filteredBuilds.length === 0 && filteredDLC.length === 0 && filteredSystems.length === 0 && filteredPrograms.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <div className="text-4xl mb-4">🔍</div>
                      <p>Ничего не найдено по запросу "{searchQuery}"</p>
                    </div>
                  )}

                  {/* Сборки */}
                  {filteredBuilds.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-400 mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-emerald-400 rounded-full"></span>
                        Сборки ({filteredBuilds.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredBuilds.map((build, index) => (
                          <div 
                            key={index}
                            className="bg-[#050505] rounded-xl border border-white/5 p-5 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] group"
                          >
                            <div className="flex items-start gap-4">
                              <div className="text-white/80 group-hover:scale-110 transition-transform duration-300">
                                <BuildIcon type={build.icon} className="w-12 h-12" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-bold truncate">{build.title}</h3>
                                  <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                                    build.type === "RolePlay" 
                                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                                      : "bg-red-500/20 text-red-400 border border-red-500/30"
                                  }`}>
                                    {build.type}
                                  </span>
                                </div>
                                <p className="text-gray-500 text-sm line-clamp-2 mb-3">{build.description}</p>
                                {'videoTutorial' in build && build.videoTutorial && (
                                  <a
                                    href={build.videoTutorial as string}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 mb-3 text-xs text-red-400/80 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 hover:bg-red-500/20 transition-all duration-300"
                                  >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 flex-shrink-0">
                                      <polygon points="5 3 19 12 5 21 5 3" />
                                    </svg>
                                    <span>Видео тутор установки</span>
                                    <ExternalLinkIcon />
                                  </a>
                                )}
                                <div className="flex flex-wrap gap-2">
                                  {build.downloads.map((dl, idx) => (
                                    <a
                                      key={idx}
                                      href={dl.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 btn-download text-black px-4 py-2 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-105"
                                    >
                                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                        <polyline points="7 10 12 15 17 10" />
                                        <line x1="12" y1="15" x2="12" y2="3" />
                                      </svg>
                                      {dl.label}
                                    </a>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* DLC */}
                  {filteredDLC.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-400 mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                        DLC Паки ({filteredDLC.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredDLC.map((dlc, index) => (
                          <div 
                            key={index}
                            className="bg-[#050505] rounded-xl border border-white/5 p-5 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] group"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="text-white/80 group-hover:scale-110 transition-transform duration-300">
                                <BuildIcon type={dlc.icon} className="w-10 h-10" />
                              </div>
                              <span className="text-xs bg-white/5 text-gray-500 px-2 py-1 rounded-full">{dlc.date}</span>
                            </div>
                            <h3 className="font-bold mb-2">{dlc.title}</h3>
                            <p className="text-gray-500 text-sm line-clamp-2 mb-3">{dlc.description}</p>
                            <div className={`grid gap-2 ${dlc.downloads.length > 1 ? 'grid-cols-3' : 'grid-cols-1'}`}>
                              {dlc.downloads.map((download, idx) => (
                                <a
                                  key={idx}
                                  href={download.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-center gap-1.5 btn-download text-black py-2 px-3 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-105"
                                >
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="7 10 12 15 17 10" />
                                    <line x1="12" y1="15" x2="12" y2="3" />
                                  </svg>
                                  {download.label}
                                </a>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Системы */}
                  {filteredSystems.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-400 mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-cyan-400 rounded-full"></span>
                        Системы ({filteredSystems.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredSystems.map((system, index) => (
                          <div 
                            key={index}
                            className="bg-[#050505] rounded-xl border border-white/5 p-5 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] group flex flex-col"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="text-white/80 group-hover:scale-110 transition-transform duration-300">
                                <BuildIcon type={system.icon} className="w-10 h-10" />
                              </div>
                              <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-full border border-emerald-500/30 flex-shrink-0">{system.subtitle}</span>
                            </div>
                            <h3 className="font-bold mb-2">{system.title}</h3>
                            <p className="text-gray-500 text-sm mb-3">{system.description}</p>
                            <div className="flex flex-wrap gap-2 mt-auto">
                              {system.downloads.map((download, idx) => (
                                <a
                                  key={idx}
                                  href={download.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 btn-download text-black py-2 px-4 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-105"
                                >
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="7 10 12 15 17 10" />
                                    <line x1="12" y1="15" x2="12" y2="3" />
                                  </svg>
                                  {download.label}
                                </a>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Программы */}
                  {filteredPrograms.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-400 mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                        Программы ({filteredPrograms.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredPrograms.map((program, index) => (
                          <div 
                            key={index}
                            className="bg-[#050505] rounded-xl border border-white/5 p-5 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] group flex flex-col"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="text-white/80 group-hover:scale-110 transition-transform duration-300">
                                <BuildIcon type={program.icon} className="w-10 h-10" />
                              </div>
                              <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full border border-orange-500/30 flex-shrink-0">{program.category}</span>
                            </div>
                            <h3 className="font-bold mb-2">{program.title}</h3>
                            <p className="text-gray-500 text-sm mb-3 line-clamp-2">{program.description}</p>
                            <div className="flex flex-wrap gap-2 mt-auto">
                              {program.links.map((link, idx) => (
                                <a
                                  key={idx}
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 btn-download text-black py-2 px-4 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-105"
                                >
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                    <polyline points="15 3 21 3 21 9" />
                                    <line x1="10" y1="14" x2="21" y2="3" />
                                  </svg>
                                  {link.label}
                                </a>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}

              {!searchQuery && activeTab === 'builds' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-tab-switch">
                  {filteredBuilds.map((build, index) => (
                    <div 
                      key={index}
                      className="bg-[#050505] rounded-xl border border-white/5 p-5 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] group relative"
                    >
                      {/* Кнопка поделиться */}
                      <div className="absolute top-3 right-3">
                        <div className="relative group/share">
                          <button className="p-2 rounded-lg bg-white/5 text-gray-500 border border-white/10 hover:text-white hover:bg-white/10 transition-all duration-300">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                              <circle cx="18" cy="5" r="3" />
                              <circle cx="6" cy="12" r="3" />
                              <circle cx="18" cy="19" r="3" />
                              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                            </svg>
                          </button>
                          {/* Dropdown */}
                          <div className="absolute right-0 top-full mt-1 bg-[#0a0a0a] border border-white/10 rounded-lg overflow-hidden opacity-0 invisible group-hover/share:opacity-100 group-hover/share:visible transition-all duration-200 z-20 min-w-[120px]">
                            <button
                              onClick={() => shareToTelegram(build.title, build.type)}
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                            >
                              <SendIcon />
                              Telegram
                            </button>
                            <button
                              onClick={() => shareToDiscord(build.title, build.type)}
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                            >
                              <MessageIcon />
                              Discord
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="text-white/80 group-hover:scale-110 transition-transform duration-300">
                          <BuildIcon type={build.icon} className="w-12 h-12" />
                        </div>
                        <div className="flex-1 min-w-0 pr-16">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold truncate">{build.title}</h3>
                            <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                              build.type === "RolePlay" 
                                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                                : "bg-red-500/20 text-red-400 border border-red-500/30"
                            }`}>
                              {build.type}
                            </span>
                          </div>
                          <p className="text-gray-500 text-sm line-clamp-2 mb-3">{build.description}</p>
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {build.tags.slice(0, 4).map((tag) => (
                              <span key={tag} className="text-xs bg-white/5 text-gray-400 px-2 py-0.5 rounded-full">{tag}</span>
                            ))}
                          </div>
                          {'warning' in build && build.warning && (
                            <div className="flex items-center gap-1.5 mb-3 text-xs text-yellow-500/80 bg-yellow-500/5 border border-yellow-500/10 rounded-lg px-3 py-1.5">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 flex-shrink-0">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                                <line x1="12" y1="9" x2="12" y2="13" />
                                <line x1="12" y1="17" x2="12.01" y2="17" />
                              </svg>
                              {build.warning}
                            </div>
                          )}
                          {'videoTutorial' in build && build.videoTutorial && (
                            <a
                              href={build.videoTutorial as string}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 mb-3 text-xs text-red-400/80 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 hover:bg-red-500/20 transition-all duration-300 group/video"
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 flex-shrink-0">
                                <polygon points="5 3 19 12 5 21 5 3" />
                              </svg>
                              <span>Видео тутор установки</span>
                              <ExternalLinkIcon />
                            </a>
                          )}
                          <div className="flex flex-wrap gap-2">
                            {build.downloads.map((dl, idx) => (
                              <a
                                key={idx}
                                href={dl.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 btn-download text-black px-4 py-2 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-105"
                              >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                  <polyline points="7 10 12 15 17 10" />
                                  <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                {dl.label}
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!searchQuery && activeTab === 'dlc' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-tab-switch">
                  {dlcPacks.map((dlc, index) => (
                    <div 
                      key={index}
                      className="bg-[#050505] rounded-xl border border-white/5 p-5 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] group"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="text-white/80 group-hover:scale-110 transition-transform duration-300">
                          <BuildIcon type={dlc.icon} className="w-10 h-10" />
                        </div>
                        <span className="text-xs bg-white/5 text-gray-500 px-2 py-1 rounded-full">{dlc.date}</span>
                      </div>
                      <h3 className="font-bold mb-2">{dlc.title}</h3>
                      <p className="text-gray-500 text-sm line-clamp-2 mb-3">{dlc.description}</p>
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {dlc.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="text-xs bg-white/5 text-gray-400 px-2 py-0.5 rounded-full">{tag}</span>
                        ))}
                      </div>
                      <div className={`grid gap-2 ${dlc.downloads.length > 1 ? 'grid-cols-3' : 'grid-cols-1'}`}>
                        {dlc.downloads.map((download, idx) => (
                          <a
                            key={idx}
                            href={download.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-1.5 btn-download text-black py-2 px-3 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-105"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                            {download.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!searchQuery && activeTab === 'systems' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-tab-switch">
                  {systems.map((system, index) => (
                    <div 
                      key={index}
                      className="bg-[#050505] rounded-xl border border-white/5 p-5 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] group flex flex-col"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="text-white/80 group-hover:scale-110 transition-transform duration-300">
                          <BuildIcon type={system.icon} className="w-10 h-10" />
                        </div>
                        <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-full border border-emerald-500/30 flex-shrink-0">{system.subtitle}</span>
                      </div>
                      <h3 className="font-bold mb-2">{system.title}</h3>
                      <p className="text-gray-500 text-sm mb-3">{system.description}</p>
                      
                      {'tutorial' in system && system.tutorial && (
                        <div className="bg-white/[0.02] border border-white/5 rounded-lg p-3 mb-4">
                          <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 flex-shrink-0">
                              <circle cx="12" cy="12" r="10" />
                              <line x1="12" y1="16" x2="12" y2="12" />
                              <line x1="12" y1="8" x2="12.01" y2="8" />
                            </svg>
                            Установка
                          </div>
                          <p className="text-gray-500 text-xs leading-relaxed break-words">{system.tutorial}</p>
                        </div>
                      )}

                      {'warning' in system && system.warning && (
                        <div className="flex items-center gap-1.5 mb-3 text-xs text-yellow-500/80 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 flex-shrink-0">
                            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                          </svg>
                          {system.warning}
                        </div>
                      )}

                      {'demo' in system && system.demo && (
                        <a 
                          href={system.demo as string}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 mb-3 text-xs text-cyan-400/80 bg-cyan-500/10 border border-cyan-500/20 rounded-lg px-3 py-2 hover:bg-cyan-500/20 transition-all duration-300"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 flex-shrink-0">
                            <polygon points="5 3 19 12 5 21 5 3" />
                          </svg>
                          Демонстрация работы
                          <ExternalLinkIcon />
                        </a>
                      )}
                      
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {system.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="text-xs bg-white/5 text-gray-400 px-2 py-0.5 rounded-full">{tag}</span>
                        ))}
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mt-auto">
                        {system.downloads.map((download, idx) => (
                          <a
                            key={idx}
                            href={download.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 btn-download text-black py-2 px-4 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-105"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                            {download.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!searchQuery && activeTab === 'programs' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-tab-switch">
                  {programs.map((program, index) => (
                    <div 
                      key={index}
                      className="bg-[#050505] rounded-xl border border-white/5 p-5 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] group flex flex-col"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="text-white/80 group-hover:scale-110 transition-transform duration-300">
                          <BuildIcon type={program.icon} className="w-10 h-10" />
                        </div>
                        <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full border border-orange-500/30 flex-shrink-0">{program.category}</span>
                      </div>
                      <h3 className="font-bold mb-2">{program.title}</h3>
                      <p className="text-gray-500 text-sm mb-3">{program.description}</p>
                      
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {program.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="text-xs bg-white/5 text-gray-400 px-2 py-0.5 rounded-full">{tag}</span>
                        ))}
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mt-auto">
                        {program.links.map((link, idx) => (
                          <a
                            key={idx}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 btn-download text-black py-2 px-4 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-105"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                              <polyline points="15 3 21 3 21 9" />
                              <line x1="10" y1="14" x2="21" y2="3" />
                            </svg>
                            {link.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* What you get */}
      <section className="py-24 bg-[#030303]">
        <div className="max-w-5xl mx-auto px-4">
          <AnimatedSection animation="blur" duration={900}>
            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-5xl font-bold gradient-text-static mb-3">{t.howIWork}</h2>
              <p className="text-gray-600 text-sm max-w-md mx-auto">{t.howIWorkDesc}</p>
            </div>
          </AnimatedSection>

          {/* Main grid */}
          <AnimatedSection animation="slide-up" delay={200} duration={800}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/[0.04] rounded-2xl overflow-hidden">
              {[
                { 
                  num: "01", 
                  title: "Скорость", 
                  desc: "Результат в срок. Без переносов.",
                },
                { 
                  num: "02", 
                  title: "Качество", 
                  desc: "Код, который не стыдно показать.",
                },
                { 
                  num: "03", 
                  title: "Стабильность", 
                  desc: "Работает и не падает. Точка.",
                },
              ].map((item, i) => (
                <div key={i} className="group bg-[#050505] p-8 md:p-10 transition-all duration-500 hover:bg-[#0a0a0a] relative overflow-hidden">
                  <span className="text-[80px] md:text-[100px] font-black text-white/[0.02] absolute top-2 right-4 leading-none select-none group-hover:text-white/[0.05] group-hover:scale-110 transition-all duration-700 origin-top-right">{item.num}</span>
                  <div className="relative z-10">
                    <div className="text-xs text-gray-600 font-mono mb-6 tracking-widest group-hover:text-gray-500 transition-colors">{item.num}</div>
                    <h4 className="text-xl font-bold mb-2 group-hover:text-white group-hover:translate-x-1 transition-all duration-500">{item.title}</h4>
                    <p className="text-gray-600 text-sm leading-relaxed group-hover:text-gray-400 transition-colors duration-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </AnimatedSection>

          {/* Bottom row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/[0.04] rounded-2xl overflow-hidden mt-px">
            <div className="group bg-[#050505] p-8 md:p-10 transition-all duration-500 hover:bg-[#0a0a0a] relative">
              <span className="text-[80px] md:text-[100px] font-black text-white/[0.02] absolute top-2 right-4 leading-none select-none group-hover:text-white/[0.05] transition-all duration-700">04</span>
              <div className="relative z-10">
                <div className="text-xs text-gray-600 font-mono mb-6 tracking-widest">04</div>
                <h4 className="text-xl font-bold mb-2 group-hover:text-white transition-colors duration-500">Поддержка</h4>
                <p className="text-gray-600 text-sm leading-relaxed group-hover:text-gray-400 transition-colors duration-500">Баг после сдачи — фикшу. Вопрос по коду — отвечу. Не бросаю проект после оплаты.</p>
              </div>
            </div>
            <div className="group bg-[#050505] p-8 md:p-10 transition-all duration-500 hover:bg-[#0a0a0a] relative">
              <span className="text-[80px] md:text-[100px] font-black text-white/[0.02] absolute top-2 right-4 leading-none select-none group-hover:text-white/[0.05] transition-all duration-700">05</span>
              <div className="relative z-10">
                <div className="text-xs text-gray-600 font-mono mb-6 tracking-widest">05</div>
                <h4 className="text-xl font-bold mb-2 group-hover:text-white transition-colors duration-500">Без воды</h4>
                <p className="text-gray-600 text-sm leading-relaxed group-hover:text-gray-400 transition-colors duration-500">Не обещаю того, что не смогу сделать. Говорю как есть, делаю как договорились.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Donate Modal */}
      {donateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          {/* Backdrop */}
          <div 
            className={`absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300 ${donateModalClosing ? 'opacity-0' : 'opacity-100 animate-fade-in'}`}
            onClick={closeDonateModal}
          />
          
          {/* Modal */}
          <div className={`relative z-10 w-full max-w-md max-h-[90vh] mx-4 bg-[#0a0a0a] rounded-2xl border border-white/10 overflow-hidden transition-all duration-300 ${donateModalClosing ? 'opacity-0 scale-95 translate-y-4' : 'opacity-100 scale-100 translate-y-0 animate-slide-up'}`}>
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div>
                <h2 className="text-2xl font-bold gradient-text">{t.donateTitle}</h2>
                <p className="text-gray-500 text-sm mt-1">{t.donateDesc}</p>
              </div>
              <button 
                onClick={closeDonateModal}
                className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-300"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* DonationAlerts */}
              <a 
                href="https://www.donationalerts.com/r/kallydev"
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-[#050505] rounded-xl border border-white/5 p-5 hover:border-orange-500/30 transition-all duration-300 group hover:bg-gradient-to-br hover:from-orange-500/5 hover:to-yellow-500/5"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-500/20 to-yellow-500/20 flex items-center justify-center border border-orange-500/20 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7 text-orange-400">
                      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-white text-lg group-hover:text-orange-400 transition-colors">DonationAlerts</h3>
                    <p className="text-sm text-gray-500 group-hover:text-gray-400 transition-colors">{language === 'ru' ? 'Поддержать через DonationAlerts' : 'Support via DonationAlerts'}</p>
                  </div>
                  <div className="text-gray-600 group-hover:text-orange-400 group-hover:translate-x-1 transition-all duration-300">
                    <ExternalLinkIcon />
                  </div>
                </div>
                
                {/* Кнопка */}
                <div className="mt-4 w-full bg-gradient-to-r from-orange-500 to-yellow-500 text-black font-medium py-3 px-4 rounded-xl text-center text-sm group-hover:shadow-lg group-hover:shadow-orange-500/20 transition-all duration-300">
                  {language === 'ru' ? 'Перейти к донату' : 'Go to donate'}
                </div>
              </a>

              {/* Спасибо */}
              <div className="text-center p-4 bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 rounded-xl border border-emerald-500/10">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6 text-emerald-400">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </div>
                <h4 className="font-bold text-white mb-1">{t.thankYou}</h4>
                <p className="text-xs text-gray-500">{t.thankYouDesc}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Changelog Modal */}
      {changelogModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          {/* Backdrop */}
          <div 
            className={`absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300 ${changelogModalClosing ? 'opacity-0' : 'opacity-100 animate-fade-in'}`}
            onClick={closeChangelogModal}
          />
          
          {/* Modal */}
          <div className={`relative z-10 w-full max-w-3xl max-h-[90vh] mx-4 bg-[#0a0a0a] rounded-2xl border border-white/10 overflow-hidden transition-all duration-300 ${changelogModalClosing ? 'opacity-0 scale-95 translate-y-4' : 'opacity-100 scale-100 translate-y-0 animate-slide-up'}`}>
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div>
                <h2 className="text-2xl font-bold gradient-text">Changelog</h2>
                <p className="text-gray-500 text-sm mt-1">История обновлений сайта</p>
              </div>
              <button 
                onClick={closeChangelogModal}
                className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-300"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-3 top-2 bottom-2 w-px bg-gradient-to-b from-white/20 via-white/10 to-transparent" />

                {/* Timeline items */}
                <div className="space-y-6">
                  {changelog.map((item, index) => (
                    <div key={index} className="relative flex items-start gap-6 pl-10">
                      {/* Timeline dot */}
                      <div className={`absolute left-1.5 top-2 w-3 h-3 rounded-full border-2 ${
                        item.type === 'feature' 
                          ? 'bg-emerald-500/30 border-emerald-500/60'
                          : item.type === 'update'
                          ? 'bg-blue-500/30 border-blue-500/60'
                          : 'bg-purple-500/30 border-purple-500/60'
                      }`} />
                      
                      {/* Content */}
                      <div className="flex-1 bg-[#050505] rounded-xl border border-white/5 p-5 hover:border-white/15 transition-all duration-300 group">
                        {/* Header */}
                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            item.type === 'feature' 
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : item.type === 'update'
                              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                              : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          }`}>
                            {item.version}
                          </span>
                          <span className="text-xs text-gray-600 font-mono">{item.date}</span>
                        </div>
                        
                        {/* Title */}
                        <h3 className="text-base font-bold mb-3 group-hover:text-white transition-colors">{item.title}</h3>
                        
                        {/* Changes */}
                        <ul className="space-y-1.5">
                          {item.changes.map((change, idx) => (
                            <li key={idx} className="text-sm text-gray-500 group-hover:text-gray-400 transition-colors flex items-start gap-2">
                              <span className="w-1 h-1 rounded-full bg-white/30 flex-shrink-0 mt-2" />
                              {change}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reviews */}
      <section id="reviews" className="py-20 max-w-5xl mx-auto px-4 scroll-mt-20">
        <AnimatedSection animation="blur" duration={800}>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold gradient-text-static mb-2">{t.reviewsTitle}</h2>
            <p className="text-gray-600 text-sm">{t.fromUsers}</p>
          </div>
        </AnimatedSection>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {reviews.map((review, i) => (
            <AnimatedSection key={i} delay={i * 120} animation="fade-up" duration={700}>
              <div 
                className="group bg-gradient-to-b from-white/[0.03] to-transparent p-5 rounded-xl border border-white/[0.06] hover:border-white/20 transition-all duration-500 hover:bg-white/[0.02] hover:-translate-y-1 h-full"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-medium text-white/70 group-hover:bg-white/20 group-hover:scale-110 transition-all duration-300">
                    {review.name[0].toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white/90 group-hover:text-white transition-colors">{review.name}</div>
                    <div className="text-[10px] text-white/30 uppercase tracking-wider group-hover:text-white/50 transition-colors">{review.role}</div>
                  </div>
                </div>
                <p className="text-white/50 text-sm leading-relaxed group-hover:text-white/70 transition-colors duration-300">
                  {review.text}
                </p>
                <div className="flex gap-0.5 mt-3">
                  {Array.from({ length: review.rating }).map((_, j) => (
                    <div key={j} className="w-1 h-1 rounded-full bg-white/40 group-hover:bg-white/70 transition-all duration-300" style={{ transitionDelay: `${j * 50}ms` }} />
                  ))}
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-24 bg-[#030303] scroll-mt-20">
        <div className="max-w-2xl mx-auto px-4">
          <AnimatedSection animation="blur" duration={800}>
            <div className="text-center mb-16">
              <h3 className="text-sm uppercase tracking-widest text-gray-500 mb-4">{t.contacts}</h3>
              <h2 className="text-4xl md:text-5xl font-bold gradient-text-static">{t.workTogether}</h2>
            </div>
          </AnimatedSection>

          <AnimatedSection animation="slide-up" delay={200} duration={900}>
            <div className="bg-[#0a0a0a] rounded-2xl border border-white/5 p-8 md:p-12 hover:border-white/10 transition-all duration-500">
              <div className="text-center mb-8">
                <p className="text-gray-400 leading-relaxed">
                  {t.contactDesc}
                </p>
              </div>
              
              <div className="space-y-6">
                {/* Основной Telegram */}
                <AnimatedSection animation="fade-right" delay={300} duration={600}>
                  <a href="https://t.me/InternetPanic1" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 text-gray-400 transition-all duration-300 hover:translate-x-2 group bg-white/5 p-4 rounded-xl border border-white/5 hover:border-white/20 hover:bg-white/10">
                    <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-4 rounded-xl text-white/80 border border-white/10 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <SendIcon />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm text-gray-500 group-hover:text-gray-400 transition-colors">Telegram</span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">{t.mainAccount}</span>
                      </div>
                      <div className="text-white text-lg font-medium group-hover:text-white/90 transition-colors">@InternetPanic1</div>
                    </div>
                    <div className="text-gray-600 group-hover:text-white group-hover:translate-x-1 transition-all duration-300">
                      <ExternalLinkIcon />
                    </div>
                  </a>
                </AnimatedSection>

                {/* Второй Telegram */}
                <AnimatedSection animation="fade-right" delay={450} duration={600}>
                  <a href="https://t.me/patrickharris12" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 text-gray-400 transition-all duration-300 hover:translate-x-2 group bg-white/5 p-4 rounded-xl border border-white/5 hover:border-white/20 hover:bg-white/10">
                    <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-4 rounded-xl text-white/80 border border-white/10 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <SendIcon />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm text-gray-500 group-hover:text-gray-400 transition-colors">Telegram</span>
                        <span className="text-[10px] bg-white/10 text-gray-400 px-2 py-0.5 rounded-full border border-white/10">второй аккаунт</span>
                      </div>
                      <div className="text-white text-lg font-medium group-hover:text-white/90 transition-colors">@patrickharris12</div>
                    </div>
                    <div className="text-gray-600 group-hover:text-white group-hover:translate-x-1 transition-all duration-300">
                      <ExternalLinkIcon />
                    </div>
                  </a>
                </AnimatedSection>
                
                {/* Discord */}
                <AnimatedSection animation="fade-right" delay={600} duration={600}>
                  <button 
                    onClick={copyDiscord}
                    className="flex items-center gap-4 text-gray-400 transition-all duration-300 hover:translate-x-2 group bg-white/5 p-4 rounded-xl border border-white/5 hover:border-white/20 hover:bg-white/10 cursor-pointer w-full text-left"
                  >
                    <div className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 p-4 rounded-xl text-white/80 border border-white/10 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <MessageIcon />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-500 mb-1 group-hover:text-gray-400 transition-colors">Discord</div>
                      <div className="text-white text-lg font-medium group-hover:text-white/90 transition-colors">aurawalls</div>
                    </div>
                    <div className={`text-xs px-3 py-1.5 rounded-full transition-all duration-300 ${
                      copied 
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                        : 'bg-white/5 text-gray-500 border border-white/10 group-hover:bg-white/10'
                    }`}>
                      {copied ? (
                        <span className="flex items-center gap-1">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          Скопировано
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                          </svg>
                          Копировать
                        </span>
                      )}
                    </div>
                  </button>
                </AnimatedSection>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12">
        <AnimatedSection animation="fade-up" duration={800}>
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <h2 className="text-xl font-bold gradient-text transition-all duration-300 hover:scale-110 cursor-pointer">kally.dev</h2>
              <div className="flex gap-4">
                <a href="https://t.me/InternetPanic1" target="_blank" rel="noopener noreferrer" title="Основной Telegram" className="bg-[#0a0a0a] p-3 rounded-xl border border-white/5 text-gray-500 hover:text-white hover:border-white/20 transition-all duration-300 hover:scale-110 hover:-translate-y-1">
                  <SendIcon />
                </a>
                <a href="https://t.me/patrickharris12" target="_blank" rel="noopener noreferrer" title="Второй Telegram" className="bg-[#0a0a0a] p-3 rounded-xl border border-white/5 text-gray-500 hover:text-white hover:border-white/20 transition-all duration-300 hover:scale-110 hover:-translate-y-1">
                  <SendIcon />
                </a>
                <div className="bg-[#0a0a0a] p-3 rounded-xl border border-white/5 text-gray-500 hover:text-white hover:border-white/20 transition-all duration-300 hover:scale-110 hover:-translate-y-1 cursor-default" title="Discord: aurawalls">
                  <MessageIcon />
                </div>
              </div>
              <p className="text-gray-700 text-sm hover:text-gray-500 transition-colors cursor-default">© 2026 kally.dev. Все права защищены.</p>
            </div>
          </div>
        </AnimatedSection>
      </footer>

      {/* Уведомление о копировании ссылки для Discord - поверх всего */}
      {shareNotification && (
        <div className="fixed bottom-6 right-6 z-[9999] animate-slide-up">
          <div className="bg-[#0a0a0a] border border-emerald-500/30 rounded-xl p-4 shadow-2xl shadow-black/50 flex items-center gap-3 min-w-[280px]">
            <div className="bg-emerald-500/20 p-2 rounded-lg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-emerald-400">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-white text-sm font-medium">Ссылка скопирована</p>
              <p className="text-gray-500 text-xs">{shareNotification} — для Discord</p>
            </div>
            <button 
              onClick={() => setShareNotification(null)}
              className="text-gray-500 hover:text-white transition-colors p-1"
            >
              <CloseIcon />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
