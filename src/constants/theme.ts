export const colors = {
  primary: "#1A6B5C",
  primaryDark: "#145549",
  primaryLight: "#E8F4F1",
  accent: "#D97706",
  secondary: "#8B5E3C",
  success: "#2D8A5E",
  danger: "#C0392B",
  warning: "#D97706",
  dark: "#1C2B28",
  gray: "#6B7B78",
  lightGray: "#95A5A2",
  background: "#F4F7F6",
  white: "#ffffff",
  border: "#DDE5E3",
  muted: {
    200: "#E8EDEB",
    400: "#B0BDB9",
    600: "#6B7B78",
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const typography = {
  h1: { fontFamily: "Cairo_700Bold", fontSize: 28, color: colors.dark },
  h2: { fontFamily: "Cairo_700Bold", fontSize: 24, color: colors.dark },
  h3: { fontFamily: "Cairo_700Bold", fontSize: 20, color: colors.dark },
  h4: { fontFamily: "Cairo_700Bold", fontSize: 18, color: colors.dark },
  body: { fontFamily: "Cairo_400Regular", fontSize: 16, color: colors.dark },
  caption: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.gray,
  },
};

export const getTypography = (isRTL: boolean) => ({
  h1: {
    fontFamily: isRTL ? "Cairo_700Bold" : "Inter_700Bold",
    fontSize: 28,
    color: colors.dark,
  },
  h2: {
    fontFamily: isRTL ? "Cairo_700Bold" : "Inter_700Bold",
    fontSize: 24,
    color: colors.dark,
  },
  h3: {
    fontFamily: isRTL ? "Cairo_700Bold" : "Inter_700Bold",
    fontSize: 20,
    color: colors.dark,
  },
  h4: {
    fontFamily: isRTL ? "Cairo_700Bold" : "Inter_700Bold",
    fontSize: 18,
    color: colors.dark,
  },
  body: {
    fontFamily: isRTL ? "Cairo_400Regular" : "Inter_400Regular",
    fontSize: 16,
    color: colors.dark,
  },
  caption: {
    fontFamily: isRTL ? "Cairo_400Regular" : "Inter_400Regular",
    fontSize: 12,
    color: colors.gray,
  },
});

export const shadows = {
  small: {
    shadowColor: "#1C2B28",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  medium: {
    shadowColor: "#1C2B28",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  large: {
    shadowColor: "#1C2B28",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 8,
  },
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  round: 999,
};
