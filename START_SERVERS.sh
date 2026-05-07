#!/bin/bash

# Stockly - Start Development Servers
# This script starts both frontend and backend servers

echo "🚀 Starting Stockly Development Servers..."
echo ""

# Check if .env files exist
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found"
    echo "   Run: cp .env.example .env"
    exit 1
fi

if [ ! -f server/.env ]; then
    echo "❌ Error: server/.env file not found"
    echo "   Run: cp server/.env.example server/.env"
    exit 1
fi

# Check if Firebase credentials exist
if [ ! -f server/serviceAccountKey.json ]; then
    echo "⚠️  Warning: server/serviceAccountKey.json not found"
    echo "   Download from Firebase Console and save as server/serviceAccountKey.json"
    echo "   Continuing anyway (some features may not work)..."
    echo ""
fi

# Check if node_modules exist
if [ ! -d node_modules ]; then
    echo "📦 Installing frontend dependencies..."
    npm install
fi

if [ ! -d server/node_modules ]; then
    echo "📦 Installing backend dependencies..."
    cd server && npm install && cd ..
fi

echo ""
echo "✅ Starting servers..."
echo ""
echo "📡 Backend:  http://localhost:4000"
echo "🌐 Frontend: http://localhost:3000"
echo "🔌 WebSocket: ws://localhost:4000/ws/market"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Start backend in background
cd server
npm run dev &
BACKEND_PID=$!
cd ..

# Wait a bit for backend to start
sleep 2

# Start frontend in foreground
npm run dev &
FRONTEND_PID=$!

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
