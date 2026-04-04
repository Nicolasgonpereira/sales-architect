import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Icon } from './Icon';

export type TabName = 'Home' | 'Produtos' | 'Pedidos' | 'Relatórios';

interface BottomNavProps {
  activeTab: TabName;
  onTabChange: (tab: TabName) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const tabs: { name: TabName; icon: string }[] = [
    { name: 'Home', icon: 'home' },
    { name: 'Produtos', icon: 'inventory_2' },
    { name: 'Pedidos', icon: 'receipt_long' },
    { name: 'Relatórios', icon: 'bar_chart' },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.name;
        return (
          <TouchableOpacity
            key={tab.name}
            style={[styles.tab, isActive && styles.activeTab]}
            onPress={() => onTabChange(tab.name)}
          >
            <Icon
              name={tab.icon}
              size={24}
              color={isActive ? '#1d4ed8' : '#94a3b8'}
              fill={isActive}
            />
            <Text style={[styles.label, isActive && styles.activeLabel]}>
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    // @ts-ignore
    backdropFilter: 'blur(24px)',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    shadowColor: '#181c20',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.06,
    shadowRadius: 32,
    elevation: 24,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: 'rgba(219, 234, 254, 0.5)',
    transform: [{ scale: 0.95 }],
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
    color: '#94a3b8',
  },
  activeLabel: {
    color: '#1d4ed8',
  },
});
