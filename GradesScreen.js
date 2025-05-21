import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, Alert
} from 'react-native';
import { students, subjects, classes } from './data';

export default function GradeManagementScreen() {
  const [selectedClass, setSelectedClass] = useState(classes[0].id);
  const [studentName, setStudentName] = useState('');
  const [selectedSubject, setSelectedSubject] = useState(subjects[0].id);
  const [midTermScore, setMidTermScore] = useState('');
  const [finalTermScore, setFinalTermScore] = useState('');
  const [semester, setSemester] = useState('hk1');
  const [isEditing, setIsEditing] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState(null);

  const classStudents = students.filter(s => s.classId === selectedClass);

  const calculateAverage = (mid, final) => ((parseFloat(mid) + parseFloat(final) * 2) / 3).toFixed(2);
  const evaluateConduct = avg => {
    const score = parseFloat(avg);
    if (score >= 8) return 'Giỏi';
    if (score >= 6.5) return 'Khá';
    if (score >= 5) return 'Trung bình';
    return 'Yếu';
  };

  const calculateSemesterSummary = (student, sem) => {
    const scores = student.scores || {};
    let total = 0, count = 0;

    subjects.forEach(({ id }) => {
      const avg = scores[id]?.[sem]?.average;
      if (avg) {
        total += parseFloat(avg);
        count++;
      }
    });

    if (count === subjects.length) {
      const avg = (total / count).toFixed(2);
      return { average: avg, conduct: evaluateConduct(avg) };
    }

    return null;
  };

  const calculateYearSummary = (student) => {
    const hk1 = calculateSemesterSummary(student, 'hk1');
    const hk2 = calculateSemesterSummary(student, 'hk2');
    if (hk1 && hk2) {
      const avg = ((parseFloat(hk1.average) + parseFloat(hk2.average)) / 2).toFixed(2);
      return { average: avg, conduct: evaluateConduct(avg) };
    }
    return null;
  };

  const handleSubmit = () => {
    if (!studentName || !midTermScore || !finalTermScore) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    let student = isEditing
      ? students.find(s => s.id === editingStudentId)
      : students.find(s => s.name.toLowerCase() === studentName.toLowerCase() && s.classId === selectedClass);

    if (!student) {
      student = {
        id: `student-${Date.now()}`,
        name: studentName.trim(),
        classId: selectedClass,
        scores: {}
      };
      students.push(student);
    }

    const average = calculateAverage(midTermScore, finalTermScore);
    student.scores = student.scores || {};
    student.scores[selectedSubject] = student.scores[selectedSubject] || {};
    student.scores[selectedSubject][semester] = {
      midTerm: midTermScore,
      finalTerm: finalTermScore,
      average
    };

    const semesterSummary = calculateSemesterSummary(student, semester);
    if (semesterSummary) student[`${semester}Summary`] = semesterSummary;

    const yearSummary = calculateYearSummary(student);
    if (yearSummary) student.yearSummary = yearSummary;

    Alert.alert('Thành công', 'Đã lưu điểm thành công');
    resetForm();
  };

  const handleEdit = (studentId, subjectId) => {
    const student = students.find(s => s.id === studentId);
    if (!student?.scores?.[subjectId]?.[semester]) return;

    const score = student.scores[subjectId][semester];
    setStudentName(student.name);
    setEditingStudentId(studentId);
    setSelectedSubject(subjectId);
    setMidTermScore(score.midTerm.toString());
    setFinalTermScore(score.finalTerm.toString());
    setIsEditing(true);
  };

  const resetForm = () => {
    setStudentName('');
    setMidTermScore('');
    setFinalTermScore('');
    setIsEditing(false);
    setEditingStudentId(null);
  };

  const renderTableRow = (student, sem) => {
    const semSummary = student[`${sem}Summary`];
    return (
      <View key={student.id} style={styles.tableRow}>
        <Text style={[styles.cell, styles.studentCell]}>{student.name}</Text>
        {subjects.map(subject => {
          const score = student.scores?.[subject.id]?.[sem];
          return (
            <TouchableOpacity
              key={`${student.id}-${subject.id}`}
              style={styles.scoreCell}
              onPress={() => handleEdit(student.id, subject.id)}
            >
              <Text style={styles.scoreText}>
                {score ? `${score.midTerm} | ${score.finalTerm}` : 'Chưa nhập'}
              </Text>
              {score && <Text style={styles.avgText}>{score.average}</Text>}
            </TouchableOpacity>
          );
        })}
        <Text style={styles.cell}>{semSummary?.average || '-'}</Text>
        <Text style={styles.cell}>{semSummary?.conduct || '-'}</Text>
      </View>
    );
  };

  const renderGradeTable = (sem) => (
    <ScrollView horizontal style={styles.tableContainer}>
      <View>
        <Text style={styles.tableTitle}>Bảng điểm học kỳ {sem === 'hk1' ? '1' : '2'}</Text>
        <View style={styles.tableHeader}>
          <Text style={[styles.headerCell, styles.studentCell]}>Học sinh</Text>
          {subjects.map(sub => (
            <Text key={sub.id} style={styles.headerCell}>{sub.name}</Text>
          ))}
          <Text style={styles.headerCell}>TB Học kỳ</Text>
          <Text style={styles.headerCell}>Danh hiệu</Text>
        </View>
        {classStudents.map(student => renderTableRow(student, sem))}
      </View>
    </ScrollView>
  );

  const renderYearSummaryTable = () => (
    <View style={styles.tableContainer}>
      <Text style={styles.tableTitle}>Tổng kết cả năm</Text>
      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, styles.studentCell]}>Học sinh</Text>
        <Text style={styles.headerCell}>TB Cả năm</Text>
        <Text style={styles.headerCell}>Danh hiệu</Text>
      </View>
      {classStudents.map(student => {
        // Kiểm tra nếu học sinh có dữ liệu điểm cho cả học kỳ 1 và học kỳ 2
        const hk1Summary = student.hk1Summary;
        const hk2Summary = student.hk2Summary;
  
        // Nếu có đủ điểm của cả hai học kỳ, tính trung bình cả năm
        if (hk1Summary && hk2Summary) {
          const yearAverage = ((parseFloat(hk1Summary.average) + parseFloat(hk2Summary.average)) / 2).toFixed(2);
          const yearConduct = evaluateConduct(yearAverage);
  
          return (
            <View key={student.id} style={styles.tableRow}>
              <Text style={[styles.cell, styles.studentCell]}>{student.name}</Text>
              <Text style={styles.cell}>{yearAverage}</Text>
              <Text style={styles.cell}>{yearConduct}</Text>
            </View>
          );
        }
        return null; // Không hiển thị nếu không đủ dữ liệu
      })}
    </View>
  );
  

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>QUẢN LÝ ĐIỂM HỌC SINH</Text>

      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>{isEditing ? 'CẬP NHẬT ĐIỂM' : 'THÊM ĐIỂM'}</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Lớp:</Text>
          <ScrollView horizontal>
            {classes.map(cls => (
              <TouchableOpacity
                key={cls.id}
                style={[styles.classButton, selectedClass === cls.id && styles.selectedClassButton]}
                onPress={() => setSelectedClass(cls.id)}
              >
                <Text style={selectedClass === cls.id ? styles.selectedClassText : styles.classText}>{cls.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Học sinh:</Text>
          <TextInput
            style={styles.input}
            value={studentName}
            onChangeText={setStudentName}
            placeholder="Nhập tên học sinh"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Môn học:</Text>
          <ScrollView horizontal>
            {subjects.map(sub => (
              <TouchableOpacity
                key={sub.id}
                style={[styles.subjectButton, selectedSubject === sub.id && styles.selectedSubjectButton]}
                onPress={() => setSelectedSubject(sub.id)}
              >
                <Text style={selectedSubject === sub.id ? styles.selectedSubjectText : styles.subjectText}>{sub.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Học kỳ:</Text>
          <View style={{ flexDirection: 'row' }}>
            {['hk1', 'hk2'].map(sem => (
              <TouchableOpacity
                key={sem}
                style={[styles.subjectButton, semester === sem && styles.selectedSubjectButton]}
                onPress={() => setSemester(sem)}
              >
                <Text style={semester === sem ? styles.selectedSubjectText : styles.subjectText}>HK {sem === 'hk1' ? '1' : '2'}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Điểm giữa kỳ:</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={midTermScore}
            onChangeText={setMidTermScore}
            placeholder="0-10"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Điểm cuối kỳ:</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={finalTermScore}
            onChangeText={setFinalTermScore}
            placeholder="0-10"
          />
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.submitButton, (!studentName || !midTermScore || !finalTermScore) && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={!studentName || !midTermScore || !finalTermScore}
          >
            <Text style={styles.buttonText}>{isEditing ? 'CẬP NHẬT' : 'LƯU ĐIỂM'}</Text>
          </TouchableOpacity>
          {isEditing && (
            <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
              <Text style={styles.buttonText}>HỦY</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {renderGradeTable('hk1')}
      {renderGradeTable('hk2')}
      {renderYearSummaryTable()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#f8f9fa',
    marginTop: 30,
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10,
    color: '#343a40'
  },
  formContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#343a40',
    textAlign: 'center'
  },
  inputGroup: {
    marginBottom: 15
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 5
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 4,
    paddingHorizontal: 10,
    backgroundColor: 'white'
  },
  classButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 4,
    backgroundColor: '#e9ecef'
  },
  selectedClassButton: {
    backgroundColor: '#007bff'
  },
  classText: {
    color: '#495057'
  },
  selectedClassText: {
    color: 'white'
  },
  subjectButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 4,
    backgroundColor: '#e9ecef'
  },
  selectedSubjectButton: {
    backgroundColor: '#6f42c1'
  },
  subjectText: {
    color: '#495057'
  },
  selectedSubjectText: {
    color: 'white'
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
    marginRight: 10
  },
  disabledButton: {
    backgroundColor: '#6c757d'
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#dc3545',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center'
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#dee2e6'
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#343a40',
    paddingVertical: 8
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
    backgroundColor: 'white'
  },
  headerCell: {
    width: 100,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 12
  },
  studentCell: {
    width: 150,
    textAlign: 'left',
    paddingLeft: 5
  },
  scoreCell: {
    width: 100,
    paddingHorizontal: 5,
    alignItems: 'center'
  },
  scoreText: {
    fontSize: 12,
    color: '#495057',
    textAlign: 'center'
  },
  avgText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0066cc',
    textAlign: 'center'
  },
  cell: {
    width: 100,
    fontSize: 12,
    color: '#495057',
    textAlign: 'center'
  },
  tableTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#343a40'
  }
});