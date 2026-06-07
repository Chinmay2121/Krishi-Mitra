# 🌾 KRISHI MITRA
**Agricultural Investment & Management Platform**

## 📖 Overview
A web application connecting farmers with investors for secure agricultural investments with comprehensive profile management.

## ✨ Features
- **Farmers:** Signup/login, create detailed farm profiles, view investors
- **Investors:** Signup/login, create investor profiles, browse farmers, invest (min ₹10,000)
- **Admin:** Secure login, view all data with passwords, inline profile details, delete operations

## 🛠 Tech Stack
- **Backend:** Node.js, Express.js v4.19.2
- **Database:** MongoDB (mongoose v8.3.2)
- **Session:** express-session (24-hour duration)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript

## 📦 Installation
```bash
# Start MongoDB
brew services start mongodb-community

# Install dependencies
npm install

# Start server
node express.js
```
Server runs on http://localhost:3000

## 🗄 Database Collections
- `farmers` - Login credentials (username, password)
- `farmerprofiles` - Farm details (land, crop, location, etc.)
- `investors` - Login credentials (username, password)
- `investorprofiles` - Contact details (email, phone, address, bio)
- `investments` - Transaction records (amount, card, date)

## 🔐 Admin Access
- **URL:** http://localhost:3000/admin-login
- **Credentials:** Username: `admin` | Password: `admin`
- **Features:** View all users/passwords, inline profiles, cascade deletes

## ✅ Investment Validation
- Minimum amount: ₹10,000
- Card: 16 digits (auto-formatted)
- Expiry: MM/YY format (validates past dates)
- CVV: 3 digits

## ⚠️ Important Notes
- Passwords stored in plaintext (use bcrypt for production)
- Admin credentials hardcoded (move to .env)
- Use payment gateway for production (Stripe/Razorpay)

---
**Built with ❤️ for sustainable agriculture**
