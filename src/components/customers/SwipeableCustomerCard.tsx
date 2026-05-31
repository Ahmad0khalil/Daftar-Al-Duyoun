import { Ionicons } from "@expo/vector-icons";
import { useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { RectButton } from "react-native-gesture-handler";
import Swipeable from "react-native-gesture-handler/Swipeable";
import { useLanguage } from "../../../context/LanguageContext";
import { colors, spacing } from "../../constants/theme";
import { CustomerCard } from "./CustomerCard";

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
  const swipeableRef = useRef<Swipeable>(null);

  const handleDelete = () => {
    swipeableRef.current?.close();
    onDelete();
  };

  const renderDeleteAction = () => (
    <RectButton style={styles.deleteAction} onPress={handleDelete}>
      <View style={styles.deleteContent}>
        <Ionicons name="trash-outline" size={22} color={colors.white} />
        <Text style={styles.deleteText}>{t("delete")}</Text>
      </View>
    </RectButton>
  );

  return (
    <Swipeable
      ref={swipeableRef}
      renderRightActions={isRTL ? undefined : renderDeleteAction}
      renderLeftActions={isRTL ? renderDeleteAction : undefined}
      overshootRight={false}
      overshootLeft={false}
      friction={2}
      rightThreshold={40}
      leftThreshold={40}
    >
      <CustomerCard
        id={id}
        name={name}
        balance={balance}
        onPress={onPress}
        showBalance={showBalance}
      />
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  deleteAction: {
    backgroundColor: colors.danger,
    justifyContent: "center",
    alignItems: "center",
    width: 80,
    marginBottom: spacing.sm,
    borderRadius: 12,
    marginStart: spacing.xs,
  },
  deleteContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  deleteText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
});
