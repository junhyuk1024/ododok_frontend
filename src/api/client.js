import axios from 'axios';
import { Platform } from 'react-native';

// 🌟 로컬 개발 시 디바이스/에뮬레이터 환경에 따른 Base URL 설정
const getBaseUrl = () => {
  if (Platform.OS === 'android') {
    // 안드로이드 에뮬레이터용 (실제 핸드폰 테스트 시에는 PC의 내부 IP 입력 ex: http://192.168.X.X:8080)
    return 'http://194.168.124.100:8080/api/v1';
  }
  // iOS 시뮬레이터 및 웹
  return 'http://localhost:8080/api/v1';
};

const client = axios.create({
  // 🌟 뒤에 /api/v1 추가
  baseURL: 'https://ododok-backend.onrender.com/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': '69420',
  },
  timeout: 10000,
});

export default client;