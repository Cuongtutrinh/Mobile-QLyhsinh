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

// API URL
const API_URL = "http://172.20.10.5:5002/api"; // Classes API
const TEACHER_API_URL = "http://172.20.10.5:5001/api"; // Teachers API

export default function ClassesScreen() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [name, setName] = useState("");
  const [homeroomTeacherId, setHomeroomTeacherId] = useState(null);
  const [selectedTeacherName, setSelectedTeacherName] = useState("");
  const [editId, setEditId] = useState(null);
  const [showOptions, setShowOptions] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showTeacherDropdown, setShowTeacherDropdown] = useState(false);
  const windowHeight = Dimensions.get("window").height || 600;

  // Hàm validateForm
  const validateForm = () => {
    console.log("Validating, homeroomTeacherId:", homeroomTeacherId, "Type:", typeof homeroomTeacherId);
    if (!name.trim()) return "Tên lớp không được để trống";
    if (homeroomTeacherId === null || homeroomTeacherId === undefined) return "Phải chọn giáo viên chủ nhiệm";
    return null;
  };

  // Lấy danh sách lớp học và giáo viên
  useEffect(() => {
    fetchClasses();
    fetchTeachers();
  }, []);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/classes`);
      if (!response.ok) throw new Error("Không thể lấy dữ liệu lớp học");
      const data = await response.json();
      console.log("Classes fetched:", data); // Debug dữ liệu lớp
      setClasses(data);
    } catch (error) {
      console.error("Error fetching classes:", error);
      Alert.alert("Lỗi", "Không thể kết nối với máy chủ");
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await fetch(`${TEACHER_API_URL}/teachers`);
      if (!response.ok) throw new Error("Không thể lấy dữ liệu giáo viên");
      const data = await response.json();
      console.log("Teachers fetched:", data);
      setTeachers(data);
    } catch (error) {
      console.error("Error fetching teachers:", error);
      Alert.alert("Lỗi", "Không thể lấy danh sách giáo viên");
    }
  };

  const searchClasses = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/classes/search?name=${searchTerm}`);
      if (!response.ok) throw new Error("Không thể tìm kiếm");
      const data = await response.json();
      setClasses(data);
    } catch (error) {
      console.error("Error searching classes:", error);
      Alert.alert("Lỗi", "Không thể tìm kiếm lớp học");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectClass = (classItem) => {
    setSelectedClass(classItem);
    setEditId(classItem.id);
    setName(classItem.name);
    setHomeroomTeacherId(classItem.homeroomTeacherId);
    const teacher = teachers.find((t) => t.id === classItem.homeroomTeacherId);
    setSelectedTeacherName(teacher ? teacher.name : "Chưa có GVCN");
    setShowAddForm(true);
    setShowOptions(false);
    setShowSearch(false);
    setShowTeacherDropdown(false);
    console.log("Selected class, homeroomTeacherId:", classItem.homeroomTeacherId);
  };

  const handleSelectTeacher = (teacher) => {
    if (teacher.id === null || teacher.id === undefined) {
      Alert.alert("Lỗi", "Giáo viên không có ID hợp lệ");
      return;
    }
    setHomeroomTeacherId(teacher.id);
    setSelectedTeacherName(teacher.name);
    setShowTeacherDropdown(false);
    console.log("Selected teacher, homeroomTeacherId:", teacher.id);
  };

  const addOrUpdateClass = async () => {
    console.log("Before validation, homeroomTeacherId:", homeroomTeacherId);
    const validationError = validateForm();
    if (validationError) {
      Alert.alert("Lỗi", validationError);
      return;
    }

    setLoading(true);
    try {
      let response;
      const classData = { name, homeroomTeacherId };
      console.log("Sending class data:", classData); // Debug dữ liệu gửi đi

      if (editId !== null) {
        response = await fetch(`${API_URL}/classes/${editId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(classData),
        });
      } else {
        response = await fetch(`${API_URL}/classes`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(classData),
        });
      }

      const responseData = await response.json();
      if (response.ok) {
        if (editId !== null) {
          setClasses(classes.map((cls) => (cls.id === editId ? responseData : cls)));
          Alert.alert("Thành công", `Đã cập nhật lớp: ${responseData.name}`);
        } else {
          setClasses([...classes, responseData]);
          Alert.alert("Thành công", `Đã thêm lớp mới: ${responseData.name}`);
        }
        resetForm();
      } else {
        console.error("API error response:", responseData);
        Alert.alert("Lỗi", responseData.error || "Không thể lưu thông tin lớp học");
      }
    } catch (error) {
      console.error("Error saving class:", error);
      Alert.alert("Lỗi", "Không thể kết nối với máy chủ");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClass = async () => {
    if (!editId) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/classes/${editId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setClasses(classes.filter((cls) => cls.id !== editId));
        resetForm();
        Alert.alert("Thành công", "Đã xóa lớp học");
      } else {
        const error = await response.json();
        Alert.alert("Lỗi", error.error || "Không thể xóa lớp học");
      }
    } catch (error) {
      console.error("Error deleting class:", error);
      Alert.alert("Lỗi", "Không thể kết nối với máy chủ");
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  const resetForm = () => {
    setEditId(null);
    setName("");
    setHomeroomTeacherId(null);
    setSelectedTeacherName("");
    setShowAddForm(false);
    setSelectedClass(null);
    setShowOptions(false);
    setShowTeacherDropdown(false);
  };

  const importExcel = async () => {
    Alert.alert("Thông báo", "Chức năng nhập Excel đang được phát triển");
  };

  const getTeacherName = (teacherId) => {
    const teacher = teachers.find((t) => t.id === teacherId);
    return teacher ? teacher.name : "Chưa có GVCN";
  };

  const renderTable = () => (
    <FlatList
      data={classes}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item, index }) => (
        <TouchableOpacity onPress={() => handleSelectClass(item)}>
          <View style={styles.row}>
            <Text style={[styles.cell, styles.borderRight, { minWidth: 80 }]}>
              {index + 1}
            </Text>
            <Text style={[styles.cell, styles.borderRight, { minWidth: 150 }]}>
              {item.name}
            </Text>
            <Text style={[styles.cell, { minWidth: 200 }]}>
              {getTeacherName(item.homeroomTeacherId)}
            </Text>
          </View>
        </TouchableOpacity>
      )}
      ListHeaderComponent={() => (
        <View style={styles.headerRow}>
          <Text style={[styles.headerText, styles.borderRight, { minWidth: 80 }]}>
            STT
          </Text>
          <Text style={[styles.headerText, styles.borderRight, { minWidth: 150 }]}>
            Tên lớp
          </Text>
          <Text style={[styles.headerText, { minWidth: 200 }]}>
            Giáo viên chủ nhiệm
          </Text>
        </View>
      )}
    />
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Danh sách lớp học</Text>

      {typeof loading === "boolean" && loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007bff" />
        </View>
      )}

      {/* Form thêm/sửa lớp */}
      {showAddForm && (
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>
            {editId ? `Chỉnh sửa: ${selectedClass?.name}` : "Thêm lớp học mới"}
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Tên lớp (VD: 10A, 11B, 12A)"
            value={name}
            onChangeText={setName}
          />
          <TouchableOpacity
            style={styles.combobox}
            onPress={() => setShowTeacherDropdown(!showTeacherDropdown)}
          >
            <Text style={styles.comboboxText}>
              {selectedTeacherName || "Chọn giáo viên..."}
            </Text>
            <Icon
              name={showTeacherDropdown ? "arrow-drop-up" : "arrow-drop-down"}
              size={24}
              color="#333"
            />
          </TouchableOpacity>
          {showTeacherDropdown && (
            <View style={styles.dropdownContainer}>
              <ScrollView style={styles.dropdownList} nestedScrollEnabled>
                {teachers.map((teacher) => (
                  <TouchableOpacity
                    key={teacher.id}
                    style={styles.dropdownItem}
                    onPress={() => handleSelectTeacher(teacher)}
                  >
                    <Text style={styles.dropdownItemText}>{teacher.name}</Text>
                  </TouchableOpacity>
                ))}
                {teachers.length === 0 && (
                  <Text style={styles.noTeachersText}>
                    Không có giáo viên nào
                  </Text>
                )}
              </ScrollView>
            </View>
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.saveButton} onPress={addOrUpdateClass}>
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

      {/* Nút thêm và menu tùy chọn */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          setShowOptions(!showOptions);
          setShowAddForm(false);
          setShowSearch(false);
          setShowTeacherDropdown(false);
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
              setHomeroomTeacherId(null);
              setSelectedTeacherName("");
              setSelectedClass(null);
            }}
          >
            <Text style={styles.optionText}>➕ Thêm lớp học</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setShowSearch(!showSearch);
              setShowAddForm(false);
              setShowOptions(false);
              setShowTeacherDropdown(false);
            }}
          >
            <Text style={styles.optionText}>🔍 Tìm kiếm</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Tìm kiếm */}
      {showSearch && (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Nhập tên lớp..."
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
          <TouchableOpacity style={styles.searchButton} onPress={searchClasses}>
            <Text style={styles.searchButtonText}>Tìm</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetButton} onPress={fetchClasses}>
            <Text style={styles.resetButtonText}>Tất cả</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Bảng danh sách lớp */}
      <ScrollView
        horizontal={true}
        style={[styles.tableContainer, { maxHeight: windowHeight * 0.5 }]}
      >
        {renderTable()}
      </ScrollView>

      {/* Dialog xác nhận xóa */}
      {showDeleteConfirm && (
        <View style={styles.confirmDialogContainer}>
          <View style={styles.confirmDialog}>
            <Text style={styles.confirmTitle}>Xác nhận xóa</Text>
            <Text style={styles.confirmText}>
              Bạn có chắc chắn muốn xóa lớp: {selectedClass?.name}?
            </Text>
            <View style={styles.confirmButtonRow}>
              <TouchableOpacity
                style={styles.confirmDeleteButton}
                onPress={handleDeleteClass}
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
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
  },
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
  formContainer: {
    padding: 15,
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 10,
    zIndex: 10,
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
    borderWidth: 1,
    borderColor: "#bbb",
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
    backgroundColor: "#fff",
    zIndex: 20,
  },
  comboboxText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#bbb",
    borderRadius: 5,
    maxHeight: 200,
    zIndex: 25,
    marginTop: 5,
    width: "100%",
  },
  dropdownList: {
    maxHeight: 200,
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
  noTeachersText: {
    padding: 10,
    fontSize: 16,
    color: "#666",
    textAlign: "center",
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
    alignItems: "center",
  },
  clearButtonText: {
    color: "#fff",
    fontWeight: "bold",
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
    fontSize: 16,
    color: "#333",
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
    fontSize: 14,
    color: "#333",
  },
  borderRight: {
    borderRightWidth: 1,
    borderColor: "#bbb",
  },
  tableContainer: {
    flex: 1,
    zIndex: 1,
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
    backgroundColor: "#fff",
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
});