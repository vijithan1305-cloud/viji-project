import React from 'react';
import { WeatherData } from '@/contexts/WeatherContext';
import { WeatherIcon, DetailIcon } from './WeatherIcon';
import { Card } from './ui/card';

interface CurrentWeatherProps {
  weather: WeatherData;
}

export const CurrentWeather: React.FC<CurrentWeatherProps> = ({ weather }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Main Temperature Card */}
      <Card className="relative overflow-hidden backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-0 shadow-2xl p-8">
        {/* Floating Icon Background */}
        <div className="absolute -top-8 -right-8 opacity-10">
          <WeatherIcon condition={weather.condition_type} size={200} />
        </div>

        <div className="relative z-10">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">
                {weather.location}
              </p>
              <h1 className="text-6xl font-bold text-foreground">
                {weather.temperature}°
              </h1>
              <p className="text-lg text-muted-foreground mt-2">
                {weather.condition}
              </p>
            </div>
            <div className="text-right">
              <WeatherIcon condition={weather.condition_type} size={80} />
              <p className="text-xs text-muted-foreground mt-2">
                Feels like {weather.feelsLike}°
              </p>
            </div>
          </div>

          {/* Sun Times */}
          <div className="grid grid-cols-2 gap-4 pt-6 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Sunrise</p>
              <p className="text-sm font-semibold text-foreground">{weather.sunrise}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground mb-1">Sunset</p>
              <p className="text-sm font-semibold text-foreground">{weather.sunset}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Details Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        {/* Humidity */}
        <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-0 p-3 md:p-4 hover:shadow-lg transition-shadow duration-300 hover:scale-105">
          <div className="flex items-center gap-3 mb-2">
            <DetailIcon type="humidity" />
            <p className="text-xs text-muted-foreground">Humidity</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{weather.humidity}%</p>
        </Card>

        {/* Wind Speed */}
        <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-0 p-3 md:p-4 hover:shadow-lg transition-shadow duration-300 hover:scale-105">
          <div className="flex items-center gap-3 mb-2">
            <DetailIcon type="wind" />
            <p className="text-xs text-muted-foreground">Wind</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{weather.windSpeed} km/h</p>
        </Card>

        {/* Pressure */}
        <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-0 p-3 md:p-4 hover:shadow-lg transition-shadow duration-300 hover:scale-105">
          <div className="flex items-center gap-3 mb-2">
            <DetailIcon type="pressure" />
            <p className="text-xs text-muted-foreground">Pressure</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{weather.pressure} mb</p>
        </Card>

        {/* Visibility */}
        <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-0 p-3 md:p-4 hover:shadow-lg transition-shadow duration-300 hover:scale-105">
          <div className="flex items-center gap-3 mb-2">
            <DetailIcon type="visibility" />
            <p className="text-xs text-muted-foreground">Visibility</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{weather.visibility.toFixed(1)} km</p>
        </Card>

        {/* UV Index */}
        <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-0 p-3 md:p-4 hover:shadow-lg transition-shadow duration-300 hover:scale-105">
          <div className="flex items-center gap-3 mb-2">
            <DetailIcon type="uv" />
            <p className="text-xs text-muted-foreground">UV Index</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{weather.uvIndex.toFixed(1)}</p>
        </Card>

        {/* Last Updated */}
        <Card className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-0 p-3 md:p-4 hover:shadow-lg transition-shadow duration-300 hover:scale-105">
          <p className="text-xs text-muted-foreground mb-2">Last Updated</p>
          <p className="text-sm font-semibold text-foreground">{weather.lastUpdated}</p>
        </Card>
      </div>
    </div>
  );
};
