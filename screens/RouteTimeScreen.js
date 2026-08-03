import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';

export default function RouteTimeScreen({ route, navigation }) {
  // route.params 파싱 로직
  const params = route?.params || {};

  const startPoint = params.startPoint || '강남역';
  const destination = params.destination || '안양역';
  
  // 백엔드에서 전달된 duration(예: 50)을 수신, 없을 경우에만 42로 대체
  const duration = params.duration !== undefined ? params.duration : 42;

  const startName = startPoint ? startPoint.split(' ')[0] : '강남역';
  const destName = destination ? destination.split(' ')[0] : '안양역';

  // 실제 이동 시간 적용
  const remainingTime = duration;

  // 장르 다중 선택 상태 (기본 선택값)
  const [selectedGenres, setSelectedGenres] = useState(['소설', '수필']);

  // 선택 가능한 장르 리스트
  const genreList = [
    { id: '1', name: '소설' },
    { id: '2', name: '수필' },
    { id: '3', name: '기록문학' },
  ];

  // 장르 토글 (중복 선택 가능)
  const toggleGenre = (genreName) => {
    if (selectedGenres.includes(genreName)) {
      setSelectedGenres(selectedGenres.filter((item) => item !== genreName));
    } else {
      setSelectedGenres([...selectedGenres, genreName]);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

      <ScrollView contentContainerStyle={styles.container}>
        {/* 1. 상단 경로 타이틀 영역 */}
        <View style={styles.headerArea}>
          <Text style={styles.routeTitle}>
            {startName} ➔ {destName}
          </Text>
          <Text style={styles.routeSub}>지하철 이동 경로</Text>
        </View>

        {/* 2. 남은 시간 강조 다크 카드 */}
        <View style={styles.timeCard}>
          <Text style={styles.timeCardLabel}>하차역까지 남은 시간</Text>
          <Text style={styles.timeCardValue}>
            {remainingTime}
            <Text style={styles.timeCardUnit}>분</Text>
          </Text>
          {/* 🌟 '내 평균 독서 속도' 텍스트 부분 제거 완료 */}
        </View>

        {/* 3. 선호 장르 중복 선택 섹션 */}
        <View style={styles.genreSection}>
          <View style={styles.genreHeader}>
            <Text style={styles.genreTitle}>선호 장르 선택</Text>
            <Text style={styles.genreSub}>중복 선택 가능</Text>
          </View>

          <View style={styles.genreContainer}>
            {genreList.map((item) => {
              const isSelected = selectedGenres.includes(item.name);
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.genreChip,
                    isSelected ? styles.genreChipActive : styles.genreChipInactive,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => toggleGenre(item.name)}
                >
                  <Text
                    style={[
                      styles.genreText,
                      isSelected ? styles.genreTextActive : styles.genreTextInactive,
                    ]}
                  >
                    {isSelected ? '✓ ' : ''}{item.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* 4. 하단 고정 책 추천 버튼 */}
      <View style={styles.bottomFixedArea}>
        <TouchableOpacity
          style={styles.ctaButton}
          activeOpacity={0.85}
          onPress={() =>
            // 3단계 화면(BookRecommendScreen)으로 duration과 선택된 장르 배열 전달
            navigation.navigate('BookRecommend', {
              duration: remainingTime,
              preferredGenres: selectedGenres,
            })
          }
        >
          <Text style={styles.ctaButtonText}>
            {remainingTime}분 맞춤 완독 도서 찾기
          </Text>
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
  container: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 100,
  },
  headerArea: {
    marginBottom: 20,
  },
  routeTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111111',
    marginBottom: 4,
  },
  routeSub: {
    fontSize: 13,
    color: '#868E96',
    fontWeight: '500',
  },
  timeCard: {
    backgroundColor: '#1E202C',
    borderRadius: 24,
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  timeCardLabel: {
    color: '#A0A5B1',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 10,
  },
  timeCardValue: {
    color: '#00F0A8',
    fontSize: 50,
    fontWeight: '900',
  },
  timeCardUnit: {
    fontSize: 30,
    fontWeight: '700',
  },
  /* 장르 선택 영역 */
  genreSection: {
    marginBottom: 20,
  },
  genreHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 12,
    gap: 8,
  },
  genreTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
  },
  genreSub: {
    fontSize: 12,
    color: '#868E96',
    fontWeight: '500',
  },
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  genreChip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  genreChipInactive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E9ECEF',
  },
  genreChipActive: {
    backgroundColor: '#D1F8EC',
    borderColor: '#00C781',
  },
  genreText: {
    fontSize: 14,
    fontWeight: '700',
  },
  genreTextInactive: {
    color: '#495057',
  },
  genreTextActive: {
    color: '#00C781',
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
  ctaButton: {
    backgroundColor: '#00F0A8',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center', // 💡 justify 오타 수정 완료
    shadowColor: '#00F0A8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  ctaButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '800',
  },
});