import { create } from 'zustand';

export interface Location {
    latitude: number;
    longitude: number;
}

interface AlarmState {
    destination: Location | null;
    radius: number; // in meters
    isActive: boolean;
    currentLocation: Location | null;
    setDestination: (location: Location) => void;
    setRadius: (radius: number) => void;
    toggleAlarm: (active: boolean) => void;
    updateLocation: (location: Location) => void;
}

export const useAlarmStore = create<AlarmState>((set) => ({
    destination: null,
    radius: 500,
    isActive: false,
    currentLocation: null,
    setDestination: (location) => set({ destination: location }),
    setRadius: (radius) => set({ radius }),
    toggleAlarm: (isActive) => set({ isActive }),
    updateLocation: (location) => set({ currentLocation: location }),
}));
