import React from 'react';
import { ForecastDay } from '@/contexts/WeatherContext';
import { WeatherIcon } from './WeatherIcon';
import { Card } from './ui/card';
import { Droplets, Wind } from 'lucide-react';

interface ForecastProps {
  forecast: ForecastDay[];
}

export const Forecast: React.FC<ForecastProps> = ({ forecast }) => {
  return (
    <div className="space-y-4 animate-in fade-in duration-500 delay-100">
      <h2 className="text-2xl font-bold text-foreground">5-Day Forecast</h2>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 md:gap-4">
        {forecast.map((day, index) => (
          <Card
            key={index}
            className="backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-0 p-3 md:p-4 hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer"
          >
            <div className="flex flex-col items-center text-center space-y-3">
              {/* Date */}
              <p className="text-xs font-semibold text-muted-foreground line-clamp-2">
                {new Date(day.date).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>

              {/* Weather Icon */}
              <div className="flex justify-center">
                <WeatherIcon condition={day.condition_type} size={40} />
              </div>

              {/* Condition */}
              <p className="text-xs text-foreground font-medium line-clamp-2">{day.condition}</p>

              {/* Temperature Range */}
              <div className="flex gap-2 justify-center">
                <span className="text-lg font-bold text-foreground">{Math.round(day.high)}°</span>
                <span className="text-lg text-muted-foreground">{Math.round(day.low)}°</span>
              </div>

              {/* Precipitation */}
              {day.precipitation > 0 && (
                <div className="flex items-center gap-1 text-xs text-blue-500">
                  <Droplets size={14} />
                  <span>{day.precipitation.toFixed(1)} mm</span>
                </div>
              )}

              {/* Wind Speed */}
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Wind size={14} />
                <span>{Math.round(day.windSpeed)} km/h</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
