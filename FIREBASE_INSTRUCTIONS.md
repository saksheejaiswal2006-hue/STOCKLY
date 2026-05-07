# 🔥 Get Your Firebase Service Account Key

Your Firebase project is already configured! Now you just need the service account key.

---

## 📋 Your Firebase Project Details

- **Project ID:** `gen-lang-client-0998805201`
- **App ID:** `1:26777973582:web:3dc193be18208a3f5c641f`
- **Firestore Database:** `ai-studio-418c5205-93ed-4a8e-9f88-a9bad6cf1e15`

---

## 🚀 Quick Steps (2 minutes)

### Step 1: Open Firebase Console
Click this direct link to your project:
👉 **https://console.firebase.google.com/project/gen-lang-client-0998805201/settings/serviceaccounts/adminsdk**

### Step 2: Generate Key
1. You'll see "Firebase Admin SDK" section
2. Click **"Generate new private key"** button
3. Click **"Generate key"** in the confirmation dialog
4. A JSON file will download automatically

### Step 3: Save the File
1. Rename the downloaded file to: `serviceAccountKey.json`
2. Move it to: `STOCKLY/server/serviceAccountKey.json`

**Full path should be:**
```
STOCKLY/
└── server/
    └── serviceAccountKey.json  ← Put it here!
```

---

## ✅ Verify It Worked

Run this command to check:
```bash
test -f server/serviceAccountKey.json && echo "✅ Found!" || echo "❌ Not found"
```

---

## 🔐 Security Note

⚠️ **NEVER commit this file to git!**

It's already in `.gitignore`, but double-check:
- Don't share it publicly
- Don't upload to GitHub
- Don't paste it in chat/email

---

## 🎯 What This Key Does

The service account key allows your backend server to:
- ✅ Read/write Firestore database
- ✅ Verify user authentication tokens
- ✅ Manage user data securely
- ✅ Create notifications
- ✅ Handle transactions

---

## 🚀 After You Get the Key

Once you have `server/serviceAccountKey.json`, you're ready to start!

Run:
```bash
./START_SERVERS.sh
```

Or manually:
```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend  
npm run dev
```

---

## 🆘 Troubleshooting

### "Permission denied" when downloading
**Solution:** Make sure you're logged into the correct Google account

### "Generate key button is disabled"
**Solution:** You need Owner or Editor role on the Firebase project

### "File downloaded but can't find it"
**Solution:** Check your Downloads folder, then move it to `server/`

---

**That's it! Get the key and you're ready to trade! 📈**
