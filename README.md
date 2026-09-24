# Mobile-QLyhsinh

Ứng dụng mobile quản lý học sinh dành cho quản trị viên nhà trường. Ứng dụng được xây dựng bằng Expo/React Native, cung cấp các màn hình đăng nhập, tổng quan, quản lý học sinh, giáo viên, lớp học, môn học, lịch học, điểm danh, điểm số và thống kê.

> **Trạng thái hiện tại:** Repository chủ yếu là frontend React Native. Dữ liệu được lấy từ các API nội bộ qua địa chỉ IP hard-code hoặc từ dữ liệu mẫu trong `data.js`. Backend và cơ sở dữ liệu không nằm trong repository này.

## 1. Công nghệ sử dụng

- **Runtime/framework:** Expo SDK 52, React Native 0.76, React 18
- **Ngôn ngữ:** JavaScript/JSX
- **Điều hướng:** React Navigation với Stack Navigator và Bottom Tab Navigator
- **Lưu trữ cục bộ:** `@react-native-async-storage/async-storage`
- **Biểu đồ:** `react-native-chart-kit`, `react-native-svg`
- **UI và tiện ích:** Expo Vector Icons, React Native Vector Icons, DateTimePicker, Picker
- **Gọi API:** `fetch` trong các màn hình; `axios` có trong dependencies nhưng chưa thấy được sử dụng trong các flow chính

## 2. Cấu trúc repository

```text
.
├── index.js                    # Entry point Expo, đăng ký App
├── App.js                      # Root navigation và khai báo toàn bộ route
├── data.js                     # Dữ liệu mẫu dùng cho lịch, điểm, điểm danh, thống kê
├── HomeScreen.js               # Dashboard, hiển thị số lượng dữ liệu từ API
├── StudentsScreen.js           # CRUD học sinh qua Student API
├── TeachersScreen.js           # CRUD giáo viên qua Teacher API
├── ClassesScreen.js            # CRUD lớp học qua Class API, liên kết giáo viên chủ nhiệm
├── SubjectsScreen.js           # CRUD môn học qua Subject API
├── SubjectDetailScreen.js      # Danh sách giáo viên theo môn, hiện đang dùng dữ liệu local
├── ScheduleScreen.js            # Hiển thị lịch học từ scheduleData trong data.js
├── AttendanceScreen.js          # Nhập điểm danh và lưu AsyncStorage
├── AttendanceResultScreen.js   # Xem điểm danh theo tuần từ AsyncStorage
├── GradesScreen.js              # Nhập/sửa điểm và tính điểm trung bình
├── StatisticsScreen.js          # Thống kê danh hiệu và điểm trung bình bằng biểu đồ
├── taikhoan/
│   ├── dangnhap.js             # Đăng nhập quản trị viên
│   ├── dangky.js               # Giao diện đăng ký, chưa lưu tài khoản thật
│   └── quenmk.js               # Giao diện đặt lại mật khẩu, chưa gọi backend
├── assets/                     # Icon, splash screen và favicon của Expo
├── app.json                    # Cấu hình Expo
├── package.json                # Scripts và dependencies
└── package-lock.json           # Khóa phiên bản dependencies
```

## 3. Flow khởi động và điều hướng

### 3.1. Khởi động ứng dụng

Flow bắt đầu tại `index.js`:

```text
Expo
  └── index.js
        └── registerRootComponent(App)
              └── App.js
                    └── NavigationContainer
```

`App.js` tạo một `Stack.Navigator` với route đầu tiên là `DangNhap`. Sau khi đăng nhập thành công, màn hình gọi `navigation.navigate('MainTabs')` để chuyển vào `BottomTabNavigator`.

### 3.2. Flow đăng nhập

```text
DangNhap
  ├── Nhập username/password
  ├── So sánh với tài khoản hard-code:
  │     username: admin
  │     password: admin123
  ├── Đúng  -> Alert thành công -> MainTabs
  └── Sai   -> Alert đăng nhập thất bại
```

Đăng nhập hiện **không gọi API**, không tạo token và không lưu session. `DangKy` và `Quenmk` chỉ kiểm tra dữ liệu trên form rồi hiển thị thông báo thành công; chúng chưa tạo hoặc cập nhật tài khoản trong hệ thống.

