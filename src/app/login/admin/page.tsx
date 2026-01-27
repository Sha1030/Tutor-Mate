import { LoginForm } from "@/components/auth/login-form";

export default function AdminLoginPage() {
  return (
    <LoginForm
      userType="admin"
      title="Admin Portal"
      description="Sign in to manage TutorMate content and users."
    />
  );
}
