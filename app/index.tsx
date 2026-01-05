import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAlarmStore } from '../src/store/alarmStore';
import { MapSelector } from '../src/components/MapSelector';
import { requestPermissions, startLocationAlarm, stopLocationAlarm } from '../src/services/LocationService';
import { styled } from 'nativewind';

// Main Screen
export default function HomeScreen() {
    const {
        radius,
        setRadius,
        isActive,
        toggleAlarm,
        destination
    } = useAlarmStore();

    const [permissionGranted, setPermissionGranted] = useState(false);

    useEffect(() => {
        (async () => {
            const granted = await requestPermissions();
            setPermissionGranted(granted);
            if (!granted) {
                Alert.alert("Permission Required", "Location permissions are needed for the alarm to work.");
            }
        })();
    }, []);

    const handleStartAlarm = async () => {
        if (!destination) {
            Alert.alert("No Destination", "Please select a destination on the map.");
            return;
        }
        if (!permissionGranted) {
            Alert.alert("Permission Denied", "Cannot start alarm without location permissions.");
            return;
        }

        await startLocationAlarm(destination.latitude, destination.longitude, radius);
        toggleAlarm(true);
        Alert.alert("Alarm Set", "You will be notified when you reach the destination.");
    };

    const handleStopAlarm = async () => {
        await stopLocationAlarm();
        toggleAlarm(false);
    };

    const adjustRadius = (amount: number) => {
        const newRadius = Math.max(100, Math.min(5000, radius + amount));
        setRadius(newRadius);
    };

    return (
        <View className="flex-1 bg-gray-900">
            {/* Map Section */}
            <View className="flex-1 relative">
                <MapSelector />

                {/* Top Header Overlay */}
                <SafeAreaView className="absolute top-0 w-full flex-row justify-between px-4" edges={['top']}>
                    <View className="bg-gray-800/80 p-3 rounded-full blur-md">
                        <Text className="text-white font-bold text-lg">Location Alarm</Text>
                    </View>
                </SafeAreaView>
            </View>

            {/* Bottom Control Panel */}
            <View className="bg-gray-800 rounded-t-3xl p-6 shadow-2xl border-t border-gray-700">

                {isActive ? (
                    /* Active State UI */
                    <View className="items-center space-y-4">
                        <Text className="text-green-400 font-bold text-xl animate-pulse">ALARM ACTIVE</Text>
                        <Text className="text-gray-400">Tracking location in background...</Text>

                        <TouchableOpacity
                            onPress={handleStopAlarm}
                            className="bg-red-600 w-full py-4 rounded-xl items-center shadow-lg"
                        >
                            <Text className="text-white font-bold text-lg">STOP ALARM</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    /* Setup State UI */
                    <View className="space-y-6">
                        {/* Radius Control */}
                        <View>
                            <Text className="text-gray-400 mb-2 font-medium">Trigger Radius</Text>
                            <View className="flex-row items-center justify-between bg-gray-700 rounded-xl p-2">
                                <TouchableOpacity onPress={() => adjustRadius(-100)} className="bg-gray-600 p-3 rounded-lg">
                                    <Ionicons name="remove" size={24} color="white" />
                                </TouchableOpacity>

                                <Text className="text-white font-bold text-xl">{radius}m</Text>

                                <TouchableOpacity onPress={() => adjustRadius(100)} className="bg-gray-600 p-3 rounded-lg">
                                    <Ionicons name="add" size={24} color="white" />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Start Button */}
                        <TouchableOpacity
                            onPress={handleStartAlarm}
                            className={`w-full py-4 rounded-xl items-center shadow-lg ${destination ? 'bg-blue-600' : 'bg-gray-600'}`}
                            disabled={!destination}
                        >
                            <Text className="text-white font-bold text-lg">
                                {destination ? 'SET ALARM' : 'SELECT DESTINATION'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </View>
    );
}