### 3.3. Các tab chính

`BottomTabNavigator` khai báo các tab:

- `Trang chủ` → `HomeScreen`
- `Lịch học` → `ScheduleScreen`
- `Điểm danh` → `AttendanceScreen`
- `Chi tiet Điểm danh` → `AttendanceResultScreen`
- `Điểm` → `GradesScreen`
- `Thống kê` → `StatisticsScreen`

Ngoài các tab, Stack Navigator còn mở trực tiếp các màn hình quản lý `Students`, `Teachers`, `Classes`, `Subjects` và `SubjectDetail`.

## 4. Flow màn hình tổng quan

`HomeScreen` sử dụng `useFocusEffect`, vì vậy các số liệu được tải lại mỗi khi dashboard được focus:

```text
HomeScreen focus
  ├── GET http://172.20.10.5:5000/api/students
  ├── GET http://172.20.10.5:5001/api/teachers
  ├── GET http://172.20.10.5:5002/api/classes
  └── GET http://172.20.10.5:5003/api/subjects
        └── Cập nhật 4 card số lượng trên dashboard
```

Mỗi card điều hướng tới màn hình quản lý tương ứng. Khi API lỗi, giá trị count được đặt về `0` và lỗi được ghi ra console.

## 5. Flow quản lý dữ liệu qua API

Các màn hình `StudentsScreen`, `TeachersScreen`, `ClassesScreen` và `SubjectsScreen` có cùng mô hình xử lý:

```text
Mở màn hình
  └── useEffect -> GET danh sách

Người dùng chọn dòng
  └── Đổ dữ liệu vào form -> chuyển sang chế độ chỉnh sửa

Thêm mới
  └── Validate -> POST -> cập nhật state danh sách

Chỉnh sửa
  └── Validate -> PUT /:id -> thay phần tử trong state

Xóa
  └── Hiện dialog xác nhận -> DELETE /:id -> loại phần tử khỏi state

Tìm kiếm
  └── GET /search?name=... -> thay danh sách hiện tại
```

### 5.1. Học sinh — `StudentsScreen.js`

- API gốc: `http://172.20.10.5:5000/api`
- Endpoint được sử dụng:
  - `GET /students`
  - `GET /classes`
  - `GET /students/search?name={searchTerm}`
  - `POST /students`
  - `PUT /students/{id}`
  - `DELETE /students/{id}`
- Form yêu cầu tên, số điện thoại 10–11 chữ số, giới tính `Nam`/`Nữ`, địa chỉ và lớp.
- Danh sách lớp được lấy từ `/classes`, sau đó lưu lựa chọn dưới dạng `className` trong request.

### 5.2. Giáo viên — `TeachersScreen.js`

- API gốc: `http://172.20.10.5:5001/api`
- Endpoint:
  - `GET /teachers`
  - `GET /teachers/search?name={searchTerm}`
  - `POST /teachers`
  - `PUT /teachers/{id}`
  - `DELETE /teachers/{id}`
- Form yêu cầu tên, số điện thoại, email, giới tính và địa chỉ.
- Có nút `Nhập Excel` nhưng hiện chỉ hiển thị thông báo “đang được phát triển”.

### 5.3. Lớp học — `ClassesScreen.js`

- API lớp: `http://172.20.10.5:5002/api`
- API giáo viên tham chiếu: `http://172.20.10.5:5001/api`
- Endpoint lớp:
  - `GET /classes`
  - `GET /classes/search?name={searchTerm}`
  - `POST /classes`
  - `PUT /classes/{id}`
  - `DELETE /classes/{id}`
- Khi mở màn hình, ứng dụng tải đồng thời danh sách lớp và giáo viên.
- Request lưu lớp có dạng `{ name, homeroomTeacherId }`.
- Người dùng chọn một dòng để mở form chỉnh sửa và có thể xóa lớp sau khi xác nhận.

### 5.4. Môn học — `SubjectsScreen.js`

- API gốc: `http://172.20.10.5:5003/api`
- Endpoint:
  - `GET /subjects`
  - `GET /subjects/search?name={searchTerm}`
  - `POST /subjects`
  - `PUT /subjects/{id}`
  - `DELETE /subjects/{id}`
