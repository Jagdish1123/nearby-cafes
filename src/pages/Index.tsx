import { useState, useEffect } from 'react';
import { Map } from '@/components/Map';
import { CafeSidebar } from '@/components/CafeSidebar';
import { toast } from 'sonner';
import { Loader2, MapPin, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface Cafe {
  id: number;
  name: string;
  lat: number;
  lng: number;
  tags?: string[];
  rating: number;
}

// Enhanced mock cafe data with tags and ratings
const MOCK_CAFES: Cafe[] = [
  { 
    id: 1, 
    name: 'Brewpoint Coffee', 
    lat: 40.7489, 
    lng: -73.9680,
    tags: ['wifi', 'outdoor seating', 'roastery'],
    rating: 4.8
  },
  { 
    id: 2, 
    name: 'The Daily Grind', 
    lat: 40.7589, 
    lng: -73.9851,
    tags: ['quiet', 'study-friendly', 'pastries'],
    rating: 4.6
  },
  { 
    id: 3, 
    name: 'Espresso House', 
    lat: 40.7328, 
    lng: -73.9950,
    tags: ['specialty coffee', 'organic'],
    rating: 4.9
  },
  { 
    id: 4, 
    name: 'Cafe Mocha', 
    lat: 40.7411, 
    lng: -73.9897,
    tags: ['pet-friendly', 'outdoor seating', 'brunch'],
    rating: 4.4
  },
  { 
    id: 5, 
    name: 'Steam & Beans', 
    lat: 40.7282, 
    lng: -73.9776,
    tags: ['artisan', 'roastery', 'workshops'],
    rating: 4.7
  },
  { 
    id: 6, 
    name: 'Latte Lounge', 
    lat: 40.7544, 
    lng: -73.9862,
    tags: ['cozy', 'books', 'quiet'],
    rating: 4.5
  },
  { 
    id: 7, 
    name: 'Roast & Toast', 
    lat: 40.7390, 
    lng: -74.0019,
    tags: ['breakfast', 'vegan options', 'wifi'],
    rating: 4.3
  },
  { 
    id: 8, 
    name: 'Bean There', 
    lat: 40.7156, 
    lng: -73.9970,
    tags: ['late hours', 'craft beer', 'live music'],
    rating: 4.6
  },
  { 
    id: 9, 
    name: 'Cup O Joe', 
    lat: 40.7264, 
    lng: -73.9818,
    tags: ['drive-through', 'quick service'],
    rating: 4.2
  },
  { 
    id: 10, 
    name: 'Morning Brew', 
    lat: 40.7472, 
    lng: -73.9744,
    tags: ['organic', 'fair trade', 'pastries'],
    rating: 4.7
  },
];

const Index = () => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [cafes] = useState<Cafe[]>(MOCK_CAFES);
  const [selectedCafe, setSelectedCafe] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  // Get all unique tags for filters
  const allTags = Array.from(
    new Set(cafes.flatMap(cafe => cafe.tags || []))
  ).sort();

  // Filter cafes based on active filter
  const filteredCafes = activeFilter 
    ? cafes.filter(cafe => cafe.tags?.includes(activeFilter))
    : cafes;

  useEffect(() => {
    // Get user's location using HTML5 Geolocation API
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLoading(false);
          toast.success('📍 Location found! Showing nearby cafes sorted by distance.');
        },
        (error) => {
          console.error('Geolocation error:', error);
          
          let errorMessage = 'Could not get your location.';
          
          switch(error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location access denied. Showing cafes in Manhattan.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information unavailable. Showing default area.';
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out. Showing default area.';
              break;
          }
          
          setLocationError(errorMessage);
          
          // Default to NYC (Manhattan)
          setUserLocation({ lat: 40.7589, lng: -73.9851 });
          setLoading(false);
          
          toast.error(errorMessage, {
            duration: 5000,
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    } else {
      // Fallback to default location
      setLocationError('Geolocation not supported by your browser.');
      setUserLocation({ lat: 40.7589, lng: -73.9851 });
      setLoading(false);
      toast.error('Geolocation not supported. Showing default area.', {
        duration: 5000,
      });
    }
  }, []);

  const handleCafeClick = (cafeId: number) => {
    setSelectedCafe(cafeId);
  };

  const handleFilterChange = (tag: string | null) => {
    setActiveFilter(tag);
    setSelectedCafe(null); // Clear selection when filter changes
    
    if (tag) {
      toast.info(`Filtering by: ${tag}`);
    } else {
      toast.info('Showing all cafes');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <div className="space-y-2">
            <p className="text-lg font-semibold text-foreground">Finding your location...</p>
            <p className="text-sm text-muted-foreground">This helps us show you the closest cafes</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {/* Location error banner */}
      {locationError && (
        <Alert className="rounded-none border-x-0 border-t-0 bg-muted">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Location Notice</AlertTitle>
          <AlertDescription>{locationError}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="w-96 border-r border-border flex-shrink-0 hidden md:block">
          <CafeSidebar 
            cafes={filteredCafes}
            allTags={allTags}
            activeFilter={activeFilter}
            onFilterChange={handleFilterChange}
            onCafeClick={handleCafeClick}
            selectedCafe={selectedCafe}
            userLocation={userLocation}
            isLoading={loading}
          />
        </aside>

        {/* Mobile sidebar - shows above map on small screens */}
        <div className="md:hidden absolute top-0 left-0 right-0 z-10 bg-card/95 backdrop-blur-sm border-b border-border max-h-[40vh] overflow-auto">
          <CafeSidebar 
            cafes={filteredCafes}
            allTags={allTags}
            activeFilter={activeFilter}
            onFilterChange={handleFilterChange}
            onCafeClick={handleCafeClick}
            selectedCafe={selectedCafe}
            userLocation={userLocation}
            isLoading={loading}
          />
        </div>

        {/* Map */}
        <main className="flex-1 relative md:mt-0 mt-[40vh]">
          <Map 
            cafes={filteredCafes}
            userLocation={userLocation}
            selectedCafe={selectedCafe}
          />
        </main>
      </div>
    </div>
  );
};

export default Index;
