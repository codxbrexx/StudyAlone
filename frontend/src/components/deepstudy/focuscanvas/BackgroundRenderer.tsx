import React from 'react';
import { WeatherOverlay } from '../WeatherOverlay';

interface BackgroundRendererProps {
  currentScene: {
    id: string;
    src: string;
    thumbnail?: string;
    type: 'still' | 'motion';
  };
  sceneBrightness: number;
  sceneBlur: number;
  selectedWeather: string;
}

export const BackgroundRenderer: React.FC<BackgroundRendererProps> = ({
  currentScene,
  sceneBrightness,
  sceneBlur,
  selectedWeather,
}) => {
  return (
    <>
      {/* Background Focus Scene (Motion Video or Still Image) */}
      {currentScene.type === 'motion' && currentScene.src.endsWith('.mp4') ? (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-in-out scale-105"
            style={{
              backgroundImage: `url(${currentScene.thumbnail || currentScene.src})`,
              filter: `brightness(${sceneBrightness}%) blur(${sceneBlur}px)`,
            }}
          />
          <video
            key={currentScene.id}
            src={currentScene.src}
            autoPlay
            loop
            muted
            playsInline
            onCanPlay={(e) => {
              e.currentTarget.play().catch(() => {});
            }}
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out"
            style={{ filter: `brightness(${sceneBrightness}%) blur(${sceneBlur}px)` }}
          />
        </div>
      ) : (
        <div
          key={currentScene.id}
          className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-in-out"
          style={{
            backgroundImage: `url(${currentScene.src})`,
            filter: `brightness(${sceneBrightness}%) blur(${sceneBlur}px)`,
          }}
        />
      )}

      {/* Weather Effect Canvas Overlay */}
      <WeatherOverlay type={selectedWeather} />

      {/* Dim Overlay */}
      <div className="absolute inset-0 bg-black/20" />
    </>
  );
};
