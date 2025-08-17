"use client";
import React from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { User } from "next-auth";
import { useTheme } from "@/context/ThemeContext";

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const { data: session } = useSession();
  const user: User = session?.user as User;

  return (
    <nav className="p-4 md:p-5 shadow-md dark:border-b dark:border-white">
      <div className="container mx-auto flex max-md:flex-col justify-between items-center">
        <a className="text-xl font-bold mb-4 md:mb-0" href="#">
          Mystery Message
        </a>
        {session ? (
          <>
            <button
              onClick={() => toggleTheme()}
              className="inline-flex justify-center items-center px-4 py-1 border ml-auto mr-3 bg-[#ede8e8] dark:text-black rounded-md"
            >
              Toggle Dark Mode
            </button>
            <span className="mx-3 bg-[#ede8e8] px-4 py-1 rounded-md dark:text-black">Welcome, {user?.username || user?.email}</span>
            <button className="w-full md:w-auto border px-4 py-1 rounded-md bg-[#ede8e8] dark:text-black" onClick={() => signOut()}>
              LogOut
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => toggleTheme()}
              className="inline-flex justify-center items-center px-4 py-1 border ml-auto mr-6 bg-[#ede8e8] dark:text-black rounded-md"
            >
              Toggle Dark Mode
            </button>
            <Link href="/sign-in">
              <button className="w-full md:w-auto border px-4 py-1 rounded-md bg-[#ede8e8] dark:text-black">Login</button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
