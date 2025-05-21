import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { students, classes } from './data';

const screenWidth = Dimensions.get('window').width;

export default function StatisticsScreen() {
  const [selectedClass, setSelectedClass] = useState(null);

  // Hàm tính yearSummary
  const calculateYearSummary = (student) => {
    const hk1Avg = student.hk1Summary?.average;
    const hk2Avg = student.hk2Summary?.average;

    if (hk1Avg && hk2Avg) {
      const yearAvg = ((parseFloat(hk1Avg) + parseFloat(hk2Avg)) / 2).toFixed(2);
      const conduct = evaluateConduct(yearAvg);
      return { average: yearAvg, conduct };
    }
    return null;
  };

  // Hàm đánh giá danh hiệu
  const evaluateConduct = (avg) => {
    const score = parseFloat(avg);
    if (score >= 8) return 'Giỏi';
    if (score >= 6.5) return 'Khá';
    if (score >= 5) return 'Trung bình';
    return 'Yếu';
  };

  // Hàm tính thống kê danh hiệu cho một lớp
  const calculateClassStats = (classId) => {
    const classStudents = students.filter(s => s.classId === classId);
    const stats = { 'Giỏi': 0, 'Khá': 0, 'Trung bình': 0, 'Yếu': 0 };

    classStudents.forEach(student => {
      const yearSummary = calculateYearSummary(student);
      if (yearSummary?.conduct) {
        stats[yearSummary.conduct]++;
      }
    });

    return stats;
  };

  // Hàm tính điểm trung bình của một lớp
  const calculateClassAverage = (classId) => {
    const classStudents = students.filter(s => s.classId === classId);
    if (classStudents.length === 0) return 0;

    const totalAvg = classStudents.reduce((sum, student) => {
      const yearSummary = calculateYearSummary(student);
      return yearSummary ? sum + parseFloat(yearSummary.average) : sum;
    }, 0);

    return (totalAvg / classStudents.length).toFixed(2);
  };

  // Dữ liệu biểu đồ cho lớp được chọn
  const getClassChartData = () => {
    if (!selectedClass) return null;
    const stats = calculateClassStats(selectedClass);

    return {
      labels: ['Giỏi', 'Khá', 'Trung bình', 'Yếu'],
      datasets: [{
        data: [
          stats['Giỏi'] || 0,
          stats['Khá'] || 0,
          stats['Trung bình'] || 0,
          stats['Yếu'] || 0,
        ],
      }],
    };
  };

  // Dữ liệu biểu đồ cho toàn trường (dựa trên điểm trung bình lớp)
  const getSchoolChartData = () => {
    const labels = classes.map(cls => cls.name);
    const averages = classes.map(cls => parseFloat(calculateClassAverage(cls.id)));

    return {
      labels,
      datasets: [{
        data: averages,
      }],
    };
  };

  // Render biểu đồ
  const renderChart = (data, title, isSchoolChart = false) => {
    if (!data) return null;

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{title}</Text>
        <BarChart
          data={data}
          width={screenWidth - 40}
          height={220}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={{
            backgroundColor: '#ffffff',
            backgroundGradientFrom: '#ffffff',
            backgroundGradientTo: '#ffffff',
            decimalPlaces: isSchoolChart ? 2 : 0,
            color: (opacity = 1) => `rgba(0, 123, 255, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            style: {
              borderRadius: 16,
            },
            barPercentage: 0.4,
            propsForLabels: {
              fontSize: 10,
            },
            fillShadowGradient: '#007bff',
            fillShadowGradientOpacity: 1,
            propsForBackgroundLines: {
              stroke: 'transparent', // Ẩn đường kẻ trục Y
            },
          }}
          style={{
            marginVertical: 8,
            borderRadius: 16,
          }}
          fromZero={true}
          showValuesOnTopOfBars={true}
          withHorizontalLabels={false} // ❌ Ẩn nhãn trục Y
          withInnerLines={false}       // ❌ Ẩn đường lưới trong biểu đồ
          yAxisInterval={1}
        />
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>THỐNG KÊ DANH HIỆU HỌC SINH</Text>

      {/* Combobox chọn lớp */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Chọn lớp:</Text>
        <ScrollView horizontal>
          {classes.map(cls => (
            <TouchableOpacity
              key={cls.id}
              style={[
                styles.classButton,
                selectedClass === cls.id && styles.selectedClassButton,
              ]}
              onPress={() => setSelectedClass(cls.id)}
            >
              <Text
                style={
                  selectedClass === cls.id
                    ? styles.selectedClassText
                    : styles.classText
                }
              >
                {cls.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Button thống kê toàn trường */}
      <TouchableOpacity
        style={styles.submitButton}
        onPress={() => setSelectedClass(null)}
      >
        <Text style={styles.buttonText}>THỐNG KẾ ĐIỂM TRUNG BÌNH CÁC LỚP</Text>
      </TouchableOpacity>

      {/* Hiển thị biểu đồ */}
      {selectedClass
        ? renderChart(
            getClassChartData(),
            `Thống kê danh hiệu - ${classes.find(c => c.id === selectedClass)?.name}`
          )
        : renderChart(
            getSchoolChartData(),
            'Thống kê điểm trung bình toàn trường',
            true
          )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#f8f9fa',
    marginTop: 30
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10,
    color: '#343a40',
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 5,
  },
  classButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 4,
    backgroundColor: '#e9ecef',
  },
  selectedClassButton: {
    backgroundColor: '#007bff',
  },
  classText: {
    color: '#495057',
  },
  selectedClassText: {
    color: 'white',
  },
  submitButton: {
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  chartContainer: {
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#343a40',
  },
});