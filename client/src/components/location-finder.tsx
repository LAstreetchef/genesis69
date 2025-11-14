import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Droplet, Star, Clock } from "lucide-react";
import type { Well } from "@shared/schema";

interface LocationFinderProps {
  onSelectLocation: (wellId: string, wellName: string, wellLocation: string) => void;
}

export default function LocationFinder({ onSelectLocation }: LocationFinderProps) {
  const { data: wells = [], isLoading } = useQuery<Well[]>({
    queryKey: ['/api/wells/verified'],
  });

  const getQualityBadge = (quality: string) => {
    const badges = {
      excellent: { color: "bg-green-500", text: "Excellent" },
      good: { color: "bg-blue-500", text: "Good" },
      fair: { color: "bg-yellow-500", text: "Fair" },
      poor: { color: "bg-red-500", text: "Poor" },
    };
    return badges[quality as keyof typeof badges] || badges.good;
  };

  const getQualityStars = (quality: string) => {
    const stars = {
      excellent: 5,
      good: 4,
      fair: 3,
      poor: 2,
    };
    return stars[quality as keyof typeof stars] || 4;
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Finding water locations near you...</p>
      </div>
    );
  }

  if (wells.length === 0) {
    return (
      <Card className="p-12 text-center">
        <Droplet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">No Locations Available Yet</h3>
        <p className="text-gray-600">
          We're currently verifying new water sources in your area. Check back soon!
        </p>
      </Card>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          {wells.length} Verified {wells.length === 1 ? 'Location' : 'Locations'} Available
        </h3>
        <p className="text-gray-600">
          All locations are lab-tested and meet EPA drinking water standards
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {wells.map((well) => {
          const qualityBadge = getQualityBadge(well.qualityGrade);
          const stars = getQualityStars(well.qualityGrade);
          
          return (
            <Card key={well.id} className="hover:shadow-xl transition-shadow border-2 hover:border-blue-300" data-testid={`location-card-${well.id}`}>
              <CardContent className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="text-xl font-bold text-gray-900 mb-1" data-testid={`well-name-${well.id}`}>
                      {well.name}
                    </h4>
                    <div className="flex items-center text-gray-600 text-sm">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span data-testid={`well-location-${well.id}`}>
                        {well.location}
                      </span>
                    </div>
                  </div>
                  <Badge className={`${qualityBadge.color} text-white hover:${qualityBadge.color}`} data-testid={`quality-badge-${well.id}`}>
                    {qualityBadge.text}
                  </Badge>
                </div>

                {/* Quality Rating */}
                <div className="flex items-center mb-3">
                  <div className="flex gap-1 mr-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < stars ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">
                    Lab Certified
                  </span>
                </div>

                {/* Description */}
                {well.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {well.description}
                  </p>
                )}

                {/* Details */}
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div className="flex items-center text-gray-600">
                    <Droplet className="w-4 h-4 mr-2 text-blue-600" />
                    <span>{well.flowRateGpm} GPM capacity</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Clock className="w-4 h-4 mr-2 text-green-600" />
                    <span className="text-green-600 font-semibold">Available Now</span>
                  </div>
                </div>

                {/* Address */}
                <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
                  <div className="text-gray-500 text-xs mb-1">Pickup Address:</div>
                  <div className="font-medium text-gray-900">
                    {well.location}<br />
                    <span className="text-xs text-gray-500">GPS: {well.coordinates}</span>
                  </div>
                </div>

                {/* Action */}
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={() => onSelectLocation(well.id, well.name, well.location)}
                  data-testid={`button-select-${well.id}`}
                >
                  Select This Location
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
