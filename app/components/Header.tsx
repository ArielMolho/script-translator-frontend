"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function Header() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut({ redirect: false });
    toast.success("Logged out successfully!");
    router.push("/");
  };

  return (
    <header className="bg-gray-800 text-white p-4 shadow-md">
      <nav className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold">
          Script Translator
        </Link>
        <div className="flex space-x-4 items-center">
          {status === "authenticated" ? (
            <>
              <Link href="/" className="hover:text-gray-300">
                Home
              </Link>
              <Link href="/drops" className="hover:text-gray-300">
                Drops
              </Link>
              <Link href="/input" className="hover:text-gray-300">
                Input
              </Link>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              >
                Logout
              </button>
            </>
          ) : (
            <Link href="/" className="hover:text-gray-300">
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
