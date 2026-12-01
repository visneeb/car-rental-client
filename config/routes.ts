// Every app path in one place: change a URL here and all links and redirects follow.
export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  bookings: "/bookings",
  profile: "/profile",
  admin: {
    dashboard: "/admin",
    cars: "/admin/cars",
    bookings: "/admin/bookings",
    users: "/admin/users",
    roles: "/admin/roles",
  },
} as const;
