import React, { useState } from 'react';
import { useWeather } from '@/contexts/WeatherContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Search, Loader2, MapPin } from 'lucide-react';
import { toast } from 'sonner';

export const LocationSearch: React.FC = () => {
  const [searchInput, setSearchInput] = useState('');
  const { fetchWeather, loading } = useWeather();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) {
      toast.error('Please enter a location');
      return;
    }
    await fetchWeather(searchInput);
    setSearchInput('');
  };

  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            // Reverse geocode to get location name
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            const data = await response.json();
            const location = data.address?.city || data.address?.town || data.address?.county || 'Current Location';
            await fetchWeather(location);
          } catch (error) {
            toast.error('Failed to get location name');
          }
        },
        (error) => {
          toast.error('Failed to get your location');
          console.error(error);
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser');
    }
  };

  return (
    <form onSubmit={handleSearch} className="w-full">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input
            type="text"
            placeholder="Search for a city..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-10 h-11 bg-white/80 dark:bg-slate-900/80 border-0 backdrop-blur-md w-full"
            disabled={loading}
          />
        </div>
        <div className="flex gap-2">
          <Button
            type="submit"
            disabled={loading}
            className="h-11 px-4 sm:px-6 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold flex-1 sm:flex-none"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : 'Search'}
          </Button>
          <Button
            type="button"
            onClick={handleCurrentLocation}
            disabled={loading}
            variant="outline"
            className="h-11 px-3 sm:px-4 border-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md"
          >
            <MapPin size={18} />
          </Button>
        </div>
      </div>
    </form>
  );
};
