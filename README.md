# SwiftCab — Cab Booking System (MERN Stack with MVC Architecture)

A full-stack, responsive Cab Booking System built with the **MERN Stack** (MongoDB, Express.js, React.js, Node.js), clean **MVC architecture**, JWT authentication, role-based access control, backend fare calculation, and **100% pure custom CSS3** (no Bootstrap, Tailwind CSS, or Material UI).

---

## Project Folder Structure

```text
cab_booking_system/
├── README.md
├── backend/
│   ├── config/
│   │   ├── app.js                 # Express app, CORS, middleware & route mounting
│   │   └── db.js                  # MongoDB connection via Mongoose
│   ├── controllers/
│   │   ├── adminController.js     # Admin dashboard, users, bookings & status updates
│   │   ├── authController.js      # Register, login, getMe
│   │   ├── bookingController.js   # Create, my-bookings, details, cancel
│   │   ├── userController.js      # Profile view/update, user bookings
│   │   └── vehicleController.js   # Vehicle CRUD & filtering
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification
│   │   ├── errorMiddleware.js     # Centralized error handler
│   │   ├── notFoundMiddleware.js  # 404 route handler
│   │   └── roleMiddleware.js      # Role-based access control
│   ├── models/
│   │   ├── Booking.js             # Booking Mongoose schema
│   │   ├── User.js                # User Mongoose schema + bcrypt hashing
│   │   └── Vehicle.js             # Vehicle Mongoose schema
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── userRoutes.js
│   │   └── vehicleRoutes.js
│   ├── utils/
│   │   ├── calculateFare.js       # Server-side fare calculation utility
│   │   └── seedData.js            # Sample admin, user, vehicles & bookings seeder
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js                  # Server bootstrap
└── frontend/
    ├── public/
    │   └── images/
    │       ├── hero.jpg
    │       ├── luxury.jpg
    │       ├── mini.jpg
    │       ├── sedan.jpg
    │       └── suv.jpg
    ├── src/
    │   ├── components/
    │   │   ├── Footer.jsx / Footer.css
    │   │   ├── Loader.jsx / Loader.css
    │   │   ├── Navbar.jsx / Navbar.css
    │   │   ├── ProtectedRoute.jsx
    │   │   ├── StatCard.jsx / StatCard.css
    │   │   ├── StatusBadge.jsx / StatusBadge.css
    │   │   ├── VehicleCard.jsx / VehicleCard.css
    │   │   └── VehicleForm.jsx / VehicleForm.css
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── About.jsx / About.css
    │   │   ├── AddVehicle.jsx
    │   │   ├── AdminDashboard.jsx / AdminDashboard.css
    │   │   ├── BookCab.jsx / Booking.css
    │   │   ├── BookingDetails.jsx / BookingDetails.css
    │   │   ├── EditVehicle.jsx
    │   │   ├── Home.jsx / Home.css
    │   │   ├── Login.jsx / Login.css
    │   │   ├── ManageBookings.jsx / ManageBookings.css
    │   │   ├── ManageVehicles.jsx / ManageVehicles.css
    │   │   ├── MyBookings.jsx / MyBookings.css
    │   │   ├── Register.jsx / Register.css
    │   │   ├── UserDashboard.jsx / UserDashboard.css
    │   │   ├── UserProfile.jsx / UserProfile.css
    │   │   ├── VehicleDetails.jsx / VehicleDetails.css
    │   │   ├── VehicleList.jsx / VehicleList.css
    │   │   └── ViewUsers.jsx / ViewUsers.css
    │   ├── services/
    │   │   └── api.js             # Axios instance with JWT interceptor
    │   ├── styles/
    │   │   └── global.css         # CSS variables, typography, reusable UI styles
    │   ├── utils/
    │   │   └── formatters.js
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : places
    VEHICLES ||--o{ BOOKINGS : assigned_to

    USERS {
        ObjectId _id PK
        string name
        string email UK
        string phone
        string password
        string role "user | admin"
        date createdAt
        date updatedAt
    }

    VEHICLES {
        ObjectId _id PK
        string vehicleName
        string vehicleType "Mini | Sedan | SUV | Luxury"
        string registrationNumber UK
        number seatingCapacity
        number pricePerKm
        string image
        string description
        string availabilityStatus "Available | Unavailable | Maintenance"
        date createdAt
        date updatedAt
    }

    BOOKINGS {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId vehicleId FK
        string pickupLocation
        string dropLocation
        date journeyDate
        string journeyTime
        number distance
        number estimatedFare
        string bookingStatus "Pending | Confirmed | Completed | Cancelled"
        date createdAt
        date updatedAt
    }
```

