#!/bin/bash

echo "=========================================="
echo "🚀 STARTING COLLEGE FEE PAYMENT SYSTEM"
echo "=========================================="
echo ""

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "❌ .env.local not found!"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "✅ Environment configured"
echo "✅ Dependencies installed"
echo ""
echo "🌐 Starting development server..."
echo ""
echo "📋 Access points:"
echo "  • Home/Login: http://localhost:3000"
echo "  • Signup: http://localhost:3000/signup"
echo "  • Recovery: http://localhost:3000/recover"
echo "  • Dashboard: http://localhost:3000/dashboard"
echo ""
echo "🧪 Test credentials:"
echo "  • USN: 2BA23IS083"
echo "  • Name: SANGAM GADDI"
echo "  • Department: ISE"
echo "  • Category: COMEDK"
echo ""
echo "⚠️  IMPORTANT:"
echo "  • Save your 12-word recovery phrase!"
echo "  • Write it down before completing signup"
echo ""
echo "=========================================="
echo ""

npm run dev
