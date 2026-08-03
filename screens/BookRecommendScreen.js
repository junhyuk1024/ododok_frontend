import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// 백엔드 API 호출 함수 import (경로는 프로젝트 구조에 맞게 유지)
import { getBookRecommendations } from '../src/api/transitApi';

// HomeScreen과 공유할 AsyncStorage 키 이름
const STORAGE_KEY = '@my_library_books';

export default function BookRecommendScreen({ route, navigation }) {
  // RouteTimeScreen에서 전달받은 소요시간(duration) 및 선호장르(preferredGenres)
  const { duration = 42, preferredGenres = [] } = route.params || {};

  // 상태 관리
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savedIsbns, setSavedIsbns] = useState([]); // 현재 서재에 담긴 ISBN 목록

  // 화면 진입 시 초기 데이터 로드
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. 기존 서재 저장 목록 로드 (버튼 토글 상태 동기화용)
      const existingData = await AsyncStorage.getItem(STORAGE_KEY);
      if (existingData) {
        const parsed = JSON.parse(existingData);
        setSavedIsbns(parsed.map((b) => b.isbn));
      }

      // 2. 추천 도서 API 호출 (POST /api/v1/books/recommend)
      const recommendData = await getBookRecommendations(duration, preferredGenres);

      if (recommendData && recommendData.length > 0) {
        const formattedBooks = recommendData.map((item, index) => {
          const rawTime =
            item.estimated_time_minutes ??
            item.estimatedTimeMinutes ??
            item.estimatedTime ??
            item.estimateTime ??
            duration;
          const roundedTime = Math.round(rawTime);

          return {
            id: String(index + 1),
            title: item.title || item.bookTitle || `추천 도서 (${item.isbn})`,
            isbn: item.isbn,
            estimatedTime: roundedTime,
            matchRate: item.score ? `${item.score}%` : '90%',
            coverColor: index % 2 === 0 ? '#1E202C' : '#34495E',
            tags:
              preferredGenres.length > 0
                ? preferredGenres.map((g) => `#${g}`)
                : ['#완독맞춤', '#출퇴근길'],
          };
        });

        setBooks(formattedBooks);
      }
    } catch (error) {
      Alert.alert('오류', 'AI 도서 추천 데이터를 가져오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 💡 서재에 담기 / 해제 토글 함수 (AsyncStorage에는 title, isbn만 저장)
  const handleToggleLibrary = async (book) => {
    try {
      const existingData = await AsyncStorage.getItem(STORAGE_KEY);
      let libraryList = existingData ? JSON.parse(existingData) : [];

      const isAlreadySaved = libraryList.some((item) => item.isbn === book.isbn);

      if (isAlreadySaved) {
        // 이미 담겨있으면 삭제
        libraryList = libraryList.filter((item) => item.isbn !== book.isbn);
        setSavedIsbns(savedIsbns.filter((isbn) => isbn !== book.isbn));
        Alert.alert('알림', `'${book.title}'을(를) 서재에서 삭제했습니다.`);
      } else {
        // HomeScreen 규격에 맞춰 제목과 ISBN만 저장
        const newBookItem = {
          title: book.title,
          isbn: book.isbn,
        };
        libraryList.push(newBookItem);
        setSavedIsbns([...savedIsbns, book.isbn]);
        Alert.alert('성공', `'${book.title}'이(가) 서재에 담겼습니다!`);
      }

      // AsyncStorage 갱신
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(libraryList));
    } catch (e) {
      Alert.alert('오류', '서재 저장 중 에러가 발생했습니다.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00C781" />
          <Text style={styles.loadingText}>
            AI가 {duration}분 맞춤 완독 도서를 계산 중입니다...
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          {/* 1. 상단 타이틀 영역 */}
          <View style={styles.headerArea}>
            <Text style={styles.mainTitle}>{duration}분 동안 완독 가능한 추천</Text>
            <Text style={styles.subTitle}>
              남은 이동 시간에 딱 맞춰 읽을 수 있는 큐레이션입니다.
            </Text>
          </View>

          {/* 2. 도서 추천 리스트 */}
          {books.map((item) => {
            const isSaved = savedIsbns.includes(item.isbn);

            return (
              <View key={item.id} style={styles.bookCard}>
                {/* 책 커버 영역 */}
                <View style={[styles.bookCover, { backgroundColor: item.coverColor }]}>
                  <Text style={styles.coverTitleText} numberOfLines={2}>
                    {item.title}
                  </Text>
                </View>

                {/* 책 정보 영역 */}
                <View style={styles.bookInfo}>
                  {/* 상단: 책 제목 & 매칭률 뱃지 */}
                  <View style={styles.cardHeader}>
                    <Text style={styles.bookTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <View style={styles.matchBadge}>
                      <Text style={styles.matchBadgeText}>{item.matchRate} 매칭</Text>
                    </View>
                  </View>

                  {/* ISBN 표기 */}
                  <Text style={styles.bookIsbn}>ISBN: {item.isbn}</Text>

                  {/* 예상 소요 시간 표시 */}
                  <View style={styles.timeRow}>
                    <Text style={styles.timeIcon}>⏱️</Text>
                    <Text style={styles.timeText}>
                      예상 소요 시간 : <Text style={styles.timeHighlight}>{item.estimatedTime}분</Text>
                    </Text>
                  </View>

                  {/* 해시태그 목록 */}
                  <View style={styles.tagRow}>
                    {item.tags.map((tag, idx) => (
                      <View key={idx} style={styles.tagChip}>
                        <Text style={styles.tagChipText}>{tag}</Text>
                      </View>
                    ))}
                  </View>

                  {/* 📌 [서재에 담기] 직행 버튼 */}
                  <TouchableOpacity
                    style={[
                      styles.libraryBtn,
                      isSaved && styles.libraryBtnSaved,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => handleToggleLibrary(item)}
                  >
                    <Text style={[styles.libraryBtnText, isSaved && styles.libraryBtnSavedText]}>
                      {isSaved ? '✅ 서재에 담김' : '📌 서재에 담기'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    fontWeight: '600',
    color: '#495057',
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  headerArea: {
    marginBottom: 20,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111111',
    marginBottom: 6,
  },
  subTitle: {
    fontSize: 13,
    color: '#868E96',
    fontWeight: '500',
  },
  bookCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  bookCover: {
    width: 80,
    height: 120,
    borderRadius: 12,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  coverTitleText: {
    color: '#00F0A8',
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
  },
  bookInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  bookTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#212529',
    flex: 1,
    marginRight: 8,
  },
  matchBadge: {
    backgroundColor: '#D1F8EC',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  matchBadgeText: {
    color: '#00C781',
    fontSize: 11,
    fontWeight: '800',
  },
  bookIsbn: {
    fontSize: 12,
    color: '#868E96',
    marginBottom: 6,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  timeIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#495057',
    fontWeight: '600',
  },
  timeHighlight: {
    fontSize: 13,
    fontWeight: '800',
    color: '#00C781',
  },
  tagRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  tagChip: {
    backgroundColor: '#F1F3F5',
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 6,
  },
  tagChipText: {
    fontSize: 10,
    color: '#868E96',
    fontWeight: '600',
  },
  /* 서재에 담기 버튼 스타일 */
  libraryBtn: {
    backgroundColor: '#1E202C',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  libraryBtnSaved: {
    backgroundColor: '#D1F8EC',
    borderWidth: 1,
    borderColor: '#00C781',
  },
  libraryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  libraryBtnSavedText: {
    color: '#00C781',
  },
});