---

## Fare Calculation Formula

Implemented in `backend/utils/calculateFare.js` and strictly enforced on the backend during booking creation:

```text
Estimated Fare = Distance (km) × Price Per Km (₹)
Example: 20 km × ₹15 = ₹300
```

---

## Environment Configuration

### Backend (`backend/.env`)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/cab_booking_system
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Execution

### 1. Prerequisites
- Node.js (v18+)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 2. Install Backend & Seed Database

```bash
cd backend
npm install
# Copy .env.example to .env and update values if needed
npm run seed
npm run dev
```

Seeded demo credentials:
- **Admin:** `admin@swiftcab.com` / `Admin@123`
- **User:** `user@swiftcab.com` / `User@123`

### 3. Install & Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## REST API Documentation

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register user (`name`, `email`, `phone`, `password`, `confirmPassword`) |
| POST | `/api/auth/login` | Public | Authenticate user and return JWT |
| GET | `/api/auth/me` | Private | Get currently logged-in user |

### Users (`/api/users`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/users/profile` | Private | Get user profile + booking stats |
| PUT | `/api/users/profile` | Private | Update profile (and optional password change) |
| GET | `/api/users/bookings` | Private | Get current user's bookings |

### Vehicles (`/api/vehicles`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/vehicles` | Public | List vehicles (`?vehicleType=&availabilityStatus=&search=&sort=`) |
| GET | `/api/vehicles/:id` | Public | Get single vehicle details |
| POST | `/api/vehicles` | Admin | Add a new vehicle |
| PUT | `/api/vehicles/:id` | Admin | Update vehicle details or availability |
| DELETE | `/api/vehicles/:id` | Admin | Delete vehicle (blocked if active bookings exist) |

### Bookings (`/api/bookings`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/bookings` | Private | Create booking with backend-validated fare |
| GET | `/api/bookings/my-bookings` | Private | List logged-in user's bookings |
| GET | `/api/bookings/:id` | Private | View booking details (owner or admin only) |
| PUT | `/api/bookings/:id/cancel` | Private | Cancel `Pending` or `Confirmed` booking (owner or admin) |

### Admin (`/api/admin`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/dashboard` | Admin | Summary metrics, revenue, and recent bookings |
| GET | `/api/admin/users` | Admin | List all registered users with booking counts |
| GET | `/api/admin/bookings` | Admin | List all bookings (`?status=`) |
| PUT | `/api/admin/bookings/:id/status` | Admin | Update status (`Pending`, `Confirmed`, `Completed`, `Cancelled`) |

### Health Check
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/health` | Public | Check API health status |

---

## Testing Checklist

1. Start MongoDB, run `npm run seed`, and start backend (`http://localhost:5000`).
2. Test `GET /api/health` and `GET /api/vehicles`.
3. Register a new user via `/register`, log in via `/login`, and verify role is `user`.
4. Update user profile and confirm persistence after reload.
5. Book a cab on `/book` (e.g., 20 km × ₹15/km = ₹300) and verify backend-calculated fare on `/bookings/:id`.
6. Confirm ownership security: users cannot view/cancel other users' bookings or access `/api/admin/*`.
7. Log in as admin (`admin@swiftcab.com` / `Admin@123`), verify `/admin/dashboard` stats, add/edit/delete a vehicle, update booking status, and inspect `/admin/users`.
8. Run `npm run build` in `frontend/` to verify production bundle builds cleanly.
#   A _ C a b _ B o o k i n g _ S y s t e m  
 