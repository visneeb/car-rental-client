// Every app path in one place: change a URL here and all links and redirects follow.
export const ROUTES = {
  home: "/",
  /** Cars in one country, by its code, or one of its cities; "all" for every country. */
  destination: (code: string, city?: string) =>
    `/?country=${code}${city ? `&city=${encodeURIComponent(city)}` : ""}`,
  car: (id: string) => `/cars/${id}`,
  login: "/login",
  register: "/register",
  bookings: "/bookings",
  profile: "/profile",
  admin: {
    dashboard: "/admin",
    cars: "/admin/cars",
    addOns: "/admin/add-ons",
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
    reports: "/admin/reports",
  },
} as const;
