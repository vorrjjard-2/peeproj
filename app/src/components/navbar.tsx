import Link from "next/link";
import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/search-bar";

export async function Navbar() {
  const session = await auth();

  return (
    <nav className="border-b px-6 py-3 flex items-center justify-between">
      <Link href="/" className="text-lg font-bold">
        PeeProj
      </Link>

      <div className="flex items-center gap-4 text-sm">
        <Link href="/explore/concepts" className="hover:underline">
          Concepts
        </Link>
        <Link href="/explore/remix" className="hover:underline">
          Remixes
        </Link>
        <div className="w-48">
          <SearchBar />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {session?.user ? (
          <>
            <Link href="/projects/new">
              <Button size="sm">New Project</Button>
            </Link>
            <Link
              href={`/users/${session.user.id}`}
              className="text-sm hover:underline"
            >
              {session.user.name}
            </Link>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <Button variant="ghost" size="sm" type="submit">
                Sign out
              </Button>
            </form>
          </>
        ) : (
          <Link href="/login">
            <Button size="sm">Sign in</Button>
          </Link>
        )}
      </div>
    </nav>
  );
}
