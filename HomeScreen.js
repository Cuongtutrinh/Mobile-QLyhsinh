import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native'; // CẬP NHẬT: Thêm useFocusEffect

// API URL
const API_URL = "http://172.20.10.5:5000/api";
const TEACHER_API_URL = "http://172.20.10.5:5001/api";
const CLASS_API_URL = "http://172.20.10.5:5002/api";
const SUBJECTS_API_URL = "http://172.20.10.5:5003/api";

const HomeScreen = () => {
  const navigation = useNavigation();
  
  // State để lưu số lượng học sinh
  const [studentCount, setStudentCount] = useState(0);
  const [teacherCount, setTeacherCount] = useState(0);
  const [classesCount, setClassesCount] = useState(0);
  const [subjectsCount, setSubjectsCount] = useState(0);

  // CẬP NHẬT: Sử dụng useFocusEffect để gọi API mỗi khi màn hình được focus
  useFocusEffect(
    React.useCallback(() => {
      const fetchStudentCount = async () => {
        try {
          const response = await fetch(`${API_URL}/students`);
          if (!response.ok) {
            throw new Error('Không thể lấy dữ liệu học sinh');
          }
          const data = await response.json();
          setStudentCount(data.length); // Cập nhật số lượng học sinh
        } catch (error) {
          console.error("Error fetching student count:", error);
          setStudentCount(0); // Đặt về 0 nếu có lỗi
        }
      };

      // Lấy số lượng giáo viên
      const fetchTeacherCount = async () => {
        try {
          const response = await fetch(`${TEACHER_API_URL}/teachers`);
          if (!response.ok) {
            throw new Error('Không thể lấy dữ liệu giáo viên');
          }
          const data = await response.json();
          setTeacherCount(data.length);
        } catch (error) {
          console.error("Error fetching teacher count:", error);
          setTeacherCount(0);
        }
      };

      const fetchClassesCount = async () => {
        try {
          const response = await fetch(`${CLASS_API_URL}/classes`);
          if (!response.ok) {
            throw new Error('Không thể lấy dữ liệu lop hoc');
          }
          const data = await response.json();
          setClassesCount(data.length);
        } catch (error) {
          console.error("Error fetching class count:", error);
          setClassesCount(0);
        }
      };

      const fetchSubjectsCount = async () => {
        try {
          const response = await fetch(`${SUBJECTS_API_URL}/subjects`);
          if (!response.ok) {
            throw new Error('Không thể lấy dữ liệu mon hoc');
          }
          const data = await response.json();
          setSubjectsCount(data.length);
        } catch (error) {
          console.error("Error fetching subjects count:", error);
          setSubjectsCount(0);
        }
      };

      fetchStudentCount();
      fetchTeacherCount();
      fetchClassesCount();
      fetchSubjectsCount();

      // Cleanup (tùy chọn, để tránh gọi API khi component unmount)
      return () => {
      };
    }, [])
  );

  // Features với studentCount động
  const features = [
    { 
      id: '1', 
      title: 'Giáo Viên', 
      icon: 'school', 
      count: `${teacherCount} giáo viên`, 
      screen: 'Teachers', 
      color: '#FFEAEA', 
      iconColor: '#FF6363' 
    },
    { 
      id: '2', 
      title: 'Lớp Học', 
      icon: 'layers', 
      count: `${classesCount} lớp học`, 
      screen: 'Classes', 
      color: '#E7FAF0', 
      iconColor: '#34C759' 
    },
    { 
      id: '3', 
      title: 'Học Sinh', 
    icon: 'people', 
    count: `${studentCount} học sinh`, 
    screen: 'Students', 
    color: '#EAEAFF', 
    iconColor: '#6C63FF' 
    },
    { 
      id: '4', 
      title: 'Môn Học', 
      icon: 'book',
      count: `${subjectsCount} môn học`, 
      screen: 'Subjects', 
      color: '#E7F5FE', 
      iconColor: '#007AFF' 
    }
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTextContainer}>
          <Text style={styles.greeting}>Xin chào 👋</Text>
          <Text style={styles.name}>Quản trị viên</Text>
        </View>
      </View>

      <Text style={styles.insightsTitle}>Quản lý trường học</Text>
      
      <View style={styles.cardContainer}>
        {features.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.card, { backgroundColor: item.color }]}
            onPress={() => navigation.navigate(item.screen)}
          >
            <Ionicons name={item.icon} size={40} color={item.iconColor} />
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardCount}>{item.count}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  headerTextContainer: {
    flexDirection: 'column',
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 18,
    color: '#666',
  },
  insightsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  cardContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    alignItems: 'center',
    justifyContent: 'center',
    aspectRatio: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
    textAlign: 'center',
  },
  cardCount: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
});

export default HomeScreen; 