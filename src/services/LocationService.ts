import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import * as Notifications from 'expo-notifications';
import { useAlarmStore } from '../store/alarmStore';

const GEOFENCING_TASK = 'GEOFENCING_TASK';

// Configure notifications handler to show alerts even when app is foregrounded
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export const requestPermissions = async () => {
    const { status: fg } = await Location.requestForegroundPermissionsAsync();
    if (fg !== 'granted') return false;

    const { status: bg } = await Location.requestBackgroundPermissionsAsync();
    if (bg !== 'granted') return false;

    const { status: notif } = await Notifications.requestPermissionsAsync();
    return notif === 'granted';
};

export const startLocationAlarm = async (latitude: number, longitude: number, radius: number) => {
    try {
        await Location.startGeofencingAsync(GEOFENCING_TASK, [
            {
                identifier: 'destination',
                latitude,
                longitude,
                radius,
                notifyOnEnter: true,
                notifyOnExit: false,
            },
        ]);
        console.log(`Geofencing started for ${latitude}, ${longitude} with radius ${radius}`);
    } catch (e) {
        console.error('Error starting geofencing:', e);
    }
};

export const stopLocationAlarm = async () => {
    try {
        const isStarted = await Location.hasStartedGeofencingAsync(GEOFENCING_TASK);
        if (isStarted) {
            await Location.stopGeofencingAsync(GEOFENCING_TASK);
            console.log('Geofencing stopped');
        }
    } catch (e) {
        console.error('Error stopping geofencing:', e);
    }
};

// Define the background task
TaskManager.defineTask(GEOFENCING_TASK, ({ data, error }: any) => {
    if (error) {
        console.error('Geofencing task error:', error);
        return;
    }
    if (data.eventType === Location.GeofencingEventType.Enter) {
        console.log('Entered destination region!');

        // Trigger Notification
        Notifications.scheduleNotificationAsync({
            content: {
                title: "Arrived!",
                body: "You have reached your destination.",
                sound: true,
            },
            trigger: null,
        });

        // Update Store to active alarm state
        useAlarmStore.getState().toggleAlarm(true);
    }
});
