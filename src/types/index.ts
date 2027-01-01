// 題型定義
export type QuestionType = 'single' | 'multiple';

// 測驗模式：exam 模擬考試（交卷後結算）、training 即時檢誤（逐題回饋）
export type TestMode = 'exam' | 'training';

// 出題方式：full 整卷（選定梯次＋科目，照題號順序）、random 隨機練習（指定題數抽題）
export type OrderMode = 'full' | 'random';

// 題庫類型（十五個內建題庫；自訂題庫以字串代碼另行支援）
export type QuestionBank =
  | 'primary'
  | 'intermediate'
  | 'ai_primary1'
  | 'ai_primary2'
  | 'ai1'
  | 'ai2'
  | 'ai3'
  | 'nz_primary1'
  | 'nz_primary2'
  | 'nz1'
  | 'nz2'
  | 'bi_primary1'
  | 'bi_primary2'
  | 'aiot_primary1'
  | 'aiot_primary2';

// 使用者資料
export interface User {
  id: string;
  name: string;
  createdAt: string;
}

// 選項
export interface Option {
  id: string;
  text: string;
}

/** 題組內容（共用情境／圖片，供多道子題參照） */
export interface QuestionGroupContent {
  /**
   * 題組唯一鍵，格式：questionBank_category_year_groupId，
   * 例如 intermediate_資訊安全防護實務_108_1（year 與題目的 year 欄位一致，
   * 早期梯次 year 為 '108'，後期為 '112-2' 這類格式）。
   */
  groupKey: string;
  /** 題組情境文字（選填） */
  contentText?: string;
  /** 題組圖片 ID 列表，順序即顯示順序；圖片檔名為 {imageId}.png，置於 public/question-images/ */
  imageIds: string[];
}

// 題目
export interface Question {
  id: string;
  questionBank: QuestionBank;
  type: QuestionType;
  question: string;
  options: Option[];
  correctAnswers: string[]; // 正確答案的ID陣列
  explanation?: string;
  /** 梯次，例：'115-1'（早期資安中級為 '108' 這類僅年度格式，照原資料保留） */
  year?: string;
  category?: string;
  /**
   * 題組題時填寫短格式題組編號（例：'1'）。
   * 與 questionBank、category、year 組成 QuestionGroupContent.groupKey 對應，
   * 組法見 utils/questionGroupUtils.ts 的 getQuestionGroupKey。
   */
  questionGroupId?: string;
}

// 使用者答案
export interface UserAnswer {
  questionId: string;
  selectedOptions: string[];
  isCorrect: boolean;
  answeredAt: string;
  /** 未作答（提早交卷或未選答案） */
  unanswered?: boolean;
}

// 測驗記錄
export interface TestRecord {
  id: string;
  userId: string;
  questionBank: QuestionBank;
  mode: TestMode;
  questions: Question[];
  answers: UserAnswer[];
  score: number;
  totalQuestions: number;
  correctCount: number;
  duration: number; // 秒數
  completedAt: string;
  passed: boolean; // 是否及格（70 分以上，iPAS 及格門檻）
  /** 作答科目（category），舊紀錄可能沒有此欄位 */
  category?: string;
  /** 作答梯次（year），不限制或舊紀錄可能沒有此欄位 */
  year?: string;
  /** 出題方式，舊紀錄可能沒有此欄位 */
  orderMode?: OrderMode;
  /** 是否因時間到自動交卷 */
  timedOut?: boolean;
}

// 收藏題目
export interface FavoriteQuestion {
  id: string;
  userId: string;
  questionId: string;
  question: Question;
  favoritedAt: string;
}
