import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TopBar } from './components/TopBar';
import { BottomNav, TabName } from './components/BottomNav';
import { HomeScreen } from './screens/HomeScreen';
import { ProductsScreen } from './screens/ProductsScreen';
import { OrdersScreen } from './screens/OrdersScreen';
import { ReportsScreen } from './screens/ReportsScreen';
import { NewOrderScreen } from './screens/NewOrderScreen';
import { DailySummaryScreen } from './screens/DailySummaryScreen';
import { ProductDetailsScreen } from './screens/ProductDetailsScreen';
import { colors } from './theme';
import { db } from './infrastructure/database/sqlite';

const queryClient = new QueryClient();

type ScreenName = TabName | 'NewOrder' | 'DailySummary' | 'ProductDetails';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenName>('Home');
  const [activeTab, setActiveTab] = useState<TabName>('Home');
  const [dbInitialized, setDbInitialized] = useState(false);
  const [navParams, setNavParams] = useState<any>({});

  useEffect(() => {
    const initDb = async () => {
      await db.init();
      setDbInitialized(true);
    };
    initDb();
  }, []);

  const handleNavigate = (screen: string, params?: any) => {
    setCurrentScreen(screen as ScreenName);
    setNavParams(params || {});
    if (['Home', 'Produtos', 'Pedidos', 'Relatórios'].includes(screen)) {
      setActiveTab(screen as TabName);
    }
  };

  const handleTabChange = (tab: TabName) => {
    setActiveTab(tab);
    setCurrentScreen(tab);
    setNavParams({});
  };

  const renderScreen = () => {
    if (!dbInitialized) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>Inicializando banco de dados offline...</Text>
        </View>
      );
    }

    switch (currentScreen) {
      case 'Home':
        return <HomeScreen onNavigate={handleNavigate} />;
      case 'Produtos':
        return <ProductsScreen onNavigate={handleNavigate} />;
      case 'Pedidos':
        return <OrdersScreen />;
      case 'Relatórios':
        return <ReportsScreen />;
      case 'NewOrder':
        return <NewOrderScreen onNavigate={handleNavigate} />;
      case 'DailySummary':
        return <DailySummaryScreen onNavigate={handleNavigate} />;
      case 'ProductDetails':
        return <ProductDetailsScreen onNavigate={handleNavigate} productId={navParams?.productId} />;
      default:
        return <HomeScreen onNavigate={handleNavigate} />;
    }
  };

  const showBackButton = !['Home', 'Produtos', 'Pedidos', 'Relatórios'].includes(currentScreen);

  const handleBack = () => {
    setCurrentScreen(activeTab);
    setNavParams({});
  };

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <TopBar 
            showBack={showBackButton} 
            onBack={handleBack} 
          />
          
          <View style={styles.content}>
            {renderScreen()}
          </View>

          <View style={styles.bottomNavContainer}>
            <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
          </View>
        </View>
      </SafeAreaView>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  container: {
    flex: 1,
    backgroundColor: colors.surface,
    maxWidth: 1024,
    width: '100%',
    alignSelf: 'center',
    position: 'relative',
  },
  content: {
    flex: 1,
  },
  bottomNavContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    // @ts-ignore
    backdropFilter: 'blur(24px)',
  },
});
