import React, { useState } from 'react';
import { 
  View, Text, FlatList, StyleSheet, TouchableOpacity, 
  TextInput, Alert, ScrollView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { teachers, subjects } from './data';

const SubjectDetailScreen = ({ route, navigation }) => {
  const { subject } = route.params;
  const [showOptions, setShowOptions] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTeacher, setNewTeacher] = useState({
    name: '',
    phone: '',
    subjectId: subject.id
  });

  // Lọc giáo viên dạy môn học này
  const filteredTeachers = teachers.filter(teacher => 
    teacher.subjectIds.includes(subject.id)
  );

  // Tìm kiếm giáo viên
  const searchedTeachers = filteredTeachers.filter(teacher =>
    teacher.name.toLowerCase().includes(searchText.toLowerCase())
  );

  // Thêm giáo viên mới
  const handleAddTeacher = () => {
    if (!newTeacher.name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên giáo viên');
      return;
    }

    const newTeacherObj = {
      id: `t${teachers.length + 1}`,
      name: newTeacher.name.trim(),
      phone: newTeacher.phone.trim(),
      subjectIds: [subject.id]
    };

    teachers.push(newTeacherObj);
    setNewTeacher({ name: '', phone: '', subjectId: subject.id });
    setShowAddForm(false);
    Alert.alert('Thành công', 'Đã thêm giáo viên mới');
  };

  // Xóa giáo viên
  const handleDeleteTeacher = (id) => {
    Alert.alert(
      'Xác nhận',
      'Bạn có chắc muốn xóa giáo viên này?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa', 
          onPress: () => {
            const index = teachers.findIndex(t => t.id === id);
            if (index !== -1) {
              teachers.splice(index, 1);
              // Cần force update lại UI ở đây
              navigation.replace('SubjectDetail', { subject });
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
    {/* Header */}
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="black" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{subject.name}</Text>
      <View style={{ width: 24 }}></View>
    </View>
{/* Search Bar */}
    {showSearch && (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm giáo viên..."
            value={searchText}
            onChangeText={setSearchText}
          />
          <TouchableOpacity onPress={() => setShowSearch(false)}>
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>
      )}

      {/* Add Teacher Form */}
      {showAddForm && (
        <View style={styles.formContainer}>
          <TextInput
            style={styles.input}
            placeholder="Tên giáo viên"
            value={newTeacher.name}
            onChangeText={(text) => setNewTeacher({...newTeacher, name: text})}
          />
          <TextInput
            style={styles.input}
            placeholder="Số điện thoại"
            value={newTeacher.phone}
            onChangeText={(text) => setNewTeacher({...newTeacher, phone: text})}
            keyboardType="phone-pad"
          />
          <View style={styles.buttonGroup}>
            <TouchableOpacity 
              style={[styles.button, styles.saveButton]}
              onPress={handleAddTeacher}
            >
              <Text style={styles.buttonText}>Thêm</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.button, styles.cancelButton]}
              onPress={() => setShowAddForm(false)}
            >
              <Text style={styles.buttonText}>Hủy</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Teachers List */}
       {/* Teachers List phần đã sửa hoàn chỉnh */}
      <ScrollView style={styles.listContainer}>
        {searchedTeachers.length > 0 ? (
          searchedTeachers.map((teacher, index) => (
            <View key={teacher.id} style={styles.teacherItem}>
              <View style={styles.teacherInfo}>
                <Text style={styles.teacherName}>{index + 1}. {teacher.name}</Text>
                <Text style={styles.teacherPhone}>{teacher.phone}</Text>
              </View>
              <View style={styles.teacherActions}>
                <TouchableOpacity
                  onPress={() => console.log('Xem chi tiết giáo viên')}
                  style={styles.actionButton}
                >
                  <Ionicons name="information-circle" size={24} color="#3498db" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteTeacher(teacher.id)}
                  style={styles.actionButton}
                >
                  <Ionicons name="trash" size={24} color="#e74c3c" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {searchText ? 'Không tìm thấy giáo viên' : 'Chưa có giáo viên nào'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setShowOptions(!showOptions)}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Options Menu */}
      {showOptions && (
        <View style={styles.optionsMenu}>
          <TouchableOpacity 
            style={styles.optionItem}
            onPress={() => {
              setShowAddForm(true);
              setShowOptions(false);
              setShowSearch(false);
            }}
          >
            <Ionicons name="person-add" size={20} color="#4CAF50" />
            <Text style={styles.optionText}>Thêm giáo viên</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.optionItem}
            onPress={() => {
              setShowSearch(true);
              setShowOptions(false);
              setShowAddForm(false);
            }}
          >
            <Ionicons name="search" size={20} color="#2196F3" />
            <Text style={styles.optionText}>Tìm kiếm</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    padding: 8,
  },
  formContainer: {
    padding: 15,
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 8,
    elevation: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 10,
    marginBottom: 10,
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    padding: 10,
    borderRadius: 4,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  cancelButton: {
    backgroundColor: '#f44336',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 10,
  },
  teacherItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    marginBottom: 10,
    borderRadius: 8,
    elevation: 1,
  },
  teacherInfo: {
    flex: 1,
  },
  teacherName: {
    fontSize: 16,
    fontWeight: '500',
  },
  teacherPhone: {
    color: '#666',
    marginTop: 5,
  },
  teacherActions: {
    flexDirection: 'row',
  },
  actionButton: {
    marginLeft: 15,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#666',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#007bff',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  optionsMenu: {
    position: 'absolute',
    right: 20,
    bottom: 80,
    backgroundColor: '#fff',
    borderRadius: 8,
    elevation: 4,
    padding: 10,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  optionText: {
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});

export default SubjectDetailScreen;