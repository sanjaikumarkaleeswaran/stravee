# 🏃‍♂️ StrideX — Athlete Social & Tracking Platform

StrideX is a high-performance athlete tracking and social networking application built for runners, cyclists, and fitness enthusiasts. It combines activity monitoring with a clean, community-focused interface.

## ✨ Features

- **Activity Dashboard:** Track your performance with dynamic charts and summary statistics.
- **Social Feed:** Share your workouts, give Kudos, and comment on athlete activities.
- **Athlete Profiles:** Customizable profiles with personal records, gear tracking, and activity history.
- **Real-time Updates:** Powered by Firebase Firestore for seamless social interaction.
- **Responsive Design:** Optimized for both desktop and mobile viewing with a premium, dark-mode-first aesthetic.

## 🚀 Tech Stack

- **Framework:** [Next.js 14+ (App Router)](https://nextjs.org/)
- **Database:** [Firebase Firestore](https://firebase.google.com/products/firestore)
- **Authentication:** [Firebase Auth](https://firebase.google.com/products/auth)
- **File Storage:** [Firebase Storage](https://firebase.google.com/products/storage)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Styling:** Vanilla CSS + Modern CSS Variables

## 🛠️ Getting Started

### 1. Configure Environment Variables
Create a `.env` file in the root directory and add your Firebase and Google Maps credentials:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_maps_key
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 🛡️ Note on Browser Privacy
If you encounter "Firestore connection offline" errors, please ensure you have **disabled ad-blockers or privacy shields** (like Brave Shields) for `localhost:3000`, as they may block connection to Google's Firestore servers.

---
Built with ❤️ by the StrideX Team.
