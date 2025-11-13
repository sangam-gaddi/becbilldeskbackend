#!/bin/bash

echo "=========================================="
echo "🚀 STARTING CLERK TEST"
echo "=========================================="
echo ""

# Kill any existing Next.js processes
pkill -f "next dev" 2>/dev/null
sleep 2

echo "✅ Starting dev server..."
echo ""
npm run dev &

# Wait for server to start
sleep 5

echo ""
echo "=========================================="
echo "✅ SERVER STARTED!"
echo "=========================================="
echo ""
echo "📍 Test URL:"
echo "   http://localhost:3000/test-clerk"
echo ""
echo "📋 Instructions:"
echo "   1. Open the URL above in your browser"
echo "   2. Click 'Sign Up' button"
echo "   3. Create account with:"
echo "      • Email: test@example.com"
echo "      • Password: Test123456"
echo "   4. You should be signed in automatically"
echo ""
echo "🔍 Verify in Clerk Dashboard:"
echo "   https://dashboard.clerk.com/apps/rare-bluegill-26/users"
echo ""
echo "⚠️  TROUBLESHOOTING:"
echo "   • If signup modal doesn't appear → Check browser console"
echo "   • If error 'Invalid publishable key' → Keys are wrong"
echo "   • If error 'Email verification required' → Disable in Clerk Dashboard"
echo ""
echo "Press Ctrl+C to stop the server"
echo "=========================================="
echo ""