- Mỗi môn học được hiển thị bằng một dòng; chạm vào dòng sẽ mở form chỉnh sửa.
- `SubjectDetailScreen` được khai báo trong navigation nhưng hiện chưa được nối từ `SubjectsScreen` bằng thao tác điều hướng.

## 6. Flow lịch học

`ScheduleScreen.js` không gọi API. Màn hình sử dụng `scheduleData`, `classes` và `subjects` từ `data.js`.

```text
Chọn lớp
  └── Lọc scheduleData theo classId

Chọn ngày / Hôm nay / Tuần trước / Tuần sau
  └── Tính ngày tương ứng trong tuần

Lịch theo từng ngày
  ├── Tách thành buổi Sáng và Chiều theo giờ bắt đầu
  └── Hiển thị môn, tiết, thời gian và phòng học
```

Nút thêm lịch và tìm kiếm hiện mới ở mức giao diện/placeholder. Hàm `addOrUpdateTeacher` trong màn hình này chỉ log dữ liệu form và không lưu lịch học.

## 7. Flow điểm danh

### 7.1. Nhập điểm danh — `AttendanceScreen.js`

Màn hình dùng `classes` và `students` từ `data.js`, không lấy danh sách học sinh/lớp từ API.

```text
Chọn lớp + ngày
  └── Đọc AsyncStorage key attendance_{classId}_{dd-mm-yyyy}
        ├── Có dữ liệu -> khôi phục trạng thái từng học sinh
        └── Chưa có    -> mặc định tất cả là Có mặt (P)

Chọn trạng thái cho từng học sinh
  ├── P = Có mặt
  ├── L = Muộn
  └── A = Vắng

Lưu điểm danh
  └── AsyncStorage.setItem(key, attendanceData)
        └── navigation.goBack()
```

Dữ liệu được lưu gồm ngày hiển thị, mã lớp, tên lớp và mảng `records` với `studentId`, `studentName` và `status`.

### 7.2. Xem kết quả — `AttendanceResultScreen.js`

Màn hình đọc toàn bộ key trong AsyncStorage, lọc các key có dạng `attendance_{selectedClass}_...`, sau đó dựng bảng điểm danh theo tuần.

- Có thể đổi lớp.
- Có thể chuyển tuần trước/sau.
- Hiển thị thống kê ngày hiện tại: có mặt, muộn, vắng, tổng số.
- Mỗi ô trong bảng hiển thị `P`, `L`, `A` bằng màu tương ứng.
- `route.params?.refresh` được đưa vào dependency để hỗ trợ tải lại sau khi quay về từ màn hình nhập điểm danh.

## 8. Flow quản lý điểm

`GradesScreen.js` sử dụng hoàn toàn dữ liệu trong `data.js` và cập nhật trực tiếp các object trong mảng `students`.

```text
Chọn lớp + học sinh + môn + học kỳ
  └── Nhập điểm giữa kỳ và cuối kỳ
        └── calculateAverage(mid, final)
              = (mid + final * 2) / 3

Lưu điểm
  ├── Tìm học sinh theo id đang sửa hoặc theo tên/lớp
  ├── Nếu chưa có -> tạo student mới trong mảng local
  ├── Ghi scores[subjectId][semester]
  ├── Tính tổng kết học kỳ nếu đủ điểm tất cả môn
  └── Tính tổng kết năm nếu có đủ HK1 và HK2
```

Ngưỡng danh hiệu được dùng trong `evaluateConduct`:

| Điểm trung bình | Danh hiệu |
|---:|---|
| `>= 8` | Giỏi |
| `>= 6.5` | Khá |
| `>= 5` | Trung bình |
| `< 5` | Yếu |

Bảng điểm cho phép chạm vào ô điểm để chỉnh sửa. Thay đổi hiện chỉ tồn tại trong bộ nhớ runtime và không được gửi lên backend hoặc lưu AsyncStorage.

## 9. Flow thống kê

`StatisticsScreen.js` dùng `students` và `classes` từ `data.js` để tính toán:

