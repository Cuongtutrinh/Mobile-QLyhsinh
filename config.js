// Biến EXPO_PUBLIC_* được Expo nhúng vào bundle, vì vậy không đặt thông tin bí mật ở đây.
const API_HOST = process.env.EXPO_PUBLIC_API_HOST || 'http://localhost';

export const STUDENTS_API_URL = `${API_HOST}:5000/api`;
export const TEACHERS_API_URL = `${API_HOST}:5001/api`;
export const CLASSES_API_URL = `${API_HOST}:5002/api`;
export const SUBJECTS_API_URL = `${API_HOST}:5003/api`;

// Đăng nhập demo phía client, chỉ để trình diễn giao diện khi chưa có API xác thực.
export const DEMO_USERNAME = process.env.EXPO_PUBLIC_DEMO_USERNAME || '';
export const DEMO_PASSWORD = process.env.EXPO_PUBLIC_DEMO_PASSWORD || '';
