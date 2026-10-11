import { useRef, useEffect } from 'react';

// Cloudinary video URL provided by user
const CLOUDINARY_VIDEO_URL = 'https://res.cloudinary.com/deeqntusc/video/upload/v1788096465/login_video.mp4';

interface AuthImageSliderProps {
  cloudinaryUrl?: string;
}

export function AuthImageSlider({ cloudinaryUrl }: AuthImageSliderProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const activeVideoUrl = cloudinaryUrl || CLOUDINARY_VIDEO_URL;

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {
        // Fallback for browser autoplay policies
      });
    }
  }, [activeVideoUrl]);

  return (
    <div className="relative w-full max-w-[440px] aspect-[3/4] rounded-[28px] overflow-hidden border border-[#E6E4DF] shadow-[0_20px_50px_rgba(0,0,0,0.08)] bg-[#F8FAFC] group select-none flex items-center justify-center">
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="w-full h-full object-cover object-center"
      >
        {activeVideoUrl && <source src={activeVideoUrl} type="video/mp4" />}
        Your browser does not support video playback.
      </video>
    </div>
  );
}
