import React, { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import ChatPage from './pages/ChatPage';
import CaptchaPage from './pages/CaptchaPage';
import { AlertTriangle, X, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  showDetails: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, showDetails: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error, showDetails: false };
  }

  componentDidMount() {
    window.addEventListener('error', this.handleGlobalError);
    window.addEventListener('unhandledrejection', this.handlePromiseRejection);
  }

  componentWillUnmount() {
    window.removeEventListener('error', this.handleGlobalError);
    window.removeEventListener('unhandledrejection', this.handlePromiseRejection);
  }

  handleGlobalError = (event: ErrorEvent) => {
    this.setState({ hasError: true, error: event.error || new Error(event.message) });
  };

  handlePromiseRejection = (event: PromiseRejectionEvent) => {
    this.setState({ hasError: true, error: new Error(event.reason?.message || 'Erro de rede ou promessa rejeitada') });
  };

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4 font-sans">
          <h1 className="text-4xl font-bold mb-6 text-white tracking-widest">Erro 444</h1>
          
          <div className="flex items-center gap-4 mb-8">
            <button 
              onClick={() => this.setState({ showDetails: !this.state.showDetails })}
              className="px-6 py-2 bg-transparent border border-gray-700 text-gray-300 rounded-full hover:bg-gray-900 transition-colors text-sm uppercase tracking-wider"
            >
              Saber mais
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="p-3 bg-white text-black rounded-full hover:bg-gray-200 transition-colors group"
              title="Recarregar página"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 group-hover:animate-spin">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.59-9.21l5.67-5.67"/>
              </svg>
            </button>
          </div>

          {this.state.showDetails && (
            <div className="w-full max-w-2xl bg-gray-900/50 p-6 rounded-2xl border border-gray-800 overflow-auto max-h-[40vh]">
              <pre className="text-xs text-red-400 font-mono whitespace-pre-wrap">
                {this.state.error?.message || "Erro desconhecido"}
                {'\n\n'}
                {this.state.error?.stack}
              </pre>
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  const [isVerified, setIsVerified] = useState(() => {
    try {
      const lastVerified = localStorage.getItem('captcha_verified_time');
      if (lastVerified) {
        const timeDiff = Date.now() - parseInt(lastVerified, 10);
        if (timeDiff < 86400000) {
          return true;
        }
      }
    } catch (e) {
      console.warn('localStorage is not available', e);
    }
    return false;
  });

  const handleCaptchaSuccess = () => {
    try {
      localStorage.setItem('captcha_verified_time', Date.now().toString());
    } catch (e) {
      console.warn('localStorage is not available', e);
    }
    setIsVerified(true);
  };

  useEffect(() => {
    // Discord-like console warning
    console.log(
      "%cCalma aí!",
      "color: #5865F2; font-size: 50px; font-weight: bold; -webkit-text-stroke: 1px black;"
    );
    console.log(
      "%cSe alguém te disser para copiar e colar algo aqui, tem 110% de chance de ser golpe.",
      "font-size: 16px;"
    );
    console.log(
      "%cColar qualquer coisa aqui pode dar a invasores acesso à sua conta.",
      "color: red; font-size: 16px; font-weight: bold;"
    );

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleOffline = () => {
      window.dispatchEvent(new ErrorEvent('error', {
        error: new Error('Sem conexão com a internet (Offline)'),
        message: 'Sem conexão com a internet (Offline)'
      }));
    };

    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isVerified) {
    return <CaptchaPage onSuccess={handleCaptchaSuccess} />;
  }

  return (
    <ErrorBoundary>
      <HashRouter>
        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </ErrorBoundary>
  );
}
