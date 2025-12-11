import { useState, useEffect, useRef } from "react";
import { View, Text, Button, StyleSheet, Image, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";

export default function HomeScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [locationPermission, setLocationPermission] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [location, setLocation] = useState<any>(null);
  const cameraRef = useRef<any>(null);

  // Request Location Permission
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === "granted");
    })();
  }, []);

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text>Camera permission required.</Text>
        <Button title="Grant Camera Permission" onPress={requestPermission} />
      </View>
    );
  }

  const getLocation = async () => {
    try {
      if (!locationPermission) {
        Alert.alert("Error", "Location permission not granted.");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    } catch (error: any) {
      Alert.alert("Location Error", error.message);
    }
  };

  const takePhoto = async () => {
    try {
      const result = await cameraRef.current.takePictureAsync();
      setPhoto(result.uri);
      setCameraActive(false);
    } catch (error: any) {
      Alert.alert("Camera Error", error.message);
    }
  };

  return (
    <View style={styles.container}>
      {!cameraActive ? (
        <>
          <Text style={styles.title}>Camera + GPS App</Text>

          <Button title="Open Camera" onPress={() => setCameraActive(true)} />

          <Button title="Get Location" onPress={getLocation} />

          {location && (
            <Text style={styles.text}>
              Latitude: {location.latitude}{"\n"}
              Longitude: {location.longitude}
            </Text>
          )}

          {photo && (
            <Image
              source={{ uri: photo }}
              style={{ width: 200, height: 200, marginTop: 20 }}
            />
          )}
        </>
      ) : (
        <CameraView ref={cameraRef} style={{ width: "100%", height: "100%" }}>
          <View style={styles.cameraControls}>
            <Button title="Capture" onPress={takePhoto} />
            <Button title="Close" onPress={() => setCameraActive(false)} />
          </View>
        </CameraView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
  },
  text: {
    textAlign: "center",
    marginTop: 10,
  },
  cameraControls: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-evenly",
  },
});
