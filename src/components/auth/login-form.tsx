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
import { useAuth, useFirestore } from "@/firebase";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { FirebaseError } from "firebase/app";
import { cn } from "@/lib/utils";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  UserCredential,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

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
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [adminJustCreated, setAdminJustCreated] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsAuthLoading(true);

    if (userType === "admin") {
      if (!auth || !firestore) {
        setIsAuthLoading(false);
        return;
      }
      const adminEmail = "admin@gmail.com";
      const adminPassword = "admin123";

      if (values.email !== adminEmail || values.password !== adminPassword) {
        toast({
          variant: "destructive",
          title: "Sign In Failed",
          description: "Invalid email or password for admin.",
        });
        setIsAuthLoading(false);
        return;
      }

      try {
        await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
        router.push("/admin/dashboard");
      } catch (error) {
        if (error instanceof FirebaseError && error.code === 'auth/user-not-found') {
          try {
            const userCredential = await createUserWithEmailAndPassword(auth, adminEmail, adminPassword);
            const adminRoleRef = doc(firestore, 'roles_admin', userCredential.user.uid);
            await setDoc(adminRoleRef, { createdAt: serverTimestamp() });
            
            setAdminJustCreated(true);
            toast({
              title: "Admin Account Created",
              description: "The admin user has been successfully set up."
            });

          } catch (signUpError) {
             toast({
                variant: "destructive",
                title: "Admin Setup Failed",
                description: "Could not create the default admin account.",
             });
          }
        } else {
          toast({
            variant: "destructive",
            title: "Admin Sign In Failed",
            description: (error as Error).message || "An unknown error occurred.",
          });
        }
      } finally {
        setIsAuthLoading(false);
      }
      return;
    }
    
    if (!auth || !firestore) {
      setIsAuthLoading(false);
      return;
    }

    try {
      let userCredential: UserCredential;
      if (isSignUp) {
        userCredential = await createUserWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
        const user = userCredential.user;
        const userDocRef = doc(firestore, "users", user.uid);
        const academicRecordId = `record_for_${user.uid}`;
        await setDoc(userDocRef, {
          id: user.uid,
          email: user.email,
          name: values.email.split('@')[0],
          academicRecordId: academicRecordId,
        });
        const academicRecordRef = doc(firestore, "users", user.uid, "academicRecords", academicRecordId);
        await setDoc(academicRecordRef, {
          id: academicRecordId,
          studentId: user.uid,
          grades: JSON.stringify({ "Status": "New student, no academic data yet." }),
        });
      } else {
        userCredential = await signInWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
      }
      router.push('/student/dashboard');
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
    } finally {
        setIsAuthLoading(false);
    }
  }

  const isLoading = isAuthLoading;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <BookOpen className="w-12 h-12 text-primary" />
        </div>
        <CardTitle className="text-2xl font-headline">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {adminJustCreated && userType === 'admin' ? (
        <>
          <CardContent>
            <p className="text-sm text-center text-muted-foreground">
              The admin account has been created. You can now access the dashboard.
            </p>
          </CardContent>
          <CardFooter>
            <Button className="w-full" asChild>
              <Link href="/admin/dashboard">Proceed to Dashboard</Link>
            </Button>
          </CardFooter>
        </>
      ) : (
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
                        placeholder={userType === 'admin' ? "admin@gmail.com" : "name@example.com"}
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
                      {userType === 'student' && (
                          <Link
                          href="#"
                          className={cn(
                              "text-sm font-medium text-primary hover:underline",
                              isLoading && "pointer-events-none opacity-50"
                          )}
                          >
                          Forgot password?
                          </Link>
                      )}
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
              {userType === 'student' && (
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
              )}
            </CardFooter>
          </form>
        </Form>
      )}
    </Card>
  );
}
