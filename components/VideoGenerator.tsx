
import React, { useState, useEffect, useRef } from 'react';
import { generateVideo } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import { VideoAspectRatio } from '../types';
import { FilmIcon } from './icons';

interface VideoGeneratorProps {
  imageForAnimation: string | null;
  onReset: () => void;
  onApiKeyError: () => void;
}

const loadingMessages = [
  "Warming up the animation engines...",
  "Sketching the first few frames...",
  "Adding a touch of magic...",
  "Rendering the digital masterpiece...",
  "This can take a few minutes, hang tight!",
  "Polishing the pixels...",
  "Almost there, the final scene is approaching...",
];

const videoAspectRatios: VideoAspectRatio[] = ["16:9", "9:16"];

const VideoGenerator: React.FC<VideoGeneratorProps> = ({ imageForAnimation, onReset, onApiKeyError }) => {
  const [prompt, setPrompt] = useState<string>('The logo spins and glows with a neon light effect, particles trail behind it.');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<VideoAspectRatio>('16:9');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [currentMessage, setCurrentMessage] = useState(loadingMessages[0]);
  
  const messageIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (loading) {
      messageIntervalRef.current = window.setInterval(() => {
        setCurrentMessage(prev => {
          const currentIndex = loadingMessages.indexOf(prev);
          const nextIndex = (currentIndex + 1) % loadingMessages.length;
          return loadingMessages[nextIndex];
        });
      }, 3000);
    } else {
      if (messageIntervalRef.current) {
        clearInterval(messageIntervalRef.current);
        messageIntervalRef.current = null;
      }
    }
    return () => {
      if (messageIntervalRef.current) clearInterval(messageIntervalRef.current);
    };
  }, [loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) {
      setError('Please enter a description for the animation.');
      return;
    }
    if (!imageForAnimation) {
      setError('No image available for animation.');
      return;
    }

    setLoading(true);
    setError(null);
    setVideoUrl(null);
    setCurrentMessage(loadingMessages[0]);

    try {
      const url = await generateVideo(prompt, imageForAnimation, selectedAspectRatio);
      setVideoUrl(url);
    } catch (err) {
       const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      if (errorMessage.includes("Requested entity was not found")) {
        onApiKeyError();
      } else {
        setError(errorMessage);
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-800/50 border border-purple-500/20 rounded-lg p-6 shadow-xl w-full animate-fade-in">
      <h2 className="text-2xl font-bold text-white mb-2">2. Animate Your Logo</h2>
      <p className="text-gray-400 mb-6">Bring your design to life with a short animation.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="flex flex-col items-center">
            <h3 className="font-semibold text-lg mb-2 text-gray-300">Your Logo</h3>
            <div className="bg-gray-900 p-4 rounded-lg">
                <img src={imageForAnimation ?? ''} alt="Logo to animate" className="max-w-full h-auto max-h-48 rounded-md" />
            </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="animation-prompt" className="block text-sm font-medium text-gray-300 mb-2">
              Animation Description
            </label>
            <textarea
              id="animation-prompt"
              rows={3}
              className="w-full bg-gray-900 border border-gray-700 rounded-md p-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., The logo zooms in and shatters into pieces..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-300 mb-2">Video Aspect Ratio</label>
            <div className="flex gap-2">
              {videoAspectRatios.map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setSelectedAspectRatio(ratio)}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition ${
                    selectedAspectRatio === ratio
                      ? 'bg-purple-600 text-white shadow-lg'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {ratio} {ratio === '16:9' ? '(Landscape)' : '(Portrait)'}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300"
          >
            {loading ? <LoadingSpinner /> : <FilmIcon className="w-5 h-5" />}
            {loading ? 'Animating...' : 'Generate Animation'}
          </button>
        </form>
      </div>
      
      {error && <div className="mt-4 text-red-400 bg-red-900/50 p-3 rounded-md">{error}</div>}

      {loading && (
        <div className="mt-6 text-center">
          <div className="flex justify-center mb-4"><LoadingSpinner /></div>
          <p className="text-purple-300 font-semibold animate-pulse">{currentMessage}</p>
        </div>
      )}

      {videoUrl && (
        <div className="mt-6 text-center animate-fade-in">
          <h3 className="text-xl font-semibold mb-4">Your Animation is Ready!</h3>
          <video
            src={videoUrl}
            controls
            autoPlay
            loop
            className="w-full max-w-lg mx-auto rounded-lg border-2 border-purple-500/50"
          />
        </div>
      )}
      
      <div className="mt-8 border-t border-gray-700 pt-4 text-center">
         <button
            onClick={onReset}
            className="text-gray-400 hover:text-white hover:underline transition-colors"
          >
            ← Start Over with a New Design
          </button>
      </div>

    </div>
  );
};

export default VideoGenerator;
