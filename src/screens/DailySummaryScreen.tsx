import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Icon } from '../components/Icon';
import { useOrders } from '../presentation/hooks/useOrders';
import { colors } from '../theme';

interface DailySummaryScreenProps {
  onNavigate: (screen: string) => void;
}

export const DailySummaryScreen: React.FC<DailySummaryScreenProps> = ({ onNavigate }) => {
  const { data: orders, isLoading } = useOrders();

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 86400000;

  const todayOrdersList = orders?.filter(o => new Date(o.date).getTime() >= todayStart) || [];
  const yesterdayOrdersList = orders?.filter(o => {
    const time = new Date(o.date).getTime();
    return time >= yesterdayStart && time < todayStart;
  }) || [];

  const totalSales = todayOrdersList.reduce((acc, order) => acc + order.total, 0);
  const totalOrders = todayOrdersList.length;
  const yesterdayOrders = yesterdayOrdersList.length;

  let orderChangePercentage = 0;
  if (yesterdayOrders === 0) {
    orderChangePercentage = totalOrders > 0 ? 100 : 0;
  } else {
    orderChangePercentage = Math.round(((totalOrders - yesterdayOrders) / yesterdayOrders) * 100);
  }

  const isOrderPositive = orderChangePercentage >= 0;
  const orderChangeText = `${isOrderPositive ? '+' : ''}${orderChangePercentage}% vs ontem`;

  const recentOrders = orders?.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 3) || [];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerSubtitle}>Resumo Diário</Text>
        <Text style={styles.headerTitle}>Desempenho de Hoje</Text>
        <Text style={styles.headerDescription}>
          Relatório consolidado das operações comerciais de hoje.
        </Text>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <>
          {/* Metrics Grid */}
          <View style={styles.metricsGrid}>
            {/* Total Orders */}
            <View style={styles.metricCardSmall}>
              <View style={styles.metricCardSmallDecor} />
              <View>
                <Icon name="inventory_2" size={24} color={colors.primary} fill style={{ marginBottom: 16 }} />
                <Text style={styles.metricCardSmallLabel}>Total de Pedidos</Text>
              </View>
              <View style={{ marginTop: 32 }}>
                <Text style={styles.metricCardSmallValue}>{totalOrders}</Text>
                <View style={[styles.metricCardSmallChange, { opacity: orderChangePercentage === 0 ? 0.5 : 1 }]}>
                  <Icon name={isOrderPositive ? "trending_up" : "trending_down"} size={14} color={isOrderPositive ? colors.secondary : colors.error} />
                  <Text style={[styles.metricCardSmallChangeText, { color: isOrderPositive ? colors.secondary : colors.error }]}>{orderChangeText}</Text>
                </View>
              </View>
            </View>

            {/* Total Value */}
            <View style={styles.metricCardLarge}>
              <View style={styles.metricCardLargeDecor}>
                <Icon name="payments" size={120} color="rgba(255,255,255,0.1)" />
              </View>
              <View>
                <Icon name="account_balance_wallet" size={24} color={colors.onPrimary} style={{ marginBottom: 16 }} />
                <Text style={styles.metricCardLargeLabel}>Valor Total Vendido</Text>
              </View>
              <View style={{ marginTop: 32 }}>
                <View style={styles.metricCardLargeValueContainer}>
                  <Text style={styles.metricCardLargeCurrency}>R$</Text>
                  <Text style={styles.metricCardLargeValue}>{totalSales.toFixed(2)}</Text>
                </View>
                <View style={styles.progressContainer}>
                  <View style={styles.progressBadge}>
                    <Text style={styles.progressBadgeText}>Meta Diária 85%</Text>
                  </View>
                  <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: '85%' }]} />
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Recent Sales */}
          <View style={styles.salesSection}>
            <View style={styles.salesHeader}>
              <Text style={styles.salesTitle}>Vendas Recentes</Text>
              <TouchableOpacity onPress={() => onNavigate('Pedidos')}>
                <Text style={styles.salesLink}>Ver todas</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.salesList}>
              {recentOrders.length === 0 ? (
                <Text style={{ color: colors.onSurfaceVariant, textAlign: 'center' }}>Nenhuma venda recente.</Text>
              ) : (
                recentOrders.map((order, index) => (
                  <View key={order.id} style={[styles.saleItem, { backgroundColor: index % 2 === 0 ? colors.surfaceContainerLow : colors.surfaceContainerLowest }]}>
                    <View style={styles.saleItemLeft}>
                      <View style={styles.saleIconContainer}>
                        <Icon name="person" size={24} color={colors.primary} />
                      </View>
                      <View>
                        <Text style={styles.saleItemTitle}>Pedido #{order.id.substring(0, 8)}</Text>
                        <Text style={styles.saleItemSubtitle}>{formatDate(order.date)}</Text>
                      </View>
                    </View>
                    <View style={styles.saleItemRight}>
                      <Text style={styles.saleItemValue}>R$ {order.total.toFixed(2)}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: order.status === 'delivered' ? colors.secondaryContainer : 'rgba(197, 85, 0, 0.1)' }]}>
                        <Text style={[styles.statusBadgeText, { color: order.status === 'delivered' ? colors.onSecondaryContainer : colors.tertiaryContainer }]}>
                          {order.status === 'delivered' ? 'Faturado' : 'Pendente'}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>
          </View>

          {/* Secondary Action */}
          <View style={styles.actionCardWrapper}>
            <View style={styles.actionCard}>
              <View style={styles.actionCardLeft}>
                <View style={styles.actionIconContainer}>
                  <Icon name="analytics" size={24} color={colors.primary} />
                </View>
                <View>
                  <Text style={styles.actionTitle}>Análise Detalhada</Text>
                  <Text style={styles.actionSubtitle}>Compare seus resultados com a semana passada.</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => onNavigate('Relatórios')}
              >
                <Text style={styles.actionButtonText}>Abrir Relatórios</Text>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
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
  header: {
    marginBottom: 48,
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: colors.primary,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    color: colors.onSurface,
    marginBottom: 8,
  },
  headerDescription: {
    fontSize: 16,
    color: colors.onSurfaceVariant,
  },
  metricsGrid: {
    gap: 24,
    marginBottom: 48,
  },
  metricCardSmall: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    padding: 32,
    justifyContent: 'space-between',
    shadowColor: '#181c20',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 32,
    elevation: 4,
    overflow: 'hidden',
  },
  metricCardSmallDecor: {
    position: 'absolute',
    right: -16,
    top: -16,
    width: 96,
    height: 96,
    backgroundColor: 'rgba(0, 91, 191, 0.05)',
    borderRadius: 48,
    // @ts-ignore
    filter: 'blur(24px)',
  },
  metricCardSmallLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
  },
  metricCardSmallValue: {
    fontSize: 60,
    fontWeight: '800',
    letterSpacing: -1,
    color: colors.onSurface,
  },
  metricCardSmallChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  metricCardSmallChangeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.secondary,
  },
  metricCardLarge: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 32,
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
  },
  metricCardLargeDecor: {
    position: 'absolute',
    top: 0,
    right: 0,
    padding: 16,
    opacity: 0.1,
  },
  metricCardLargeLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
  },
  metricCardLargeValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  metricCardLargeCurrency: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
  },
  metricCardLargeValue: {
    fontSize: 60,
    fontWeight: '900',
    letterSpacing: -1,
    color: colors.onPrimary,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  progressBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  progressBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: colors.onPrimary,
  },
  progressBarBg: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.onPrimary,
  },
  salesSection: {
    marginBottom: 48,
  },
  salesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  salesTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: colors.onSurface,
  },
  salesLink: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  salesList: {
    gap: 16,
  },
  saleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderRadius: 12,
  },
  saleItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  saleIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saleItemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onSurface,
  },
  saleItemSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
  },
  saleItemRight: {
    alignItems: 'flex-end',
  },
  saleItemValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onSurface,
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 16,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: -0.5,
  },
  actionCardWrapper: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(193, 198, 214, 0.1)',
  },
  actionCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 14,
    padding: 24,
    flexDirection: 'column',
    gap: 24,
  },
  actionCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onSurface,
  },
  actionSubtitle: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 91, 191, 0.2)',
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
});
