import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  Clipboard, // 💡 ISBN 복사용 Clipboard import
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@my_library_books';

export default function HomeScreen({ navigation }) {
  // 사용자가 직접 변경할 수 있는 '이번 달 완독 권수' 상태
  const [completedBooks, setCompletedBooks] = useState(8);

  // 모달 제어 및 임시 입력값 상태
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [tempCount, setTempCount] = useState(String(completedBooks));

  // 🌟 내 서재 목록 상태 (제목 + ISBN만 저장)
  const [myLibrary, setMyLibrary] = useState([]);

  // 🌟 화면으로 돌아올 때마다 서재 목록을 실시간으로 갱신
  useFocusEffect(
    useCallback(() => {
      loadMyLibrary();
    }, [])
  );

  const loadMyLibrary = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        setMyLibrary(JSON.parse(data));
      } else {
        setMyLibrary([]);
      }
    } catch (e) {
      console.log('서재 데이터를 불러오는데 실패했습니다.', e);
    }
  };

  // 📋 ISBN 클립보드 복사 함수
  const handleCopyIsbn = (isbn) => {
    Clipboard.setString(isbn);
    Alert.alert('복사 완료', `ISBN (${isbn})이 클립보드에 복사되었습니다.`);
  };

  // 🗑️ 서재 항목 삭제 함수
  const handleDeleteBook = (isbn, title) => {
    Alert.alert('도서 삭제', `'${title}'을(를) 서재에서 삭제하시겠습니까?`, [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            const updated = myLibrary.filter((item) => item.isbn !== isbn);
            setMyLibrary(updated);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          } catch (e) {
            Alert.alert('오류', '삭제 도중 문제가 발생했습니다.');
          }
        },
      },
    ]);
  };

  // 완독 권수 저장 함수
  const handleSaveCount = () => {
    const num = parseInt(tempCount, 10);
    if (isNaN(num) || num < 0) {
      Alert.alert('알림', '올바른 숫자(0 이상)를 입력해 주세요.');
      return;
    }
    setCompletedBooks(num);
    setIsModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

      <ScrollView contentContainerStyle={styles.container}>
        {/* 1. 상단 헤더 */}
        <View style={styles.header}>
          <Text style={styles.logoText}>오독오독</Text>
        </View>

        {/* 2. 메인 인사 및 메시지 카드 */}
        <View style={styles.greetingCard}>
          <Text style={styles.greetingSub}>반가워요! 👋</Text>
          <Text style={styles.greetingMain}>
            오늘 출퇴근길에 읽을{'\n'}
            <Text style={styles.highlightText}>맞춤 단편 책</Text>을 찾아볼까요?
          </Text>
        </View>

        {/* 3. 지하철 이동 경로 입력 배너 */}
        <TouchableOpacity
          style={styles.bannerCard}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('RouteSearch')}
        >
          <View style={styles.bannerHeader}>
            <View style={styles.tagBadge}>
              <Text style={styles.tagText}>⏱️ 이동시간 맞춤 독서</Text>
            </View>
            <Text style={styles.routeLink}>경로 설정 ➔</Text>
          </View>

          <Text style={styles.bannerTitle}>지하철 이동 경로를 입력하세요</Text>
          <Text style={styles.bannerSub}>
            소요 시간에 딱 맞춰 끝나는 책을 추천해 드려요.
          </Text>
        </TouchableOpacity>

        {/* 🌟 4. 내 서재 섹션 (제목 + ISBN만 심플하게 표시) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>📚 내 서재</Text>
          <Text style={styles.sectionCount}>{myLibrary.length}권</Text>
        </View>

        {myLibrary.length === 0 ? (
          <View style={styles.emptyLibraryCard}>
            <Text style={styles.emptyLibraryText}>
              담아둔 도서가 없습니다.{'\n'}추천받은 책을 서재에 담아보세요!
            </Text>
          </View>
        ) : (
          myLibrary.map((book) => (
            <View key={book.isbn} style={styles.libraryCard}>
              <View style={styles.bookTextContainer}>
                <Text style={styles.bookTitleText} numberOfLines={1}>
                  {book.title}
                </Text>
                <Text style={styles.bookIsbnText}>ISBN: {book.isbn}</Text>
              </View>

              <View style={styles.actionBtnGroup}>
                <TouchableOpacity
                  style={styles.copyBtn}
                  activeOpacity={0.7}
                  onPress={() => handleCopyIsbn(book.isbn)}
                >
                  <Text style={styles.copyBtnText}>📋 복사</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  activeOpacity={0.7}
                  onPress={() => handleDeleteBook(book.isbn, book.title)}
                >
                  <Text style={styles.deleteBtnText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {/* 5. 나의 독서 리포트 섹션 */}
        <Text style={[styles.sectionTitle, { marginTop: 28 }]}>나의 독서 리포트</Text>

        <View style={styles.reportRow}>
          <TouchableOpacity
            style={styles.reportCardFull}
            activeOpacity={0.8}
            onPress={() => {
              setTempCount(String(completedBooks));
              setIsModalVisible(true);
            }}
          >
            <View style={styles.reportCardHeader}>
              <Text style={styles.reportLabel}>이번 달 완독</Text>
              <Text style={styles.editBadge}>수정 ✏️</Text>
            </View>
            <Text style={styles.reportValue}>
              {completedBooks}<Text style={styles.unitText}> 권</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* 6. 하단 고정 완독 버튼 */}
      <View style={styles.bottomFixedArea}>
        <TouchableOpacity
          style={styles.ctaButton}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('RouteSearch')}
        >
          <Text style={styles.ctaButtonText}>🚀 지금 지하철 탑승하고 완독하기</Text>
        </TouchableOpacity>
      </View>

      {/* 이번 달 완독 권수 변경 모달 */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>이번 달 완독 권수 수정</Text>
            <Text style={styles.modalSub}>이번 달에 완독한 책 권수를 입력해 주세요.</Text>

            <TextInput
              style={styles.countInput}
              keyboardType="number-pad"
              value={tempCount}
              onChangeText={setTempCount}
              selectTextOnFocus
              maxLength={3}
            />

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setIsModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveCount}
              >
                <Text style={styles.saveButtonText}>저장</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingTop: 16,
    paddingBottom: 110,
  },
  /* 헤더 */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111111',
  },
  /* 인사 카드 */
  greetingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  greetingSub: {
    fontSize: 14,
    color: '#868E96',
    marginBottom: 8,
    fontWeight: '500',
  },
  greetingMain: {
    fontSize: 20,
    fontWeight: '700',
    color: '#212529',
    lineHeight: 28,
  },
  highlightText: {
    color: '#00C781',
  },
  /* 배너 카드 */
  bannerCard: {
    backgroundColor: '#1E202C',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
  },
  bannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tagBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  tagText: {
    color: '#00C781',
    fontSize: 12,
    fontWeight: '700',
  },
  routeLink: {
    color: '#A0A5B1',
    fontSize: 13,
    fontWeight: '500',
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  bannerSub: {
    color: '#9095A0',
    fontSize: 13,
  },
  /* 🌟 내 서재 관련 스타일 */
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#212529',
  },
  sectionCount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#00C781',
    marginLeft: 6,
  },
  emptyLibraryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderStyle: 'dashed',
  },
  emptyLibraryText: {
    fontSize: 13,
    color: '#A0A5B1',
    textAlign: 'center',
    lineHeight: 18,
  },
  libraryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  bookTextContainer: {
    flex: 1,
    marginRight: 10,
  },
  bookTitleText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 4,
  },
  bookIsbnText: {
    fontSize: 12,
    color: '#868E96',
    fontWeight: '500',
  },
  actionBtnGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  copyBtn: {
    backgroundColor: '#F1F3F5',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  copyBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#495057',
  },
  deleteBtn: {
    backgroundColor: '#FFF0F0',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  deleteBtnText: {
    fontSize: 12,
  },
  /* 독서 리포트 */
  reportRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  reportCardFull: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  reportCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  reportLabel: {
    fontSize: 14,
    color: '#868E96',
    fontWeight: '600',
  },
  editBadge: {
    fontSize: 12,
    color: '#00C781',
    fontWeight: '700',
    backgroundColor: '#E0F9F0',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  reportValue: {
    fontSize: 32,
    fontWeight: '900',
    color: '#00C781',
  },
  unitText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212529',
  },
  /* 하단 고정 버튼 영역 */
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
    justifyContent: 'center',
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
  /* 모달 스타일 */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#212529',
    marginBottom: 6,
  },
  modalSub: {
    fontSize: 13,
    color: '#868E96',
    marginBottom: 20,
  },
  countInput: {
    width: '60%',
    backgroundColor: '#F1F3F5',
    borderRadius: 12,
    paddingVertical: 12,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    color: '#111111',
    marginBottom: 20,
  },
  modalButtonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F1F3F5',
  },
  cancelButtonText: {
    color: '#495057',
    fontSize: 15,
    fontWeight: '700',
  },
  saveButton: {
    backgroundColor: '#00C781',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});