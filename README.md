# Backend Developer — Skill Test

Backend API implementation for the Backend Developer Skill Test using **Node.js, Express.js, MongoDB, and Mongoose**.

The application provides user authentication with session tracking, order and truck management, geospatial truck tracking, geofencing, and distance calculation using Turf.js.

---

## Tech Stack

- **Node.js**
- **Express.js**
- **MongoDB**
- **Mongoose**
- **bcrypt** — password hashing
- **Turf.js** — geospatial distance calculation
- **Moment Timezone** — timezone handling
- **HTTP Errors** — structured HTTP errors
- **Express Rate Limit** — request rate limiting
- **Nodemon** — development server

---

## Features

### Authentication

- User registration
- User login
- Password hashing using bcrypt
- Session tracking
- Session expiration
- Logout with session invalidation
- Change password
- Password complexity validation

### Orders

- Create order
- Get all orders belonging to the authenticated user
- Get order detail
- Update order
- Delete order
- Order status transition validation
- Order ownership protection
- Geospatial destination index

### Trucks

- Create truck
- Get all trucks belonging to the authenticated user
- Get truck detail
- Update truck
- Delete truck
- Update truck location
- Truck ownership protection
- Geospatial location index

### Geofencing

- Configurable geofence radius
- Detect truck arrival
- Detect truck departure
- Log geofence events
- Calculate distance between truck and order destination
- Turf.js based distance calculation

---

# Requirements

Before running the application, make sure the following are installed:

- Node.js
- npm
- MongoDB

Recommended:

```bash
node -v
npm -v
mongod --version
```

---

# Installation

Clone the repository:

```bash
git clone https://github.com/AliAbdurohman16/backend-skill-test.git
```

Go to the project directory:

```bash
cd backend-skill-test
```

Install dependencies:

```bash
npm install
```

---

# Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
NODE_ENV=development
TIME_ZONE=Asia/Jakarta

MONGODB_URI=mongodb://localhost:27017/skill-test

SESSION_TTL_DAYS=7
GEOFENCE_RADIUS_METERS=500
```

### Environment Variables Description

| Variable                 | Description               | Example                                |
| ------------------------ | ------------------------- | -------------------------------------- |
| `PORT`                   | Application port          | `3000`                                 |
| `NODE_ENV`               | Application environment   | `development`                          |
| `TIME_ZONE`              | Application timezone      | `Asia/Jakarta`                         |
| `MONGODB_URI`            | MongoDB connection URI    | `mongodb://localhost:27017/skill-test` |
| `SESSION_TTL_DAYS`       | Session lifetime in days  | `7`                                    |
| `GEOFENCE_RADIUS_METERS` | Geofence radius in meters | `500`                                  |

> **Note:** `.env` must not be committed to the repository if it contains sensitive credentials.

A `.env.example` file can be provided for repository setup:

```env
PORT=3000
NODE_ENV=development
TIME_ZONE=Asia/Jakarta

MONGODB_URI=mongodb://localhost:27017/skill-test

SESSION_TTL_DAYS=7
GEOFENCE_RADIUS_METERS=500
```

---

# Running the Application

## Development

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:3000
```

## Production

```bash
npm start
```

---

# Seed / Dummy Data

The project includes a seed script to create dummy users, trucks, and orders.

Run:

```bash
npm run seed
```

The seed script clears the existing users, trucks, and orders before inserting fresh dummy data.

### Dummy Users

| Username        | Password       |
| --------------- | -------------- |
| `aliabdurohman` | `Password123!` |
| `johndoe`       | `Password123!` |

The seed data creates relationships between users, trucks, and orders so the API can be tested immediately.

Example relationship:

```text
Ali Abdurohman
├── Truck B 4567 ABC
│   └── Order: Electronic Equipment
│
├── Truck B 7890 XYZ
│   └── Order: Office Furniture
│
└── Order: Computer Equipment

John Doe
└── Truck D 1234 DEF
    └── Order: Industrial Equipment
