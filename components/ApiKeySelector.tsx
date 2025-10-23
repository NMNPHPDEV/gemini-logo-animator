
import React from 'react';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
  const handleSelectKey = async () => {
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      try {
        await window.aistudio.openSelectKey();
        // Assume success and let the App component handle the state transition.
        onKeySelected();
      } catch (error) {
        console.error("Error opening API key selector:", error);
        alert("Could not open the API key selector. Please try again.");
      }
    } else {
      alert("AI Studio context is not available.");
    }
  };

  return (
    <div className="bg-gray-800 border border-indigo-500/30 rounded-lg p-8 text-center shadow-2xl animate-fade-in">
      <h2 className="text-2xl font-bold text-white mb-4">API Key Required for Video Generation</h2>
      <p className="text-gray-400 mb-6">
        To use the advanced video generation features (Veo), you need to select an API key from your project.
        This ensures proper authentication and billing for the services used.
      </p>
      <button
        onClick={handleSelectKey}
        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75"
      >
        Select API Key
      </button>
      <p className="text-xs text-gray-500 mt-4">
        For more information on billing, please visit the{' '}
        <a
          href="https://ai.google.dev/gemini-api/docs/billing"
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-400 hover:underline"
        >
          official documentation
        </a>.
      </p>
    </div>
  );
};

export default ApiKeySelector;
