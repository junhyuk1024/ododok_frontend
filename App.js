import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from './screens/SplashScreen';
import HomeScreen from './screens/HomeScreen';
import RouteSearchScreen from './screens/RouteSearchScreen';
import RouteTimeScreen from './screens/RouteTimeScreen';
import BookRecommendScreen from './screens/BookRecommendScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash" // 시작 화면을 Splash로 지정
        screenOptions={{ headerShown: false }} // 커스텀 헤더 사용을 위해 기본 상단바 숨김
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="RouteSearch" component={RouteSearchScreen} />
        <Stack.Screen name="RouteTime" component={RouteTimeScreen} />
        <Stack.Screen name="BookRecommend" component={BookRecommendScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}