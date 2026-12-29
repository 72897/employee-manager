# Employee manager

A staff system for small companies: people, salaries, logins with roles, leave requests and a log of every change.

## The problem it solves

Small companies keep their staff list in a spreadsheet. Copies go around by email, rows are deleted when somebody leaves, and nobody is sure which version is right.

**What users run into**

- The same person is entered twice
- Deleting a row removes the history of that person
- Finding everyone in one department means sorting the whole sheet
- Totals by department are worked out by hand
- Everybody who can open the sheet can read all salaries
- Leave is agreed on in chats, and nobody knows how many days are left

## Features

- Logins for admins and staff. Staff see colleagues and their own data, but no other salaries
- Leave requests with working days, a yearly allowance, approval and an answer
- Change log: who changed what, with the old and the new value
- Somebody who leaves is signed out at once and cannot come back in
- Add and edit employees with position, department, salary and joining date
- Time with the company for everybody
- Employees who leave become inactive and can be restored
- Search, filters, sorting and pages
- Head count and average salary by department
- Work anniversaries of the next 30 days
- Salary filter, share of each department and new employees per year
- Example file for the CSV import
- CSV export, and import with a report of every row that has a mistake
- Copy the email addresses of a department with one click
- Checks for email, salary and duplicate addresses

## Built with

- React 19, Vite, Tailwind CSS 4 and Framer Motion
- Node.js, Express 5 and Mongoose 9
- MongoDB
- Vitest, and the Node.js test runner with a temporary MongoDB

## Run it locally

You need Node.js 22 or newer and MongoDB.

```bash
git clone https://github.com/72897/employee-manager.git
cd employee-manager/backend
npm install
cp .env.example .env
npm start
```

In a second terminal:

```bash
cd employee-manager/frontend
npm install
npm start
```

Open http://localhost:3000. The first visitor creates the admin account, so do this before others can reach the page.

Tests: `npm test` in both folders. The first run in the back end downloads a small MongoDB for the tests.

For a server on the internet, run `npm run build` in the front end and start only the back end. It serves the page and the API at the same address.

## Settings

| Name | Meaning |
| --- | --- |
| `MONGO_URI` | MongoDB address |
| `PORT` | Port of the API, 5000 by default |
| `LEAVE_DAYS` | Vacation days for each person and year, 20 by default |
| `TRUST_PROXY` | Set to `1` when the app runs behind the proxy of a host, so that wrong logins are counted per visitor |
| `REACT_APP_API_URL` | Front end only: address of the API, only needed when it runs at another address, such as `https://example.com/api` |

## API

Every request needs `Authorization: Bearer <token>`, except the first three.

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/auth/setup` | Is the first admin still missing? |
| POST | `/api/auth/setup` | Create the first admin |
| POST | `/api/auth/login` | Get a token for seven days |
| GET, POST, PUT | `/api/auth/me`, `/logout`, `/password` | Own account |
| GET, POST | `/api/leaves` | List requests, or ask for leave |
| PUT, DELETE | `/api/leaves/:id` | Decide (admin), or take back your own |
| GET, POST, PUT, DELETE | `/api/users` | Logins and roles (admin) |
| GET | `/api/log` | Change log (admin) |
| POST | `/api/employees` | Add an employee |
| GET | `/api/employees/active` | People who work here now |
| GET | `/api/employees/inactive` | People who have left |
| GET | `/api/employees/:id` | One employee |
| PUT | `/api/employees/:id` | Change an employee |
| PUT | `/api/employees/:id/restore` | Bring an employee back |
| DELETE | `/api/employees/:id` | Mark an employee as inactive |

## Good to know

Passwords are stored as salted scrypt hashes and sessions only as hashes. Five wrong passwords block an address for 15 minutes. Use HTTPS on the internet. There are no emails: an admin hands out temporary passwords, which have to be changed at the first sign-in.

## Author

Kunal Singh, [github.com/72897](https://github.com/72897)