```

---

# API Base URL

```text
http://localhost:3000/api
```

---

# Authentication

Protected endpoints require a valid session token.

After successful login, the API returns:

```json
{
  "status": "success",
  "message": "User logged in successfully",
  "data": {
    "token": "SESSION_TOKEN",
    "expiresAt": "2026-08-15T10:00:00.000Z",
    "user": {
      "id": "USER_ID",
      "fullname": "Ali Abdurohman",
      "username": "aliabdurohman"
    }
  }
}
```

Use the returned token in the request header:

```http
Authorization: Bearer SESSION_TOKEN
```

---

# API Endpoints

## Authentication

### Register

```http
POST /api/auth/register
```

Register a new user.

#### Request Body

```json
{
  "fullname": "Ali Abdurohman",
  "username": "aliabdurohman",
  "password": "Password123!"
}
```

#### Password Requirements

The password must:

- Have at least 8 characters
- Contain at least one uppercase letter
- Contain at least one lowercase letter
- Contain at least one number
- Contain at least one special character

Example:

```text
Password123!
```

---

### Login

```http
POST /api/auth/login
```

Authenticate a user and create a new active session.

#### Request Body

```json
{
  "username": "aliabdurohman",
  "password": "Password123!"
}
```

The response contains a session token that must be used for protected endpoints.

---

### Logout

```http
POST /api/auth/logout
```

**Authentication required.**

Invalidates the current session token only.

#### Headers

```http
Authorization: Bearer SESSION_TOKEN
```

---

### Change Password

```http
PATCH /api/auth/users/password
```

**Authentication required.**

Changes the authenticated user's password.

#### Request Body

```json
{
  "currentPassword": "Password123!",
  "newPassword": "NewPassword123!"
}
```

The current password must be valid.

After changing the password, active sessions are invalidated and the user must log in again.

---

# Orders

All order endpoints require authentication.

Orders are scoped to the authenticated user. A user can only view, modify, or delete their own orders.

---

### Get Orders

```http
GET /api/orders
```

Returns all orders belonging to the authenticated user.

#### Headers

```http
Authorization: Bearer SESSION_TOKEN
```

---

### Get Order

```http
GET /api/orders/:id
```

Returns a specific order belonging to the authenticated user.

Example:

```http
GET /api/orders/6a7704fb5207f8cd31e91212
```

---

### Create Order

```http
POST /api/orders
```

Creates an order for the authenticated user.

#### Request Body

```json
{
  "item": "Electronic Equipment",
  "destination": {
    "lat": -6.1751,
    "lng": 106.865
  },
  "truck": "6a76ff579151df83a821791a"
}
```

The destination is stored internally as GeoJSON:

```json
{
  "type": "Point",
  "coordinates": [106.865, -6.1751]
}
```

GeoJSON follows the `[longitude, latitude]` coordinate order.

---

### Update Order

```http
PATCH /api/orders/:id
```

Updates an order belonging to the authenticated user.

#### Example Request

```json
{
  "item": "Electronic Equipment Updated",
  "destination": {
    "lat": -6.1751,
    "lng": 106.865
  },
  "truck": "6a76ff579151df83a821791a"
}
```

The endpoint validates that the selected truck belongs to the authenticated user.

---

### Delete Order

```http
DELETE /api/orders/:id
```

Deletes an order belonging to the authenticated user.

---

### Update Order Status

```http
PATCH /api/orders/:id/status
```

Updates the order status.

#### Request Body

```json
{
  "status": "start"
}
```

Supported status values:

```text
created
start
done
```

Status transitions are strictly controlled:

```text
created → start → done
```

Invalid transitions are rejected.

Examples:

```text
created → start     ✅
start   → done      ✅

