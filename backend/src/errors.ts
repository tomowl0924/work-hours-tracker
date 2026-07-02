// アプリ共通のドメインエラー。
// インフラ層（DB のエラーコード等）をここで定義したドメインエラーに変換し、
// 上位層（service / controller）は DB の詳細を知らずに済むようにする。

export class EmailAlreadyExistsError extends Error {
  constructor(message = "このメールアドレスは既に登録されています") {
    super(message);
    this.name = "EmailAlreadyExistsError";
  }
}

// ログイン失敗。メール不在・パスワード不一致を区別しない
// （どのメールが存在するかを攻撃者に漏らさないため）。
export class InvalidCredentialsError extends Error {
  constructor(message = "メールアドレスまたはパスワードが違います") {
    super(message);
    this.name = "InvalidCredentialsError";
  }
}

// 未認証（トークンが無い・無効・アカウント不在）。
export class UnauthenticatedError extends Error {
  constructor(message = "認証が必要です") {
    super(message);
    this.name = "UnauthenticatedError";
  }
}

// 勤務記録が存在しない、または他アカウントの記録。
// 「存在しない」と「他人のものだから見せない」を区別しない（所有者情報を漏らさないため）。
export class EntryNotFoundError extends Error {
  constructor(message = "勤務記録が見つかりません") {
    super(message);
    this.name = "EntryNotFoundError";
  }
}

// 不正な勤務記録（終了時刻が開始時刻より前・休憩時間が実働時間を超える等）。
export class InvalidEntryError extends Error {
  constructor(message = "不正な勤務記録です") {
    super(message);
    this.name = "InvalidEntryError";
  }
}
