import React, { createContext, useContext, useState, useEffect } from 'react';
import { Hotel } from '../types';
import { hotelsApi } from '../api';

interface HotelContextType {
  selectedHotelId: number | null;
  setSelectedHotelId: (id: number | null) => void;
  hotels: Hotel[];
  isLoading: boolean;
  refetchHotels: () => Promise<void>;
  // Helper to get PMS hotel ID for legacy data (FAQs use sourcePmsId)
  getSelectedPmsHotelId: () => number | null;
  selectedHotel: Hotel | null;
}

const HotelContext = createContext<HotelContextType | undefined>(undefined);

export const HotelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedHotelId, setSelectedHotelId] = useState<number | null>(() => {
    const saved = localStorage.getItem('selectedHotelId');
    return saved ? parseInt(saved, 10) : null;
  });
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchHotels = async () => {
    try {
      setIsLoading(true);
      const response = await hotelsApi.list({ limit: 100 });
      setHotels(response.data.items);
    } catch (error) {
      console.error('Failed to fetch hotels:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  useEffect(() => {
    if (selectedHotelId) {
      localStorage.setItem('selectedHotelId', String(selectedHotelId));
    } else {
      localStorage.removeItem('selectedHotelId');
    }
  }, [selectedHotelId]);

  // Get selected hotel object
  const selectedHotel = selectedHotelId
    ? hotels.find(h => h.id === selectedHotelId) || null
    : null;

  // Get PMS hotel ID (used by FAQs which store hotel_id from PMS, not eBot hotels.id)
  const getSelectedPmsHotelId = (): number | null => {
    if (!selectedHotel) return null;
    // FAQs use sourcePmsId (PMS hotel reference) not eBot hotels.id
    return selectedHotel.sourcePmsId || null;
  };

  const value: HotelContextType = {
    selectedHotelId,
    setSelectedHotelId,
    hotels,
    isLoading,
    refetchHotels: fetchHotels,
    getSelectedPmsHotelId,
    selectedHotel,
  };

  return <HotelContext.Provider value={value}>{children}</HotelContext.Provider>;
};

export const useHotel = (): HotelContextType => {
  const context = useContext(HotelContext);
  if (context === undefined) {
    throw new Error('useHotel must be used within a HotelProvider');
  }
  return context;
};
