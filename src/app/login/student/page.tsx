import { LoginForm } from "@/components/auth/login-form";

export default function StudentLoginPage() {
  return (
    <LoginForm
      userType="student"
      title="Student Portal"
      description="Sign in to access your personalized learning path."
    />
  );
}
