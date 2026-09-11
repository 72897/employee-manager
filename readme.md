# Employee manager

A staff directory for small companies: people, departments, salaries and who has left.

## The problem it solves

Small companies keep their staff list in a spreadsheet. Copies go around by email, rows are deleted when somebody leaves, and nobody is sure which version is right.

**What users run into**

- The same person is entered twice
- Deleting a row removes the history of that person
- Finding everyone in one department means sorting the whole sheet
- Totals by department are worked out by hand

## Features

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
- Vitest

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

Open http://localhost:3000. Tests: `npm test` in the front end.

## Settings

| Name | Meaning |
| --- | --- |
| `MONGO_URI` | MongoDB address |
| `PORT` | Port of the API, 5000 by default |
| `REACT_APP_API_URL` | Front end only: address of the API, `http://localhost:5000/api/employees` by default |

## API

| Method | Path | What it does |
| --- | --- | --- |
| POST | `/api/employees` | Add an employee |
| GET | `/api/employees/active` | People who work here now |
| GET | `/api/employees/inactive` | People who have left |
| GET | `/api/employees/:id` | One employee |
| PUT | `/api/employees/:id` | Change an employee |
| PUT | `/api/employees/:id/restore` | Bring an employee back |
| DELETE | `/api/employees/:id` | Mark an employee as inactive |

## Good to know

There is no login yet. Salaries are private, so run it only on a network you trust.

## Author

Kunal Singh, [github.com/72897](https://github.com/72897)
