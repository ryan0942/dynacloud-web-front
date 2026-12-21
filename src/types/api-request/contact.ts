/** 聯絡表單上訪客填寫的欄位 */
export interface ContactFormFields {
  /** 姓名 */
  name: string;
  /** 信箱 */
  email: string;
  /** 電話 */
  phone: string;
  /** 訊息 */
  message: string;
}

/** POST /contact 的 body */
export interface PostContactRequest extends ContactFormFields {
  /** reCAPTCHA token：API 向 Google 驗證，只能用一次，不存進 DB */
  recaptchaToken: string;
}

/**
 * 各欄位的長度上限，和 API 的 CreateContactDto（CONTACT_MAX_LENGTH）一致，
 * 對應 DB 欄位 VARCHAR(191) / VARCHAR(1000)。超過時 API 回 400。
 */
export const CONTACT_MAX_LENGTH = {
  name: 191,
  email: 191,
  phone: 191,
  message: 1000,
} as const satisfies Record<keyof ContactFormFields, number>;