created → done      ❌
start   → created   ❌
done    → start     ❌
done    → created   ❌
```

Once an order reaches `done`, it is considered final.

---

# Trucks

All truck endpoints require authentication.

A user can only access and modify trucks owned by that user.

---

### Get Trucks

```http
GET /api/trucks
```

Returns all trucks owned by the authenticated user.

---

### Get Truck

```http
GET /api/trucks/:id
```

Returns a specific truck owned by the authenticated user.

---

### Create Truck

```http
POST /api/trucks
```

Creates a new truck.

#### Request Body

```json
{
  "policeNumber": "B 4567 ABC",
  "truckType": "Truck Container",
  "location": {
    "lat": -6.1751,
    "lng": 106.865
  }
}
```

---

### Update Truck

```http
PATCH /api/trucks/:id
```

Updates a truck owned by the authenticated user.

#### Example Request

```json
{
  "policeNumber": "B 4567 ABC",
  "truckType": "Truck Container"
}
```

---

### Delete Truck

```http
DELETE /api/trucks/:id
```

Deletes a truck owned by the authenticated user.

---

# Truck Location & Geofencing

### Update Truck Location

```http
PATCH /api/trucks/:id/location
```

Updates the truck's current location.

#### Request Body

```json
{
  "lat": -6.1751,
  "lng": 106.865
}
```

The coordinates are stored as GeoJSON:

```json
{
  "type": "Point",
  "coordinates": [106.865, -6.1751]
}
```

The API also checks for an active order linked to the truck.

If an active order exists, the system calculates the distance between:

```text
Truck Location
       ↓
Order Destination
```

and evaluates the geofence.

---

## Geofence

The configured geofence radius is:

```env
GEOFENCE_RADIUS_METERS=500
```

Therefore:

```text
Distance <= 500 meters
        ↓
     INSIDE
```

and:

```text
Distance > 500 meters
        ↓
     OUTSIDE
```

The system detects:

### Arrival

When a truck moves from outside the geofence into the configured radius:

```json
{
  "eventType": "arrival",
  "isInside": true
}
```

### Departure

When a truck moves from inside the geofence to outside the configured radius:

```json
{
  "eventType": "departure",
  "isInside": false
}
```

Geofence events are logged for the related truck and order.

---

# Truck-to-Order Distance

### Get Distance

```http
GET /api/trucks/:truckId/orders/:orderId/distance
```

Returns the distance between a truck and an order destination.

Both the truck and order must belong to the authenticated user.

#### Example

```http
GET /api/trucks/6a76ff579151df83a821791a/orders/6a7704fb5207f8cd31e91212/distance
```

#### Example Response

```json
{
  "status": "success",
  "message": "Distance between truck and order destination calculated successfully.",
  "data": {
    "truckId": "6a76ff579151df83a821791a",
    "orderId": "6a7704fb5207f8cd31e91212",
    "distance": {
      "meters": 125.42,
      "kilometers": 0.125
    }
  }
}
```

The distance calculation uses **Turf.js**.

---

# Geospatial Indexes

MongoDB `2dsphere` indexes are used for geospatial data.

### Truck Location

The `Truck` model has:

```js
truckSchema.index({
  location: "2dsphere",
});
```

MongoDB index:

```text
location_2dsphere
```

### Order Destination

The `Order` model has:

```js
orderSchema.index({
  destination: "2dsphere",
});
```

MongoDB index:

```text
destination_2dsphere
```

These indexes allow MongoDB to efficiently perform geospatial queries.

The location format follows GeoJSON:

```json
{
  "type": "Point",
  "coordinates": [longitude, latitude]
}
```

---

# Data Ownership & Authorization

The API applies ownership restrictions to prevent users from accessing other users' resources.

### Orders

A user can only access orders where:

```text
order.user === authenticatedUser._id
```

### Trucks

A user can only access trucks where:

```text
truck.owner === authenticatedUser._id
```

### Distance API

The truck and order must both belong to the authenticated user.

This prevents users from calculating distances using another user's resources.

---

# Session Management

User sessions are stored inside the user document.

Each session contains:

- `tokenHash`
- `createdAt`
- `lastUsedAt`
- `expiresAt`

The raw session token is not stored in the database.

Instead:

```text
Session Token
     ↓
Hash
     ↓
tokenHash
     ↓
