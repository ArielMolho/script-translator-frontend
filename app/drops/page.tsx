'use client';

import { useState, useCallback, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useDropzone, FileRejection } from 'react-dropzone';
import toast from 'react-hot-toast';
import JSZip from 'jszip';
import {
  sourceLanguages,
  destinationLanguages,
  aiModels,
} from '@/lib/constants';

interface TranslatedFile {
  fileName: string;
  content: string;
  success: boolean;
  error?: string;
}

export default function DropsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [files, setFiles] = useState<File[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [sourceLanguage, setSourceLanguage] = useState<string>('');
  const [targetLanguage, setTargetLanguage] = useState<string>('');
  const [aiEngine, setAiEngine] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<{
    total: number;
    successful: number;
    failed: number;
    translations: TranslatedFile[];
  } | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      if (fileRejections.length > 0) {
        fileRejections.forEach(({ file, errors }) => {
          errors.forEach((err) => {
            if (err.code === 'file-too-large') {
              toast.error(`File ${file.name} is larger than 1MB.`);
            } else if (err.code === 'too-many-files') {
              toast.error(`Cannot upload more than 5 files.`);
            } else {
              toast.error(`File ${file.name}: ${err.message}`);
            }
          });
        });
        return;
      }

      if (files.length + acceptedFiles.length > 5) {
        toast.error(`You can only upload a maximum of 5 files.`);
        return;
      }

      setFiles((prevFiles) => [...prevFiles, ...acceptedFiles]);
      setSelectedFiles((prevSelected) => [...prevSelected, ...acceptedFiles]);
    },
    [files]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled: isLoading,
    maxFiles: 5,
    maxSize: 1 * 1024 * 1024, // 1MB
  });

  const handleFileSelection = (file: File) => {
    setSelectedFiles((prevSelected) =>
      prevSelected.includes(file)
        ? prevSelected.filter((f) => f !== file)
        : [...prevSelected, file]
    );
  };

  const isTranslateButtonEnabled =
    selectedFiles.length > 0 &&
    sourceLanguage &&
    targetLanguage &&
    aiEngine &&
    !isLoading;

  const handleTranslate = async () => {
    setIsLoading(true);
    setResults(null);
    toast.loading('Translating files...');

    const formData = new FormData();
    selectedFiles.forEach((file) => {
      formData.append('files', file);
    });
    formData.append('sourceLanguage', sourceLanguage);
    formData.append('targetLanguage', targetLanguage);
    formData.append('aiEngine', aiEngine);

    try {
      const response = await fetch('/api/drop-files', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        toast.dismiss();
        toast.success('Translation complete!');
        setResults(data);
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

  const handleReset = () => {
    setFiles([]);
    setSelectedFiles([]);
    setSourceLanguage('');
    setTargetLanguage('');
    setAiEngine('');
    setResults(null);
    setIsLoading(false);
  };

  const downloadFile = (content: string, fileName: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadAllFiles = async () => {
    if (!results || results.translations.length === 0) return;

    const zip = new JSZip();
    results.translations.forEach((file) => {
      if (file.success) {
        zip.file(file.fileName, file.content);
      }
    });

    zip.generateAsync({ type: 'blob' }).then((content) => {
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'translated_scripts.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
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
        Script Translation Drops
      </h1>

      <div
        {...getRootProps()}
        className={`border-2 border-dashed p-12 text-center rounded-lg cursor-pointer transition-colors ${
          isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-gray-50'
        } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} />
        {isDragActive ? (
          <p className='text-lg text-blue-700'>Drop the files here ...</p>
        ) : (
          <p className='text-lg text-gray-700'>
            Drag &apos;n&apos; drop up to 5 files (max 1MB each) here, or click
            to select files
          </p>
        )}
      </div>

      {files.length > 0 && (
        <div className='mt-8'>
          <h2 className='text-2xl font-semibold mb-4'>Uploaded Files</h2>
          <ul className='border rounded-lg p-4 bg-white shadow-sm'>
            {files.map((file, index) => (
              <li
                key={index}
                className='flex items-center justify-between py-2 border-b last:border-b-0'
              >
                <label className='flex items-center space-x-3 cursor-pointer'>
                  <input
                    type='checkbox'
                    checked={selectedFiles.includes(file)}
                    onChange={() => handleFileSelection(file)}
                    className='form-checkbox h-5 w-5 text-indigo-600 rounded'
                    disabled={isLoading}
                  />
                  <span className='text-gray-700'>{file.name}</span>
                </label>
                <span className='text-sm text-gray-500'>
                  {(file.size / 1024).toFixed(2)} KB
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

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

      {results && (
        <div className='mt-12 p-8 bg-white rounded-lg shadow-lg'>
          <h2 className='text-3xl font-bold mb-6 text-gray-800'>
            Translation Results
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 text-center'>
            <div className='bg-blue-50 p-4 rounded-lg'>
              <p className='text-gray-600 text-sm'>Total Files</p>
              <p className='text-2xl font-bold text-blue-700'>
                {results.total}
              </p>
            </div>
            <div className='bg-green-50 p-4 rounded-lg'>
              <p className='text-gray-600 text-sm'>Successful</p>
              <p className='text-2xl font-bold text-green-700'>
                {results.successful}
              </p>
            </div>
            <div className='bg-red-50 p-4 rounded-lg'>
              <p className='text-gray-600 text-sm'>Failed</p>
              <p className='text-2xl font-bold text-red-700'>
                {results.failed}
              </p>
            </div>
          </div>

          {results.translations.length > 0 && (
            <div className='mb-8'>
              <h3 className='text-2xl font-semibold mb-4 text-gray-800'>
                Translated Files
              </h3>
              <ul className='border rounded-lg bg-gray-50 shadow-sm'>
                {results.translations.map((file, index) => (
                  <li
                    key={index}
                    className='flex items-center justify-between py-3 px-4 border-b last:border-b-0'
                  >
                    <span className='text-gray-700 font-medium'>
                      {file.fileName}
                    </span>
                    {file.success ? (
                      <button
                        onClick={() =>
                          downloadFile(file.content, file.fileName)
                        }
                        className='bg-green-500 hover:bg-green-600 text-white text-sm py-1 px-3 rounded-md transition-colors'
                      >
                        Download
                      </button>
                    ) : (
                      <span className='text-red-500 text-sm'>
                        Error: {file.error || 'Unknown'}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              {results.successful > 0 && (
                <div className='mt-6 text-center'>
                  <button
                    onClick={downloadAllFiles}
                    className='bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-5 rounded-lg shadow-md transition-colors'
                  >
                    Download All Successful
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
