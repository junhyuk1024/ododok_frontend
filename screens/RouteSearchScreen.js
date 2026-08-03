import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';

// 🌟 1. 중괄호 { getTransitDuration } 필수 확인 및 상대경로 체크
import { getTransitDuration } from '../src/api/transitApi';

export default function RouteSearchScreen({ navigation }) {
  const [startPoint, setStartPoint] = useState('강남역');
  const [destination, setDestination] = useState('안양역');
  const [loading, setLoading] = useState(false);

  // 🌟 2. 소요시간 계산 핸들러
  const handleCalculate = async () => {
    console.log('1. 버튼 클릭됨!');

    if (!startPoint || !destination) {
      Alert.alert('알림', '출발지와 목적지를 모두 입력해 주세요.');
      return;
    }

    // 괄호 및 공백 제거 (소문자 cleanStart, cleanEnd)
    const cleanStart = startPoint.split(' ')[0].trim();
    const cleanEnd = destination.split(' ')[0].trim();

    console.log(`2. 요청 보낼 역 이름: 출발=${cleanStart}, 목적=${cleanEnd}`);

    setLoading(true);
    try {
      console.log('3. getTransitDuration API 호출 시도...');
      
      // 🌟 [수정 완료] cleanStart, cleanEnd 소문자 변수 넘기기
      const result = await getTransitDuration(cleanStart, cleanEnd);
      
      console.log('4. 백엔드 응답 성공!', result);

      navigation.navigate('RouteTime', {
        startPoint: result.startStation || cleanStart,
        destination: result.endStation || cleanEnd,
        duration: result.duration,
      });
    } catch (error) {
      console.error('❌ 5. API 호출 중 catch 블록으로 이동됨:', error);
      Alert.alert('오류', '소요 시간을 불러오지 못했습니다. 역 이름을 확인하거나 서버 상태를 점검해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

      {/* 1. 상단 헤더 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>어디로 이동하시나요?</Text>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* 2. 출발지 / 목적지 입력 카드 */}
        <View style={styles.inputCard}>
          {/* 출발지 입력 */}
          <View style={styles.inputRow}>
            <View style={[styles.dot, styles.startDot]} />
            <View style={styles.inputBox}>
              <Text style={styles.label}>출발지</Text>
              <TextInput
                style={styles.textInput}
                value={startPoint}
                onChangeText={setStartPoint}
                placeholder="출발지를 입력하세요"
                placeholderTextColor="#A0A5B1"
              />
            </View>
          </View>

          {/* 구분선 */}
          <View style={styles.divider} />

          {/* 도착지 입력 */}
          <View style={styles.inputRow}>
            <View style={[styles.dot, styles.endDot]} />
            <View style={styles.inputBox}>
              <Text style={styles.label}>목적지</Text>
              <TextInput
                style={styles.textInput}
                value={destination}
                onChangeText={setDestination}
                placeholder="목적지를 입력하세요"
                placeholderTextColor="#A0A5B1"
              />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* 3. 하단 고정 계산하기 버튼 */}
      <View style={styles.bottomFixedArea}>
        <TouchableOpacity
          style={styles.submitButton}
          activeOpacity={0.85}
          onPress={handleCalculate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>이 경로로 소요시간 계산하기</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justify: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111111',
  },
  closeButton: {
    padding: 6,
  },
  closeText: {
    fontSize: 20,
    color: '#111111',
    fontWeight: '500',
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 100,
  },
  /* 입력 카드 */
  inputCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 14,
  },
  startDot: {
    backgroundColor: '#00F0A8',
  },
  endDot: {
    backgroundColor: '#1E202C',
  },
  inputBox: {
    flex: 1,
  },
  label: {
    fontSize: 11,
    color: '#868E96',
    fontWeight: '600',
    marginBottom: 2,
  },
  textInput: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
    padding: 0,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F3F5',
    marginVertical: 14,
    marginLeft: 24,
  },
  /* 하단 고정 버튼 */
  bottomFixedArea: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 24,
    backgroundColor: 'transparent',
  },
  submitButton: {
    backgroundColor: '#1E202C',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justify: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});