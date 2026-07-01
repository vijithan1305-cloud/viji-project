import React, { createContext, useContext, useState, useCallback } from 'react';

export interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  feelsLike: number;
  pressure: number;
  visibility: number;
  uvIndex: number;
  sunrise: string;
  sunset: string;
  forecast: ForecastDay[];
  lastUpdated: string;
  condition_type: 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'night';
}

export interface ForecastDay {
  date: string;
  high: number;
  low: number;
  condition: string;
  condition_type: 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'night';
  precipitation: number;
  windSpeed: number;
}

interface WeatherContextType {
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
  fetchWeather: (location: string) => Promise<void>;
  setWeather: (weather: WeatherData | null) => void;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

export const WeatherProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = useCallback(async (location: string) => {
    setLoading(true);
    setError(null);
    try {
      // Using Open-Meteo API (free, no key required)
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`
      );
      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('Location not found');
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,apparent_temperature,pressure_msl,visibility,uv_index,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,sunrise,sunset&timezone=auto`
      );
      const weatherData = await weatherResponse.json();

      const current = weatherData.current;
      const daily = weatherData.daily;

      // Map WMO weather codes to condition types
      const getConditionType = (code: number, isDay: boolean): 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'night' => {
        if (!isDay) return 'night';
        if (code === 0 || code === 1) return 'sunny';
        if (code === 2 || code === 3) return 'cloudy';
        if (code === 45 || code === 48) return 'cloudy';
        if (code >= 51 && code <= 67) return 'rainy';
        if (code >= 80 && code <= 82) return 'rainy';
        if (code >= 85 && code <= 86) return 'rainy';
        if (code >= 71 && code <= 77) return 'stormy';
        if (code >= 80 && code <= 82) return 'rainy';
        if (code >= 85 && code <= 86) return 'stormy';
        if (code === 80 || code === 81 || code === 82) return 'rainy';
        if (code === 85 || code === 86) return 'stormy';
        if (code >= 80 && code <= 82) return 'rainy';
        return 'cloudy';
      };

      const getConditionText = (code: number): string => {
        const conditions: { [key: number]: string } = {
          0: 'Clear Sky',
          1: 'Mainly Clear',
          2: 'Partly Cloudy',
          3: 'Overcast',
          45: 'Foggy',
          48: 'Foggy',
          51: 'Light Drizzle',
          53: 'Moderate Drizzle',
          55: 'Dense Drizzle',
          61: 'Slight Rain',
          63: 'Moderate Rain',
          65: 'Heavy Rain',
          71: 'Slight Snow',
          73: 'Moderate Snow',
          75: 'Heavy Snow',
          77: 'Snow Grains',
          80: 'Slight Rain Showers',
          81: 'Moderate Rain Showers',
          82: 'Violent Rain Showers',
          85: 'Slight Snow Showers',
          86: 'Heavy Snow Showers',
          95: 'Thunderstorm',
          96: 'Thunderstorm with Hail',
          99: 'Thunderstorm with Hail',
        };
        return conditions[code] || 'Unknown';
      };

      const forecast: ForecastDay[] = daily.time.map((date: string, index: number) => ({
        date,
        high: daily.temperature_2m_max[index],
        low: daily.temperature_2m_min[index],
        condition: getConditionText(daily.weather_code[index]),
        condition_type: getConditionType(daily.weather_code[index], true),
        precipitation: daily.precipitation_sum[index],
        windSpeed: daily.wind_speed_10m_max[index],
      })).slice(0, 5);

      const weatherInfo: WeatherData = {
        location: `${name}, ${country}`,
        temperature: Math.round(current.temperature_2m),
        condition: getConditionText(current.weather_code),
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m),
        feelsLike: Math.round(current.apparent_temperature),
        pressure: Math.round(current.pressure_msl),
        visibility: current.visibility / 1000,
        uvIndex: current.uv_index,
        sunrise: daily.sunrise[0].split('T')[1],
        sunset: daily.sunset[0].split('T')[1],
        forecast,
        lastUpdated: new Date().toLocaleTimeString(),
        condition_type: getConditionType(current.weather_code, current.is_day === 1),
      };

      setWeather(weatherInfo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch weather');
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <WeatherContext.Provider value={{ weather, loading, error, fetchWeather, setWeather }}>
      {children}
    </WeatherContext.Provider>
  );
};

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error('useWeather must be used within WeatherProvider');
  }
  return context;
};
