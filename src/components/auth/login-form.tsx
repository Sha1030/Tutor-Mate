"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { BookOpen, Loader2 } from "lucide-react";
import { useAuth, useUser, useFirestore } from "@/firebase";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { FirebaseError } from "firebase/app";
import { cn } from "@/lib/utils";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  UserCredential,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

const formSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters.",
  }),
});

type LoginFormProps = {
  userType: "student" | "admin";
  title: string;
  description: string;
};

export function LoginForm({ userType, title, description }: LoginFormProps) {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSignUp, setIsSignUp] = useState(false);
  const { user, isUserLoading } = useUser();
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    // Redirect if user is already logged in, but not while a login is actively being processed.
    if (!isUserLoading && user && !isAuthLoading) {
      const targetPath =
        userType === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      router.replace(targetPath);
    }
  }, [isUserLoading, user, isAuthLoading, router, userType]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth || !firestore) return;
    setIsAuthLoading(true);

    try {
      let userCredential: UserCredential;
      if (isSignUp) {
        userCredential = await createUserWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
        const user = userCredential.user;
        if (userType === "student") {
          const userDocRef = doc(firestore, "users", user.uid);
          const academicRecordId = `record_for_${user.uid}`;
          await setDoc(userDocRef, {
            id: user.uid,
            email: user.email,
            name: values.email.split('@')[0],
            academicRecordId: academicRecordId,
          });
           // Create a default academic record for the new student
          const academicRecordRef = doc(firestore, "users", user.uid, "academicRecords", academicRecordId);
          await setDoc(academicRecordRef, {
            id: academicRecordId,
            studentId: user.uid,
            grades: JSON.stringify({ "Status": "New student, no academic data yet." }),
          });

        } else if (userType === "admin") {
          const adminDocRef = doc(firestore, "roles_admin", user.uid);
          await setDoc(adminDocRef, { id: user.uid, email: user.email });
        }
      } else {
        // Sign In
        userCredential = await signInWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
        const user = userCredential.user;
        if (userType === "admin") {
          const adminDocRef = doc(firestore, "roles_admin", user.uid);
          // Await the write to fix the race condition
          await setDoc(
            adminDocRef,
            { id: user.uid, email: user.email },
            { merge: true }
          );
        } else if (userType === "student") {
          // No update needed on student sign-in for now
        }
      }

      // Redirect on success
      const targetPath =
        userType === "admin" ? "/admin/dashboard" : "/student/dashboard";
      router.push(targetPath);
    } catch (error: any) {
      let description = "An unexpected error occurred. Please try again.";
      if (error instanceof FirebaseError) {
        if (
          error.code === "auth/invalid-credential" ||
          error.code === "auth/wrong-password" ||
          error.code === "auth/user-not-found"
        ) {
          description =
            "Invalid email or password. Please check your credentials and try again.";
        } else if (error.code === "auth/email-already-in-use") {
          description = "An account with this email address already exists.";
        } else {
          description = error.message;
        }
      }

      toast({
        variant: "destructive",
        title: isSignUp ? "Sign Up Failed" : "Sign In Failed",
        description: description,
      });
      // If there's an error, we're no longer in a loading state.
      setIsAuthLoading(false);
    }
    // Don't set isAuthLoading to false in a finally block if a successful redirect is happening
  }

  const isLoading = isUserLoading || isAuthLoading;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <BookOpen className="w-12 h-12 text-primary" />
        </div>
        <CardTitle className="text-2xl font-headline">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="name@example.com"
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Password</FormLabel>
                    <Link
                      href="#"
                      className={cn(
                        "text-sm font-medium text-primary hover:underline",
                        isLoading && "pointer-events-none opacity-50"
                      )}
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : isSignUp ? (
                "Sign Up"
              ) : (
                "Sign In"
              )}
            </Button>
            <p className="text-sm text-muted-foreground text-center">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <Button
                variant="link"
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-primary font-medium hover:underline p-0 h-auto"
                disabled={isLoading}
              >
                {isSignUp ? "Sign In" : "Sign up"}
              </Button>
            </p>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
