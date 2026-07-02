import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8 text-center">
      <div className="flex flex-col gap-3">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          勤怠記録
        </h1>
        <p className="text-balance text-base text-black/60 dark:text-white/60">
          ログインして勤務時間を記録しましょう。
        </p>
      </div>

      <LoginForm />
    </main>
  );
}
