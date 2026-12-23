import React, { useState, useEffect } from "react";
import {
  ScrollView,
  Alert,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { STUDENTS_API_URL as API_URL } from './config';


export default function StudentsScreen() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [address, setAddress] = useState("");
  const [className, setClassName] = useState("");
  const [classes, setClasses] = useState([]);
  const [showClassDropdown, setShowClassDropdown] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showOptions, setShowOptions] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { height } = Dimensions.get("window");

  // Validate form
  const validateForm = () => {
    if (!name.trim()) return "Tên không được để trống";
    if (!phone.match(/^\d{10,11}$/)) return "Số điện thoại phải có 10-11 chữ số";
    if (!["Nam", "Nữ"].includes(gender)) return "Giới tính phải là Nam hoặc Nữ";
    if (!address.trim()) return "Địa chỉ không được để trống";
    if (!className) return "Vui lòng chọn lớp học";
    return null;
  };

  // Lấy danh sách học sinh và lớp học
  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/students`);
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error("Error fetching students:", error);
      Alert.alert("Lỗi", "Không thể kết nối với máy chủ");
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await fetch(`${API_URL}/classes`);
      const data = await response.json();
      setClasses(data);
    } catch (error) {
      console.error("Error fetching classes:", error);
      Alert.alert("Lỗi", "Không thể lấy danh sách lớp học");
    }
  };

  const searchStudents = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/students/search?name=${searchTerm}`);
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error("Error searching students:", error);
      Alert.alert("Lỗi", "Không thể tìm kiếm học sinh");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectStudent = (student) => {
    setSelectedStudent(student);
    setEditId(student.id);
    setName(student.name);
    setPhone(student.phone);
    setGender(student.gender);
    setAddress(student.address);
    setClassName(student.className);
    setShowAddForm(true);
    setShowOptions(false);
  };

  const handleDeleteStudent = async () => {
    if (!editId) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/students/${editId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setStudents(students.filter((student) => student.id !== editId));
        resetForm();
        Alert.alert("Thành công", "Đã xóa học sinh");
      } else {
        const error = await response.json();
        Alert.alert("Lỗi", error.error || "Không thể xóa học sinh");
      }
    } catch (error) {
      console.error("Error deleting student:", error);
      Alert.alert("Lỗi", "Không thể kết nối với máy chủ");
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  const addOrUpdateStudent = async () => {
    const validationError = validateForm();
    if (validationError) {
      Alert.alert("Lỗi", validationError);
      return;
    }

    setLoading(true);
    try {
      let response;
      if (editId !== null) {
        response = await fetch(`${API_URL}/students/${editId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, phone, gender, address, className }),
        });
      } else {
        response = await fetch(`${API_URL}/students`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, phone, gender, address, className }),
        });
      }

      if (response.ok) {
        const data = await response.json();
        if (editId !== null) {
          setStudents(
            students.map((student) => (student.id === editId ? data : student))
          );
          Alert.alert("Thành công", `Đã cập nhật thông tin học sinh: ${data.name}`);
        } else {
          setStudents([...students, data]);
          Alert.alert("Thành công", `Đã thêm học sinh mới: ${data.name}`);
        }
        resetForm();
      } else {
        const error = await response.json();
        Alert.alert("Lỗi", error.error || "Không thể lưu thông tin học sinh");
      }
    } catch (error) {
      console.error("Error saving student:", error);
      Alert.alert("Lỗi", "Không thể kết nối với máy chủ");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditId(null);
    setName("");
    setPhone("");
    setGender("");
    setAddress("");
    setClassName("");
    setShowAddForm(false);
    setSelectedStudent(null);
    setShowClassDropdown(false);
  };

  const importExcel = async () => {
    Alert.alert("Thông báo", "Chức năng nhập Excel đang được phát triển");
  };

  const renderTable = () => (
    <FlatList
      data={students}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item, index }) => (
        <TouchableOpacity onPress={() => handleSelectStudent(item)}>
          <View style={styles.row}>
            <Text style={[styles.cell, styles.borderRight, { minWidth: 80 }]}>
              {index + 1}
            </Text>
            <Text style={[styles.cell, styles.borderRight, { minWidth: 150 }]}>
              {item.name}
            </Text>
            <Text style={[styles.cell, styles.borderRight, { minWidth: 120 }]}>
              {item.phone}
            </Text>
            <Text style={[styles.cell, styles.borderRight, { minWidth: 100 }]}>
              {item.gender}
            </Text>
            <Text style={[styles.cell, styles.borderRight, { minWidth: 200 }]}>
              {item.address}
            </Text>
            <Text style={[styles.cell, { minWidth: 150 }]}>{item.className}</Text>
          </View>
        </TouchableOpacity>
      )}
      ListHeaderComponent={() => (
        <View style={styles.headerRow}>
          <Text style={[styles.headerText, styles.borderRight, { minWidth: 80 }]}>
            STT
          </Text>
          <Text style={[styles.headerText, styles.borderRight, { minWidth: 150 }]}>
            Tên
          </Text>
          <Text style={[styles.headerText, styles.borderRight, { minWidth: 120 }]}>
            SĐT
          </Text>
          <Text style={[styles.headerText, styles.borderRight, { minWidth: 100 }]}>
            Giới tính
          </Text>
          <Text style={[styles.headerText, styles.borderRight, { minWidth: 200 }]}>
            Địa chỉ
          </Text>
          <Text style={[styles.headerText, { minWidth: 150 }]}>Lớp</Text>
        </View>
      )}
      ListEmptyComponent={() => (
        <Text style={styles.emptyText}>Không có học sinh</Text>
      )}
    />
  );

  const renderClassDropdown = () => (
    <View style={styles.dropdownContainer}>
      <FlatList
        data={classes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setClassName(item.name);
              setShowClassDropdown(false);
            }}
          >
            <Text style={styles.dropdownItemText}>{item.name}</Text>
          </TouchableOpacity>
        )}
        style={styles.dropdownList}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Danh sách học sinh</Text>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007bff" />
        </View>
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          setShowOptions(!showOptions);
          setShowAddForm(false);
          setShowSearch(false);
        }}
      >
        <Icon name="add" size={24} color="white" />
      </TouchableOpacity>

      {showOptions && (
        <View style={styles.optionContainer}>
          <TouchableOpacity
            onPress={() => {
              setShowAddForm(true);
              setShowSearch(false);
              setShowOptions(false);
              setEditId(null);
              setName("");
              setPhone("");
              setGender("");
              setAddress("");
              setClassName("");
              setSelectedStudent(null);
            }}
          >
            <Text style={styles.optionText}>➕ Thêm học sinh</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setShowSearch(!showSearch);
              setShowAddForm(false);
              setShowOptions(false);
            }}
          >
            <Text style={styles.optionText}>🔍 Tìm kiếm</Text>
          </TouchableOpacity>
        </View>
      )}

      {showSearch && (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Nhập tên học sinh..."
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
          <TouchableOpacity style={styles.searchButton} onPress={searchStudents}>
            <Text style={styles.searchButtonText}>Tìm</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetButton} onPress={fetchStudents}>
            <Text style={styles.resetButtonText}>Tất cả</Text>
          </TouchableOpacity>
        </View>
      )}

      {showAddForm && (
        <View style={styles.inputContainer}>
          <Text style={styles.formTitle}>
            {editId ? `Chỉnh sửa: ${selectedStudent?.name}` : "Thêm học sinh mới"}
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Tên"
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="SĐT (10-11 số)"
            keyboardType="numeric"
            value={phone}
            onChangeText={setPhone}
          />
          <TextInput
            style={styles.input}
            placeholder="Giới tính (Nam/Nữ)"
            value={gender}
            onChangeText={setGender}
          />
          <TextInput
            style={styles.input}
            placeholder="Địa chỉ"
            value={address}
            onChangeText={setAddress}
          />
          <TouchableOpacity
            style={styles.combobox}
            onPress={() => setShowClassDropdown(!showClassDropdown)}
          >
            <Text style={className ? styles.comboboxText : styles.comboboxPlaceholder}>
              {className || "Chọn lớp học"}
            </Text>
            <Icon
              name={showClassDropdown ? "arrow-drop-up" : "arrow-drop-down"}
              size={24}
              color="#333"
            />
          </TouchableOpacity>
          {showClassDropdown && renderClassDropdown()}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.saveButton} onPress={addOrUpdateStudent}>
              <Text style={styles.saveButtonText}>Lưu</Text>
            </TouchableOpacity>
            {editId && (
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => setShowDeleteConfirm(true)}
              >
                <Text style={styles.deleteButtonText}>Xóa</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.clearButton} onPress={resetForm}>
              <Text style={styles.clearButtonText}>
                {editId ? "Hủy chỉnh sửa" : "Xóa form"}
              </Text>
            </TouchableOpacity>
            {!editId && (
              <TouchableOpacity style={styles.importButton} onPress={importExcel}>
                <Text style={styles.importButtonText}>Nhập Excel</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      <ScrollView horizontal={true} style={{ maxHeight: height * 0.5 }}>
        {renderTable()}
      </ScrollView>

      {showDeleteConfirm && (
        <View style={styles.confirmDialogContainer}>
          <View style={styles.confirmDialog}>
            <Text style={styles.confirmTitle}>Xác nhận xóa</Text>
            <Text style={styles.confirmText}>
              Bạn có chắc chắn muốn xóa học sinh: {selectedStudent?.name}?
            </Text>
            <View style={styles.confirmButtonRow}>
              <TouchableOpacity
                style={styles.confirmDeleteButton}
                onPress={handleDeleteStudent}
              >
                <Text style={styles.confirmDeleteText}>Xóa</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelDeleteButton}
                onPress={() => setShowDeleteConfirm(false)}
              >
                <Text style={styles.cancelDeleteText}>Hủy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  loadingContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    zIndex: 1000,
  },
  headerRow: {
    flexDirection: "row",
    backgroundColor: "#ddd",
    padding: 10,
    borderBottomWidth: 2,
    borderColor: "#bbb",
  },
  headerText: {
    flex: 1,
    fontWeight: "bold",
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  cell: {
    flex: 1,
    textAlign: "center",
  },
  borderRight: {
    borderRightWidth: 1,
    borderColor: "#bbb",
  },
  button: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#007bff",
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 5,
    zIndex: 5,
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
  searchContainer: {
    flexDirection: "row",
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    height: 40,
    borderColor: "#bbb",
    borderWidth: 1,
    borderRadius: 5,
    paddingLeft: 10,
    marginRight: 10,
  },
  searchButton: {
    backgroundColor: "#4CAF50",
    padding: 10,
    borderRadius: 5,
    justifyContent: "center",
  },
  searchButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  resetButton: {
    backgroundColor: "#607D8B",
    padding: 10,
    borderRadius: 5,
    marginLeft: 5,
    justifyContent: "center",
  },
  resetButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  inputContainer: {
    padding: 10,
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  input: {
    height: 40,
    borderColor: "#bbb",
    borderWidth: 1,
    borderRadius: 5,
    paddingLeft: 10,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  combobox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 40,
    borderColor: "#bbb",
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  comboboxText: {
    fontSize: 16,
    color: "#333",
  },
  comboboxPlaceholder: {
    fontSize: 16,
    color: "#999",
  },
  dropdownContainer: {
    position: "absolute",
    top: 230,
    left: 10,
    right: 10,
    backgroundColor: "#fff",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#bbb",
    maxHeight: 150,
    zIndex: 1000,
  },
  dropdownList: {
    maxHeight: 150,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  dropdownItemText: {
    fontSize: 16,
    color: "#333",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  saveButton: {
    flex: 1,
    backgroundColor: "#4CAF50",
    padding: 10,
    borderRadius: 5,
    marginRight: 5,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  deleteButton: {
    flex: 1,
    backgroundColor: "#f44336",
    padding: 10,
    borderRadius: 5,
    marginRight: 5,
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  importButton: {
    flex: 1,
    backgroundColor: "#9C27B0",
    padding: 10,
    borderRadius: 5,
    marginRight: 5,
    alignItems: "center",
  },
  importButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  clearButton: {
    flex: 1,
    backgroundColor: "#FF9800",
    padding: 10,
    borderRadius: 5,
    marginRight: 5,
    alignItems: "center",
  },
  clearButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  confirmDialogContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  confirmDialog: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  confirmText: {
    fontSize: 16,
    marginBottom: 20,
  },
  confirmButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  confirmDeleteButton: {
    backgroundColor: "#f44336",
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  confirmDeleteText: {
    color: "white",
    fontWeight: "bold",
  },
  cancelDeleteButton: {
    backgroundColor: "#9e9e9e",
    padding: 10,
    borderRadius: 5,
  },
  cancelDeleteText: {
    color: "white",
    fontWeight: "bold",
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    padding: 20,
  },
});