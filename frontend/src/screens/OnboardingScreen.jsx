// src/screens/OnboardingScreen.jsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "../theme/colors";

// Worker 주소 (그냥 고정)
const API_BASE = "https://couple-lockscreen-api.yuna5470.workers.dev";

export default function OnboardingScreen({ navigation }) {
  const { top, bottom } = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [partnerCode, setPartnerCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function onStart() {
    if (!name.trim()) {
      Alert.alert("알림", "이름부터 입력해줘!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/pair`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          partnerCode: partnerCode.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.message === "invalid_partner_code") {
          Alert.alert("오류", "상대 코드가 잘못됐어.");
        } else if (data.message === "name_required") {
          Alert.alert("오류", "이름이 필요해.");
        } else {
          Alert.alert("오류", "연결에 실패했어. 나중에 다시 시도해줘.");
        }
        return;
      }

      console.log("[PAIR] success:", data);

      const params = {
        name: name.trim(),
        partnerCode: partnerCode.trim() || null,
        myCode: data.myCode,
        coupleId: data.coupleId,
        userId: data.userId,
      };
      console.log("[NAV] reset → Config with:", params);

      // 🔥 여기서 스택을 아예 Config 하나로 리셋
      navigation.reset({
        index: 0,
        routes: [{ name: "Config", params }],
      });
    } catch (e) {
      console.error("[PAIR] error", e);
      Alert.alert("오류", "서버에 연결할 수 없어요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[s.root, { paddingTop: top, paddingBottom: bottom }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={s.inner}>
        <Text style={s.title}>잠금화면</Text>
        

        <View style={s.form}>
          <Text style={s.label}>내 이름</Text>
          <TextInput
            style={s.input}
            placeholder="예: 윤"
            placeholderTextColor={colors.textSub}
            value={name}
            onChangeText={setName}
          />

          <Text style={[s.label, { marginTop: 20 }]}>
            상대방 코드 (있으면)
          </Text>
          <TextInput
            style={s.input}
            placeholder="상대방이 알려준 코드"
            placeholderTextColor={colors.textSub}
            value={partnerCode}
            onChangeText={setPartnerCode}
            autoCapitalize="characters"
          />

          <Pressable
            style={[s.button, loading && { opacity: 0.6 }]}
            onPress={onStart}
            disabled={loading}
          >
            <Text style={s.buttonText}>
              {loading ? "연결 중..." : "다음"}
            </Text>
          </Pressable>
        </View>

       
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000000",
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: colors.text,
    marginTop: 40,
  },
  subtitle: {
    marginTop: 12,
    color: colors.textSub,
    lineHeight: 20,
  },
  form: {
    marginTop: 40,
  },
  label: {
    color: colors.text,
    marginBottom: 8,
    fontSize: 14,
  },
  input: {
    backgroundColor: colors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 16,
  },
  button: {
    marginTop: 32,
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
  helper: {
    marginBottom: 16,
    color: colors.textSub,
    fontSize: 12,
    lineHeight: 18,
  },
});
