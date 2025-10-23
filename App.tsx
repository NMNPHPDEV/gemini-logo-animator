
import React, { useState, useEffect, useCallback } from 'react';
import ApiKeySelector from './components/ApiKeySelector';
import LogoGenerator from './components/LogoGenerator';
import VideoGenerator from './components/VideoGenerator';
import { LogoIcon } from './components/icons';
import { AppState } from './types';

// Fix: Define a named interface for aistudio to resolve declaration errors.
interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

declare global {
  interface Window {
    aistudio: AIStudio;
  }
}

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.CHECKING_KEY);
  const [imageForAnimation, setImageForAnimation] = useState<string | null>(null);

  const checkApiKey = useCallback(async () => {
    if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setAppState(hasKey ? AppState.LOGO_DESIGN : AppState.API_SELECT);
    } else {
      // Fallback for environments where aistudio is not available
      console.warn('AI Studio context not found. Assuming key is available via environment variables.');
      setAppState(AppState.LOGO_DESIGN);
    }
  }, []);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);

  const handleKeySelected = () => {
    setAppState(AppState.LOGO_DESIGN);
  };

  const handleLogoGenerated = (imageData: string) => {
    setImageForAnimation(imageData);
    setAppState(AppState.ANIMATING);
  };
  
  const handleStartAnimationWithUpload = (imageData: string) => {
    setImageForAnimation(imageData);
    setAppState(AppState.ANIMATING);
  };

  const handleReset = () => {
    setImageForAnimation(null);
    setAppState(AppState.LOGO_DESIGN);
  };

  const handleApiKeyError = () => {
    alert("There was an issue with your API key. Please select it again.");
    setAppState(AppState.API_SELECT);
  };

  const renderContent = () => {
    switch (appState) {
      case AppState.CHECKING_KEY:
        return <div className="text-white">Checking API Key...</div>;
      case AppState.API_SELECT:
        return <ApiKeySelector onKeySelected={handleKeySelected} />;
      case AppState.LOGO_DESIGN:
        return <LogoGenerator onLogoGenerated={handleLogoGenerated} onStartAnimationWithUpload={handleStartAnimationWithUpload} />;
      case AppState.ANIMATING:
        return (
          <VideoGenerator
            imageForAnimation={imageForAnimation}
            onReset={handleReset}
            onApiKeyError={handleApiKeyError}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-900 min-h-screen text-white flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <header className="w-full max-w-4xl mb-8 text-center">
        <div className="flex items-center justify-center gap-4 mb-2">
          <LogoIcon className="w-12 h-12 text-indigo-400" />
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-indigo-400 to-purple-500 text-transparent bg-clip-text">
            Logo Animator Studio
          </h1>
        </div>
        <p className="text-gray-400 text-lg">
          Create your brand's logo and bring it to life with AI.
        </p>
      </header>
      <main className="w-full max-w-4xl">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
