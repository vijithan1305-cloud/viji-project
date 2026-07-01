import React from 'react';
import {
  Cloud,
  CloudRain,
  CloudSnow,
  Sun,
  Moon,
  Wind,
  Zap,
  Eye,
  Droplets,
  Gauge,
} from 'lucide-react';

interface WeatherIconProps {
  condition: 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'night';
  size?: number;
  className?: string;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ condition, size = 64, className = '' }) => {
  const iconProps = { size, className };

  switch (condition) {
    case 'sunny':
      return <Sun {...iconProps} className={`${className} text-yellow-400 animate-spin-slow`} />;
    case 'cloudy':
      return <Cloud {...iconProps} className={`${className} text-slate-400`} />;
    case 'rainy':
      return <CloudRain {...iconProps} className={`${className} text-blue-400`} />;
    case 'stormy':
      return <Zap {...iconProps} className={`${className} text-purple-500`} />;
    case 'night':
      return <Moon {...iconProps} className={`${className} text-indigo-300`} />;
    default:
      return <Sun {...iconProps} className={className} />;
  }
};

interface DetailIconProps {
  type: 'humidity' | 'wind' | 'pressure' | 'visibility' | 'uv';
  size?: number;
  className?: string;
}

export const DetailIcon: React.FC<DetailIconProps> = ({ type, size = 20, className = '' }) => {
  const iconProps = { size, className: `${className} text-accent` };

  switch (type) {
    case 'humidity':
      return <Droplets {...iconProps} />;
    case 'wind':
      return <Wind {...iconProps} />;
    case 'pressure':
      return <Gauge {...iconProps} />;
    case 'visibility':
      return <Eye {...iconProps} />;
    case 'uv':
      return <Sun {...iconProps} />;
    default:
      return <Sun {...iconProps} />;
  }
};