- Khi chọn một lớp: đếm số học sinh đạt `Giỏi`, `Khá`, `Trung bình`, `Yếu` dựa trên trung bình cả năm.
- Khi không chọn lớp: tính điểm trung bình cả năm của từng lớp và biểu diễn bằng biểu đồ cột.
- Component biểu đồ chính là `BarChart` từ `react-native-chart-kit`.

Cách tính trung bình cả năm:

```text
Trung bình năm = (Trung bình HK1 + Trung bình HK2) / 2
```

## 10. Dữ liệu mẫu trong `data.js`

`data.js` export các nhóm dữ liệu local:

- `students`: học sinh, thông tin cá nhân, điểm theo môn và tổng kết học kỳ
- `teachers`: giáo viên
- `classes`: lớp và giáo viên chủ nhiệm
- `scheduleData`: lịch học theo ngày trong tuần
- `grades`: một số bản ghi điểm mẫu đơn giản
- `subjects`: danh sách môn học

Các màn hình lịch học, điểm danh, điểm số và thống kê đang phụ thuộc trực tiếp vào các export này. Vì vậy, nếu backend thay đổi dữ liệu thì các màn hình này chưa tự động đồng bộ theo API.

## 11. Các điểm cần chú ý khi chạy

### API URL

Các màn hình đang dùng IP nội bộ cố định `172.20.10.5` và các port:

| Dữ liệu | Base URL |
|---|---|
| Học sinh | `http://172.20.10.5:5000/api` |
| Giáo viên | `http://172.20.10.5:5001/api` |
| Lớp học | `http://172.20.10.5:5002/api` |
| Môn học | `http://172.20.10.5:5003/api` |

Thiết bị chạy Expo phải truy cập được máy chủ ở địa chỉ này. Khi đổi mạng hoặc đổi máy backend, nên chuyển các URL sang file cấu hình hoặc biến môi trường thay vì sửa trực tiếp từng màn hình.

### Quyền truy cập mạng Android

Khi chạy trên thiết bị Android thật, cần bảo đảm thiết bị và máy chạy backend cùng mạng nội bộ. Vì URL dùng `http`, bản build Android có thể cần cấu hình cleartext traffic tùy cách đóng gói ứng dụng.

## 12. Cài đặt và chạy

```bash
npm install
npm start
```

Sau đó chọn một cách chạy:

```bash
npm run android
npm run ios
npm run web
```

Các lệnh trên được khai báo trong `package.json` và sử dụng Expo CLI.

## 13. Hạn chế và việc nên cải thiện

1. **Thông tin đăng nhập đang hard-code** trong `taikhoan/dangnhap.js`; cần thay bằng API xác thực, token và cơ chế bảo vệ route.
2. **Không có file cấu hình API tập trung**; bốn base URL đang lặp lại trong nhiều file và dùng IP cố định.
3. **Dữ liệu bị chia thành hai nguồn:** CRUD dùng API, còn lịch/điểm/điểm danh/thống kê phần lớn dùng dữ liệu local.
4. **Điểm và dữ liệu điểm danh chưa đồng bộ backend**; điểm danh chỉ lưu trên thiết bị bằng AsyncStorage.
5. **Import Excel chưa triển khai** ở màn hình học sinh, giáo viên và lớp.
6. **`SubjectDetailScreen` có dấu hiệu không đồng nhất model:** màn hình lọc bằng `teacher.subjectIds`, trong khi dữ liệu mẫu trong `data.js` chủ yếu dùng `subjectId`. Cần thống nhất tên field trước khi sử dụng flow này.
7. **Một số dữ liệu mẫu có liên kết chưa đầy đủ**, ví dụ lịch tham chiếu tới giáo viên `t6`, `t7`, `t8`, `t9` nhưng danh sách `teachers` hiện chỉ khai báo tới `t5`.
8. **Một số thao tác cập nhật mảng local bằng `push`/`splice`**, nên được thay bằng state hoặc store rõ ràng nếu muốn UI cập nhật ổn định.
9. **Cần bổ sung kiểm tra response đồng nhất** cho các API; một số màn hình gọi `response.json()` mà chưa kiểm tra `response.ok`.
10. **Nên thêm test và tài liệu API backend** để xác định rõ schema của học sinh, lớp, giáo viên và môn học.
