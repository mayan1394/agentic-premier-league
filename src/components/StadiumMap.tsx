"use client";

import { GoogleMap, useJsApiLoader, Marker } from "@react-google-maps/api";
import { Gate, GateStatus } from "@/lib/gates";
import { useCallback, useState } from "react";

const containerStyle = {
  width: "100%",
  height: "500px",
};

const center = {
  lat: 51.556, // Emirates Stadium as an example
  lng: -0.108,
};

interface StadiumMapProps {
  gates: Gate[];
  onGateSelect: (gate: Gate) => void;
}

const getMarkerIcon = (status: GateStatus) => {
  switch (status) {
    case 'Open':
      return "http://maps.google.com/mapfiles/ms/icons/green-dot.png";
    case 'Busy':
      return "http://maps.google.com/mapfiles/ms/icons/yellow-dot.png";
    case 'Crowded':
      return "http://maps.google.com/mapfiles/ms/icons/red-dot.png";
    case 'Closed':
    default:
      return "http://maps.google.com/mapfiles/ms/icons/blue-dot.png";
  }
};

export function StadiumMap({ gates, onGateSelect }: StadiumMapProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);

  const onLoad = useCallback(function callback(map: google.maps.Map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback(map: google.maps.Map) {
    setMap(null);
  }, []);

  if (loadError) {
    return (
      <div className="flex items-center justify-center h-[500px] bg-red-100 text-red-700 rounded-lg">
        Error loading Google Maps. Please check your API key.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-[500px] bg-gray-100 animate-pulse rounded-lg">
        Loading Map...
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={16}
      onLoad={onLoad}
      onUnmount={onUnmount}
      options={{
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }],
          },
        ],
      }}
    >
      {gates.map((gate) => (
        <Marker
          key={gate.id}
          position={{ lat: gate.lat, lng: gate.lng }}
          icon={getMarkerIcon(gate.status)}
          title={gate.name}
          onClick={() => onGateSelect(gate)}
        />
      ))}
    </GoogleMap>
  );
}
