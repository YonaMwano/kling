'use client';

import { useState, useEffect, useRef } from 'react';
import Script from 'next/script';

const EXAMPLE_PROMPTS = [
  {
    label: 'Golden retriever',
    prompt: 'A golden retriever running through a sunny meadow, cinematic slow motion',
  },
  {
    label: 'Cyberpunk city',
    prompt: 'A cyberpunk city street at night with flying cars and holographic ads',
  },
  {
    label: 'Ocean drone',
    prompt: 'Aerial drone shot flying over turquoise ocean waves and tropical islands',
  },
  {
    label: 'Coffee close-up',
    prompt: 'A steaming cup of coffee on a wooden table, soft morning light, shallow depth of field',
  },
];

export default function Home() {
  const [prompt, setPrompt] = useState(
    'A bustling Tokyo street at night with neon signs reflecting on wet pavement'
  );
  const [duration, setDuration] = useState(5);
  const [status, setStatus] = useState('');
  const [statusType, setStatusType] = useState(''); // '', 'error', 'success'
  const [isGenerating, setIsGenerating] = useState(false);
  const [puterReady, setPuterReady] = useState(false);
  const videoContainerRef = useRef(null);
  const timerRef = useRef(null);

  // Check if puter is available after script loads
  useEffect(() => {
    if (typeof window !== 'undefined' && window.puter) {
      setPuterReady(true);
    }
  }, []);

  const handleGenerate = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      setStatus('Please enter a prompt.');
      setStatusType('error');
      return;
    }

    if (!window.puter?.ai?.txt2vid) {
      setStatus('Puter.js is not loaded yet. Please wait a moment and try again.');
      setStatusType('error');
      return;
    }

    setIsGenerating(true);
    setStatusType('');
    setStatus('Generating… 0.0s');

    // Clear previous video
    if (videoContainerRef.current) {
      videoContainerRef.current.innerHTML =
        '<div class="placeholder">Generating…</div>';
    }

    const startTime = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      setStatus(`Generating… ${elapsed}s`);
    }, 100);

    try {
      const videoElement = await window.puter.ai.txt2vid(trimmed, {
        model: 'kling/kling-4.0-flash',
        seconds: Number(duration),
      });

      clearInterval(timerRef.current);
      const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
      setStatus(`Done in ${totalTime}s`);
      setStatusType('success');

      if (videoContainerRef.current) {
        videoContainerRef.current.innerHTML = '';
        videoElement.controls = true;
        videoElement.style.width = '100%';
        videoContainerRef.current.appendChild(videoElement);

        videoElement.addEventListener('loadeddata', () => {
          videoElement.play().catch(() => {});
        });
      }
    } catch (err) {
      clearInterval(timerRef.current);
      console.error(err);

      let message = 'Generation failed.';
      if (err?.code === 'auth_canceled') {
        message =
          'Authentication canceled. Please allow the Puter login popup and try again.';
      } else if (err?.message) {
        message = err.message;
      } else if (typeof err === 'string') {
        message = err;
      } else {
        message = JSON.stringify(err);
      }

      setStatus(message);
      setStatusType('error');

      if (videoContainerRef.current) {
        videoContainerRef.current.innerHTML =
          '<div class="placeholder">Generation failed</div>';
      }
    } finally {
      setIsGenerating(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  return (
    <>
      <Script
        src="https://js.puter.com/v2/"
        strategy="afterInteractive"
        onLoad={() => setPuterReady(true)}
      />

      <div className="container">
        <h1>Kling 4.0 Flash</h1>
        <p className="subtitle">Text → Video (powered by Puter.js)</p>

        <label htmlFor="prompt">Prompt</label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the video you want to generate..."
          disabled={isGenerating}
        />

        <div className="controls">
          <div className="control-group">
            <label htmlFor="duration">Duration</label>
            <select
              id="duration"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              disabled={isGenerating}
            >
              <option value={5}>5 seconds</option>
              <option value={8}>8 seconds</option>
              <option value={10}>10 seconds</option>
              <option value={15}>15 seconds</option>
              <option value={20}>20 seconds</option>
            </select>
          </div>
          <div className="control-group" style={{ flex: 1.6 }}>
            <label>&nbsp;</label>
            <button onClick={handleGenerate} disabled={isGenerating || !puterReady}>
              {isGenerating
                ? 'Generating…'
                : puterReady
                ? 'Generate Video'
                : 'Loading Puter…'}
            </button>
          </div>
        </div>

        <div className={`status ${statusType}`}>{status}</div>

        <div className="video-container" ref={videoContainerRef}>
          <div className="placeholder">Generated video will appear here</div>
        </div>

        <div className="examples">
          Try:{' '}
          {EXAMPLE_PROMPTS.map((ex) => (
            <span
              key={ex.label}
              onClick={() => !isGenerating && setPrompt(ex.prompt)}
            >
              {ex.label}
            </span>
          ))}
        </div>

        <p className="note">
          Note: Puter.js uses a user-pays model. A login popup will appear on
          first use. Allow popups for this site and complete authentication to
          generate videos.
        </p>
      </div>
    </>
  );
}
