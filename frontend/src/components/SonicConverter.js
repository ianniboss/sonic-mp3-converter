import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { Download, Zap, Music, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import RingProgress, { RingCounter } from './RingProgress';
import SonicSprite from './SonicSprite';
import Footer from './Footer';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Ring collect sound - base64 encoded short beep
const RING_SOUND_DATA = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleicAHIjeli8LAPf/+P/7////AgMHExosNjw8PDk1MC0rLSwvMzo/Q0NAQD07OTg4ODk7PkJFSEpLSklHRUNCQUFCQ0VIS01OT09OTUxLSkpKS0xNT1FSUVFQT05NTExMTU5PUVJSUVBPT05OTk5OT09QUFBPTk5OTk5OTk5OTk5OTk5NTU1NTU1NTU1NTU1NTU1NTU1NTU1NTU1NTU1NTU1NTU1NTU1NTUxMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTEw==';

const SonicConverter = () => {
  const [url, setUrl] = useState('');
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [convertedVideo, setConvertedVideo] = useState(null);
  const [error, setError] = useState('');
  const [speedLines, setSpeedLines] = useState([]);
  const [convertCount, setConvertCount] = useState(0);
  const audioRef = useRef(null);

  // Initialize audio
  useEffect(() => {
    audioRef.current = new Audio(RING_SOUND_DATA);
    audioRef.current.volume = 0.3;
  }, []);

  // Play ring sound
  const playRingSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => { });
    }
  }, []);



  // Add speed lines effect
  const triggerSpeedLines = useCallback(() => {
    const newLines = Array.from({ length: 15 }).map((_, i) => ({
      id: Date.now() + i,
      top: Math.random() * 100,
      width: 50 + Math.random() * 150,
      delay: Math.random() * 0.3,
    }));
    setSpeedLines(newLines);
    setTimeout(() => setSpeedLines([]), 600);
  }, []);

  // Validate YouTube URL
  const isValidYouTubeUrl = (url) => {
    const patterns = [
      /youtube\.com\/watch\?v=/,
      /youtu\.be\//,
      /music\.youtube\.com/,
    ];
    return patterns.some(pattern => pattern.test(url));
  };

  // Handle conversion
  const handleConvert = async () => {
    setError('');

    if (!url.trim()) {
      setError('Please enter a YouTube URL');
      return;
    }

    if (!isValidYouTubeUrl(url)) {
      setError('Please enter a valid YouTube or YouTube Music URL');
      return;
    }

    setIsConverting(true);
    setProgress(0);
    setConvertedVideo(null);
    triggerSpeedLines();

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 15;
      });
    }, 300);

    try {
      const response = await axios.post(`${API}/convert`, {
        youtube_url: url,
      });

      clearInterval(progressInterval);
      setProgress(100);
      setConvertedVideo(response.data);

      // Play ring sound on success
      playRingSound();

      // Increment convert count
      setConvertCount(prev => prev + 1);

      toast.success("Gotta Go Fast! Conversion complete!", {
        description: response.data.title,
      });

    } catch (err) {
      clearInterval(progressInterval);
      setProgress(0);
      const errorMessage = err.response?.data?.detail || 'Conversion failed. Please try again.';
      setError(errorMessage);
      toast.error('Conversion failed', { description: errorMessage });
    } finally {
      setIsConverting(false);
    }
  };

  // Handle download
  const handleDownload = async () => {
    if (!convertedVideo) return;

    triggerSpeedLines();
    toast.info('Download starting...', {
      description: 'Preparing your MP3 file.',
    });

    try {
      // Fetch the actual MP3 file from the backend
      const response = await fetch(`${BACKEND_URL}${convertedVideo.download_url}`);

      if (!response.ok) {
        throw new Error('Download failed');
      }

      // Create blob from response
      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      // Sanitize filename
      const safeTitle = convertedVideo.title.replace(/[^a-z0-9\s\-_]/gi, '').trim();
      link.download = `${safeTitle}.mp3`;

      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up blob URL
      window.URL.revokeObjectURL(url);

      toast.success('Download complete!', {
        description: 'Your MP3 file has been downloaded.',
      });
    } catch (err) {
      console.error('Download error:', err);
      toast.error('Download failed', {
        description: 'Could not download the file. Please try converting again.',
      });
    }
  };

  // Handle new conversion
  const handleNewConversion = () => {
    setUrl('');
    setConvertedVideo(null);
    setProgress(0);
    setError('');
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Speed Lines Effect */}
      <div className="speed-lines">
        {speedLines.map(line => (
          <div
            key={line.id}
            className="speed-line"
            style={{
              top: `${line.top}%`,
              width: line.width,
              animationDelay: `${line.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-2xl space-y-8 z-10">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-4">
              <SonicSprite isRunning={isConverting} className="w-20 h-20" />
              <div>
                <h1 className="font-press-start text-2xl md:text-4xl text-white drop-shadow-[0_0_10px_rgba(0,102,255,0.8)]">
                  SONIC MP3
                </h1>
                <p className="font-press-start text-[#FFD700] text-xs mt-2 drop-shadow-[0_0_5px_#FFD700]">
                  CONVERTER
                </p>
              </div>
            </div>
            <p className="font-chakra text-white/80 text-sm md:text-base">
              Convert YouTube videos to MP3 at supersonic speed!
            </p>
          </div>

          {/* Ring Counter */}
          <div className="flex justify-center">
            <RingCounter count={convertCount * 50} />
          </div>

          {/* Monitor Box - Main Converter */}
          <div className="monitor-box" data-testid="converter-box">
            <div className="monitor-screen space-y-6">
              {/* Catchphrase */}
              <div className="text-center">
                <span className="font-press-start text-[#00FF00] text-xs animate-pulse">
                  {isConverting ? "GOTTA GO FAST!" : "READY TO ROLL!"}
                </span>
              </div>

              {/* URL Input */}
              <div className="space-y-2">
                <label className="font-chakra text-white/60 text-sm">
                  YouTube / YouTube Music URL
                </label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="terminal-input rounded-md"
                  disabled={isConverting}
                  data-testid="url-input"
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex items-center gap-2 text-red-400 bg-red-400/10 p-3 rounded-md" data-testid="error-message">
                  <AlertCircle size={18} />
                  <span className="font-chakra text-sm">{error}</span>
                </div>
              )}

              {/* Progress Bar */}
              {isConverting && (
                <div className="space-y-4" data-testid="progress-section">
                  <div className="flex items-center justify-between">
                    <span className="font-chakra text-white/60 text-sm">
                      Collecting rings...
                    </span>
                    <span className="font-press-start text-[#FFD700] text-xs">
                      {Math.round(progress)}%
                    </span>
                  </div>
                  <RingProgress progress={progress} totalRings={10} />
                </div>
              )}

              {/* Converted Video Info */}
              {convertedVideo && !isConverting && (
                <div className="space-y-4 animate-in fade-in" data-testid="converted-video-info">
                  <div className="flex items-start gap-4 bg-black/30 p-4 rounded-lg">
                    <img
                      src={convertedVideo.thumbnail}
                      alt={convertedVideo.title}
                      className="w-24 h-24 object-cover rounded"
                      onError={(e) => {
                        e.target.src = 'https://placehold.co/96x96/0066FF/FFD700?text=MP3';
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-chakra font-bold text-white truncate">
                        {convertedVideo.title}
                      </h3>
                      <div className="flex items-center gap-4 mt-2 text-white/60 text-sm font-chakra">
                        <span className="flex items-center gap-1">
                          <Music size={14} />
                          {convertedVideo.duration}
                        </span>
                        <span>{convertedVideo.file_size}</span>
                      </div>
                      <p className="text-[#00FF00] text-sm mt-2 font-chakra">
                        Ready to download!
                      </p>
                    </div>
                  </div>

                  {/* Download Button */}
                  <button
                    onClick={handleDownload}
                    className="download-button dash-button w-full flex items-center justify-center gap-3"
                    data-testid="download-btn"
                  >
                    <Download size={18} />
                    Download MP3
                  </button>

                  {/* New Conversion Button */}
                  <button
                    onClick={handleNewConversion}
                    className="w-full font-chakra text-white/60 hover:text-white transition-colors text-sm underline"
                    data-testid="new-conversion-btn"
                  >
                    Convert another video
                  </button>
                </div>
              )}

              {/* Convert Button */}
              {!convertedVideo && (
                <button
                  onClick={handleConvert}
                  disabled={isConverting || !url.trim()}
                  className="spring-button dash-button w-full flex items-center justify-center gap-3"
                  data-testid="convert-btn"
                >
                  {isConverting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Converting...
                    </>
                  ) : (
                    <>
                      <Zap size={18} />
                      Convert to MP3
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Footer */}
        </div>
      </div>

      {/* Footer - At bottom of page */}
      <Footer />
    </div>
  );
};

export default SonicConverter;
