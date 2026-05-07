#!/bin/bash

echo "🔍 Checking Stockly Setup..."
echo ""

# Check frontend .env
if [ -f .env ]; then
    echo "✅ Frontend .env exists"
    if grep -q "GEMINI_API_KEY" .env; then
        echo "   ✅ Gemini API key configured"
    else
        echo "   ⚠️  Gemini API key not found"
    fi
else
    echo "❌ Frontend .env missing"
fi

echo ""

# Check backend .env
if [ -f server/.env ]; then
    echo "✅ Backend .env exists"
    if grep -q "GEMINI_API_KEY" server/.env; then
        echo "   ✅ Gemini API key configured"
    else
        echo "   ⚠️  Gemini API key not found"
    fi
else
    echo "❌ Backend .env missing"
fi

echo ""

# Check Firebase service account key
if [ -f server/serviceAccountKey.json ]; then
    echo "✅ Firebase service account key exists"
    echo "   📍 Location: server/serviceAccountKey.json"
    
    # Check if it's valid JSON
    if python3 -m json.tool server/serviceAccountKey.json > /dev/null 2>&1; then
        echo "   ✅ Valid JSON format"
    else
        echo "   ⚠️  Invalid JSON format"
    fi
else
    echo "❌ Firebase service account key missing"
    echo "   📍 Expected: server/serviceAccountKey.json"
    echo "   📖 See: FIREBASE_INSTRUCTIONS.md"
fi

echo ""

# Check node_modules
if [ -d node_modules ]; then
    echo "✅ Frontend dependencies installed"
else
    echo "⚠️  Frontend dependencies not installed (run: npm install)"
fi

if [ -d server/node_modules ]; then
    echo "✅ Backend dependencies installed"
else
    echo "⚠️  Backend dependencies not installed (run: cd server && npm install)"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Final status
if [ -f .env ] && [ -f server/.env ] && [ -f server/serviceAccountKey.json ] && [ -d node_modules ] && [ -d server/node_modules ]; then
    echo ""
    echo "🎉 ALL CHECKS PASSED! You're ready to start!"
    echo ""
    echo "Run: ./START_SERVERS.sh"
    echo ""
else
    echo ""
    echo "⚠️  Some items need attention (see above)"
    echo ""
    if [ ! -f server/serviceAccountKey.json ]; then
        echo "📖 Next step: Get Firebase service account key"
        echo "   See: FIREBASE_INSTRUCTIONS.md"
        echo "   Direct link: https://console.firebase.google.com/project/gen-lang-client-0998805201/settings/serviceaccounts/adminsdk"
    fi
    echo ""
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
