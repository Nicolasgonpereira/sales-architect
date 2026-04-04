import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Icon } from '../components/Icon';
import { useOrders } from '../presentation/hooks/useOrders';
import { colors } from '../theme';

interface HomeScreenProps {
  onNavigate: (screen: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate }) => {
  const { data: orders, isLoading } = useOrders();

  const stats = React.useMemo(() => {
    if (!orders) return { todaySales: 0, growth: 0 };

    const now = new Date();
    const todayStr = now.toLocaleDateString('pt-BR');

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toLocaleDateString('pt-BR');

    const todaySales = orders
      .filter(o => o.status !== 'cancelled' && new Date(o.date).toLocaleDateString('pt-BR') === todayStr)
      .reduce((acc, o) => acc + o.total, 0);

    const yesterdaySales = orders
      .filter(o => o.status !== 'cancelled' && new Date(o.date).toLocaleDateString('pt-BR') === yesterdayStr)
      .reduce((acc, o) => acc + o.total, 0);

    let growth = 0;
    if (yesterdaySales > 0) {
      growth = ((todaySales - yesterdaySales) / yesterdaySales) * 100;
    } else if (todaySales > 0) {
      growth = 100;
    }

    return { todaySales, growth };
  }, [orders]);

  const recentOrders = orders?.slice(0, 3) || [];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Hero Section */}
      <View style={styles.heroSection}>
        <View style={styles.heroTextContainer}>
          <Text style={styles.heroSubtitle}>Visão Geral de Desempenho</Text>
          <Text style={styles.heroTitle}>Resumo do Dia</Text>
        </View>
        <View style={styles.heroCard}>
          <Text style={styles.heroCardLabel}>Vendas de Hoje</Text>
          <View style={styles.heroCardValueContainer}>
            <Text style={styles.heroCardValue}>R$ {stats.todaySales.toFixed(2)}</Text>
            <View style={styles.growthContainer}>
              <Icon
                name={stats.growth >= 0 ? 'trending_up' : 'trending_down'}
                size={16}
                color={stats.growth >= 0 ? colors.secondary : colors.error}
              />
              <Text style={[
                styles.heroCardChange,
                { color: stats.growth >= 0 ? colors.secondary : colors.error }
              ]}>
                {stats.growth >= 0 ? '+' : ''}{stats.growth.toFixed(0)}%
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Bento Grid */}
      <View style={styles.bentoGrid}>
        {/* Novo Pedido */}
        <TouchableOpacity
          style={[styles.bentoItem, styles.bentoItemPrimary]}
          onPress={() => onNavigate('NewOrder')}
        >
          <View style={styles.bentoIconTopRight}>
            <Icon name="add_shopping_cart" size={36} color="rgba(255,255,255,0.4)" />
          </View>
          <View>
            <Text style={styles.bentoItemPrimaryTitle}>Nova Venda</Text>
            <Text style={styles.bentoItemPrimarySubtitle}>Inicie uma nova venda agora</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.bentoRow}>
          {/* Ver Pedidos */}
          <TouchableOpacity
            style={[styles.bentoItem, styles.bentoItemSecondary, { flex: 1, marginRight: 8 }]}
            onPress={() => onNavigate('Pedidos')}
          >
            <Icon name="list_alt" size={32} color={colors.primary} />
            <View style={styles.bentoItemTextContainer}>
              <Text style={styles.bentoItemTitle}>Ver Pedidos</Text>
              <Text style={styles.bentoItemSubtitle}>Histórico & Status</Text>
            </View>
          </TouchableOpacity>

          {/* Relatório Mensal */}
          <TouchableOpacity
            style={[styles.bentoItem, styles.bentoItemSecondary, { flex: 1, marginLeft: 8 }]}
            onPress={() => onNavigate('Relatórios')}
          >
            <Icon name="insights" size={32} color={colors.tertiary} />
            <View style={styles.bentoItemTextContainer}>
              <Text style={styles.bentoItemTitle}>Relatório Mensal</Text>
              <Text style={styles.bentoItemSubtitle}>Performance de Vendas</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Gerenciar Produtos */}
        <TouchableOpacity
          style={[styles.bentoItem, styles.bentoItemSecondary, styles.bentoItemLarge]}
          onPress={() => onNavigate('Produtos')}
        >
          <View style={styles.bentoIconLargeBg}>
            <Icon name="inventory_2" size={160} color="rgba(0,0,0,0.05)" />
          </View>
          <Icon name="inventory_2" size={32} color={colors.secondary} />
          <View style={styles.bentoItemTextContainer}>
            <Text style={styles.bentoItemTitle}>Gerenciar Produtos</Text>
            <Text style={styles.bentoItemSubtitle}>Estoque & Catálogo</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Recent Activity */}
      <View style={styles.recentSection}>
        <View style={styles.recentHeader}>
          <Text style={styles.recentTitle}>Atividades Recentes</Text>
          <TouchableOpacity onPress={() => onNavigate('DailySummary')}>
            <Text style={styles.recentLink}>Ver tudo</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.recentList}>
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ padding: 20 }} />
          ) : recentOrders.length === 0 ? (
            <Text style={{ padding: 20, textAlign: 'center', color: colors.onSurfaceVariant }}>Nenhuma atividade recente.</Text>
          ) : (
            recentOrders.map((order, index) => (
              <View
                key={order.id}
                style={[
                  styles.recentItem,
                  { backgroundColor: index % 2 === 0 ? colors.surfaceContainerLowest : colors.surfaceContainerLow },
                  index === recentOrders.length - 1 && { borderBottomWidth: 0 }
                ]}
              >
                <View style={styles.recentItemLeft}>
                  <View style={[styles.recentIconContainer, { backgroundColor: order.status === 'cancelled' ? 'rgba(255, 0, 0, 0.1)' : 'rgba(134, 248, 152, 0.3)' }]}>
                    <Icon name={order.status === 'cancelled' ? 'cancel' : 'check_circle'} size={20} color={order.status === 'cancelled' ? colors.error : colors.onSecondaryContainer} />
                  </View>
                  <View>
                    <Text style={styles.recentItemTitle}>Venda #{order.id.substring(0, 8)}</Text>
                    <Text style={styles.recentItemSubtitle}>{order.status === 'cancelled' ? 'Cancelado' : 'Vendido'} • {formatDate(order.date)}</Text>
                  </View>
                </View>
                <Text style={styles.recentItemValue}>R$ {order.total.toFixed(2)}</Text>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    padding: 24,
    paddingBottom: 100,
  },
  heroSection: {
    marginBottom: 32,
  },
  heroTextContainer: {
    marginBottom: 16,
  },
  heroSubtitle: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: 'rgba(0, 91, 191, 0.7)',
    marginBottom: 8,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    color: colors.onSurface,
  },
  heroCard: {
    backgroundColor: colors.surfaceContainerLowest,
    padding: 32,
    borderRadius: 16,
    shadowColor: '#181c20',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 32,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(193, 198, 214, 0.1)',
  },
  heroCardLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
    marginBottom: 4,
  },
  heroCardValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  heroCardValue: {
    fontSize: 30,
    fontWeight: '900',
    color: colors.primary,
  },
  heroCardChange: {
    fontSize: 14,
    fontWeight: '700',
  },
  growthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.03)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bentoGrid: {
    gap: 16,
    marginBottom: 32,
  },
  bentoItem: {
    borderRadius: 16,
    padding: 32,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  bentoItemPrimary: {
    backgroundColor: colors.primary,
    height: 160,
    justifyContent: 'flex-end',
  },
  bentoIconTopRight: {
    position: 'absolute',
    top: 32,
    right: 32,
  },
  bentoItemPrimaryTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.onPrimary,
  },
  bentoItemPrimarySubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primaryFixedDim,
    marginTop: 4,
  },
  bentoRow: {
    flexDirection: 'row',
  },
  bentoItemSecondary: {
    backgroundColor: colors.surfaceContainerLow,
    height: 200,
  },
  bentoItemTextContainer: {
    marginTop: 'auto',
  },
  bentoItemTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.onSurface,
  },
  bentoItemSubtitle: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: colors.onSurfaceVariant,
    marginTop: 4,
  },
  bentoItemLarge: {
    height: 200,
  },
  bentoIconLargeBg: {
    position: 'absolute',
    right: -32,
    top: -32,
  },
  recentSection: {
    marginTop: 16,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  recentTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: colors.onSurface,
  },
  recentLink: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  recentList: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(193, 198, 214, 0.2)',
    overflow: 'hidden',
  },
  recentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(193, 198, 214, 0.2)',
  },
  recentItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  recentIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.onSurface,
  },
  recentItemSubtitle: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  recentItemValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.onSurface,
  },
});
