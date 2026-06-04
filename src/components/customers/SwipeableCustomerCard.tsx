import { Ionicons } from "@expo/vector-icons";
import { useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { RectButton } from "react-native-gesture-handler";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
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
  const { t } = useLanguage();
  const swipeableRef = useRef<any>(null);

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
    <ReanimatedSwipeable
      ref={swipeableRef}
      renderLeftActions={() => renderDeleteAction()}
      friction={2}
      leftThreshold={40}
      overshootLeft={false}
    >
      <CustomerCard
        id={id}
        name={name}
        balance={balance}
        onPress={onPress}
        showBalance={showBalance}
      />
    </ReanimatedSwipeable>
  );
};

const styles = StyleSheet.create({
  deleteAction: {
    width: 80,
    marginBottom: spacing.sm,
    borderRadius: 12,
    backgroundColor: colors.danger,
    justifyContent: "center",
    alignItems: "center",
    marginEnd: spacing.sm,
  },
  deleteContent: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
});
