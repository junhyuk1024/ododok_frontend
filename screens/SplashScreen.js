import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    // 2초(2000ms) 후 메인 홈(Home) 화면으로 이동
    const timer = setTimeout(() => {
      navigation.replace('Home'); // replace를 사용하여 뒤로가기 버튼으로 스플래시에 다시 오지 않도록 설정
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#181924" />

      {/* 중앙 브랜드 영역 */}
      <View style={styles.centerContent}>
        {/* 아이콘 에워싸는 네온 민트 박스 */}
        <View style={styles.iconBox}>
          <Text style={styles.bookIcon}>📖</Text>
        </View>

        {/* 브랜드 타이틀 & 슬로건 */}
        <Text style={styles.title}>오독오독</Text>
        <Text style={styles.subtitle}>오고 가며 맛보는 한 점의 독서</Text>
      </View>

      {/* 하단 뱃지 & 인디케이터 영역 */}
      <View style={styles.bottomContent}>
        {/* 이동시간 맞춤 완독 플랫폼 뱃지 */}
        <View style={styles.badgeContainer}>
          <Text style={styles.badgeIcon}>⏱️</Text>
          <Text style={styles.badgeText}>이동시간 맞춤 완독 플랫폼</Text>
        </View>

        {/* 3점 도트 인디케이터 */}
        <View style={styles.indicatorRow}>
          <View style={[styles.dot, styles.activeDot]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        {/* 버전을 나타내는 텍스트 */}
        <Text style={styles.versionText}>v1.0.0</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181924', // 시안과 동일한 다크 배경
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 40,
  },
  /* 중앙 로고 & 타이틀 */
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBox: {
    width: 90,
    height: 90,
    backgroundColor: '#00F0A8', // 형광 민트 배경
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    // 은은한 아우라 그림자 효과
    shadowColor: '#00F0A8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  bookIcon: {
    fontSize: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#9095A0',
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  /* 하단 요소 */
  bottomContent: {
    alignItems: 'center',
    width: '100%',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 24,
    marginBottom: 24,
  },
  badgeIcon: {
    fontSize: 13,
    marginRight: 6,
  },
  badgeText: {
    color: '#00F0A8',
    fontSize: 13,
    fontWeight: '700',
  },
  indicatorRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34384A',
  },
  activeDot: {
    backgroundColor: '#00F0A8',
  },
  versionText: {
    fontSize: 12,
    color: '#52586B',
    fontWeight: '500',
  },
});