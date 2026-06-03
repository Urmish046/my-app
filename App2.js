import 'react-native-gesture-handler'; 
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons'; 

import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import HabitsScreen from './screens/HabitsScreen';
import ListScreen from './screens/ListScreen';
import ProfileScreen from './screens/ProfileScreen';
import SettingsScreen from './screens/SettingsScreen';
import MapsScreen from './screens/MapsScreen';

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();


function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Habits"
      screenOptions={({ route }) => ({
        headerShown: false, 
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Habits') iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          else if (route.name === 'List') iconName = focused ? 'list' : 'list-outline';
          else if (route.name === 'Map') iconName = focused ? 'map' : 'map-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#4F46E5', 
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,
          elevation: 10,
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontWeight: 'bold', fontSize: 11 }
      })}
    >
      <Tab.Screen name="Habits" component={HabitsScreen} options={{ title: 'AI Coach' }} />
      <Tab.Screen name="List" component={ListScreen} options={{ title: 'My Habits' }} />
      <Tab.Screen name="Map" component={MapsScreen} options={{ title: 'Location' }} />
    </Tab.Navigator>
  );
}


function AppDrawerNavigator() {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#4F46E5' },
        headerTintColor: '#FFF',
        headerTitleStyle: { fontWeight: 'bold' },
        drawerActiveBackgroundColor: '#EEF2FF',
        drawerActiveTintColor: '#4F46E5',
        drawerInactiveTintColor: '#334155',
        drawerLabelStyle: { fontSize: 16, fontWeight: '600' }
      }}
    >
      <Drawer.Screen 
        name="Dashboard" 
        component={MainTabNavigator} 
        options={{
          drawerIcon: ({ color }) => <Ionicons name="home" size={22} color={color} />
        }} 
      />
      <Drawer.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{
          drawerIcon: ({ color }) => <Ionicons name="person" size={22} color={color} />
        }} 
      />
      <Drawer.Screen 
        name="Settings" 
        component={SettingsScreen} 
        options={{
          drawerIcon: ({ color }) => <Ionicons name="settings" size={22} color={color} />
        }} 
      />
    </Drawer.Navigator>
  );
}


export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        
        {/* Auth Screens */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        
        <Stack.Screen name="MainApp" component={AppDrawerNavigator} />
        
      </Stack.Navigator>
    </NavigationContainer>
  );
}