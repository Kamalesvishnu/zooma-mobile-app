import React from "react";
import { SymbolView, SymbolViewProps, SymbolWeight } from "expo-symbols";
import { StyleProp, ViewStyle, Pressable, View } from "react-native";

export function IconSymbol({
  ios_icon_name,
  android_material_icon_name,
  size = 24,
  color,
  style,
  weight = "regular",
  onPress,
  onClick,
  onMouseOver,
  onMouseLeave,
  testID,
  accessibilityLabel,
}: {
  ios_icon_name: SymbolViewProps["name"];
  android_material_icon_name: any;
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
  weight?: SymbolWeight;
  onPress?: any;
  onClick?: any;
  onMouseOver?: any;
  onMouseLeave?: any;
  testID?: any;
  accessibilityLabel?: any;
}) {
  const comp = (
    <SymbolView
      weight={weight}
      tintColor={color}
      resizeMode="scaleAspectFit"
      name={ios_icon_name}
      style={{
        width: size,
        height: size,
      }}
    />
  );

  if (onPress || onClick || onMouseOver || onMouseLeave) {
    return (
      <Pressable
        onPress={onPress}
        onPressIn={onClick}
        onHoverIn={onMouseOver}
        onHoverOut={onMouseLeave}
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        style={style}
      >
        {comp}
      </Pressable>
    );
  }

  return (
    <View
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      style={style}
    >
      {comp}
    </View>
  );
}
