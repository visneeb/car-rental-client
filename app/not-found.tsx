import { Box, Button, Typography } from "@mui/material";
import { ROUTES } from "@/config/routes";

// Server Component: Next sends this with every page, so it stays free of client logic.
export default function NotFound() {
  return (
    <Box
      component="main"
      sx={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 1.5,
        px: 2,
        py: 8,
        textAlign: "center",
      }}
    >
      <Typography variant="overline" color="primary" sx={{ fontWeight: 600 }}>
        404
      </Typography>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
        Page not found
      </Typography>
      <Typography color="text.secondary">
        This page doesn&apos;t exist yet, or it has moved.
      </Typography>
      <Button
        href={ROUTES.home}
        variant="contained"
        disableElevation
        sx={{ mt: 1, borderRadius: 999 }}
      >
        Back to home
      </Button>
    </Box>
  );
}