Stored in MongoDB
```

During logout, only the matching session is removed.

When the password is changed, existing sessions are invalidated and the user must authenticate again.

Default session lifetime:

```env
SESSION_TTL_DAYS=7
```

---

# Project Structure

```text
.
├── config/
│   ├── config.js
│   └── database.js
│
├── controllers/
│   ├── auth/
│   ├── orders/
│   └── trucks/
│
├── endpoints/
│   └── index.js
│
├── middlewares/
│   ├── auth.js
│   ├── globalErrorHandler.js
│   └── timezone.js
│
├── models/
│   ├── User.js
│   ├── Order.js
│   ├── Truck.js
│   └── GeoEvent.js
│
├── routes/
│   ├── authRoute.js
│   ├── orderRoute.js
│   └── truckRoute.js
│
├── postman/
│   └── Skill Test Backend.postman_collection.json
│   └── Skill Test Backend.postman_environment.json
│
├── seeders/
│   └── seed.js
│
├── services/
│   └── geofenceService.js
│
├── utils/
│   ├── geo.js
│   ├── session.js
│   └── geofenceService.js
│
├── .env
├── .env.example
├── .gitignore
├── app.js
├── package-lock.json
├── package.json
└── README.md
```

---

# API Summary

| Method   | Endpoint                                        | Authentication | Description                       |
| -------- | ----------------------------------------------- | -------------: | --------------------------------- |
| `GET`    | `/`                                             |             No | API welcome message               |
| `POST`   | `/api/auth/register`                            |             No | Register user                     |
| `POST`   | `/api/auth/login`                               |             No | Login user                        |
| `POST`   | `/api/auth/logout`                              |            Yes | Logout current session            |
| `PATCH`  | `/api/auth/users/password`                      |            Yes | Change password                   |
| `GET`    | `/api/orders`                                   |            Yes | Get user's orders                 |
| `GET`    | `/api/orders/:id`                               |            Yes | Get user's order                  |
| `POST`   | `/api/orders`                                   |            Yes | Create order                      |
| `PATCH`  | `/api/orders/:id`                               |            Yes | Update order                      |
| `DELETE` | `/api/orders/:id`                               |            Yes | Delete order                      |
| `PATCH`  | `/api/orders/:id/status`                        |            Yes | Update order status               |
| `GET`    | `/api/trucks`                                   |            Yes | Get user's trucks                 |
| `GET`    | `/api/trucks/:id`                               |            Yes | Get user's truck                  |
| `POST`   | `/api/trucks`                                   |            Yes | Create truck                      |
| `PATCH`  | `/api/trucks/:id`                               |            Yes | Update truck                      |
| `DELETE` | `/api/trucks/:id`                               |            Yes | Delete truck                      |
| `PATCH`  | `/api/trucks/:id/location`                      |            Yes | Update truck location             |
| `GET`    | `/api/trucks/:truckId/orders/:orderId/distance` |            Yes | Calculate truck-to-order distance |

---

# Example Testing Flow

A recommended testing sequence:

### 1. Register

```http
POST /api/auth/register
```

### 2. Login

```http
POST /api/auth/login
```

Save the returned session token.

### 3. Create Truck

```http
POST /api/trucks
```

### 4. Create Order

```http
POST /api/orders
```

Assign the truck to the order.

### 5. Start Order

```http
PATCH /api/orders/:id/status
```

```json
{
  "status": "start"
}
```

### 6. Update Truck Location

```http
PATCH /api/trucks/:id/location
```

Move the truck close to the order destination.

This can trigger:

```text
arrival
```

### 7. Move Truck Outside Geofence

Update the truck location so the distance is greater than the configured radius.

This can trigger:

```text
departure
```

### 8. Calculate Distance

```http
GET /api/trucks/:truckId/orders/:orderId/distance
```

### 9. Complete Order

```http
PATCH /api/orders/:id/status
```

```json
{
  "status": "done"
}
```

### 10. Logout

```http
POST /api/auth/logout
```

The current session is invalidated.

---

# Assumptions

The following assumptions were made during implementation:

1. **Authentication**
   - Session-based authentication is implemented using randomly generated session tokens.
   - Session tokens are hashed before being stored in MongoDB.
   - Sessions expire after the configured `SESSION_TTL_DAYS`.

2. **Password Security**
   - Passwords are hashed using bcrypt with a salt round of `12`.
   - Passwords must contain uppercase letters, lowercase letters, numbers, and special characters.
   - Minimum password length is 8 characters.

3. **Order Ownership**
   - Users can only access and modify their own orders.
   - Orders are associated with the authenticated user.

4. **Truck Ownership**
   - Each truck belongs to one user.
   - Users can only access and modify their own trucks.

5. **Order Status**
   - The allowed order statuses are:
     - `created`
     - `start`
     - `done`

   - The only valid transitions are:

```text
created → start → done
```

- Status cannot move backwards.
- `done` is treated as a final state.

6. **Geospatial Coordinates**
   - Locations are stored using GeoJSON `Point`.
   - Coordinates follow MongoDB GeoJSON convention:

```text
[longitude, latitude]
```

7. **Geofencing**
   - The geofence radius is configurable through:

```env
GEOFENCE_RADIUS_METERS=500
```

- A truck is considered inside the geofence when its distance from the order destination is less than or equal to the configured radius.
- Arrival is detected when the truck enters the geofence.
- Departure is detected when the truck leaves the geofence.

8. **Active Order**
   - Truck location updates check the latest non-completed order linked to the truck.
   - Completed (`done`) orders are ignored during active geofence processing.

9. **Distance Calculation**
   - Turf.js is used to calculate the distance between truck location and order destination.
   - Distance is returned in meters and kilometers.

10. **Timezone**
    - The application uses the configured timezone:

```env
TIME_ZONE=Asia/Jakarta
```

---

# Error Handling

The API uses centralized error handling for consistent error responses.

Example:

```json
{
  "status": 400,
  "message": "Invalid order status."
}
```

Common HTTP status codes:

| Status | Meaning               |
| -----: | --------------------- |
|  `200` | Successful request    |
|  `201` | Resource created      |
|  `400` | Invalid request       |
|  `401` | Authentication failed |
|  `404` | Resource not found    |
|  `409` | Resource conflict     |
|  `500` | Internal server error |

---

# Security Considerations

The implementation includes:

- bcrypt password hashing
- Hashed session tokens
- Session expiration
- Session invalidation on logout
- Session invalidation after password change
- Authentication middleware
- Resource ownership validation
- Input validation
- Geolocation validation
- HTTP error handling
- Rate limiting dependency

---

# Database Indexes

The following indexes are used to support common queries and geospatial operations.

### Truck

```text
_id
policeNumber (unique)
owner
location (2dsphere)
```

### Order

```text
_id
user
truck
destination (2dsphere)
```

The geospatial indexes were verified using MongoDB:

```js
db.trucks.getIndexes();
```

and:

```js
db.orders.getIndexes();
```

Expected geospatial indexes:

```text
location_2dsphere
destination_2dsphere
```

---

# NPM Scripts

```bash
# Run development server
npm run dev

# Run production server
npm start

# Reset and generate dummy data
npm run seed
```

---

# API Health Check

The root endpoint can be used to verify that the server is running:

```http
GET /
```

Response:

```json
{
  "message": "Hello welcome to Skill Test!"
}
```

---

# Incomplete / Future Improvements

The core requirements of the skill test have been implemented.

Given additional development time, the following improvements could be considered:

- Add automated unit and integration tests.
- Add API documentation using Swagger/OpenAPI.
- Add request validation using a dedicated validation library such as Joi or Zod.
- Add pagination and filtering for order and truck listing endpoints.
- Improve geofence state persistence by explicitly storing the current inside/outside state instead of relying only on geofence events.
- Add more comprehensive logging and monitoring.
- Add Docker configuration for easier local setup.
- Add CI pipeline for automated linting and testing.
- Improve rate limiting configuration for different endpoint categories.
- Add refresh/session management endpoints if longer-lived authentication is required.

---

# License

This project was created as part of a Backend Developer Skill Test.
