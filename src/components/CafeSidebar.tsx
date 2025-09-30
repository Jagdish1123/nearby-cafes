import { Coffee, MapPin, Navigation, Star, ExternalLink, X, Filter } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface Cafe {
  id: number;
  name: string;
  lat: number;
  lng: number;
  tags?: string[];
  rating: number;
}

interface CafeSidebarProps {
  cafes: Cafe[];
  allTags?: string[];
  activeFilter?: string | null;
  onFilterChange?: (tag: string | null) => void;
  onCafeClick: (cafeId: number) => void;
  selectedCafe: number | null;
  userLocation: { lat: number; lng: number } | null;
  isLoading?: boolean;
}

export const CafeSidebar = ({ 
  cafes, 
  allTags = [],
  activeFilter = null,
  onFilterChange,
  onCafeClick, 
  selectedCafe, 
  userLocation,
  isLoading = false 
}: CafeSidebarProps) => {
  
  const calculateDistance = (cafe: Cafe): number => {
    if (!userLocation) return 0;
    
    const R = 6371; // Earth's radius in km
    const dLat = (cafe.lat - userLocation.lat) * (Math.PI / 180);
    const dLng = (cafe.lng - userLocation.lng) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(userLocation.lat * (Math.PI / 180)) *
      Math.cos(cafe.lat * (Math.PI / 180)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const formatDistance = (distance: number): string => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    return (
      <div className="flex items-center gap-0.5">
        {[...Array(5)].map((_, i) => (
          <Star 
            key={i}
            className={`h-3.5 w-3.5 ${
              i < fullStars 
                ? 'fill-amber-400 text-amber-400' 
                : i === fullStars && hasHalfStar
                  ? 'fill-amber-400/50 text-amber-400'
                  : 'fill-none text-muted-foreground/30'
            }`}
          />
        ))}
        <span className="ml-1 text-xs font-semibold text-foreground">
          {rating.toFixed(1)}
        </span>
      </div>
    );
  };

  const openDirections = (cafe: Cafe) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${cafe.lat},${cafe.lng}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Sort cafes by distance from user
  const sortedCafes = userLocation 
    ? [...cafes].sort((a, b) => calculateDistance(a) - calculateDistance(b))
    : cafes;

  return (
    <div className="h-full flex flex-col bg-card">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-primary/10">
            <Coffee className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">The Cozy Compass</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          {isLoading 
            ? 'Finding your location...' 
            : userLocation 
              ? 'Discover delightful cafes nearby'
              : 'Showing cafes in default area'
          }
        </p>
      </div>

      {/* Filter Section */}
      {onFilterChange && allTags.length > 0 && (
        <div className="px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground">Filter by:</span>
            {activeFilter && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onFilterChange(null)}
                className="ml-auto h-7 px-2 text-xs"
              >
                <X className="h-3 w-3 mr-1" />
                Clear
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <Badge
                key={tag}
                variant={activeFilter === tag ? "default" : "outline"}
                className="cursor-pointer transition-all hover:scale-105"
                onClick={() => onFilterChange(activeFilter === tag ? null : tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <ScrollArea className="flex-1 px-6 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : sortedCafes.length === 0 ? (
          <div className="text-center py-12">
            <Coffee className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-muted-foreground">No cafes match this filter</p>
            {activeFilter && onFilterChange && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onFilterChange(null)}
                className="mt-3"
              >
                Clear filter
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {sortedCafes.map((cafe) => {
              const distance = calculateDistance(cafe);
              
              return (
                <Card
                  key={cafe.id}
                  className={`
                    p-4 cursor-pointer transition-all duration-200 hover:shadow-md border-2
                    ${selectedCafe === cafe.id 
                      ? 'border-primary bg-primary/5 shadow-lg' 
                      : 'border-border hover:border-primary/50'
                    }
                  `}
                  onClick={() => onCafeClick(cafe.id)}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground truncate">
                            {cafe.name}
                          </h3>
                          {userLocation && (
                            <span className="text-xs font-normal text-muted-foreground whitespace-nowrap">
                              • {formatDistance(distance)}
                            </span>
                          )}
                        </div>
                        
                        {/* Star Rating */}
                        <div className="mb-2">
                          {renderStars(cafe.rating)}
                        </div>

                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate">
                              {cafe.lat.toFixed(4)}, {cafe.lng.toFixed(4)}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 gap-1 hover:bg-accent/50"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDirections(cafe);
                            }}
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>Directions</span>
                          </Button>
                        </div>
                      </div>
                      <Navigation 
                        className={`h-5 w-5 transition-colors flex-shrink-0 ${
                          selectedCafe === cafe.id ? 'text-primary' : 'text-muted-foreground'
                        }`}
                      />
                    </div>

                    {cafe.tags && cafe.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {cafe.tags.map((tag) => (
                          <Badge 
                            key={tag} 
                            variant="secondary"
                            className="text-xs px-2 py-0.5"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </ScrollArea>

      <div className="p-6 border-t border-border space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {sortedCafes.length} cafe{sortedCafes.length !== 1 ? 's' : ''} {activeFilter && 'matching filter'}
          </span>
          {userLocation && (
            <span className="text-accent font-medium">
              Sorted by distance
            </span>
          )}
        </div>

      </div>
    </div>
  );
};
