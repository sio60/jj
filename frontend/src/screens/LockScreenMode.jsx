// src/screens/LockScreenMode.jsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  Pressable,
  StatusBar,
} from "react-native";
import { Svg, Path } from "react-native-svg";
import { ImageBackground } from "react-native";
import { useKeepAwake } from "expo-keep-awake";
import colors from "../theme/colors";

const FALLBACK_BG =
  "https://images.pexels.com/photos/207962/pexels-photo-207962.jpeg";

// Worker 주소 (Onboarding이랑 맞추기)
const API_BASE = "https://couple-lockscreen-api.yuna5470.workers.dev";

function getWsUrl(coupleId, userId) {
  const base = API_BASE.replace(/^http/i, "ws");
  return `${base}/ws?coupleId=${encodeURIComponent(
    coupleId
  )}&userId=${encodeURIComponent(userId)}`;
}

export default function LockScreenMode({ route, navigation }) {
  useKeepAwake();

  const {
    name = "나",
    partnerCode = null,
    myCode = "LOCAL",
    coupleId,
    userId,
    bgUri = null,
  } = route?.params || {};

  const [timeStr, setTimeStr] = useState(getTimeString());
  const [strokes, setStrokes] = useState([]); // [{ id, d }]
  const currentStrokeId = useRef(null);

  // WebSocket
  const wsRef = useRef(null);

  // 디버그
  useEffect(() => {
    console.log("[LockScreen] params:", {
      name,
      myCode,
      partnerCode,
      coupleId,
      userId,
      bgUri,
    });
  }, [name, myCode, partnerCode, coupleId, userId, bgUri]);

  // 시계
  useEffect(() => {
    const id = setInterval(() => {
      setTimeStr(getTimeString());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // WebSocket 연결
  useEffect(() => {
    if (!coupleId || !userId) {
      console.log("[WS] coupleId/userId 없음 → 로컬 모드");
      return;
    }

    const url = getWsUrl(coupleId, userId);
    console.log("[WS] connect →", url);
    const socket = new WebSocket(url);
    wsRef.current = socket;

    socket.onopen = () => {
      console.log("[WS] open");
    };
    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === "DRAW" && msg.d && msg.strokeId) {
          // 상대방이 그린 선 반영
          setStrokes((prev) => {
            const exists = prev.find((s) => s.id === msg.strokeId);
            if (exists) {
              return prev.map((s) =>
                s.id === msg.strokeId ? { ...s, d: msg.d } : s
              );
            } else {
              return [...prev, { id: msg.strokeId, d: msg.d }];
            }
          });
        }
      } catch (e) {
        console.log("[WS] parse error:", e);
      }
    };
    socket.onerror = (e) => {
      console.log("[WS] error:", e.message || e);
    };
    socket.onclose = () => {
      console.log("[WS] close");
    };

    return () => {
      console.log("[WS] cleanup");
      try {
        socket.close();
      } catch (e) {}
      wsRef.current = null;
    };
  }, [coupleId, userId]);

  // 그리기
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,

      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const id = `stroke-${Date.now()}-${Math.random()}`;
        const d = `M ${locationX} ${locationY}`;
        currentStrokeId.current = id;
        setStrokes((prev) => [...prev, { id, d }]);

        // 시작 점도 한번 보내기
        sendDraw(id, d);
      },

      onPanResponderMove: (evt) => {
        if (!currentStrokeId.current) return;
        const { locationX, locationY } = evt.nativeEvent;
        const id = currentStrokeId.current;
        let newD = null;

        setStrokes((prev) =>
          prev.map((s) => {
            if (s.id === id) {
              const updatedD = s.d + ` L ${locationX} ${locationY}`;
              newD = updatedD;
              return { ...s, d: updatedD };
            }
            return s;
          })
        );

        if (newD) {
          sendDraw(id, newD);
        }
      },

      onPanResponderRelease: () => {
        currentStrokeId.current = null;
      },
      onPanResponderTerminate: () => {
        currentStrokeId.current = null;
      },
    })
  ).current;

  function sendDraw(strokeId, d) {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== 1) return;
    const msg = {
      type: "DRAW",
      strokeId,
      d,
    };
    try {
      ws.send(JSON.stringify(msg));
    } catch (e) {
      console.log("[WS] send error:", e);
    }
  }

  function clearCanvas() {
    setStrokes([]);
  }

  function exit() {
    navigation.reset({
      index: 0,
      routes: [{ name: "Onboarding" }],
    });
  }

  const bgSource = { uri: bgUri || FALLBACK_BG };

  return (
    <ImageBackground source={bgSource} style={s.root}>
      <StatusBar hidden />

      {/* 상단 정보 영역 */}
      <View style={s.top}>
        <Text style={s.time}>{timeStr}</Text>
        <Text style={s.sub}>
          {name ? `${name}의 보드` : "나의 보드"}
          {myCode ? ` · 코드 ${myCode}` : ""}
        </Text>
        {partnerCode ? (
          <Text style={s.subSmall}>상대 코드 입력함: {partnerCode}</Text>
        ) : (
          <Text style={s.subSmall}>상대 코드 아직 없음</Text>
        )}
      </View>

      {/* 캔버스 영역 */}
      <View style={s.canvas} {...panResponder.panHandlers}>
        <Svg style={StyleSheet.absoluteFill}>
          {strokes.map((sItem) => (
            <Path
              key={sItem.id}
              d={sItem.d}
              stroke="#FFFFFF"
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
        </Svg>
      </View>

      {/* 하단 버튼/안내 */}
      <View style={s.bottom}>
    

        <View style={s.btnRow}>
          <Pressable style={s.clearBtn} onPress={clearCanvas}>
            <Text style={s.clearText}>지우기</Text>
          </Pressable>
          <Pressable style={s.exitBtn} onPress={exit}>
            <Text style={s.exitText}>나가기</Text>
          </Pressable>
        </View>
      </View>
    </ImageBackground>
  );
}

function getTimeString() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  top: {
    paddingTop: 60,
    alignItems: "center",
  },
  time: {
    fontSize: 48,
    fontWeight: "600",
    color: colors.text,
  },
  sub: {
    marginTop: 6,
    color: colors.textSub,
    fontSize: 14,
  },
  subSmall: {
    marginTop: 2,
    color: colors.textSub,
    fontSize: 12,
  },
  canvas: {
    flex: 1,
  },
  bottom: {
    paddingBottom: 40,
    alignItems: "center",
    paddingHorizontal: 24,
  },
  hint: {
    color: colors.text,
    fontSize: 13,
    textAlign: "center",
  },
  btnRow: {
    marginTop: 20,
    flexDirection: "row",
    gap: 12,
  },
  clearBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
  },
  clearText: {
    color: colors.text,
    fontSize: 14,
  },
  exitBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
  },
  exitText: {
    color: colors.text,
    fontSize: 14,
  },
});
