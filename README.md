# Order Management System

A full-stack order management application with real-time updates, built with FastAPI (backend) and Next.js (frontend).

## Features

- **Authentication**: JWT-based login system with secure token storage
- **Order Management**: Create, view, and update orders with status tracking
- **Real-time Updates**: WebSocket integration for instant status changes across all connected clients
- **Currency Conversion**: External API integration to convert order amounts to USD
- **Responsive UI**: Modern, clean interface built with Tailwind CSS
- **API Documentation**: Auto-generated Swagger/OpenAPI documentation

## Tech Stack

### Backend
- FastAPI - Modern Python web framework
- SQLAlchemy - ORM for database operations
- SQLite - Database (can be swapped for PostgreSQL/MySQL)
- JWT (python-jose) - Authentication
- WebSocket - Real-time communication
- httpx - HTTP client for external API calls

### Frontend
- Next.js 16 - React framework
- React 19 - UI library
- Tailwind CSS - Styling
- TypeScript - Type safety

## Prerequisites

- Python 3.11+
- Node.js 20+
- npm or yarn

## Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd order-management-backend
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Create environment file:
```bash
cp .env.example .env
```

6. Update `.env` with your configuration:
```
DATABASE_URL=sqlite:///./app.db
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd order-management-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env.local
```

4. Update `.env.local` with your API URL:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Running the Application

### Development Mode

#### Backend
```bash
cd order-management-backend
python -m uvicorn app.main:app --reload
```

The backend will run on `http://localhost:8000`

#### Frontend
```bash
cd order-management-frontend
npm run dev
```

The frontend will run on `http://localhost:3000`

### Using Docker

1. Build and start all services:
```bash
docker-compose up --build
```

2. Stop services:
```bash
docker-compose down
```

## API Documentation

Once the backend is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Default Credentials

- Username: `admin`
- Password: `admin123`

## API Endpoints

### Authentication
- `POST /auth/login` - Login and receive JWT token

### Orders
- `GET /orders` - Get all orders (with USD conversion)
- `GET /orders/{order_id}` - Get specific order
- `POST /orders` - Create new order
- `PUT /orders/{order_id}` - Update order status

### WebSocket
- `WS /ws/orders` - Real-time order updates

## Project Structure

```
order-management-system/
├── order-management-backend/
│   ├── app/
│   │   ├── auth/          # Authentication logic
│   │   ├── database/      # Database configuration
│   │   ├── models/        # SQLAlchemy models
│   │   ├── routers/       # API endpoints
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── services/      # Business logic (currency, etc.)
│   │   └── websocket/     # WebSocket manager
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── order-management-frontend/
│   ├── src/
│   │   ├── app/           # Next.js pages
│   │   └── lib/           # Utilities and API client
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
├── docker-compose.yml
└── README.md
```

## Environment Variables

### Backend (.env)
- `DATABASE_URL` - Database connection string
- `SECRET_KEY` - Secret key for JWT encoding
- `ALGORITHM` - JWT algorithm (default: HS256)
- `ACCESS_TOKEN_EXPIRE_MINUTES` - Token expiration time

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL` - Backend API URL

## Development Notes

- The backend uses SQLite by default for simplicity. For production, consider using PostgreSQL or MySQL
- WebSocket connections require `uvicorn[standard]` to be installed
- Currency conversion uses the free ExchangeRate-API. If the service is down, orders will still display with original amounts
- CORS is configured to allow requests from `http://localhost:3000` in development

## Security Considerations

- Change the `SECRET_KEY` in production
- Use HTTPS in production
- Implement rate limiting for API endpoints
- Use environment-specific database credentials
- Add input validation and sanitization

## Future Enhancements

- Unit and integration tests
- PostgreSQL/MySQL support
- Background job processing (Celery)
- Email notifications for order updates
- Advanced filtering and search
- Export orders to CSV/PDF
- User roles and permissions
- Audit logging
