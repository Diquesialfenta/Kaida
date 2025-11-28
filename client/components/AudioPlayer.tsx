import { useState, useRef } from "react";
import { Volume2, VolumeX, Play, Pause } from "lucide-react";

const MUSIC_URL = "https://cdn.builder.io/o/assets%2F83ced32fe7c843f28f89329ce8f26897%2F2ea7a14fad8548c3a1196ad106c14bb2?alt=media&token=bb772ec0-9319-4f60-a1fb-1cf27d490407&apiKey=83ced32fe7c843f28f89329ce8f26897";

export default function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.3);
  const [showVolume, setShowVolume] = useState(false);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={MUSIC_URL}
        loop
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        crossOrigin="anonymous"
      />

      <div className="fixed bottom-8 right-8 z-40 flex items-center gap-3">
        {/* Volume Control */}
        <div className={`transition-all duration-300 overflow-hidden ${showVolume ? "w-40" : "w-0"}`}>
          <div className="flex items-center gap-2 bg-card/90 backdrop-blur-sm rounded-full px-4 py-3 ring-1 ring-border">
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={handleVolumeChange}
              className="w-24 h-2 cursor-pointer accent-primary"
            />
            <span className="text-sm text-muted-foreground min-w-8 font-medium">
              {Math.round(volume * 100)}%
            </span>
          </div>
        </div>

        {/* Player Button Group */}
        <div className="flex items-center gap-3 bg-card/90 backdrop-blur-sm rounded-full px-4 py-3 ring-1 ring-border shadow-xl">
          {/* Volume Toggle */}
          <button
            onClick={() => setShowVolume(!showVolume)}
            aria-label={volume === 0 ? "Unmute" : "Mute"}
            className="p-2.5 rounded-full hover:bg-secondary transition-colors"
            title={volume === 0 ? "Activar sonido" : "Silenciar"}
          >
            {volume === 0 ? (
              <VolumeX className="w-5 h-5 text-muted-foreground" />
            ) : (
              <Volume2 className="w-5 h-5 text-muted-foreground" />
            )}
          </button>

          {/* Play/Pause Button */}
          <button
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="p-3 rounded-full bg-primary hover:bg-primary/90 transition-colors shadow-glow-pink active:scale-95"
            title={isPlaying ? "Pausar" : "Reproducir"}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 text-primary-foreground" />
            ) : (
              <Play className="w-6 h-6 text-primary-foreground" />
            )}
          </button>
        </div>
      </div>
    </>
  );
}
