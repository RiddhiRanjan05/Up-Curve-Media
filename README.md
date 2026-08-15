# Regal Curve Media - Digital Marketing & Software Agency Platform 🚀

![Regal Curve Media Interface](./public/preview.png)

A modern, high-performance, fully-responsive web application built for **Regal Curve Media** — a creative digital marketing agency and software development company. Built using React 19, Vite, Tailwind CSS, Supabase, Framer Motion, and Razorpay.

---

## ✨ Features

### 🌐 Client Features
- **Modern UI/UX**: Sleek, eye-catching design with glassmorphism, gradient accents, and dynamic micro-animations.
- **Services Showcase**: Custom pages for Web Development, Business Solutions, E-Commerce platforms, and Logo/Branding.
- **Cart & Checkout**: Interactive shopping cart with seamless checkout workflow.
- **Payment Gateway**: Integrated with Razorpay for secure payments.
- **User Authentication**: Customer login and signup system powered by Supabase.
- **My Purchases**: Dedicated page (`/my-purchases`) for users to track ordered services and status.
- **Interactive Contact Form**: Get in touch with EmailJS and Supabase backend support.
- **Company Blog**: Clean blog interface for publishing industry news and announcements.

### 👑 Admin Features
- **Protected Admin Panel**: Secure `/admin` dashboard restricted to authorized admin users.
- **Service Management**: Dynamic CRUD operations to control live services.
- **Blog Management**: Post, update, and remove blog articles.
- **Inquiry & Lead Management**: Real-time view of customer messages and leads.
- **Order Tracking**: Comprehensive overview of customer orders and checkout transactions.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, React Router DOM v7
- **Styling & Motion**: Tailwind CSS, Framer Motion, Lucide React Icons
- **Backend & Database**: Supabase (Database & Auth)
- **Services**: EmailJS (Automated emails), Razorpay (Payments)
- **Deployment**: Vercel ready (`vercel.json`)

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- npm or yarn

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/UpCurve-media.git
   cd UpCurve-media
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up Environment Variables**:
   Create a `.env` file in the root directory and add your credentials (see `.env.example`):
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_RAZORPAY_KEY_ID=your_razorpay_key
   ```

4. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## 📁 Project Structure

```
UpCurve-media/
├── public/
│   ├── preview.png        # Interface screenshot for GitHub README
│   └── favicon.png
├── src/
│   ├── Components/
│   │   ├── Admin/         # Admin panel & protected route components
│   │   ├── Auth/          # User & Admin authentication
│   │   ├── Pages/          # Main application pages (Home, Services, Cart, etc.)
│   │   ├── User/           # Customer purchase history & account components
│   │   ├── Nav.jsx        # Navigation bar
│   │   └── Footer.jsx     # Footer component
│   ├── context/           # CartContext state provider
│   ├── App.jsx            # Routing and layout structure
│   └── main.jsx           # App entry point
├── package.json
└── README.md
```

---

## 📄 License

This project is proprietary software for **Regal Curve Media**.

Developed by **Riddhi Ranjan**.
