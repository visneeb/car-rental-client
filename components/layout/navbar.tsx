"use client";

import {
  AppBar,
  Box,
  Button,
  Container,
  Skeleton,
  Toolbar,
  Typography,
} from "@mui/material";
import { CarFront, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ROUTES } from "@/config/routes";
import { auth } from "@/lib/api";
import { homeFor, isActiveLink, linksForRoles } from "@/lib/navigation";
import { useUser } from "@/providers/user-context";
import { ThemeToggle } from "./theme-toggle";

export function Navbar() {
  const user = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const links = linksForRoles(user.roles);

  async function signOut() {
    await auth.logout().catch(() => {});
    router.replace(ROUTES.login);
  }

  return (
    <NavbarShell logoHref={homeFor(user)}>
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          display: "flex",
          gap: 0.5,
          flex: 1,
          minWidth: 0,
          overflowX: "auto",
        }}
      >
        {links.map(({ href, label }) => {
          const active = isActiveLink(href, pathname);
          return (
            <Button
              key={href}
              component={Link}
              href={href}
              aria-current={active ? "page" : undefined}
              sx={{
                flexShrink: 0,
                whiteSpace: "nowrap",
                borderRadius: 999,
                px: 1.5,
                color: active ? "primary.main" : "text.secondary",
                bgcolor: active ? "action.selected" : undefined,
              }}
            >
              {label}
            </Button>
          );
        })}
      </Box>

      <ThemeToggle />
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ display: { xs: "none", sm: "block" } }}
      >
        {user.email}
      </Typography>
      <Button
        variant="outlined"
        color="inherit"
        onClick={signOut}
        startIcon={<LogOut size={16} aria-hidden />}
        sx={{ flexShrink: 0, borderRadius: 999, borderColor: "divider" }}
      >
        Sign out
      </Button>
    </NavbarShell>
  );
}

export function NavbarSkeleton() {
  return (
    <NavbarShell logoHref={ROUTES.home}>
      <Box sx={{ display: "flex", gap: 1, flex: 1, minWidth: 0 }}>
        {[72, 96, 64].map((width) => (
          <Skeleton
            key={width}
            variant="rounded"
            width={width}
            height={32}
            sx={{ borderRadius: 999 }}
          />
        ))}
      </Box>
      <ThemeToggle />
      <Skeleton
        variant="text"
        width={160}
        sx={{ display: { xs: "none", sm: "block" } }}
      />
      <Skeleton
        variant="rounded"
        width={104}
        height={36}
        sx={{ borderRadius: 999 }}
      />
    </NavbarShell>
  );
}

/* The bar's frame and logo, shared by the navbar and its skeleton. */
function NavbarShell({
  logoHref,
  children,
}: {
  logoHref: string;
  children: ReactNode;
}) {
  return (
    <AppBar
      position="static"
      color="inherit"
      elevation={0}
      sx={{
        borderBottom: 1,
        borderColor: "divider",
        bgcolor: "background.default",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 2 }}>
          <Box
            component={Link}
            href={logoHref}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexShrink: 0,
              color: "inherit",
            }}
          >
            <Box
              component={CarFront}
              aria-hidden
              sx={{ color: "primary.main" }}
            />
            <Typography
              component="span"
              sx={{
                fontSize: "1.125rem",
                fontWeight: 600,
                display: { xs: "none", sm: "inline" },
              }}
            >
              Car Rental
            </Typography>
          </Box>
          {children}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
