import React, { useState } from "react";
import { Pressable, StyleProp, ViewStyle } from "react-native";

interface TVButtonProps {
  style: StyleProp<ViewStyle>;
  focusedStyle: StyleProp<ViewStyle>;
  onPress: () => void;
  focusable?: boolean;
  hasTVPreferredFocus?: boolean;
  children: React.ReactNode;
}

export function TVButton({ style, focusedStyle, onPress, focusable = true, hasTVPreferredFocus, children }: TVButtonProps) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      style={[style, focused && focusedStyle]}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable={focusable}
      hasTVPreferredFocus={hasTVPreferredFocus}
    >
      {children}
    </Pressable>
  );
}
