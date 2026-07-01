import React, { useEffect, useState } from 'react';
import { useAuth } from "@/_core/hooks/useAuth";
import { useWeather } from '@/contexts/WeatherContext';
import { LocationSearch } from '@/components/LocationSearch';
import { CurrentWeather } from '@/components/CurrentWeather';
import { Forecast } from '@/components/Forecast';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getLoginUrl } from "@/const";

/**
 * Design Philosophy: Atmospheric & Moody
 * - Dynamic backgrounds shift based on weather condition
 * - Layered cards with glassmorphism effect
 * - Smooth transitions and animations
 * - Emotional color mapping tied to weather state
 * - Integrated with full-stack auth
 */

export default function Home() {
  // Auth state
  const { user, isAuthenticated } = useAuth();
  
  // Weather state
  const { weather, loading, error, fetchWeather } = useWeather();
  const [backgroundImage, setBackgroundImage] = useState('');

  // Map condition to background image
  const getBackgroundImage = (condition: string | undefined) => {
    switch (condition) {
      case 'sunny':
        return '/manus-storage/bg-sunny_b1065d97.png';
      case 'cloudy':
        return '/manus-storage/bg-cloudy_cf0b087f.png';
      case 'rainy':
        return '/manus-storage/bg-rainy_a22d2637.png';
      case 'stormy':
        return '/manus-storage/bg-stormy_26190e85.png';
      case 'night':
        return '/manus-storage/bg-stormy_26190e85.png';
      default:
        return '/manus-storage/bg-sunny_b1065d97.png';
    }
  };

  useEffect(() => {
    if (weather?.condition_type) {
      setBackgroundImage(getBackgroundImage(weather.condition_type));
    }
  }, [weather?.condition_type]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Fetch default location on mount
  useEffect(() => {
    fetchWeather('London');
  }, []);

  return (
    <div
      className="min-h-screen transition-all duration-1000 ease-out"
      style={{
        backgroundImage: `url('${backgroundImage}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Overlay for better text contrast */}
      <div className="absolute inset-0 bg-black/20 dark:bg-black/40 transition-opacity duration-1000" />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-white/10 dark:bg-black/20 border-b border-white/10 dark:border-white/5 transition-all duration-300">
          <div className="container mx-auto px-4 py-3 md:py-4">
            <div className="flex items-center justify-between mb-3 md:mb-4">
              <div className="flex items-center gap-2 md:gap-3">
                <img
                  src="/manus-storage/weather-logo_47666ae8.png"
                  alt="Weather App"
                  className="w-7 md:w-8 h-7 md:h-8"
                />
                <h1 className="text-xl md:text-2xl font-bold text-white drop-shadow-lg">
                  Atmospheric
                </h1>
              </div>
              {isAuthenticated && user && (
                <div className="text-sm text-white drop-shadow-lg">
                  Welcome, {user.name}
                </div>
              )}
            </div>
            <LocationSearch />
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 container mx-auto px-4 py-6 md:py-8 lg:py-12">
          {loading && !weather ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
              <Loader2 className="animate-spin text-white drop-shadow-lg" size={48} />
              <p className="text-white drop-shadow-lg font-medium">Loading weather data...</p>
            </div>
          ) : weather ? (
            <div className="space-y-8 animate-in fade-in duration-500">
              <CurrentWeather weather={weather} />
              <Forecast forecast={weather.forecast} />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
              <p className="text-white drop-shadow-lg text-lg font-medium">
                Search for a location to get started
              </p>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="backdrop-blur-md bg-white/10 dark:bg-black/20 border-t border-white/10 dark:border-white/5 py-4 md:py-6">
          <div className="container mx-auto px-4 text-center">
            <p className="text-xs md:text-sm text-white/70 drop-shadow-lg">
              Powered by Open-Meteo • Weather data updates automatically
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
