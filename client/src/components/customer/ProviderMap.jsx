import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Link } from 'react-router-dom';
import StarRating from '../common/StarRating';
import { FiMapPin } from 'react-icons/fi';
import { formatINRPerHour } from '../../utils/currency';

// Fix Leaflet marker icon asset URLs
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

export default function ProviderMap({ providers }) {
  // Generate mock fallback coordinates around city center if provider has empty coordinates
  const defaultCenter = [12.9141, 74.8560]; // Mangalore default center coordinates

  return (
    <div className="w-full h-80 rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl relative z-0">
      <MapContainer
        center={defaultCenter}
        zoom={12}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {providers.map((p, idx) => {
          // Provide distributed offset coordinates if [0,0]
          const lat = (p.coordinates?.coordinates?.[1] && p.coordinates.coordinates[1] !== 0)
            ? p.coordinates.coordinates[1]
            : defaultCenter[0] + (idx % 4 - 1.5) * 0.02;

          const lng = (p.coordinates?.coordinates?.[0] && p.coordinates.coordinates[0] !== 0)
            ? p.coordinates.coordinates[0]
            : defaultCenter[1] + (Math.floor(idx / 4) - 0.5) * 0.02;

          return (
            <Marker key={p._id} position={[lat, lng]}>
              <Popup className="provider-map-popup">
                <div className="p-1 space-y-1 text-slate-900 font-sans">
                  <h4 className="font-bold text-sm text-slate-900 m-0">{p.name}</h4>
                  <p className="text-xs text-slate-600 m-0">{p.businessName || 'Verified Specialist'}</p>
                  <p className="text-xs font-bold text-blue-600 m-0">{formatINRPerHour(p.hourlyRate)} • {p.city}</p>
                  <Link
                    to={`/provider/${p._id}`}
                    className="inline-block mt-1 px-3 py-1 bg-orange-600 text-white rounded-md text-[11px] font-bold no-underline"
                  >
                    View Profile
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
