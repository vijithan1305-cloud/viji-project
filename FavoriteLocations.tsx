import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Star, X, Loader2, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

interface FavoriteLocationsProps {
  onLocationSelect?: (latitude: string, longitude: string, location: string) => void;
}

export function FavoriteLocations({ onLocationSelect }: FavoriteLocationsProps) {
  const [nickname, setNickname] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  
  const favoritesQuery = trpc.favorites.list.useQuery();
  const addFavoriteMutation = trpc.favorites.add.useMutation();
  const deleteFavoriteMutation = trpc.favorites.delete.useMutation();

  const handleAddFavorite = async (location: string, latitude: string, longitude: string) => {
    try {
      await addFavoriteMutation.mutateAsync({
        location,
        latitude,
        longitude,
        nickname: nickname || undefined,
      });
      toast.success('Location saved to favorites');
      setNickname('');
      favoritesQuery.refetch();
    } catch (error) {
      toast.error('Failed to save favorite location');
    }
  };

  const handleDelete = async (locationId: number) => {
    try {
      await deleteFavoriteMutation.mutateAsync({ locationId });
      toast.success('Favorite removed');
      favoritesQuery.refetch();
    } catch (error) {
      toast.error('Failed to delete favorite');
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 backdrop-blur-md bg-white/80 dark:bg-slate-900/80">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Star className="text-yellow-500" size={20} />
            Favorite Locations
          </h3>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            {isOpen ? 'Hide' : 'Show'}
          </button>
        </div>

        {isOpen && (
          <div className="space-y-3 mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Add a nickname for quick access to your favorite weather locations
            </p>
            <input
              type="text"
              placeholder="Enter nickname (e.g., 'Home', 'Office')"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-slate-800 text-sm"
            />
            <p className="text-xs text-gray-500">
              Search for a location first, then click the star icon to save it
            </p>
          </div>
        )}

        {favoritesQuery.isLoading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="animate-spin text-gray-400" size={24} />
          </div>
        ) : favoritesQuery.data && favoritesQuery.data.length > 0 ? (
          <div className="space-y-2">
            {favoritesQuery.data.map((fav) => (
              <div
                key={fav.id}
                className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition group"
              >
                <button
                  onClick={() => {
                    if (onLocationSelect) {
                      onLocationSelect(fav.latitude, fav.longitude, fav.location);
                    }
                  }}
                  className="flex items-center gap-2 flex-1 text-left"
                >
                  <MapPin size={18} className="text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {fav.nickname || fav.location}
                    </p>
                    {fav.nickname && (
                      <p className="text-xs text-gray-500 truncate">{fav.location}</p>
                    )}
                  </div>
                </button>
                <button
                  onClick={() => handleDelete(fav.id)}
                  className="ml-2 p-1 text-gray-400 hover:text-red-500 transition opacity-0 group-hover:opacity-100 flex-shrink-0"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-6 text-sm">
            No favorite locations yet. Search for a location and save it!
          </p>
        )}
      </Card>
    </div>
  );
}
