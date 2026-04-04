import React, { useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import uuid from 'react-native-uuid';
import { Icon } from '../components/Icon';
import { Product } from '../domain/entities/Product';
import { useCreateOrder } from '../presentation/hooks/useOrders';
import { useProducts } from '../presentation/hooks/useProducts';
import { colors } from '../theme';

interface NewOrderScreenProps {
  onNavigate: (screen: string) => void;
}

export const NewOrderScreen: React.FC<NewOrderScreenProps> = ({ onNavigate }) => {
  const { data: products, isLoading: isLoadingProducts } = useProducts();
  const createOrder = useCreateOrder();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = products?.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())) || [];

  const handleQuantityChange = (delta: number) => {
    const current = parseInt(quantity) || 0;
    const next = Math.max(1, current + delta);
    setQuantity(next.toString());
  };

  const handleConfirm = () => {
    if (!selectedProduct) {
      alert('Selecione um produto.');
      return;
    }

    const qty = parseInt(quantity) || 1;
    const total = selectedProduct.price * qty;

    createOrder.mutate({
      id: uuid.v4(),
      date: new Date().toISOString(),
      status: 'delivered',
      total,
      items: [{
        id: uuid.v4(),
        orderId: '',
        productId: selectedProduct.id,
        quantity: qty,
        price: selectedProduct.price
      }]
    }, {
      onSuccess: () => {
        onNavigate('Pedidos');
      }
    });
  };

  const totalValue = selectedProduct ? selectedProduct.price * (parseInt(quantity) || 1) : 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
      keyboardVerticalOffset={100}
    >
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerSubtitle}>Nova Transação</Text>
          <Text style={styles.headerTitle}>Registrar Nova Venda</Text>
          <Text style={styles.headerDescription}>
            Selecione os produtos e defina as quantidades para processar a venda.
          </Text>
        </View>

        <View style={styles.formContainer}>
          {/* Product Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Produto</Text>
            <View style={styles.searchContainer}>
              <Icon name="search" size={18} color={colors.outline} style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar produto por nome..."
                placeholderTextColor="rgba(65, 71, 84, 0.6)"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {isLoadingProducts ? (
              <ActivityIndicator color={colors.primary} style={{ marginTop: 16 }} />
            ) : (
              <View style={styles.chipsContainer}>
                {filteredProducts.slice(0, 5).map(product => (
                  <TouchableOpacity
                    key={product.id}
                    style={[
                      styles.chip,
                      selectedProduct?.id === product.id && styles.chipActive
                    ]}
                    onPress={() => setSelectedProduct(product)}
                  >
                    <Text style={[
                      styles.chipText,
                      selectedProduct?.id === product.id && styles.chipActiveText
                    ]}>
                      {product.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Quantity & Value */}
          <View style={styles.gridContainer}>
            <View style={[styles.gridItem, { backgroundColor: colors.surfaceContainerLow }]}>
              <Text style={styles.sectionLabel}>Quantidade</Text>
              <View style={styles.quantityControl}>
                <TouchableOpacity style={styles.quantityButton} onPress={() => handleQuantityChange(-1)}>
                  <Icon name="remove" size={24} color={colors.onSurface} />
                </TouchableOpacity>
                <TextInput
                  style={styles.quantityInput}
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="numeric"
                />
                <TouchableOpacity style={styles.quantityButton} onPress={() => handleQuantityChange(1)}>
                  <Icon name="add" size={24} color={colors.onSurface} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.gridItem, { backgroundColor: colors.primary, overflow: 'hidden' }]}>
              <View style={styles.valueBgDecor}>
                <Icon name="payments" size={96} color="rgba(255,255,255,0.1)" fill />
              </View>
              <Text style={[styles.sectionLabel, { color: 'rgba(255,255,255,0.7)' }]}>Valor Unitário</Text>
              <Text style={styles.valueText}>R$ {selectedProduct ? selectedProduct.price.toFixed(2) : '0.00'}</Text>
              <Text style={styles.valueSubtext}>Preço de Tabela</Text>
            </View>
          </View>

          {/* Total Calculation */}
          <View style={styles.totalSection}>
            <View style={styles.totalHeader}>
              <View>
                <Text style={styles.totalLabel}>Valor Total</Text>
                <View style={styles.totalValueContainer}>
                  <Text style={styles.totalCurrency}>R$</Text>
                  <Text style={styles.totalValue}>{totalValue.toFixed(2)}</Text>
                </View>
              </View>
              <View style={styles.badgeContainer}>
                <Text style={styles.badgeText}>Estoque Disponível</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.confirmButton, (!selectedProduct || createOrder.isPending) && { opacity: 0.7 }]}
              onPress={handleConfirm}
              disabled={!selectedProduct || createOrder.isPending}
            >
              {createOrder.isPending ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <>
                  <Text style={styles.confirmButtonText}>Confirmar Venda</Text>
                  <Icon name="arrow_forward" size={24} color={colors.onPrimary} />
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Visual Context Image */}
          <View style={styles.imageContainer}>
            {selectedProduct && selectedProduct.imageUrl ? (
              <>
                <Image
                  source={{ uri: selectedProduct.imageUrl }}
                  style={styles.image}
                />
                <View style={styles.imageGradient} />
              </>
            ) : (
              <View style={[styles.image, { backgroundColor: colors.surfaceContainerHighest, alignItems: 'center', justifyContent: 'center' }]}>
                <Icon name="image-not-supported" size={48} color={colors.outlineVariant} style={{ opacity: 0.5 }} />
                <Text style={{ color: colors.outlineVariant, marginTop: 8, fontWeight: '600', textTransform: 'uppercase', fontSize: 12, letterSpacing: 1 }}>Sem imagem</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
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
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: colors.primary,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.onSurface,
    lineHeight: 36,
  },
  headerDescription: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
    marginTop: 8,
  },
  formContainer: {
    gap: 24,
  },
  section: {
    backgroundColor: colors.surfaceContainerLow,
    padding: 24,
    borderRadius: 12,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: colors.primary,
    marginBottom: 16,
  },
  searchContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 16,
    zIndex: 1,
  },
  searchInput: {
    backgroundColor: colors.surfaceContainerHighest,
    borderRadius: 8,
    paddingVertical: 16,
    paddingLeft: 48,
    paddingRight: 16,
    fontSize: 14,
    color: colors.onSurface,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  chip: {
    backgroundColor: colors.surfaceContainerHighest,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipActive: {
    backgroundColor: colors.primaryContainer,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
  },
  chipActiveText: {
    color: colors.onPrimaryContainer,
  },
  gridContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  gridItem: {
    flex: 1,
    padding: 24,
    borderRadius: 12,
    justifyContent: 'space-between',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityInput: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    width: 64,
  },
  valueBgDecor: {
    position: 'absolute',
    right: -16,
    bottom: -16,
  },
  valueText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.onPrimary,
  },
  valueSubtext: {
    fontSize: 10,
    fontWeight: '500',
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  totalSection: {
    backgroundColor: colors.surfaceContainerLowest,
    padding: 32,
    borderRadius: 12,
    shadowColor: '#181c20',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 32,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(193, 198, 214, 0.1)',
  },
  totalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: colors.outline,
    marginBottom: 4,
  },
  totalValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  totalCurrency: {
    fontSize: 18,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
  },
  totalValue: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -1,
    color: colors.onSurface,
  },
  badgeContainer: {
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 16,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.onSecondaryContainer,
  },
  confirmButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
    borderRadius: 8,
    marginTop: 32,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 8,
  },
  confirmButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.onPrimary,
  },
  imageContainer: {
    height: 192,
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 16,
    opacity: 0.9,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageGradient: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(247, 249, 255, 0.5)',
  },
});
