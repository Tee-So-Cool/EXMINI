# EXMINI

Mini project implemented with TypeScript, Express, EJS, and SQLite.

## Features

- Login / Logout security page
- Default username and password: `admin / admin`
- Package CRUD page
- Search by package name
- Search by amount
- Search by create date
- Show all records
- Amount sorting with Bubble Sort

## Tech Stack

- TypeScript
- Node.js
- Express
- EJS
- SQLite

## Package Schema

```text
PACKAGE
- package_id
- package_name
- amount
- create_date
```

## Installation

```bash
npm install
```

## Run Project

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Default Login

```text
username: admin
password: admin
```

## How to Test Requirement 1-3

### 1. Search / Insert / Update / Delete

- Login with `admin / admin`
- Create a package record
- Search by `package name`
- Search by `amount`
- Search by `create date`
- Leave all search fields empty to show all data
- Edit a package and save
- Delete a package and confirm it is removed

### 2. Bubble Sort by Amount

- Create multiple records with different amounts
- Select amount sorting `Ascending`
- Confirm results are sorted from low to high
- Select amount sorting `Descending`
- Confirm results are sorted from high to low

### 3. Security Login / Logout

- Try logging in with `admin / admin`
- Try logging in with invalid credentials
- Confirm protected pages redirect to `/login` when logged out
- Click `Logout` and confirm access is removed

## Build Check

```bash
npm run build
```
