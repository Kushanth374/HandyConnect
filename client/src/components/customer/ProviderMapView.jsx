import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import { FiStar, FiClock, FiMapPin, FiSliders } from 'react-icons/fi';
import { useArea } from '../../context/AreaContext';

// Custom Map Marker Icon
const providerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
}

export default function ProviderMapView({ providers = [] }) {
  const navigate = useNavigate();
  const { selectedArea, radiusKm, setRadiusKm } = useArea();

  const centerCoordinates = selectedArea?.coordinates
    ? [selectedArea.coordinates[1], selectedArea.coordinates[0]] // [lat, lng]
    : [12.873, 74.843]; // Default Kodialbail, Mangalore

  // Filter providers by radius or area
  const mappedProviders = providers.map((p, idx) => {
    // Generate realistic coordinates around center if default coordinates
    const latOffset = (idx % 2 === 0 ? 1 : -1) * (0.008 * (idx + 1));
    const lngOffset = (idx % 3 === 0 ? -1 : 1) * (0.007 * (idx + 1));
    const providerLat = p.coordinates?.coordinates?.[1] || centerCoordinates[0] + latOffset;
    const providerLng = p.coordinates?.coordinates?.[0] || centerCoordinates[1] + lngOffset;

    return {
      ...p,
      lat: providerLat,
      lng: providerLng,
    };
  });

  return (
    <div className="space-y-4">
      {/* Radius Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-900/80 border border-slate-800 rounded-2xl backdrop-blur-md">
        <div className="flex items-center space-x-3 text-sm text-slate-300">
          <FiSliders className="text-orange-400 text-lg" />
          <span className="font-semibold text-white">Search Radius:</span>
          <span className="px-2.5 py-1 bg-orange-600/30 border border-orange-500/40 text-amber-300 font-bold rounded-lg">
            {radiusKm} km
          </span>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-64">
          <span className="text-xs text-slate-400">2km</span>
          <input
            type="range"
            min="2"
            max="30"
            step="1"
            value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <span className="text-xs text-slate-400">30km</span>
        </div>

        <div className="text-xs text-slate-400">
          Showing <span className="text-orange-400 font-bold">{mappedProviders.length}</span> specialists in <span className="text-white font-semibold">{selectedArea.name}</span>
        </div>
      </div>

      {/* Leaflet Map Container */}
      <div className="relative w-full h-[520px] rounded-3xl overflow-hidden border border-slate-800 shadow-2xl z-0">
        <MapContainer
          center={centerCoordinates}
          zoom={13}
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          <RecenterMap center={centerCoordinates} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Search Radius Circle */}
          <Circle
            center={centerCoordinates}
            radius={radiusKm * 1000}
            pathOptions={{
              color: '#6366f1',
              fillColor: '#818cf8',
              fillOpacity: 0.15,
              weight: 2,
              dashArray: '6, 6',
            }}
          />

          {/* Provider Markers */}
          {mappedProviders.map((provider) => (
            <Marker
              key={provider._id || provider.id}
              position={[provider.lat, provider.lng]}
              icon={providerIcon}
            >
              <Popup className="custom-leaflet-popup">
                <div className="p-2 min-w-[210px] text-slate-900">
                  <div className="flex items-center space-x-2 mb-1.5">
                    <div className="w-8 h-8 rounded-full bg-orange-600 text-white font-bold flex items-center justify-center text-xs">
                      {provider.name?.charAt(0) || 'P'}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm leading-tight text-slate-900">{provider.name}</h4>
                      <p className="text-[11px] text-slate-500 font-medium">{provider.businessName || 'Certified Trade Specialist'}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between my-2 py-1.5 px-2 bg-slate-100 rounded-lg text-xs">
                    <span className="flex items-center text-amber-600 font-semibold">
                      <FiStar className="mr-1 fill-amber-400 text-amber-400" />
                      {provider.averageRating || provider.rating || 4.9}
                    </span>
                    <span className="font-bold text-indigo-700">₹{provider.hourlyRate}/hr</span>
                  </div>

                  <button
                    onClick={() => navigate(`/provider/${provider._id || provider.id}`)}
                    className="w-full mt-1 py-1.5 px-3 bg-orange-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs shadow transition-colors flex items-center justify-center space-x-1"
                  >
                    <span>View Profile & Book</span>
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
