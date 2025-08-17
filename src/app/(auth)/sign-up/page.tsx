"use client";
import React, { use, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Link from "next/link";
import { useDebounceValue } from "usehooks-ts";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import axios from "axios";
import { signUpSchema } from "@/schemas/signUpSchema";
import { Input } from "@/components/ui/input";
import { Loader2, Loader } from "lucide-react";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useTheme } from "@/context/ThemeContext";
import { Button } from "@/components/ui/button";
import { is } from "zod/v4/locales";

const page = () => {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [username, setUsername] = useState("");
  const [usernameMessage, setIsUsernameMessage] = useState("");
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debouncedUsername = useDebounceValue(username, 500);

  //Zod schema for form validation
  const form = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    const checkUsername = async () => {
      if (debouncedUsername[0].length < 1) {
        setIsUsernameMessage("");
        return;
      }
      setIsCheckingUsername(true);
      try {
        const response = await axios(
          `/api/isUniqueUser?username=${debouncedUsername[0]}`
        );
        console.log(response)
        setIsUsernameMessage(response?.data?.message);
      } catch (error: any) {
        console.error("Error checking username:", error);
        setIsUsernameMessage(error?.response?.data?.message || "Error checking username");
      } finally {
        setIsCheckingUsername(false);
      }
    };

    checkUsername();
  }, [debouncedUsername[0]]);

  const onSubmit = async (data: z.infer<typeof signUpSchema>) => {
    setIsSubmitting(true);
    try {
      const response = await axios.post("/api/sign-up", data);
      toast.success(response?.data.message);
      router.replace(`/verify/${username}`);
    } catch (error) {
      console.log("Error in signup", error);
      toast.error("Error in signup");
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <>
      <button
        onClick={() => toggleTheme()}
        className="inline-flex justify-center items-center px-4 py-2 border bg-white dark:text-black absolute right-0 top-0 rounded-md"
      >
        Toggle Dark Mode
      </button>
      <div
        className={`flex justify-center items-center h-screen bg-gray-100 dark:bg-gray-900`}
      >
        <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md dark:bg-gray-800 space-y-8">
          <div className="text-center">
            <h2 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-6">
              Join Mystery Message
            </h2>
            <p className="mb-4">Sign Up to start your anonymous journey</p>
          </div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter Username"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          setUsername(e.target.value);
                        }}
                      />
                    </FormControl>
                    <div className="flex">
                      {isCheckingUsername && <Loader2 className="mr-2 w-4 h-4 animate-spin" />}
                    <p className={`text-sm ${usernameMessage === "Username is available" ? "text-green-500" : "text-red-500"}`}> {usernameMessage}</p>
                    </div>
                    {!usernameMessage && <FormDescription>
                      This is your public display name.
                    </FormDescription>}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter Email" {...field} />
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
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter Password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 w-4 h-4 animate-spin" /> Please
                    wait...
                  </>
                ) : (
                  "Sign Up"
                )}
              </Button>
            </form>
          </Form>
          <div className="text-center">
            <p className="text-sm">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="font-medium text-blue-600 hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default page;
