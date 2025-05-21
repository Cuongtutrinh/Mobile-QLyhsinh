import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions, TextInput } from 'react-native';
import React, { useState } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/FontAwesome';

import { scheduleData, classes, subjects } from './data';

const { width } = Dimensions.get('window');
const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const periods = ['Sáng', 'Chiều'];

const ScheduleScreen = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [selectedClass, setSelectedClass] = useState(classes[0].id);
  const [showOptions, setShowOptions] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  // 👇 Thêm state cho form thêm giáo viên
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');
  const [address, setAddress] = useState('');

  // Placeholder function cho các hành động
  const addOrUpdateTeacher = () => {
    console.log('Lưu giáo viên:', { name, phone, gender, address });
    // Reset form sau khi lưu
    setName('');
    setPhone('');
    setGender('');
    setAddress('');
    setShowAddForm(false);
  };

  const importExcel = () => {
    console.log('Nhập giáo viên từ Excel');
  };

  const selectedDayIndex = (selectedDate.getDay() + 6) % 7;
  const selectedDay = days[selectedDayIndex];

  const changeWeek = (direction) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + direction * 7);
    setSelectedDate(newDate);
  };

  const getFilteredSchedule = (day) => {
    if (!scheduleData[day]) return [];
    return scheduleData[day].filter(item => item.classId === selectedClass);
  };

  const getDateForDay = (dayIndex) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() - selectedDayIndex + dayIndex);
    return date;
  };


  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>LỊCH HỌC</Text>
      </View>
      
       {/* <TouchableOpacity style={styles.button} onPress={() => setShowOptions(!showOptions)}>
          <Icon name="add" size={24} color="black" />
        </TouchableOpacity> */}
       {showOptions && (
          <View style={styles.optionContainer}>
            <TouchableOpacity onPress={() => { setShowAddForm(!showAddForm); setShowSearch(false); }}>
              <Text style={styles.optionText}>➕ Thêm lịch học </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setShowSearch(!showSearch); setShowAddForm(false); }}>
              <Text style={styles.optionText}>🔍 Tìm kiếm</Text>
            </TouchableOpacity>
          </View>
        )}
      
        {/* Ô nhập tìm kiếm */}
        {showSearch && (
          <TextInput
            style={styles.searchInput}
            placeholder="Nhập tên giao vien..."
            onChangeText={(text) => console.log("Tìm:", text)}
          />
        )}
      
        {/* Form nhập học sinh mới */}
        {showAddForm && (
          <View style={styles.inputContainer}>
            <TextInput style={styles.input} placeholder="Môn" value={name} onChangeText={setName} />
              <TextInput style={styles.input} placeholder="Tiết" keyboardType="numeric" value={phone} onChangeText={setPhone} />
              <TextInput style={styles.input} placeholder="Thời gian" value={gender} onChangeText={setGender} />
              <TextInput style={styles.input} placeholder="Phòng" value={address} onChangeText={setAddress} />
                <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.saveButton} onPress={addOrUpdateTeacher}>
              <Text style={styles.saveButtonText}>Lưu</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.importButton} onPress={importExcel}>
                    <Text style={styles.importButtonText}>Nhập Excel</Text>
                  </TouchableOpacity>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => setShowAddForm(false)}>
                          <Text style={styles.cancelButtonText}>Hủy</Text>
                        </TouchableOpacity>
                        </View>
          </View>
        )}
      {/* Thanh chọn lớp */}
      <ScrollView 
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.classScrollContainer}
      >
        {classes.map((cls) => (
          <TouchableOpacity
            key={cls.id}
            style={[
              styles.classButton,
              selectedClass === cls.id && styles.selectedClassButton
            ]}
            onPress={() => setSelectedClass(cls.id)}
          >
            <Text style={[
              styles.classButtonText,
              selectedClass === cls.id && styles.selectedClassButtonText
            ]}>
              {cls.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
<View style={{flex:21}}>
      {/* Date Picker và điều hướng */}
      <View style={styles.dateNavigationContainer}>
        <TouchableOpacity 
          style={styles.dateButton}
          onPress={() => setShowPicker(true)}
        >
          <Icon name="calendar" size={16} color="#fff" />
          <Text style={styles.dateText}>
            {selectedDate.toLocaleDateString('vi-VN')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.todayButton}
          onPress={() => setSelectedDate(new Date())}
        >
          <Text style={styles.todayText}>HÔM NAY</Text>
        </TouchableOpacity>

        <View style={styles.weekNavigation}>
          <TouchableOpacity 
            style={styles.navButton} 
            onPress={() => changeWeek(-1)}
          >
            <Text style={styles.navText}>{"<"}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.navButton} 
            onPress={() => changeWeek(1)}
          >
            <Text style={styles.navText}>{">"}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showPicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShowPicker(false);
            if (date) setSelectedDate(date);
          }}
        />
      )}

      {/* Bảng lịch học */}
      <View style={styles.scheduleContainer}>
      <ScrollView horizontal>
        <View>
          {/* Header bảng */}
          <View style={styles.tableHeader}>
            <View style={styles.headerFirstColumn}>
              <Text style={styles.headerText}>BUỔI</Text>
            </View>
            {days.map((day, index) => {
              const date = getDateForDay(index);
              return (
                <View key={index} style={styles.headerColumn}>
                  <Text style={styles.headerText}>{day}</Text>
                  <Text style={styles.dateText}>
                    {date.getDate()}/{date.getMonth() + 1}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Nội dung bảng - ĐÃ CHỈNH SỬA */}
          <View>
            {periods.map((period, pIndex) => (
              <View key={pIndex}>
                <View style={styles.tableRow}>
                  <View style={styles.periodCell}>
                  <Text style={styles.periodHeaderText}>
                    {period.toUpperCase()}
                  </Text>
                  </View>
                  
                  {days.map((day, dIndex) => {
                    const filteredSchedule = getFilteredSchedule(day)
                      .filter(item => {
                        // Lọc theo buổi sáng/chiều dựa trên giờ
                        const hour = parseInt(item.time.split(':')[0]);
                        return period === 'Sáng' ? hour < 12 : hour >= 12;
                      });

                    return (
                      <View key={dIndex} style={styles.scheduleCell}>
                        {filteredSchedule.length > 0 ? (
                          filteredSchedule.map((item, index) => (
                            <View key={index} style={styles.lessonItem}>
                              <Text style={styles.subjectText}>
                                {subjects.find(s => s.id === item.subjectId)?.name || item.subjectId}
                              </Text>
                              <Text style={styles.detailText}>{item.period}</Text>
                              <Text style={styles.detailText}>{item.time}</Text>
                              <Text style={styles.detailText}>{item.room}</Text>
                            </View>
                          ))
                        ) : (
                          <Text style={styles.noScheduleText}>-</Text>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      </View>
      </View>
      {!showAddForm && (
  <TouchableOpacity
    style={styles.floatingButton}
    onPress={() => setShowAddForm(true)}
  >
    <Icon name="plus" size={24} color="black" />
  </TouchableOpacity>
)}

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 10,
    marginTop: 30,
  },
  header: {
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  classScrollContainer: {
    paddingVertical: 8,
    paddingHorizontal: 5,
  },
  classButton: {
    backgroundColor: "#B3E5FC",
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 5,
    borderRadius: 5,
    height: 40,
    justifyContent: 'center'
  },
  selectedClassButton: {
    backgroundColor: "#0277BD",
  },
  classButtonText: {
    color: "black",
  },
  selectedClassButtonText: {
    color: "white",
  },
  dateNavigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3498db',
    padding: 10,
    borderRadius: 5,
    flex: 2,
    marginRight: 10,
  },
  dateText: {
    color: '#fff',
    marginLeft: 5,
    fontWeight: 'bold',
  },
  todayButton: {
    backgroundColor: '#2ecc71',
    padding: 10,
    borderRadius: 5,
    justifyContent: 'center',
    flex: 1,
    marginRight: 10,
  },
  todayText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  weekNavigation: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
  },
  navButton: {
    backgroundColor: '#3498db',
    padding: 10,
    borderRadius: 5,
    flex: 1,
    marginHorizontal: 2,
    alignItems: 'center',
  },
  navText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  scheduleContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#2980b9',
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  headerFirstColumn: {
    width: 80,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#ddd',
  },
  headerColumn: {
    width: width * 0.35,
    padding: 10,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#ddd',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    minHeight: 120,
  },
  periodCell: {
    width: 80,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRightWidth: 1,
    borderRightColor: '#ddd',
  },
  periodText: {
    fontWeight: 'bold',
    color: '#333',
  },
  scheduleCell: {
    width: width * 0.35,
    padding: 5,
    borderRightWidth: 1,
    borderRightColor: '#ddd',
    backgroundColor: '#f9f9f9',
  },
  lessonItem: {
    marginBottom: 5,
    padding: 5,
    backgroundColor: '#fff',
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#eee',
  },
  subjectText: {
    fontWeight: 'bold',
    fontSize: 12,
    color: '#2c3e50',
  },
  detailText: {
    fontSize: 10,
    color: '#7f8c8d',
  },
  noScheduleText: {
    color: '#95a5a6',
    textAlign: 'center',
    padding: 10,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#007bff',
    borderRadius: 30,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  
  optionContainer: {
    position: "absolute",
    bottom: 80,
    right: 20,
    backgroundColor: "white",
    padding: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 5,
    zIndex: 10,
  },
  optionText: {
    fontSize: 16,
    paddingVertical: 5,
    color: "#333",
  },
  searchInput: {
    height: 40,
    borderColor: "#bbb",
    borderWidth: 1,
    borderRadius: 5,
    paddingLeft: 10,
    marginBottom: 10,
    marginTop: 10,
  },
 inputContainer: {
        padding: 6,
        backgroundColor: "#f9f9f9",
        borderRadius: 10,
        marginVertical: 10,
    },
    input: {
        height: 40,
        borderColor: "#bbb",
        borderWidth: 1,
        borderRadius: 5,
        paddingLeft: 10,
        marginBottom: 10,
    },
    buttonRow: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    saveButton: {
      backgroundColor: "#4CAF50",
      padding: 10,
      borderRadius: 5,
    },
    saveButtonText: {
      color: "#fff",
      fontWeight: "bold",
    },
    cancelButton: {
      backgroundColor: "#f44336",
      padding: 10,
      borderRadius: 5,
    },
    cancelButtonText: {
      color: "#fff",
      fontWeight: "bold",
    },
});

export default ScheduleScreen;