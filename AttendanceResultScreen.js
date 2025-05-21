import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { classes, students } from "./data";
import { useRoute } from '@react-navigation/native';

const days = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];

export default function AttendanceDetailScreen() {
  const [selectedClass, setSelectedClass] = useState(classes[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState({});
  const [stats, setStats] = useState({ present: 0, late: 0, absent: 0, total: 0 });
  const route = useRoute();

  // Format date for storage key
  const formatStorageDate = (date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Format date for display
  const formatDisplayDate = (date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Load attendance data
  useEffect(() => {
    const loadData = async () => {
      if (!selectedClass) return;
  
      try {
        const allKeys = await AsyncStorage.getAllKeys();
        const classKeys = allKeys.filter(key => {
          // Sửa lại cách lọc key cho chính xác
          const keyParts = key.split('_');
          return keyParts[0] === 'attendance' && 
                 keyParts[1] === selectedClass;
        });
  
        let newData = {};
        let newStats = { present: 0, late: 0, absent: 0, total: 0 };
  
        for (const key of classKeys) {
          const value = await AsyncStorage.getItem(key);
          if (value) {
            const parsedData = JSON.parse(value);
            newData[parsedData.date] = parsedData.records;
  
            // Chỉ tính toán cho ngày hiện tại
            if (parsedData.date === formatDisplayDate(selectedDate)) {
              parsedData.records.forEach(record => {
                newStats.total++;
                if (record.status.P) newStats.present++;
                else if (record.status.L) newStats.late++;
                else newStats.absent++;
              });
            }
          }
        }
  
        setAttendanceData(newData);
        setStats(newStats);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
  
    loadData();
  }, [selectedClass, selectedDate, route.params?.refresh]); // Thêm refresh vào dependencies

  // Get week dates
  const getWeekDates = () => {
    const startDate = new Date(selectedDate);
    startDate.setDate(selectedDate.getDate() - selectedDate.getDay() + 1);
    
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(startDate);
      day.setDate(startDate.getDate() + i);
      return day;
    });
  };

  const weekDates = getWeekDates();

  // Render status box
  const renderStatusBox = (status) => {
    if (!status) return null;
    
    const statusType = status.P ? 'P' : status.L ? 'L' : 'A';
    const colors = {
      'P': '#4CAF50',
      'L': '#FFC107',
      'A': '#F44336'
    };

    return (
      <View style={[styles.statusBox, { backgroundColor: colors[statusType] }]}>
        <Text style={styles.statusText}>{statusType}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CHI TIẾT ĐIỂM DANH</Text>
      <View style={styles.currentDateContainer}>
      <Text style={styles.currentDateText}>
        Ngày: {formatDisplayDate(selectedDate)}
      </Text>
    </View>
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

      {/* Stats */}
      <View style={styles.statsContainer}>
      <View style={styles.statItem}>
        <Text style={[styles.statNumber, {color: '#4CAF50'}]}>{stats.present}</Text>
        <Text style={styles.statLabel}>Có mặt</Text>
      </View>
      <View style={styles.statItem}>
        <Text style={[styles.statNumber, {color: '#FFC107'}]}>{stats.late}</Text>
        <Text style={styles.statLabel}>Muộn</Text>
      </View>
      <View style={styles.statItem}>
        <Text style={[styles.statNumber, {color: '#F44336'}]}>{stats.absent}</Text>
        <Text style={styles.statLabel}>Vắng</Text>
      </View>
      <View style={styles.statItem}>
        <Text style={[styles.statNumber, {color: '#3F51B5'}]}>{stats.total}</Text>
        <Text style={styles.statLabel}>Tổng</Text>
      </View>
    </View>

      {/* Week navigation */}
      <View style={styles.weekNav}>
        <TouchableOpacity onPress={() => {
          const newDate = new Date(selectedDate);
          newDate.setDate(newDate.getDate() - 7);
          setSelectedDate(newDate);
        }}>
          <Text style={styles.navButton}>‹ Tuần trước</Text>
        </TouchableOpacity>
        
        <Text style={styles.weekText}>
          Tuần {formatDisplayDate(weekDates[0])} - {formatDisplayDate(weekDates[6])}
        </Text>
        
        <TouchableOpacity onPress={() => {
          const newDate = new Date(selectedDate);
          newDate.setDate(newDate.getDate() + 7);
          setSelectedDate(newDate);
        }}>
          <Text style={styles.navButton}>Tuần sau ›</Text>
        </TouchableOpacity>
      </View>

      {/* Attendance table */}
      <ScrollView horizontal style={styles.tableScroll}>
        <View>
          {/* Table header */}
          <View style={styles.tableHeader}>
            <View style={styles.cornerHeader}>
              <Text style={styles.headerText}>Học sinh</Text>
            </View>
            {weekDates.map((date, index) => {
              const displayDate = formatDisplayDate(date);
              const records = attendanceData[displayDate] || [];
              const presentCount = records.filter(r => r.status.P).length;
              const lateCount = records.filter(r => r.status.L).length;
              const absentCount = records.filter(r => r.status.A).length;
              
              return (
                <View key={index} style={styles.dayHeader}>
                  <Text style={styles.dayText}>{days[index]}</Text>
                  <Text style={styles.dateText}>
                    {date.getDate()}/{date.getMonth() + 1}
                  </Text>
                  <Text style={styles.dayStats}>
                    P:{presentCount} L:{lateCount} A:{absentCount}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Table rows */}
          {students
            .filter(student => student.classId === selectedClass)
            .map((student, index) => (
              <View key={student.id} style={styles.studentRow}>
                <View style={styles.studentCell}>
                  <Text style={styles.studentName}>
                    {index + 1}. {student.name}
                  </Text>
                </View>
                {weekDates.map((date, dIndex) => {
                  const displayDate = formatDisplayDate(date);
                  const record = attendanceData[displayDate]?.find(r => r.studentId === student.id);
                  
                  return (
                    <View key={dIndex} style={styles.attendanceCell}>
                      {record ? renderStatusBox(record.status) : <Text>-</Text>}
                    </View>
                  );
                })}
              </View>
            ))}
        </View>
      </ScrollView>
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
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 2
  },
  statItem: {
    alignItems: 'center',
    flex: 1
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold'
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4
  },
  weekNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 8
  },
  navButton: {
    padding: 8
  },
  navButtonText: {
    color: '#3F51B5',
    fontWeight: '500'
  },
  weekText: {
    fontWeight: 'bold',
    color: '#333'
  },
  tableScroll: {
    flex: 1
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#3F51B5',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8
  },
  cornerHeader: {
    width: 150,
    padding: 12,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderColor: '#3949AB'
  },
  dayHeader: {
    width: 100,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderColor: '#3949AB'
  },
  headerText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center'
  },
  dayText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14
  },
  dateText: {
    color: '#C5CAE9',
    fontSize: 12,
    marginTop: 2
  },
  dayStats: {
    color: '#C5CAE9',
    fontSize: 10,
    marginTop: 4,
    textAlign: 'center'
  },
  studentRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: 'white'
  },
  studentCell: {
    width: 150,
    padding: 12,
    borderRightWidth: 1,
    borderColor: '#E0E0E0',
    justifyContent: 'center'
  },
  studentName: {
    fontSize: 14
  },
  attendanceCell: {
    width: 100,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderColor: '#E0E0E0'
  },
  statusBox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  statusText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12
  },
  currentDateContainer: {
    backgroundColor: '#3F51B5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center'
  },
  currentDateText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  }
});