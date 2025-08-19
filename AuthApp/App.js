import React, { useState } from "react";
import {
  View,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Text,
  Image,
  ScrollView,
  Platform,
  PermissionsAndroid,
} from "react-native";
import axios from "axios";
import ImagePicker from "react-native-image-crop-picker";

export default function App() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const BASE_URL =
    Platform.OS === "android" ? "http://10.0.2.2:5000/api" : "http://127.0.0.1:5000/api";

  const requestStoragePermission = async () => {
    if (Platform.OS === "android") {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
      ]);
      return (
        granted["android.permission.READ_MEDIA_IMAGES"] ===
          PermissionsAndroid.RESULTS.GRANTED &&
        granted["android.permission.READ_MEDIA_VIDEO"] ===
          PermissionsAndroid.RESULTS.GRANTED
      );
    }
    return true;
  };

  const pickFiles = async () => {
    const hasPermission = await requestStoragePermission();
    if (!hasPermission) return;

    try {
      const selectedFiles = await ImagePicker.openPicker({
        multiple: true,
        mediaType: "any",
      });

      const formattedFiles = selectedFiles.map((file) => ({
        uri: Platform.OS === "android" ? "file://" + file.path : file.path,
        type: file.mime,
        name: file.filename || file.path.split("/").pop(),
      }));

      setFiles(formattedFiles);
    } catch (error) {
      if (error.code !== "E_PICKER_CANCELLED") {
        Alert.alert("Error", error.message);
      }
    }
  };

  const handleSendEmail = async () => {
    if (!email || !message) return Alert.alert("Error", "Please fill all fields");
    if (files.length === 0) return Alert.alert("Error", "Please pick at least one file");

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("to", email);
      formData.append("subject", "Message from React Native");
      formData.append("message", message);

      files.forEach((file) => {
        formData.append("attachments", {
          uri: file.uri,
          type: file.type,
          name: file.name,
        });
      });

      const res = await axios.post(`${BASE_URL}/send-email`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      Alert.alert("Success", res.data.msg);
      setEmail("");
      setMessage("");
      setFiles([]);
    } catch (err) {
      console.log(err.response?.data || err.message);
      Alert.alert("Error", err.response?.data?.msg || "Failed to send email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Send Email with Files (Images/Videos)</Text>

      <TextInput
        placeholder="Recipient Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Message"
        value={message}
        onChangeText={setMessage}
        style={[styles.input, { height: 120 }]}
        multiline
      />

      <Button title="Pick Images/Videos" onPress={pickFiles} />
      <Text style={{ marginVertical: 5 }}>{files.length} file(s) selected</Text>

      <ScrollView horizontal>
        {files.map((file, index) => {
          if (file.type.startsWith("image/")) {
            return (
              <Image
                key={index}
                source={{ uri: file.uri }}
                style={{ width: 100, height: 100, margin: 5 }}
              />
            );
          } else {
            return (
              <View
                key={index}
                style={{
                  width: 100,
                  height: 100,
                  margin: 5,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: "#eee",
                }}
              >
                <Text>🎥 Video</Text>
              </View>
            );
          }
        })}
      </ScrollView>

      {loading ? (
        <ActivityIndicator size="large" color="#000" style={{ marginTop: 20 }} />
      ) : (
        <Button title="Send Email" onPress={handleSendEmail} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  heading: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 12, marginBottom: 15, borderRadius: 5 },
});
