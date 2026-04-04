import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Icon } from '../components/Icon';
import { useOrders } from '../presentation/hooks/useOrders';
import { colors } from '../theme';

export const ReportsScreen: React.FC = () => {
  const { data: allOrders, isLoading } = useOrders();
  const [selectedFilter, setSelectedFilter] = useState<{ type: 'all' | 'current' | 'specific', monthYear?: string }>({ type: 'current' });
  const [isModalVisible, setIsModalVisible] = useState(false);

  const currentMonthYear = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, []);

  const availableMonths = useMemo(() => {
    if (!allOrders) return [];
    const months = new Set<string>();
    allOrders.forEach(order => {
      if (order.status === 'cancelled') return;
      const date = new Date(order.date);
      const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      months.add(monthYear);
    });
    months.delete(currentMonthYear);
    return Array.from(months).sort().reverse();
  }, [allOrders, currentMonthYear]);

  const orders = useMemo(() => {
    if (!allOrders) return [];
    if (selectedFilter.type === 'all') return allOrders.filter(o => o.status !== 'cancelled');

    return allOrders.filter(order => {
      if (order.status === 'cancelled') return false;
      const date = new Date(order.date);
      const orderMonthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      if (selectedFilter.type === 'current') {
        const now = new Date();
        const currentMonthYear = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        return orderMonthYear === currentMonthYear;
      }

      return orderMonthYear === selectedFilter.monthYear;
    });
  }, [allOrders, selectedFilter]);

  const getMonthNameString = (monthYear: string) => {
    const [year, month] = monthYear.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    return `${months[date.getMonth()]}/${year}`;
  };

  const currentMonthLabel = useMemo(() => {
    return getMonthNameString(currentMonthYear);
  }, [currentMonthYear]);

  const currentFilterLabel = useMemo(() => {
    if (selectedFilter.type === 'all') return 'Geral';
    if (selectedFilter.type === 'current') return currentMonthLabel;
    if (selectedFilter.monthYear) return getMonthNameString(selectedFilter.monthYear);
    return 'Geral';
  }, [selectedFilter, currentMonthLabel]);

  const totalSales = orders?.reduce((acc, order) => acc + order.total, 0) || 0;
  const totalOrders = orders?.length || 0;
  const averageTicket = totalOrders > 0 ? totalSales / totalOrders : 0;

  const ordersByDate = orders?.reduce((acc, order) => {
    const date = new Date(order.date).toLocaleDateString('pt-BR');
    if (!acc[date]) {
      acc[date] = { total: 0, count: 0, date: new Date(order.date) };
    }
    acc[date].total += order.total;
    acc[date].count += 1;
    return acc;
  }, {} as Record<string, { total: number, count: number, date: Date }>);

  const historyList = Object.values(ordersByDate || {})
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 4);

  const getDayOfWeek = (date: Date) => {
    const days = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    return days[date.getDay()];
  };

  const getMonthName = (date: Date) => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    return months[date.getMonth()];
  };

  const weeklyChartData = useMemo(() => {
    if (!orders || orders.length === 0) return [];
    const byDay: Record<string, { total: number; date: Date }> = {};
    orders.forEach(order => {
      const d = new Date(order.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (!byDay[key]) byDay[key] = { total: 0, date: d };
      byDay[key].total += order.total;
    });
    return Object.entries(byDay)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7)
      .map(([, v]) => v);
  }, [orders]);

  const trendValue = useMemo(() => {
    if (weeklyChartData.length === 0) return 0;
    const sample = weeklyChartData.slice(-Math.min(3, weeklyChartData.length));
    return sample.reduce((s, d) => s + d.total, 0) / sample.length;
  }, [weeklyChartData]);

  const maxChartValue = weeklyChartData.length > 0 ? Math.max(...weeklyChartData.map(d => d.total), 0.01) : 1;
  const CHART_HEIGHT = 128;
  const trendLineBottom = weeklyChartData.length >= 2 ? (trendValue / maxChartValue) * CHART_HEIGHT : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerSubtitle}>Resumo de Desempenho</Text>
        <TouchableOpacity style={styles.headerTitleContainer} onPress={() => setIsModalVisible(true)} activeOpacity={0.7}>
          <Text style={styles.headerTitle}>{currentFilterLabel}</Text>
          <Icon name="expand_more" size={32} color={colors.onSurface} style={styles.headerIcon} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <>
          {/* Metrics Grid */}
          <View style={styles.metricsGrid}>
            {/* Vendas do Mês */}
            <View style={styles.primaryMetricCard}>
              <View style={styles.primaryMetricContent}>
                <Icon name="trending_up" size={36} color="rgba(255,255,255,0.8)" style={{ marginBottom: 16 }} />
                <Text style={styles.primaryMetricLabel}>Total de Vendas</Text>
                <Text style={styles.primaryMetricValue}>${totalSales.toFixed(2)}</Text>
              </View>
              <View style={styles.primaryMetricBgDecor} />
            </View>

            {/* Qtd. Pedidos */}
            <View style={styles.secondaryMetricCard}>
              <View>
                <View style={styles.secondaryMetricIconContainer}>
                  <Icon name="receipt_long" size={24} color={colors.onSecondaryContainer} />
                </View>
                <Text style={styles.secondaryMetricLabel}>Qtd. Pedidos</Text>
                <Text style={styles.secondaryMetricValue}>{totalOrders}</Text>
              </View>
              <Text style={styles.secondaryMetricFooter}>Ticket Médio: ${averageTicket.toFixed(2)}</Text>
            </View>
          </View>

          {/* Daily History */}
          <View style={styles.historySection}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle}>Histórico Diário</Text>
            </View>

            <View style={styles.historyList}>
              {historyList.length === 0 ? (
                <Text style={{ color: colors.onSurfaceVariant, textAlign: 'center' }}>Nenhum histórico disponível.</Text>
              ) : (
                historyList.map((item, index) => (
                  <View key={index} style={[styles.historyItem, { backgroundColor: index % 2 === 0 ? colors.surfaceContainerLow : colors.surfaceContainerLowest, borderWidth: index % 2 !== 0 ? 1 : 0, borderColor: 'rgba(193, 198, 214, 0.1)' }]}>
                    <View style={styles.historyItemLeft}>
                      <View style={[styles.dateBox, { backgroundColor: index % 2 === 0 ? colors.surfaceContainerLowest : colors.surfaceContainerHigh }]}>
                        <Text style={styles.dateMonth}>{getMonthName(item.date)}</Text>
                        <Text style={[styles.dateDay, { color: index % 2 === 0 ? colors.primary : colors.onSurface }]}>{item.date.getDate()}</Text>
                      </View>
                      <View>
                        <Text style={styles.historyItemTitle}>{getDayOfWeek(item.date)}</Text>
                        <Text style={styles.historyItemSubtitle}>{item.count} Pedidos processados</Text>
                      </View>
                    </View>
                    <View style={styles.historyItemRight}>
                      <Text style={styles.historyItemValue}>${item.total.toFixed(2)}</Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          </View>

          {/* Chart Preview */}
          <View style={styles.chartSection}>
            <View style={styles.chartTitleRow}>
              <Text style={styles.chartTitle}>Tendência Semanal</Text>
              {trendLineBottom !== null && (
                <Text style={styles.chartTrendLabel}>Tend.: R$ {trendValue.toFixed(2)}</Text>
              )}
            </View>
            <View style={styles.chartBars}>
              {weeklyChartData.length === 0 ? (
                [40, 65, 50, 85, 100, 45, 30].map((h, i) => (
                  <View key={i} style={[styles.chartBar, { height: `${h}%`, backgroundColor: 'rgba(0, 91, 191, 0.15)' }]} />
                ))
              ) : (
                <>
                  {weeklyChartData.map((day, i) => {
                    const ratio = day.total / maxChartValue;
                    const isAboveTrend = day.total >= trendValue;
                    return (
                      <View
                        key={i}
                        style={[
                          styles.chartBar,
                          {
                            height: `${Math.max(ratio * 100, 2)}%`,
                            backgroundColor: isAboveTrend ? colors.primary : 'rgba(0, 91, 191, 0.25)',
                            ...(isAboveTrend && {
                              shadowColor: colors.primary,
                              shadowOffset: { width: 0, height: 4 },
                              shadowOpacity: 0.3,
                              shadowRadius: 4,
                              elevation: 4,
                            }),
                          },
                        ]}
                      />
                    );
                  })}
                  {trendLineBottom !== null && (
                    <View style={[styles.trendLine, { bottom: trendLineBottom }]} />
                  )}
                </>
              )}
            </View>
            <View style={styles.chartLabels}>
              {weeklyChartData.length === 0 ? (
                ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(l => (
                  <Text key={l} style={styles.chartLabel}>{l}</Text>
                ))
              ) : (
                weeklyChartData.map((day, i) => (
                  <Text key={i} style={styles.chartLabel}>
                    {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][day.date.getDay()]}
                  </Text>
                ))
              )}
            </View>
          </View>
        </>
      )}

      {/* Month Selector Modal */}
      <Modal visible={isModalVisible} transparent animationType="fade" onRequestClose={() => setIsModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setIsModalVisible(false)} />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Período de Análise</Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)} style={styles.modalCloseButton}>
                <Icon name="close" size={24} color={colors.onSurfaceVariant} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <TouchableOpacity
                style={[styles.filterOption, selectedFilter.type === 'current' && styles.filterOptionSelected]}
                onPress={() => { setSelectedFilter({ type: 'current' }); setIsModalVisible(false); }}
              >
                <Icon name="calendar_today" size={20} color={selectedFilter.type === 'current' ? colors.primary : colors.onSurfaceVariant} style={styles.filterOptionIcon} />
                <View style={styles.filterOptionLabelContainer}>
                  <Text style={[styles.filterOptionText, selectedFilter.type === 'current' && styles.filterOptionTextSelected]}>{currentMonthLabel}</Text>
                  <Text style={styles.filterOptionSubtext}>Mês corrente</Text>
                </View>
                {selectedFilter.type === 'current' && <Icon name="check" size={20} color={colors.primary} />}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.filterOption, selectedFilter.type === 'all' && styles.filterOptionSelected]}
                onPress={() => { setSelectedFilter({ type: 'all' }); setIsModalVisible(false); }}
              >
                <Icon name="all_inclusive" size={20} color={selectedFilter.type === 'all' ? colors.primary : colors.onSurfaceVariant} style={styles.filterOptionIcon} />
                <Text style={[styles.filterOptionText, selectedFilter.type === 'all' && styles.filterOptionTextSelected]}>Geral</Text>
                {selectedFilter.type === 'all' && <Icon name="check" size={20} color={colors.primary} />}
              </TouchableOpacity>

              <Text style={styles.modalSectionTitle}>Histórico Mensal</Text>
              {availableMonths.length === 0 ? (
                <Text style={styles.emptyMonthsHint}>Nenhum histórico de meses anteriores encontrado.</Text>
              ) : (
                availableMonths.map(monthYear => {
                  const isSelected = selectedFilter.type === 'specific' && selectedFilter.monthYear === monthYear;
                  return (
                    <TouchableOpacity
                      key={monthYear}
                      style={[styles.filterOption, isSelected && styles.filterOptionSelected]}
                      onPress={() => { setSelectedFilter({ type: 'specific', monthYear }); setIsModalVisible(false); }}
                    >
                      <Icon name="event" size={20} color={isSelected ? colors.primary : colors.onSurfaceVariant} style={styles.filterOptionIcon} />
                      <Text style={[styles.filterOptionText, isSelected && styles.filterOptionTextSelected]}>{getMonthNameString(monthYear)}</Text>
                      {isSelected && <Icon name="check" size={20} color={colors.primary} />}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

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
    fontSize: 16,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    color: colors.onSurface,
  },
  metricsGrid: {
    gap: 24,
    marginBottom: 48,
  },
  primaryMetricCard: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 32,
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 32 },
    shadowOpacity: 0.2,
    shadowRadius: 64,
    elevation: 12,
  },
  primaryMetricContent: {
    zIndex: 10,
  },
  primaryMetricLabel: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
  },
  primaryMetricValue: {
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -1,
    color: colors.onPrimary,
  },
  primaryMetricChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    marginTop: 24,
  },
  primaryMetricChangeText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.onPrimary,
  },
  primaryMetricBgDecor: {
    position: 'absolute',
    right: -48,
    bottom: -48,
    width: 256,
    height: 256,
    borderRadius: 128,
    backgroundColor: 'rgba(255,255,255,0.1)',
    // @ts-ignore
    filter: 'blur(24px)',
  },
  secondaryMetricCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 12,
    padding: 32,
    borderWidth: 1,
    borderColor: 'rgba(193, 198, 214, 0.2)',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  secondaryMetricIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(134, 248, 152, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  secondaryMetricLabel: {
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: colors.onSurfaceVariant,
  },
  secondaryMetricValue: {
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: colors.onSurface,
    marginTop: 4,
  },
  secondaryMetricFooter: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
    marginTop: 16,
  },
  historySection: {
    marginBottom: 48,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.onSurface,
  },
  historyLink: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  historyList: {
    gap: 16,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderRadius: 12,
  },
  historyItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  dateBox: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  dateMonth: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: -0.5,
    color: colors.onSurfaceVariant,
  },
  dateDay: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 18,
  },
  historyItemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onSurface,
  },
  historyItemSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
  },
  historyItemRight: {
    alignItems: 'flex-end',
  },
  historyItemValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.onSurface,
  },
  historyItemStatus: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chartSection: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 16,
    padding: 32,
    marginBottom: 32,
  },
  chartTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: colors.primary,
  },
  chartTrendLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 0.5,
  },
  chartBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 128,
    gap: 8,
    position: 'relative',
  },
  chartBar: {
    flex: 1,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  trendLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    borderRadius: 1,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  chartLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: colors.onSurfaceVariant,
    flex: 1,
    textAlign: 'center',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIcon: {
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.onSurface,
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScroll: {
    marginBottom: 16,
  },
  modalSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: colors.onSurfaceVariant,
    marginTop: 24,
    marginBottom: 12,
    marginLeft: 8,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterOptionSelected: {
    backgroundColor: 'rgba(0, 91, 191, 0.05)',
    borderColor: 'rgba(0, 91, 191, 0.2)',
  },
  filterOptionIcon: {
    marginRight: 16,
  },
  filterOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.onSurface,
  },
  filterOptionTextSelected: {
    color: colors.primary,
  },
  filterOptionLabelContainer: {
    flex: 1,
  },
  filterOptionSubtext: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  emptyMonthsHint: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
    fontStyle: 'italic',
  },
});
