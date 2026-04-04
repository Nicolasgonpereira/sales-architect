import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../theme';
import { Icon } from './Icon';

interface TopBarProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  userImage?: string;
}

export const TopBar: React.FC<TopBarProps> = ({ title = 'Sales Architect', showBack = false, onBack, userImage }) => {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        {showBack && (
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Icon name="arrow_back" color={colors.primary} size={24} />
          </TouchableOpacity>
        )}
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.right}>
        <View style={styles.avatarContainer}>
          <Image
            source={{ uri: userImage || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAbG2WgQX9VPEFdUxeNxbvVxmGOEzK8L-NcUjwjwueBHRdIxM18WKzhUp1t_rHZ5-ns1CP6tXZJA_BxRti1buwm3HJu7b358Ob-UuZLu4Pu_Y4Z_2VLJLyK_XodPAo8m4HSbqhm6ygLiBDu581zz2oUCQP3FWHTfEJTdehdzDTzOiv6pSuz5-qeIUHx22NZu1s8LMqN4ypYrX77Rmn5HvulW1cqRlNJc4tZzHsQ3DqFw8dgIfTnW8CA2MREkzzAaDzKgwe0LrrLy9dG' }}
            style={styles.avatar}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: 'rgba(248, 250, 252, 0.85)',
    // @ts-ignore
    backdropFilter: 'blur(24px)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    zIndex: 50,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e40af',
    letterSpacing: -0.5,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceContainerHigh,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(0, 91, 191, 0.1)',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
});
