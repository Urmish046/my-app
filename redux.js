import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { configureStore, createSlice, combineReducers } from '@reduxjs/toolkit';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PersistGate } from 'redux-persist/integration/react';

// --- 1. REDUX TOOLKIT SETUP (Actions & Reducers) ---
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], totalQuantity: 0 },
  reducers: {
    addToCart(state, action) {
      const newItem = action.payload;
      const existingItem = state.items.find(item => item.id === newItem.id);
      state.totalQuantity++;
      if (!existingItem) {
        state.items.push({ ...newItem, quantity: 1, totalPrice: newItem.price });
      } else {
        existingItem.quantity++;
        existingItem.totalPrice += newItem.price;
      }
    },
    updateQuantity(state, action) {
      const { id, type } = action.payload;
      const item = state.items.find(item => item.id === id);
      if (type === 'add') {
        item.quantity++;
        item.totalPrice += item.price;
        state.totalQuantity++;
      } else if (type === 'sub' && item.quantity > 1) {
        item.quantity--;
        item.totalPrice -= item.price;
        state.totalQuantity--;
      }
    },
    removeFromCart(state, action) {
      const id = action.payload;
      const item = state.items.find(item => item.id === id);
      state.totalQuantity -= item.quantity;
      state.items = state.items.filter(item => item.id !== id);
    },
    clearCart(state) {
      state.items = [];
      state.totalQuantity = 0;
    }
  }
});

// --- 2. REDUX PERSIST SETUP ---
const persistConfig = { key: 'root', storage: AsyncStorage };
const rootReducer = combineReducers({ cart: cartSlice.reducer });
const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false }),
});
const persistor = persistStore(store);
const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;

// --- 3. UI COMPONENTS ---
const PRODUCTS = [
  { id: '1', name: 'iPhone 15 Pro', price: 999 },
  { id: '2', name: 'AirPods Pro 2', price: 249 },
  { id: '3', name: 'MacBook Air M3', price: 1299 },
  { id: '4', name: 'Apple Watch S9', price: 399 },
  { id: '5', name: 'iPad Air', price: 599 },
  { id: '6', name: 'MagSafe Charger', price: 39 },
];

const ShoppingApp = () => {
  const cart = useSelector(state => state.cart);
  const dispatch = useDispatch();
  const cartTotalValue = cart.items.reduce((acc, item) => acc + item.totalPrice, 0);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Badge Icon */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Gadget Store</Text>
        <View style={styles.cartIconContainer}>
          <Text style={{fontSize: 24}}>🛒</Text>
          <View style={styles.badge}><Text style={styles.badgeText}>{cart.totalQuantity}</Text></View>
        </View>
      </View>

      <ScrollView>
        {/* Product Screen Section */}
        <Text style={styles.sectionTitle}>Available Products</Text>
        <View style={styles.productGrid}>
          {PRODUCTS.map(item => (
            <View key={item.id} style={styles.productCard}>
              <Text style={styles.pName}>{item.name}</Text>
              <Text style={styles.pPrice}>${item.price}</Text>
              <TouchableOpacity style={styles.addBtn} onPress={() => dispatch(addToCart(item))}>
                <Text style={{color: '#fff', fontWeight: 'bold'}}>Add to Cart</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Cart Screen Section */}
        <View style={styles.cartSection}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
            <Text style={styles.sectionTitle}>Your Cart</Text>
            <TouchableOpacity onPress={() => dispatch(clearCart())}><Text style={{color: 'red'}}>Clear All</Text></TouchableOpacity>
          </View>

          {cart.items.length === 0 ? (
            <Text style={styles.emptyText}>Your cart is empty!</Text>
          ) : (
            cart.items.map(item => (
              <View key={item.id} style={styles.cartItem}>
                <View style={{flex: 1}}>
                  <Text style={styles.cartItemName}>{item.name}</Text>
                  <Text style={{color: '#64748B'}}>Subtotal: ${item.totalPrice}</Text>
                </View>
                <View style={styles.quantityContainer}>
                  <TouchableOpacity onPress={() => dispatch(updateQuantity({id: item.id, type: 'sub'}))} style={styles.qBtn}><Text>-</Text></TouchableOpacity>
                  <Text style={styles.qText}>{item.quantity}</Text>
                  <TouchableOpacity onPress={() => dispatch(updateQuantity({id: item.id, type: 'add'}))} style={styles.qBtn}><Text>+</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => dispatch(removeFromCart(item.id))} style={{marginLeft: 10}}><Text>🗑️</Text></TouchableOpacity>
                </View>
              </View>
            ))
          )}

          {cart.items.length > 0 && (
            <View style={styles.totalBox}>
              <Text style={styles.totalLabel}>Total Cart Value:</Text>
              <Text style={styles.totalAmount}>${cartTotalValue}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- 4. MAIN EXPORT WITH PERSISTGATE ---
export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ShoppingApp />
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  header: { padding: 20, backgroundColor: '#0F172A', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 50 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  cartIconContainer: { flexDirection: 'row' },
  badge: { position: 'absolute', right: -5, top: -5, backgroundColor: '#EF4444', borderRadius: 10, width: 20, height: 20, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', margin: 15, color: '#1E293B' },
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 10 },
  productCard: { backgroundColor: '#FFF', width: '45%', margin: '2.5%', padding: 15, borderRadius: 12, alignItems: 'center', elevation: 2 },
  pName: { fontWeight: 'bold', fontSize: 14, textAlign: 'center' },
  pPrice: { color: '#10B981', fontWeight: 'bold', marginVertical: 8 },
  addBtn: { backgroundColor: '#2563EB', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
  cartSection: { backgroundColor: '#FFF', margin: 15, borderRadius: 15, padding: 15, elevation: 3 },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginVertical: 20 },
  cartItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: '#F1F5F9' },
  cartItemName: { fontWeight: '600', color: '#1E293B' },
  quantityContainer: { flexDirection: 'row', alignItems: 'center' },
  qBtn: { backgroundColor: '#E2E8F0', width: 30, height: 30, justifyContent: 'center', alignItems: 'center', borderRadius: 5 },
  qText: { marginHorizontal: 10, fontWeight: 'bold' },
  totalBox: { marginTop: 20, borderTopWidth: 2, borderTopColor: '#F1F5F9', paddingTop: 15, flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 18, fontWeight: 'bold', color: '#1E293B' },
  totalAmount: { fontSize: 20, fontWeight: 'bold', color: '#2563EB' }
});