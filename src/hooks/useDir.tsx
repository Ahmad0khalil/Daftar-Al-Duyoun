import { useLanguage } from "@/context/LanguageContext";

export const useDir = () => {
  const { isRTL } = useLanguage();

  return {
    isRTL,
    // flex row that auto-flips
    row: { flexDirection: isRTL ? "row-reverse" : "row" } as const,
    // text alignment
    text: { textAlign: isRTL ? "right" : "left" } as const,
    // for absolute positioned elements
    start: isRTL ? "right" : "left",
    end: isRTL ? "left" : "right",
    // padding/margin helpers
    ps: (v: number) => isRTL ? { paddingRight: v } : { paddingLeft: v },
    pe: (v: number) => isRTL ? { paddingLeft: v } : { paddingRight: v },
    ms: (v: number) => isRTL ? { marginRight: v } : { marginLeft: v },
    me: (v: number) => isRTL ? { marginLeft: v } : { marginRight: v },
  } as const;
};