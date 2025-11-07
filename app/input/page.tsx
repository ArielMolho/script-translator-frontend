'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  sourceLanguages,
  destinationLanguages,
  aiModels,
} from '@/lib/constants';

export default function InputPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState<string>('');
  const [targetLanguage, setTargetLanguage] = useState<string>('');
  const [aiEngine, setAiEngine] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  const isTranslateButtonEnabled =
    inputText.trim() !== '' &&
    sourceLanguage &&
    targetLanguage &&
    aiEngine &&
    !isLoading;

  const handleTranslate = async () => {
    setIsLoading(true);
    setOutputText('');
    toast.loading('Translating text...');

    try {
      const response = await fetch('/api/input-query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: inputText,
          sourceLanguage,
          targetLanguage,
          aiEngine,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.dismiss();
        toast.success('Translation complete!');
        setOutputText(data.translatedText);
      } else {
        toast.dismiss();
        toast.error(data.message || 'Translation failed.');
      }
    } catch (error) {
      toast.dismiss();
      toast.error('Network error or server unreachable.');
      console.error('Translation error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(outputText);
    toast.success('Copied to clipboard!');
  };

  const handleReset = () => {
    setInputText('');
    setOutputText('');
    setSourceLanguage('');
    setTargetLanguage('');
    setAiEngine('');
    setIsLoading(false);
  };

  if (status === 'loading') {
    return <p className='text-center mt-8'>Loading session...</p>;
  }

  if (status === 'unauthenticated') {
    return null; // Redirect handled by useEffect
  }

  return (
    <main className='container mx-auto p-8'>
      <h1 className='text-4xl font-bold mb-8 text-center text-gray-800'>
        Script Translation Input
      </h1>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
        <div>
          <label
            htmlFor='input-text'
            className='block text-sm font-medium text-gray-700 mb-2'
          >
            Input Script/Query
          </label>
          <textarea
            id='input-text'
            rows={10}
            className='w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm'
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder='Enter your script or query here...'
            disabled={isLoading}
          ></textarea>
        </div>
        <div>
          <label
            htmlFor='output-text'
            className='block text-sm font-medium text-gray-700 mb-2'
          >
            Translated Output
          </label>
          <div className='relative'>
            <textarea
              id='output-text'
              rows={10}
              className='w-full p-3 border border-gray-300 rounded-md shadow-sm bg-gray-50 sm:text-sm'
              value={outputText}
              readOnly
              disabled={isLoading}
            ></textarea>
            {outputText && (
              <button
                onClick={handleCopyToClipboard}
                className='absolute top-3 right-3 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold py-1 px-2 rounded-md'
                title='Copy to clipboard'
              >
                Copy
              </button>
            )}
          </div>
        </div>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mt-8'>
        <div>
          <label
            htmlFor='source-lang'
            className='block text-sm font-medium text-gray-700'
          >
            Source Language
          </label>
          <select
            id='source-lang'
            className='mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md'
            value={sourceLanguage}
            onChange={(e) => setSourceLanguage(e.target.value)}
            disabled={isLoading}
          >
            <option value=''>Select Source</option>
            {sourceLanguages.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor='target-lang'
            className='block text-sm font-medium text-gray-700'
          >
            Target Language
          </label>
          <select
            id='target-lang'
            className='mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md'
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
            disabled={isLoading}
          >
            <option value=''>Select Target</option>
            {destinationLanguages.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor='ai-engine'
            className='block text-sm font-medium text-gray-700'
          >
            AI Engine
          </label>
          <select
            id='ai-engine'
            className='mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md'
            value={aiEngine}
            onChange={(e) => setAiEngine(e.target.value)}
            disabled={isLoading}
          >
            <option value=''>Select Engine</option>
            {aiModels.map((engine) => (
              <option key={engine.id} value={engine.id}>
                {engine.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className='mt-8 flex justify-center space-x-4'>
        <button
          onClick={handleTranslate}
          disabled={!isTranslateButtonEnabled}
          className='bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors disabled:opacity-50'
        >
          {isLoading ? (
            <span className='flex items-center'>
              <svg
                className='animate-spin -ml-1 mr-3 h-5 w-5 text-white'
                xmlns='http://www.w3.org/2000/svg'
                fill='none'
                viewBox='0 0 24 24'
              >
                <circle
                  className='opacity-25'
                  cx='12'
                  cy='12'
                  r='10'
                  stroke='currentColor'
                  strokeWidth='4'
                ></circle>
                <path
                  className='opacity-75'
                  fill='currentColor'
                  d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                ></path>
              </svg>
              Translating...
            </span>
          ) : (
            'Translate'
          )}
        </button>
        <button
          onClick={handleReset}
          disabled={isLoading}
          className='bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-3 px-6 rounded-lg shadow-md transition-colors disabled:opacity-50'
        >
          Reset
        </button>
      </div>
    </main>
  );
}
