// src/screens/ConfigScreen.jsx
import React from "react";
import { View, Text, StyleSheet, Pressable, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import colors from "../theme/colors";

export default function ConfigScreen({ route, navigation }) {
  const { top, bottom } = useSafeAreaInsets();
  const { name, partnerCode, myCode, coupleId, userId } = route.params || {};

  const [bgUri, setBgUri] = React.useState(null);

  React.useEffect(() => {
    console.log("[Config] params:", {
      name,
      partnerCode,
      myCode,
      coupleId,
      userId,
    });
  }, [name, partnerCode, myCode, coupleId, userId]);

  async function pickBackground() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      alert("갤러리 접근 권한이 필요해요!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: false,
      quality: 0.9,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setBgUri(result.assets[0].uri);
    }
  }

  function goLockScreen() {
    navigation.replace("LockScreen", {
      name,
      partnerCode,
      myCode,
      coupleId,
      userId,
      bgUri,
    });
  }

  return (
    <View style={[s.root, { paddingTop: top, paddingBottom: bottom }]}>
      <View style={s.inner}>
        <Text style={s.title}>배경 설정</Text>
        

        <View style={s.codeBox}>
          <Text style={s.codeLabel}>내 코드</Text>
          <Text style={s.codeValue}>{myCode}</Text>
         
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>배경 이미지</Text>
          <Pressable style={s.bgPicker} onPress={pickBackground}>
            {bgUri ? (
              <Image source={{ uri: bgUri }} style={s.bgPreview} />
            ) : (
              <Text style={s.bgPlaceholder}>갤러리에서 선택하기</Text>
            )}
          </Pressable>
        </View>

        <Pressable style={s.button} onPress={goLockScreen}>
          <Text style={s.buttonText}>잠금화면 모드로 가기</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000",
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.text,
    marginTop: 20,
  },
  subtitle: {
    marginTop: 8,
    color: colors.textSub,
    fontSize: 13,
    lineHeight: 20,
  },
  codeBox: {
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  codeLabel: {
    color: colors.textSub,
    fontSize: 12,
  },
  codeValue: {
    marginTop: 4,
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: 4,
  },
  codeHint: {
    marginTop: 6,
    color: colors.textSub,
    fontSize: 11,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },
  bgPicker: {
    height: 200,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    backgroundColor: colors.inputBg,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  bgPreview: {
    width: "100%",
    height: "100%",
  },
  bgPlaceholder: {
    color: colors.textSub,
    fontSize: 14,
  },
  button: {
    marginTop: 32,
    marginBottom: 24,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#000",
    fontWeight: "700",
    fontSize: 16,
  },
});
