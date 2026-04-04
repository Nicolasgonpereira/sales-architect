import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Icon } from '../components/Icon';
import { useOrders, useUpdateOrderStatus } from '../presentation/hooks/useOrders';
import { colors } from '../theme';

export const OrdersScreen: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState('Todos');
  const { data: orders, isLoading, error } = useOrders();
  const updateStatus = useUpdateOrderStatus();

  const handleCancel = (id: string) => {
    Alert.alert(
      "Cancelar Venda",
      "Tem certeza que deseja cancelar esta venda? Esta ação não pode ser desfeita.",
      [
        { text: "Não", style: "cancel" },
        {
          text: "Sim, Cancelar",
          style: "destructive",
          onPress: () => updateStatus.mutate({ id, status: 'cancelled' })
        }
      ]
    );
  };

  const filters = ['Todos', 'Vendido', 'Cancelados'];

  const filteredOrders = orders?.filter(order => {
    if (activeFilter === 'Todos') return true;
    if (activeFilter === 'Vendido') return order.status === 'delivered';
    if (activeFilter === 'Cancelados') return order.status === 'cancelled';
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return colors.secondary;
      case 'cancelled': return colors.error;
      default: return colors.outline;
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'delivered': return colors.secondaryContainer;
      case 'cancelled': return colors.error + '20';
      default: return colors.surfaceContainerHighest;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'delivered':
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Editorial Header */}
      <View style={styles.header}>
        <Text style={styles.headerSubtitle}>Livro de Vendas</Text>
        <View style={styles.headerTitleRow}>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Vendas Concluídas</Text>
            <Text style={styles.headerDescription}>
              Revise o histórico detalhado de transações e métricas do período atual.
            </Text>
          </View>
        </View>

        {/* Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersContainer}>
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                activeFilter === filter && styles.filterChipActive
              ]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text style={[
                styles.filterChipText,
                activeFilter === filter && styles.filterChipActiveText
              ]}>
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Order Feed */}
      <View style={styles.feed}>
        {isLoading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
        ) : error ? (
          <Text style={{ color: colors.error, marginTop: 20 }}>Erro ao carregar pedidos.</Text>
        ) : filteredOrders?.length === 0 ? (
          <Text style={{ color: colors.onSurfaceVariant, marginTop: 20, textAlign: 'center' }}>Nenhuma venda encontrada.</Text>
        ) : (
          filteredOrders?.map((order, index) => (
            <View key={order.id} style={[styles.orderItem, { backgroundColor: index % 2 === 0 ? colors.surfaceContainerLowest : colors.surfaceContainerLow }]}>
              <View style={styles.orderRow}>
                {/* Left Column: Icon + Cancel Action */}
                <View style={styles.leftColumn}>
                  <View style={[styles.orderIconContainer, { backgroundColor: index % 2 === 0 ? colors.surfaceContainerLow : colors.surfaceContainerLowest }]}>
                    <Icon name="inventory_2" size={28} color={colors.primary} />
                  </View>

                  {order.status === 'delivered' && (
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => handleCancel(order.id)}
                      activeOpacity={0.7}
                    >
                      <Icon name="block" size={20} color={colors.error} />
                      <Text style={styles.cancelText} numberOfLines={1} adjustsFontSizeToFit>Cancelar</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Content Column */}
                <View style={styles.contentColumn}>
                  <Text style={styles.orderTitle} numberOfLines={1} ellipsizeMode="middle">
                    #{order.id}
                  </Text>

                  <View style={styles.orderMeta}>
                    <View style={styles.metaItem}>
                      <Icon name="calendar_today" size={12} color={colors.onSurfaceVariant} />
                      <Text style={styles.metaText}>{formatDate(order.date)}</Text>
                    </View>
                    <View style={styles.metaDot} />
                    <View style={styles.metaItem}>
                      <Icon name={order.status === 'cancelled' ? 'cancel' : 'check_circle'} size={12} color={getStatusColor(order.status)} fill />
                      <Text style={[styles.metaText, { color: getStatusColor(order.status), fontWeight: '700', textTransform: 'uppercase' }]}>
                        {getStatusText(order.status)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.separator} />

                  <View style={styles.orderItemRight}>
                    <View style={styles.orderQuantity}>
                      <Text style={styles.orderLabel}>Itens</Text>
                      <Text style={styles.orderQuantityValue} numberOfLines={1}>
                        {order.items?.length || 0} Unidades
                      </Text>
                    </View>
                    <View style={styles.orderPrice}>
                      <Text style={styles.orderLabel}>Total</Text>
                      <Text style={styles.orderPriceValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                        ${order.total.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Load More */}
      {filteredOrders && filteredOrders.length > 0 && (
        <View style={styles.loadMoreContainer}>
          <TouchableOpacity style={styles.loadMoreButton}>
            <Text style={styles.loadMoreText}>Carregar transações mais antigas</Text>
            <Icon name="expand_more" size={20} color={colors.onSurface} />
          </TouchableOpacity>
        </View>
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
    marginBottom: 40,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: colors.primary,
    marginBottom: 8,
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 24,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    color: colors.onSurface,
  },
  headerDescription: {
    fontSize: 16,
    color: colors.onSurfaceVariant,
    marginTop: 8,
    maxWidth: '80%',
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingBottom: 8,
  },
  filterChip: {
    backgroundColor: colors.surfaceContainerHigh,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterChipActive: {
    backgroundColor: colors.primaryContainer,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
  },
  filterChipActiveText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.onPrimaryContainer,
  },
  feed: {
    gap: 16,
  },
  orderItem: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
    overflow: 'hidden',
  },
  orderRow: {
    flexDirection: 'row',
    gap: 12,
    overflow: 'hidden',
  },
  leftColumn: {
    alignItems: 'center',
    gap: 8,
    width: 60,
  },
  contentColumn: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },
  orderIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.onSurface,
    letterSpacing: -0.2,
  },
  orderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
  },
  metaDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.outlineVariant,
  },
  separator: {
    height: 1,
    backgroundColor: colors.outlineVariant,
  },
  orderItemRight: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  orderQuantity: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  orderPrice: {
    flex: 2,
    minWidth: 0,
    alignItems: 'flex-end',
  },
  orderLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: colors.onSurfaceVariant,
    marginBottom: 2,
  },
  orderQuantityValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.onSurface,
  },
  orderPriceValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1d4ed8', // blue-700
    letterSpacing: -0.5,
  },
  loadMoreContainer: {
    marginTop: 48,
    alignItems: 'center',
  },
  loadMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surfaceContainerHigh,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  loadMoreText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onSurface,
  },
  cancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  cancelText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.error,
    textTransform: 'uppercase',
    marginTop: 4,
  },
});
