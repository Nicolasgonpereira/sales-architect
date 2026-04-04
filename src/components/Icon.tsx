import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { TextStyle } from 'react-native';

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  style?: TextStyle;
  fill?: boolean;
}

export const Icon: React.FC<IconProps> = ({ name, size = 24, color = '#000', style, fill = false }) => {
  const iconName = name.replace(/_/g, '-');

  return (
    <MaterialIcons
      name={iconName as any}
      size={size}
      color={color}
      style={style}
    />
  );
};
