import client from './client';

/**
 * 🌟 [API 1] 출발역/도착역 소요 시간(분) 조회
 * @param {string} start - 출발역 (예: "강남역")
 * @param {string} end - 도착역 (예: "안양역")
 */
export const getTransitDuration = async (start, end) => {
  try {
    const response = await client.get('/transit/duration', {
      params: { start, end },
    });
    return response.data; // { startStation: "강남역", endStation: "안양역", duration: 50 }
  } catch (error) {
    console.error('❌ 이동시간 조회 에러:', error);
    throw error;
  }
};

/**
 * 🌟 [API 2] 이동 시간 및 선호 장르 기반 도서 추천
 * @param {number} duration - 이동시간 (분)
 * @param {Array<string>} preferredGenres - 프론트 버튼에서 선택된 장르 배열 (예: ["소설", "수필"])
 */
export const getBookRecommendations = async (duration, preferredGenres) => {
  try {
    const response = await client.post('/books/recommend', {
      duration: duration,
      preferredGenres: preferredGenres,
    });
    return response.data; // [{ isbn: "9788937428234", score: 88 }, ...]
  } catch (error) {
    console.error('❌ 도서 추천 요청 에러:', error);
    throw error;
  }
};