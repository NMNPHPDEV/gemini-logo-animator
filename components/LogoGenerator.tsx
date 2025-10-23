
import React, { useState, useRef } from 'react';
import { generateLogo } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import { AspectRatio } from '../types';
import { SparklesIcon, UploadIcon } from './icons';
import { fileToBase64 } from '../utils/fileUtils';


interface LogoGeneratorProps {
  onLogoGenerated: (imageData: string) => void;
  onStartAnimationWithUpload: (imageData: string) => void;
}

const aspectRatios: AspectRatio[] = ["1:1", "16:9", "9:16", "4:3", "3:4"];

const LogoGenerator: React.FC<LogoGeneratorProps> = ({ onLogoGenerated, onStartAnimationWithUpload }) => {
  const [prompt, setPrompt] = useState<string>('A minimalist logo for a tech startup named "Innovate", featuring an abstract brain icon with circuitry patterns, in blue and silver.');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<AspectRatio>('1:1');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) {
      setError('Please enter a description for your logo.');
      return;
    }
    setLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const imageData = await generateLogo(prompt, selectedAspectRatio);
      setGeneratedImage(imageData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64Image = await fileToBase64(file);
        onStartAnimationWithUpload(base64Image);
      } catch (err) {
         setError(err instanceof Error ? err.message : 'Failed to read file.');
         console.error(err);
      }
    }
  };

  return (
    <div className="bg-gray-800/50 border border-purple-500/20 rounded-lg p-6 shadow-xl w-full animate-fade-in">
       <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">1. Design Your Logo</h2>
          <p className="text-gray-400">Describe your vision or upload an existing design.</p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300"
        >
          <UploadIcon className="w-5 h-5" />
          Upload
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          className="hidden"
          accept="image/*"
        />
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
            Logo Description
          </label>
          <textarea
            id="prompt"
            rows={4}
            className="w-full bg-gray-900 border border-gray-700 rounded-md p-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A majestic lion head logo for a finance company..."
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
          <div className="flex flex-wrap gap-2">
            {aspectRatios.map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setSelectedAspectRatio(ratio)}
                className={`px-4 py-2 text-sm font-medium rounded-md transition ${
                  selectedAspectRatio === ratio
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300"
        >
          {loading ? <LoadingSpinner /> : <SparklesIcon className="w-5 h-5" />}
          {loading ? 'Generating...' : 'Generate Logo'}
        </button>
      </form>

      {error && <div className="mt-4 text-red-400 bg-red-900/50 p-3 rounded-md">{error}</div>}

      {generatedImage && (
        <div className="mt-6 text-center animate-fade-in">
          <h3 className="text-xl font-semibold mb-4">Your Generated Logo:</h3>
          <div className="bg-gray-900 p-4 rounded-lg inline-block">
            <img src={generatedImage} alt="Generated Logo" className="max-w-full h-auto max-h-64 rounded-md" />
          </div>
          <button
             onClick={() => onLogoGenerated(generatedImage)}
            className="mt-4 bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300"
          >
            Next: Animate This Logo →
          </button>
        </div>
      )}
    </div>
  );
};

export default LogoGenerator;
