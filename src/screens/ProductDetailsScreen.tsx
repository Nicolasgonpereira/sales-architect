import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import uuid from 'react-native-uuid';
import { Icon } from '../components/Icon';
import { useProducts, useSaveProduct } from '../presentation/hooks/useProducts';
import { colors } from '../theme';
interface ProductDetailsScreenProps {
  onNavigate: (screen: string) => void;
  productId?: string;
}

export const ProductDetailsScreen: React.FC<ProductDetailsScreenProps> = ({ onNavigate, productId }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const saveProduct = useSaveProduct();
  const { data: products } = useProducts();

  useEffect(() => {
    if (productId && products) {
      const productToEdit = products.find(p => p.id === productId);
      if (productToEdit) {
        setName(productToEdit.name);
        setPrice(productToEdit.price.toString());
        setImageUrl(productToEdit.imageUrl || '');
      }
    }
  }, [productId, products]);

  const handleUploadImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const sourceUri = result.assets[0].uri;

        const fileName = sourceUri.split('/').pop() || `img_${Date.now()}.jpg`;
        const destUri = `${FileSystem.documentDirectory}${fileName}`;

        await FileSystem.copyAsync({
          from: sourceUri,
          to: destUri
        });

        setImageUrl(destUri);
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Não foi possível carregar a imagem.');
    }
  };

  const handleSave = () => {
    if (!name || !price) {
      alert('Por favor, preencha o nome e o preço.');
      return;
    }

    saveProduct.mutate({
      id: productId || uuid.v4(),
      name,
      price: parseFloat(price),
      imageUrl: imageUrl || ''
    }, {
      onSuccess: () => {
        onNavigate('Produtos');
      }
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
      keyboardVerticalOffset={100}
    >
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{productId ? 'Editar Produto' : 'Detalhes do Produto'}</Text>
          <Text style={styles.headerDescription}>
            Insira as informações abaixo para atualizar seu catálogo.
          </Text>
        </View>

        <View style={styles.formContainer}>
          {/* Image Upload */}
          <TouchableOpacity style={styles.imageUploadContainer} onPress={handleUploadImage}>
            <View style={styles.imageUploadContent}>
              <Icon name="add_a_photo" size={36} color={colors.onSurfaceVariant} style={{ marginBottom: 8 }} />
              <Text style={styles.imageUploadText}>Adicionar Imagem do Produto</Text>
            </View>
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={styles.imageUploadBg}
              />
            ) : (
              <View style={[styles.imageUploadBg, { backgroundColor: colors.surfaceContainerHighest }]} />
            )}
          </TouchableOpacity>

          {/* Fields */}
          <View style={styles.fieldsContainer}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Nome do produto</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Architect Pro Console"
                placeholderTextColor={colors.outlineVariant}
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Preço</Text>
              <View style={styles.priceInputContainer}>
                <Text style={styles.priceCurrency}>$</Text>
                <TextInput
                  style={styles.priceInput}
                  placeholder="0.00"
                  placeholderTextColor={colors.outlineVariant}
                  keyboardType="decimal-pad"
                  value={price}
                  onChangeText={setPrice}
                />
              </View>
            </View>

          </View>

          {/* Actions */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.saveButton, saveProduct.isPending && { opacity: 0.7 }]}
              onPress={handleSave}
              disabled={saveProduct.isPending}
            >
              {saveProduct.isPending ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <>
                  <Text style={styles.saveButtonText}>Salvar</Text>
                  <Icon name="arrow_forward" size={20} color={colors.onPrimary} />
                </>
              )}
            </TouchableOpacity>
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
    marginBottom: 48,
  },
  headerTitle: {
    fontSize: 44,
    fontWeight: '800',
    color: colors.onSurface,
    letterSpacing: -1,
    lineHeight: 48,
  },
  headerDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
    marginTop: 8,
    letterSpacing: 0.5,
  },
  formContainer: {
    gap: 40,
  },
  imageUploadContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainerLow,
    overflow: 'hidden',
    position: 'relative',
  },
  imageUploadContent: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  imageUploadText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: colors.onSurfaceVariant,
  },
  imageUploadBg: {
    width: '100%',
    height: '100%',
    opacity: 0.2,
    // @ts-ignore
    filter: 'grayscale(100%)',
  },
  fieldsContainer: {
    gap: 32,
  },
  fieldGroup: {
    gap: 12,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.onSurface,
    letterSpacing: 0.5,
    paddingHorizontal: 4,
  },
  input: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 16,
    fontSize: 16,
    color: colors.onSurface,
  },
  priceInputContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  priceCurrency: {
    position: 'absolute',
    left: 24,
    fontSize: 16,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
    zIndex: 1,
  },
  priceInput: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 8,
    paddingLeft: 40,
    paddingRight: 24,
    paddingVertical: 16,
    fontSize: 16,
    color: colors.onSurface,
  },
  actionsContainer: {
    paddingTop: 32,
  },
  saveButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    height: 64,
    borderRadius: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.onPrimary,
    letterSpacing: 1,
  },
  systemText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
    marginTop: 24,
    textTransform: 'uppercase',
    letterSpacing: 2,
    opacity: 0.6,
  },
});
