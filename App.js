import 'react-native-reanimated';
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import DangNhap from './taikhoan/dangnhap';
import DangKy from './taikhoan/dangky';
import Quenmk from './taikhoan/quenmk';
import HomeScreen from './HomeScreen';
import StudentsScreen from './StudentsScreen';
import TeachersScreen from './TeachersScreen';
import ClassesScreen from './ClassesScreen';
import ScheduleScreen from './ScheduleScreen';
import SubjectsScreen from './SubjectsScreen';
import SubjectDetailScreen from './SubjectDetailScreen';
import AttendanceScreen from './AttendanceScreen';
import AttendanceResultScreen from './AttendanceResultScreen';
import GradesScreen from './GradesScreen';
import StatisticsScreen from './StatisticsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function BottomTabNavigator() {
  return (
    <Tab.Navigator 
      screenOptions={{ 
        headerShown: false,
        tabBarActiveTintColor: '#6C63FF',
        tabBarInactiveTintColor: '#888',
        tabBarStyle: {
          paddingBottom: 5,
          height: 60,
        }
      }}
    >
      <Tab.Screen 
        name="Trang chủ" 
        component={HomeScreen} 
        options={{ 
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} /> 
        }}
      />
      <Tab.Screen 
        name="Lịch học" 
        component={ScheduleScreen} 
        options={{ 
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar" size={size} color={color} /> 
        }}
      />
      <Tab.Screen 
        name="Điểm danh" 
        component={AttendanceScreen} 
        options={{ 
          tabBarIcon: ({ color, size }) => <Ionicons name="checkbox-outline" size={size} color={color} /> 
        }}
      />
      <Tab.Screen 
        name="Chi tiet Điểm danh" 
        component={AttendanceResultScreen} 
        options={{ 
          tabBarIcon: ({ color, size }) => <Ionicons name="checkbox-outline" size={size} color={color} /> 
        }}
      />
      <Tab.Screen 
        name="Điểm" 
        component={GradesScreen} 
        options={{ 
          tabBarIcon: ({ color, size }) => <Ionicons name="trophy" size={size} color={color} /> 
        }}
      />
       <Tab.Screen 
        name="Thống kê" 
        component={StatisticsScreen} 
        options={{ 
          tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart" size={size} color={color} /> 
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
      <NavigationContainer>
        <Stack.Navigator initialRouteName="DangNhap">
          <Stack.Screen name="DangNhap" component={DangNhap} options={{ headerShown: false }} />
          <Stack.Screen name="DangKy" component={DangKy} options={{ headerShown: false }} />
          <Stack.Screen name="Quenmk" component={Quenmk} options={{ headerShown: false }} />
          <Stack.Screen name="MainTabs" component={BottomTabNavigator} options={{ headerShown: false }} />
          <Stack.Screen name="Students" component={StudentsScreen} />
          <Stack.Screen name="Teachers" component={TeachersScreen} />
          <Stack.Screen name="Classes" component={ClassesScreen} />
          <Stack.Screen name="Subjects" component={SubjectsScreen} />
          <Stack.Screen name="SubjectDetail" component={SubjectDetailScreen} 
            options={({ route }) => ({ 
              title: `Danh sách giáo viên môn ${route.params?.subject?.name || ''}`
            })} 
          />
          <Stack.Screen name="AttendanceScreen" component={AttendanceScreen}/>
          <Stack.Screen name="AttendanceResult" component={AttendanceResultScreen}/>
        </Stack.Navigator>
      </NavigationContainer>
  );
}