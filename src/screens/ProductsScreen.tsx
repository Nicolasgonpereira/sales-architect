import React from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Icon } from '../components/Icon';
import { useProducts } from '../presentation/hooks/useProducts';
import { colors } from '../theme';

interface ProductsScreenProps {
  onNavigate: (screen: string, params?: any) => void;
}

export const ProductsScreen: React.FC<ProductsScreenProps> = ({ onNavigate }) => {
  const { data: products, isLoading, error } = useProducts();

  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();

  let productsThisMonth = 0;
  let productsLastMonth = 0;

  products?.forEach(p => {
    const time = p.createdAt ? new Date(p.createdAt).getTime() : now.getTime();
    if (time >= currentMonthStart) {
      productsThisMonth++;
    } else if (time >= lastMonthStart && time < currentMonthStart) {
      productsLastMonth++;
    }
  });

  let productChangePercentage = 0;
  if (productsLastMonth === 0) {
    productChangePercentage = productsThisMonth > 0 ? 100 : 0;
  } else {
    productChangePercentage = Math.round(((productsThisMonth - productsLastMonth) / productsLastMonth) * 100);
  }

  const isProductPositive = productChangePercentage >= 0;
  const productChangeText = `${isProductPositive ? '+' : ''}${productChangePercentage}% vs mês passado`;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
      keyboardVerticalOffset={100}
    >
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        {/* Editorial Header */}
        <View style={styles.header}>
          <Text style={styles.headerSubtitle}>Gestão de Estoque</Text>
          <View style={styles.headerTitleRow}>
            <View>
              <Text style={styles.headerTitle}>Produtos Cadastrados</Text>
              <Text style={styles.headerDescription}>
                Gerencie seus produtos e componentes de forma simples.
              </Text>
            </View>
          </View>
        </View>

        {/* Featured Stats Card */}
        <View style={styles.statsCard}>
          <View>
            <Icon name="inventory_2" size={24} color={colors.primary} style={{ marginBottom: 16 }} />
            <Text style={styles.statsLabel}>Estoque Total</Text>
          </View>
          <View style={styles.statsValueContainer}>
            <Text style={styles.statsValue}>{products ? products.length : 0}</Text>
            <View style={[styles.statsChange, { opacity: productChangePercentage === 0 ? 0.5 : 1 }]}>
              <Icon name={isProductPositive ? "trending_up" : "trending_down"} size={12} color={isProductPositive ? colors.secondary : colors.error} />
              <Text style={[styles.statsChangeText, { color: isProductPositive ? colors.secondary : colors.error }]}>{productChangeText}</Text>
            </View>
          </View>
        </View>

        {/* Search & Filter */}
        <View style={styles.searchContainer}>
          <Icon name="search" size={20} color={colors.onSurfaceVariant} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar produtos por nome ou SKU..."
            placeholderTextColor="rgba(65, 71, 84, 0.6)"
          />
          <TouchableOpacity style={styles.filterButton}>
            <Icon name="filter_list" size={20} color={colors.onSurfaceVariant} />
          </TouchableOpacity>
        </View>

        {/* Product List */}
        <View style={styles.productList}>
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
          ) : error ? (
            <Text style={{ color: colors.error, marginTop: 20 }}>Erro ao carregar produtos.</Text>
          ) : (
            products?.map((product, index) => (
              <TouchableOpacity
                key={product.id}
                style={[
                  styles.productItem,
                  { backgroundColor: index % 2 === 0 ? colors.surfaceContainerLowest : colors.surfaceContainerLow }
                ]}
                onPress={() => onNavigate('ProductDetails', { productId: product.id })}
              >
                <View style={styles.productItemLeft}>
                  <View style={styles.productImageContainer}>
                    {product.imageUrl ? (
                      <Image
                        source={{ uri: product.imageUrl }}
                        style={styles.productImage}
                      />
                    ) : (
                      <View style={[styles.productImage, { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceContainerHighest }]}>
                        <Icon name="image-not-supported" size={24} color={colors.outlineVariant} />
                      </View>
                    )}
                  </View>
                  <View>
                    <Text style={styles.productTitle}>{product.name}</Text>
                    <Text style={styles.productSku}>SKU: {product.id.substring(0, 8)}</Text>
                  </View>
                </View>
                <View style={styles.productItemRight}>
                  <View style={styles.productPriceContainer}>
                    <Text style={styles.productPriceLabel}>Preço</Text>
                    <Text style={styles.productPriceValue}>${product.price.toFixed(2)}</Text>
                  </View>
                  <View style={[styles.editButton, { backgroundColor: index % 2 === 0 ? colors.surfaceContainerLow : colors.surfaceContainerLowest }]}>
                    <Icon name="edit" size={20} color={colors.onSurfaceVariant} />
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => onNavigate('ProductDetails')}
      >
        <Icon name="add" size={32} color={colors.onPrimary} />
      </TouchableOpacity>
    </KeyboardAvoidingView>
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
    fontSize: 12,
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
  },
  headerTitle: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    color: colors.onSurface,
  },
  headerDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
    marginTop: 8,
  },
  statsCard: {
    backgroundColor: colors.surfaceContainerLow,
    padding: 24,
    borderRadius: 12,
    marginBottom: 24,
  },
  statsLabel: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: colors.onSurfaceVariant,
  },
  statsValueContainer: {
    marginTop: 32,
  },
  statsValue: {
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -1,
    color: colors.onSurface,
  },
  statsChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  statsChangeText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.secondary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(229, 232, 238, 0.5)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurface,
  },
  filterButton: {
    padding: 8,
    borderRadius: 8,
  },
  productList: {
    gap: 12,
  },
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
  },
  productItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  productImageContainer: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: colors.surfaceContainerLow,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
    // @ts-ignore
    filter: 'grayscale(100%)',
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onSurface,
    letterSpacing: -0.5,
  },
  productSku: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
  },
  productItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
  },
  productPriceContainer: {
    alignItems: 'flex-end',
  },
  productPriceLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: colors.onSurfaceVariant,
  },
  productPriceValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMoreButton: {
    marginTop: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(193, 198, 214, 0.3)',
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
  },
  fab: {
    position: 'absolute',
    bottom: 96,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 8,
  },
});
