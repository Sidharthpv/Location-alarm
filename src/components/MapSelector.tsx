import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import MapLibreGL from '@maplibre/maplibre-react-native';
import { useAlarmStore } from '../store/alarmStore';

// Set access token to null implies we use self-hosted or free styles without Mapbox token
MapLibreGL.setAccessToken(null);

const MAP_STYLE_URL = 'https://demotiles.maplibre.org/style.json'; // Basic demo style, replace with Maptiler/Mapbox for premium

export const MapSelector = () => {
    const {
        destination,
        radius,
        setDestination,
        currentLocation
    } = useAlarmStore();

    const onMapPress = (feature: any) => {
        const [longitude, latitude] = feature.geometry.coordinates;
        setDestination({ latitude, longitude });
    };

    // Initial region - default to something if no location
    // Real app would follow user location
    const centerCoordinate = currentLocation
        ? [currentLocation.longitude, currentLocation.latitude]
        : [0, 0];

    return (
        <View style={styles.container}>
            <MapLibreGL.MapView
                style={styles.map}
                styleURL={MAP_STYLE_URL}
                onPress={onMapPress}
                logoEnabled={false}
                attributionEnabled={false}
            >
                <MapLibreGL.Camera
                    zoomLevel={12}
                    centerCoordinate={centerCoordinate as [number, number]}
                    followUserLocation={true}
                    followUserMode="normal"
                />

                {/* User Location Marker */}
                <MapLibreGL.UserLocation visible={true} />

                {/* Destination Marker & Radius */}
                {destination && (
                    <MapLibreGL.PointAnnotation
                        id="destination"
                        coordinate={[destination.longitude, destination.latitude]}
                    >
                        <View style={styles.marker} />
                    </MapLibreGL.PointAnnotation>
                )}

                {/* Visualizing Radius (ShapeSource + CircleLayer) */}
                {destination && (
                    <MapLibreGL.ShapeSource
                        id="radiusSource"
                        shape={{
                            type: 'Feature',
                            geometry: {
                                type: 'Point',
                                coordinates: [destination.longitude, destination.latitude],
                            },
                        }}
                    >
                        <MapLibreGL.CircleLayer
                            id="radiusCircle"
                            style={{
                                circleRadius: radius / 10, // Approx logic for pixels vs meters requires more math (zoom dependent), simplifying for MVP or using FillLayer with polygon
                                // Better approach for accurate meters: Use a Polygon created by 'turf/circle'
                                circleColor: 'rgba(255, 0, 0, 0.2)',
                                circleStrokeColor: 'red',
                                circleStrokeWidth: 1,
                            }}
                        />
                    </MapLibreGL.ShapeSource>
                )}

            </MapLibreGL.MapView>

            {/* Overlay hint if no destination */}
            {!destination && (
                <View style={styles.hintOverlay}>
                    <Text style={styles.hintText}>Tap map to set destination</Text>
                </View>
            )}
        </View>
    );
};

// Converting radius in meters to CircleLayer radius is complex mostly because it's screen-space.
// A robust solution uses a Circle GeoJSON polygon (e.g. using @turf/circle logic).
// Since I cannot install bulky turf easily, I might skip exact radius visualization on map for now or approximate.
// Or I can add a dedicated circle generation function.

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    marker: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: 'red',
        borderColor: 'white',
        borderWidth: 2,
    },
    hintOverlay: {
        position: 'absolute',
        top: 50,
        alignSelf: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: 10,
        borderRadius: 20,
    },
    hintText: {
        color: 'white',
        fontWeight: 'bold',
    },
});
