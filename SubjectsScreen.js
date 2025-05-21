import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

// API URL
const API_URL = "http://172.20.10.5:5003/api"; // Subjects API

const SubjectsScreen = () => {
  const [subjects, setSubjects] = useState([]);
  const [name, setName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showOptions, setShowOptions] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [editId, setEditId] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Lấy danh sách môn học
  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/subjects`);
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Không thể lấy dữ liệu môn học: ${errorText}`);
      }
      const data = await response.json();
      console.log("Subjects fetched:", data);
      setSubjects(data);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      Alert.alert("Lỗi", "Không thể kết nối với máy chủ hoặc phản hồi không hợp lệ");
    } finally {
      setLoading(false);
    }
  };

  const searchSubjects = async () => {
    if (!searchTerm.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên môn học để tìm kiếm");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/subjects/search?name=${searchTerm}`);
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Không thể tìm kiếm: ${errorText}`);
      }
      const data = await response.json();
      setSubjects(data);
    } catch (error) {
      console.error("Error searching subjects:", error);
      Alert.alert("Lỗi", "Không thể tìm kiếm môn học");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    if (!name.trim()) return "Tên môn học không được để trống";
    return null;
  };

  const addOrUpdateSubject = async () => {
    const validationError = validateForm();
    if (validationError) {
      Alert.alert("Lỗi", validationError);
      return;
    }

    setLoading(true);
    try {
      let response;
      const subjectData = { name };
      console.log("Sending subject data:", subjectData);

      if (editId !== null) {
        response = await fetch(`${API_URL}/subjects/${editId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(subjectData),
        });
      } else {
        response = await fetch(`${API_URL}/subjects`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(subjectData),
        });
      }

      let responseData;
      try {
        responseData = await response.json();
      } catch (jsonError) {
        const errorText = await response.text();
        throw new Error(`Phản hồi từ server không phải JSON: ${errorText}`);
      }

      if (response.ok) {
        if (editId !== null) {
          setSubjects(subjects.map((sub) => (sub.id === editId ? responseData : sub)));
          Alert.alert("Thành công", `Đã cập nhật môn: ${responseData.name}`);
        } else {
          setSubjects([...subjects, responseData]);
          Alert.alert("Thành công", `Đã thêm môn mới: ${responseData.name}`);
        }
        resetForm();
      } else {
        console.error("API error response:", responseData);
        Alert.alert("Lỗi", responseData.error || "Không thể lưu thông tin môn học");
      }
    } catch (error) {
      console.error("Error saving subject:", error);
      Alert.alert("Lỗi", error.message || "Không thể kết nối với máy chủ");
    } finally {
      setLoading(false);
    }
  };

  const deleteSubject = async () => {
    if (!editId) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/subjects/${editId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Không thể xóa môn học: ${errorText}`);
      }

      setSubjects(subjects.filter((sub) => sub.id !== editId));
      resetForm();
      Alert.alert("Thành công", "Đã xóa môn học");
    } catch (error) {
      console.error("Error deleting subject:", error);
      Alert.alert("Lỗi", "Không thể xóa môn học");
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleSelectSubject = (subject) => {
    setSelectedSubject(subject);
    setEditId(subject.id);
    setName(subject.name);
    setShowAddForm(true);
    setShowOptions(false);
    setShowSearch(false);
    console.log("Selected subject:", subject);
  };

  const resetForm = () => {
    setEditId(null);
    setName("");
    setShowAddForm(false);
    setSelectedSubject(null);
    setShowOptions(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Danh sách môn học</Text>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007bff" />
        </View>
      )}

      {/* Form thêm/sửa môn học */}
      {showAddForm && (
        <View style={styles.inputContainer}>
          <Text style={styles.formTitle}>
            {editId ? `Chỉnh sửa: ${selectedSubject?.name}` : "Thêm môn học mới"}
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Tên môn học (VD: Toán, Lịch Sử)"
            value={name}
            onChangeText={setName}
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.saveButton} onPress={addOrUpdateSubject}>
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
            <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
              <Text style={styles.cancelButtonText}>
                {editId ? "Hủy chỉnh sửa" : "Hủy"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Nút thêm và menu tùy chọn */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => {
          setShowOptions(!showOptions);
          setShowAddForm(false);
          setShowSearch(false);
        }}
      >
        <Ionicons name="add" size={24} color="white" />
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
              setSelectedSubject(null);
            }}
          >
            <Text style={styles.optionText}>➕ Thêm môn học</Text>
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

      {/* Ô nhập tìm kiếm */}
      {showSearch && (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Nhập tên môn học..."
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
          <TouchableOpacity style={styles.searchButton} onPress={searchSubjects}>
            <Text style={styles.searchButtonText}>Tìm</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetButton} onPress={fetchSubjects}>
            <Text style={styles.resetButtonText}>Tất cả</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Danh sách môn học */}
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.subjectItem}
            onPress={() => handleSelectSubject(item)}
          >
            <Text style={styles.subjectText}>{item.name}</Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.listContainer}
      />

      {/* Dialog xác nhận xóa */}
      {showDeleteConfirm && (
        <View style={styles.confirmDialogContainer}>
          <View style={styles.confirmDialog}>
            <Text style={styles.confirmTitle}>Xác nhận xóa</Text>
            <Text style={styles.confirmText}>
              Bạn có chắc chắn muốn xóa môn: {selectedSubject?.name}?
            </Text>
            <View style={styles.confirmButtonRow}>
              <TouchableOpacity
                style={styles.confirmDeleteButton}
                onPress={deleteSubject}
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
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
  },
  subjectItem: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 5,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    elevation: 2,
  },
  subjectText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  addButton: {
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
  inputContainer: {
    padding: 15,
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 10,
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
  cancelButton: {
    flex: 1,
    backgroundColor: "#FF9800",
    padding: 10,
    borderRadius: 5,
    marginLeft: 5,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  listContainer: {
    paddingBottom: 80,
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

export default SubjectsScreen;