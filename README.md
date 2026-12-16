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

* 🏠 Property listing and search
* 👤 User management
* 💼 Agent management
* 💰 Transaction management
* 📩 Client interest/inquiry management
* 📊 Admin dashboard
* 🔍 Property filtering
* 📱 Responsive web interface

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
| Frontend        | React.js, TypeScript, Tailwind CSS |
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
