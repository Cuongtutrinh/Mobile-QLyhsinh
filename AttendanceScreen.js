import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { classes, students } from "./data";
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native'; 

export default function AttendanceScreen() {
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [attendanceStatus, setAttendanceStatus] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const navigation = useNavigation();

  // Format date as "dd-mm-yyyy" for storage
  const formatStorageDate = (date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Format date as "dd/mm/yyyy" for display
  const formatDisplayDate = (date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Load existing attendance data
  useEffect(() => {
    const loadAttendanceData = async () => {
      if (!selectedClass) return;
      
      try {
        const storageDate = formatStorageDate(selectedDate);
        const key = `attendance_${selectedClass}_${storageDate}`;
        const savedData = await AsyncStorage.getItem(key);
        
        if (savedData) {
          const parsedData = JSON.parse(savedData);
          const statusMap = {};
          
          parsedData.records.forEach(record => {
            statusMap[record.studentId] = record.status;
          });
          
          setAttendanceStatus(statusMap);
        } else {
          // Initialize with all present if no data exists
          const initialStatus = {};
          students
            .filter(student => student.classId === selectedClass)
            .forEach(student => {
              initialStatus[student.id] = { P: true, L: false, A: false };
            });
          setAttendanceStatus(initialStatus);
        }
      } catch (error) {
        console.error('Error loading attendance:', error);
      }
    };
    
    loadAttendanceData();
  }, [selectedClass, selectedDate]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceStatus(prev => {
      const newStatus = { ...prev };
      newStatus[studentId] = {
        P: status === 'P',
        L: status === 'L',
        A: status === 'A'
      };
      return newStatus;
    });
  };

  const handleSubmit = async () => {
    if (!selectedClass) {
      Alert.alert("Lỗi", "Vui lòng chọn lớp học");
      return;
    }
  
    const storageDate = formatStorageDate(selectedDate); // dd-mm-yyyy
    const key = `attendance_${selectedClass}_${storageDate}`;
    
    try {
      const attendanceData = {
        date: formatDisplayDate(selectedDate), // dd/mm/yyyy
        classId: selectedClass,
        className: classes.find(c => c.id === selectedClass)?.name || '',
        records: students
          .filter(student => student.classId === selectedClass)
          .map(student => ({
            studentId: student.id,
            studentName: student.name,
            status: attendanceStatus[student.id] || { P: true, L: false, A: false }
          }))
      };
  
      await AsyncStorage.setItem(key, JSON.stringify(attendanceData));
      Alert.alert("Thành công", "Đã lưu điểm danh thành công!");
      
      // Cách 1: Quay lại màn hình trước (nếu đang ở màn hình tạo điểm danh)
      navigation.goBack();
      
      // Hoặc Cách 2: Reload tại chỗ nếu muốn tiếp tục điểm danh
      // setRefreshKey(Date.now()); // Thêm state const [refreshKey, setRefreshKey] = useState(0);
      
    } catch (error) {
      console.error('Lỗi khi lưu dữ liệu:', error);
      Alert.alert("Lỗi", "Có lỗi xảy ra khi lưu dữ liệu");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>ĐIỂM DANH ĐẦU GIỜ</Text>

      {/* Class selection */}
      <ScrollView horizontal style={styles.classScroll}>
        {classes.map(cls => (
          <TouchableOpacity
            key={cls.id}
            style={[
              styles.classButton,
              selectedClass === cls.id && styles.selectedClassButton
            ]}
            onPress={() => setSelectedClass(cls.id)}
          >
            <Text style={styles.classButtonText}>{cls.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Date selection */}
      <TouchableOpacity 
        style={styles.dateButton}
        onPress={() => setShowDatePicker(true)}
      >
        <Text style={styles.dateText}>{formatDisplayDate(selectedDate)}</Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShowDatePicker(false);
            if (date) setSelectedDate(date);
          }}
        />
      )}

      {/* Attendance list */}
      <ScrollView style={styles.studentList}>
        {students
          .filter(student => student.classId === selectedClass)
          .map((student, index) => (
            <View key={student.id} style={styles.studentRow}>
              <Text style={styles.studentInfo}>
                {index + 1}. {student.name}
              </Text>
              <View style={styles.statusButtons}>
                {['P', 'L', 'A'].map(status => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusButton,
                      attendanceStatus[student.id]?.[status] && styles[`${status}Active`]
                    ]}
                    onPress={() => handleStatusChange(student.id, status)}
                  >
                    <Text style={styles.statusText}>{status}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
      </ScrollView>

      {/* Submit button */}
      <TouchableOpacity 
        style={styles.submitButton}
        onPress={handleSubmit}
      >
        <Text style={styles.submitText}>LƯU ĐIỂM DANH</Text>
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
    marginTop: 30,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: '#3F51B5'
  },
  classScroll: {
    marginBottom: 16,
    maxHeight: 60
  },
  classButton: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    marginRight: 8,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BBDEFB'
  },
  selectedClassButton: {
    backgroundColor: '#1E88E5',
    borderColor: '#0D47A1'
  },
  classButtonText: {
    color: '#0D47A1',
    fontWeight: '500'
  },
  selectedClassButtonText: {
    color: 'white'
  },
  dateButton: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BBDEFB'
  },
  dateText: {
    color: '#1E88E5',
    fontWeight: 'bold'
  },
  studentList: {
    flex: 1,
    marginBottom: 16
  },
  studentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 8,
    elevation: 2
  },
  studentInfo: {
    flex: 1,
    fontSize: 16
  },
  statusButtons: {
    flexDirection: 'row'
  },
  statusButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    backgroundColor: '#E0E0E0'
  },
  statusText: {
    fontWeight: 'bold',
    color: '#333'
  },
  PActive: {
    backgroundColor: '#4CAF50'
  },
  LActive: {
    backgroundColor: '#FFC107'
  },
  AActive: {
    backgroundColor: '#F44336'
  },
  submitButton: {
    backgroundColor: '#3F51B5',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 2
  },
  submitText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  }
});