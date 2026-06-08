import { useLanguage } from "@/context/LanguageContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, spacing } from "../../constants/theme";
import { CustomerCard } from "./CustomerCard";

const SWIPE_THRESHOLD = 60;
const ACTION_WIDTH = 80;

interface SwipeableCustomerCardProps {
  id: number;
  name: string;
  balance: number;
  onPress: () => void;
  onDelete: () => void;
  showBalance?: boolean;
}

export const SwipeableCustomerCard: React.FC<SwipeableCustomerCardProps> = ({
  id,
  name,
  balance,
  onPress,
  onDelete,
  showBalance = true,
}) => {
  const { t, isRTL } = useLanguage();
  const isRTLRef = useRef(isRTL);
  isRTLRef.current = isRTL;
  const translateX = useRef(new Animated.Value(0)).current;
  const isOpen = useRef(false);
  const [cardHeight, setCardHeight] = useState(0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, { dx, dy }) => {
        return Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 2;
      },
      onPanResponderGrant: () => {
        translateX.stopAnimation();
      },
      onPanResponderMove: (_, { dx }) => {
        const rtl = isRTLRef.current;
        const normalizedDx = rtl ? -dx : dx;
      
        if (!isOpen.current) {
          if (normalizedDx < 0) {
            // raw dx for the actual position, not normalizedDx
            translateX.setValue(
              rtl
                ? Math.min(dx, ACTION_WIDTH + 10)   // RTL: positive values
                : Math.max(dx, -(ACTION_WIDTH + 10)) // LTR: negative values
            );
          }
        } else {
          if (rtl) {
            const next = ACTION_WIDTH + dx;
            translateX.setValue(Math.max(0, Math.min(next, ACTION_WIDTH + 10)));
          } else {
            const next = -ACTION_WIDTH + dx;
            translateX.setValue(Math.min(0, Math.max(next, -(ACTION_WIDTH + 10))));
          }
        }
      },
      onPanResponderRelease: (_, { dx }) => {
        const rtl = isRTLRef.current;
        const normalizedDx = rtl ? -dx : dx;
      
        const shouldOpen = normalizedDx < -SWIPE_THRESHOLD;
        const shouldClose = normalizedDx > SWIPE_THRESHOLD / 2;
      
        if (isOpen.current && shouldClose) {
          closeAction();
        } else if (!isOpen.current && shouldOpen) {
          openAction();
        } else {
          isOpen.current ? openAction() : closeAction();
        }
      },
      onPanResponderTerminate: () => {
        isOpen.current ? openAction() : closeAction();
      },
    })
  ).current;

  const openAction = () => {
    Animated.spring(translateX, {
      toValue: isRTLRef.current ? ACTION_WIDTH : -ACTION_WIDTH,
      useNativeDriver: true,
      bounciness: 4,
    }).start();
    isOpen.current = true;
  };

  const closeAction = () => {
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 4,
    }).start();
    isOpen.current = false;
  };

  const handleDelete = () => {
    Animated.timing(translateX, {
      toValue: isRTLRef.current ? 500 : -500,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      onDelete();
      translateX.setValue(0);
      isOpen.current = false;
    });
  };

  const actionHeight = cardHeight > 0 ? cardHeight - spacing.sm : 0;

  return (
    <View
      style={styles.outerContainer}
      onLayout={(e) => setCardHeight(e.nativeEvent.layout.height)}
    >
      {actionHeight > 0 && (
        <View
          style={[
            styles.actionContainer,
            { height: actionHeight },
          ]}
        >
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
            activeOpacity={0.8}
          >
            <Ionicons name="trash-outline" size={22} color={colors.white} />
            <Text style={styles.deleteText}>{t("delete")}</Text>
          </TouchableOpacity>
        </View>
      )}

      <Animated.View
        style={{ transform: [{ translateX }] }}
        {...panResponder.panHandlers}
      >
        <CustomerCard
          id={id}
          name={name}
          balance={balance}
          onPress={() => {
            if (isOpen.current) {
              closeAction();
            } else {
              onPress();
            }
          }}
          showBalance={showBalance}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: "relative",
  },
  actionContainer: {
    position: "absolute",
    top: 0,
    width: ACTION_WIDTH,
    justifyContent: "center",
    alignItems: "center",
    end: 0, // RTL-aware: visually left in RTL, right in LTR
  },
  deleteButton: {
    width: ACTION_WIDTH - spacing.sm,
    flex: 1,
    backgroundColor: colors.danger,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  deleteText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "600",
  },
});