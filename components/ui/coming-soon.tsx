"use client";

import {
  Avatar,
  Button,
  Chip,
  Container,
  Paper,
  Typography,
} from "@mui/material";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { homeFor } from "@/lib/navigation";
import { useUser } from "@/providers/user-context";

/** Placeholder for a page whose API isn't built yet, so its nav link isn't a dead end. */
export function ComingSoon({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  const user = useUser();

  return (
    <Container component="main" maxWidth="sm" sx={{ flex: 1, py: 8 }}>
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 4, sm: 6 },
          borderRadius: 6,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 1.5,
        }}
      >
        <Avatar
          variant="rounded"
          sx={{
            width: 56,
            height: 56,
            bgcolor: "action.hover",
            color: "primary.main",
          }}
        >
          <Icon size={28} aria-hidden />
        </Avatar>
        <Chip
          size="small"
          label="Coming soon"
          color="primary"
          variant="outlined"
        />
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        <Typography color="text.secondary">{description}</Typography>
        <Button
          component={Link}
          href={homeFor(user)}
          variant="contained"
          disableElevation
          sx={{ mt: 1, borderRadius: 999 }}
        >
          Back to home
        </Button>
      </Paper>
    </Container>
  );
}
