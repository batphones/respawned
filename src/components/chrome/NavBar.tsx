import Link from "next/link";
import { getSessionUser } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { signOut } from "@/app/actions/auth";

const PUBLIC_LINKS = [
  { href: "/discover", label: "Discover" },
  { href: "/search", label: "Search" },
];

export async function NavBar() {
  const user = await getSessionUser();

  let username: string | null = null;
  if (user) {
    try {
      const profile = await prisma.profile.findUnique({
        where: { id: user.id },
        select: { username: true },
      });
      username = profile?.username ?? null;
    } catch {
      username = null; // DB not reachable — degrade gracefully
    }
  }

  const links = [
    ...PUBLIC_LINKS,
    ...(user
      ? [
          { href: "/review/new", label: "+ Log" },
          {
            href: username ? `/profile/${username}` : "/settings",
            label: "Profile",
          },
          { href: "/settings", label: "Settings" },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b-2 border-bean bg-bloodred text-vanilla shadow-window">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5">
        <Link href="/" className="group flex items-baseline gap-2">
          <span className="font-display text-2xl font-black tracking-tight group-hover:text-vanilla-deep">
            respawned.
          </span>
          <span className="hidden font-pixel text-[9px] uppercase opacity-80 sm:inline">
            v0.1 // press start
          </span>
        </Link>
        <span className="mx-2 hidden h-4 flex-1 bg-titlebar-lines md:block" aria-hidden="true" />
        <ul className="flex flex-wrap items-center gap-1">
          {links.map((l) => (
            <li key={l.label}>
              <Link
                href={l.href}
                className="inline-flex min-h-9 items-center border-2 border-transparent px-3 py-1 font-body text-sm font-medium hover:border-vanilla/60 hover:bg-bean/30"
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            {user ? (
              <form action={signOut}>
                <button
                  type="submit"
                  className="inline-flex min-h-9 items-center border-2 border-vanilla/60 px-3 py-1 font-body text-sm font-medium hover:bg-bean/30"
                >
                  Sign out
                </button>
              </form>
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-9 items-center border-2 border-vanilla/60 px-3 py-1 font-body text-sm font-medium hover:bg-bean/30"
              >
                Log in
              </Link>
            )}
          </li>
        </ul>
      </nav>
    </header>
  );
}
