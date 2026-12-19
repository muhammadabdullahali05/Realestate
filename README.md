# 🏡 EstateElite — Real Estate Management System

EstateElite is a **Database Systems project** that provides a simple platform for managing real estate properties, users, agents, transactions, and client interests.

The system is designed for the **Pakistani real estate market**, with support for cities such as Islamabad, Lahore, Karachi, Rawalpindi, and Peshawar.

## 🎯 Objectives

* Manage property listings
* Manage users and real estate agents
* Record property transactions
* Manage client interests
* Perform CRUD operations
* Reduce data redundancy through normalization
* Demonstrate database integration with a web application

## ✨ Main Features

* 🏠 Property listing, keyword search and sorting
* 👤 User management
* 💼 Agent management
* 💰 Transaction management
* 📩 Client interest/inquiry management
* 📊 Admin dashboard with a portfolio valuation chart
* 🔍 Filtering by city, type, bedrooms, budget and premium tier
* 🌓 Light and dark theme, remembered between visits
* 📱 Responsive layout with a mobile menu and filter sheet

## 🎨 Design & UX

The interface is built on a small design system defined in `src/index.css`:

* **Type scale** — `display`, `headline`, `title`, `body` and `label` tokens.
* **Semantic colours** — `primary` (blue), `secondary` (bronze accent),
  `surface`, `outline` and state colours, each with a dark-theme value.
* **Dark mode** — toggled by a `dark` class on `<html>`, applied before first
  paint so the page never flashes.
* **Motion** — scroll reveals, staggered entrances and hover lifts, all of
  which collapse to no movement under `prefers-reduced-motion`.

UX details worth noting:

* Prices are derived from the raw PKR value and shown in Crore/Lac, plus a
  per-square-foot figure, so listings can be compared directly.
* Listing photos fade in over a shimmer placeholder and fall back to a
  branded tile if the remote image is gone.
* Loading states use skeletons shaped like the real content.
* Keyboard focus rings, a skip link, labelled controls and ARIA state are
  applied across the interactive elements.

## 🗃️ Database

Main entities/tables:

* `Users`
* `User_Phone`
* `Agent`
* `Property`
* `Transactions`
* `Payment`
* `Interest`

The database was designed using **ERD and normalized up to 3NF**.

## 🛠️ Technology Stack

| Component       | Technology                         |
| --------------- | ---------------------------------- |
| Frontend        | React 19, TypeScript, Tailwind CSS v4 |
| UI              | lucide-react icons, Motion animations |
| Backend         | Node.js, Express.js                |
| Database        | Supabase / PostgreSQL              |
| Authentication  | Supabase Auth                      |
| Development     | VS Code                            |
| Version Control | Git & GitHub                       |

## 🌐 Run the Website

Start the development server and open:

**http://localhost:3000**

> Note: This is a local development URL and is only accessible when the project is running on your computer.

## 🏗️ Architecture

```text
React + Tailwind CSS
        ↓
Node.js + Express
        ↓
Supabase / PostgreSQL
```

## 📂 Project Structure

```text
Realestate/
├── src/
│   ├── components/      # Home, Properties, Agents, Admin Dashboard, Login, etc.
│   ├── App.tsx
│   ├── data.ts
│   ├── types.ts
│   └── firebase.ts
├── server.ts            # Express server
├── supabase_setup.sql   # Database schema
├── firestore.rules
└── README.md
```

## 🚀 Run Locally

```bash
git clone https://github.com/muhammadabdullahali05/Realestate.git
cd Realestate
npm install
cp .env.example .env   # add your keys
npm run dev
```

## 🎓 Database Concepts

* ER Diagram
* Primary Keys
* Foreign Keys
* Cardinality
* 1NF, 2NF, 3NF
* SQL Queries
* CRUD Operations
* Database Relationships

## 🤖 AI-Assisted Development

AI tools were used to assist with:

* UI development
* Code generation
* SQL queries
* Debugging
* Documentation

All generated code was reviewed and tested as part of the project.

## 👨‍💻 Project Information

**Project:** EstateElite – Real Estate Management System
**Course:** Database Systems
**Purpose:** University Academic Project
