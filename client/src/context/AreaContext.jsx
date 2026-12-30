import React, { createContext, useContext, useState, useEffect } from 'react';

const AreaContext = createContext();

export const AVAILABLE_AREAS = [
  { id: 'all', name: 'All Locations / Any Area', city: 'All', coordinates: [74.856, 12.87] },
  { id: 'kodialbail', name: 'Kodialbail', city: 'Mangalore', coordinates: [74.843, 12.873] },
  { id: 'hampankatta', name: 'Hampankatta', city: 'Mangalore', coordinates: [74.84, 12.868] },
  { id: 'kadri', name: 'Kadri', city: 'Mangalore', coordinates: [74.858, 12.882] },
  { id: 'indiranagar', name: 'Indiranagar', city: 'Bangalore', coordinates: [77.641, 12.978] },
  { id: 'bandra', name: 'Bandra West', city: 'Mumbai', coordinates: [72.83, 19.06] },
];

export function AreaProvider({ children }) {
  const [selectedArea, setSelectedArea] = useState(() => {
    const saved = localStorage.getItem('hc_area');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id && parsed.name) return parsed;
      } catch (e) {}
    }
    return AVAILABLE_AREAS[1]; // Default Kodialbail, Mangalore
  });

  const activeArea = selectedArea || AVAILABLE_AREAS[1];
  const [radiusKm, setRadiusKm] = useState(10); // Default 10km radius

  useEffect(() => {
    if (selectedArea) {
      localStorage.setItem('hc_area', JSON.stringify(selectedArea));
    }
  }, [selectedArea]);

  return (
    <AreaContext.Provider value={{ selectedArea: activeArea, setSelectedArea, AVAILABLE_AREAS, radiusKm, setRadiusKm }}>
      {children}
    </AreaContext.Provider>
  );
}

export const useArea = () => {
  const context = useContext(AreaContext);
  if (!context) {
    throw new Error('useArea must be used within an AreaProvider');
  }
  return context;
};
