// Every app path in one place: change a URL here and all links and redirects follow.
export const ROUTES = {
  home: "/",
  car: (id: string) => `/cars/${id}`,
  login: "/login",
  register: "/register",
  bookings: "/bookings",
  profile: "/profile",
  admin: {
    dashboard: "/admin",
    cars: "/admin/cars",
    newCar: "/admin/cars/new",
    newCarOfModel: (modelId: string) => `/admin/cars/new?model=${modelId}`,
    editCar: (id: string) => `/admin/cars/${id}`,
    newModel: "/admin/cars/models/new",
    editModel: (id: string) => `/admin/cars/models/${id}`,
    newCountry: "/admin/countries/new",
    newLocation: "/admin/locations/new",
    bookings: "/admin/bookings",
    users: "/admin/users",
    userLog: (id: string) => `/admin/users/${id}`,
    roles: "/admin/roles",
  },
} as const;
