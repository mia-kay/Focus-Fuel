**FocusFuel**



FocusFuel is a student productivity application that helps students track their study activities, monitor productivity, and manage study goals.



**Backend**



The backend is built with Node.js, Express, and MongoDB using Mongoose.



**Installation**



Navigate to the backend directory:



cd backend



Install dependencies:



npm install



Create a .env file in the backend directory:



MONGODB\_URI=your\_mongodb\_connection\_string

PORT=5000



**Running the Server**



Start the backend:



npm start



The server runs on port 5000 by default.



**Testing**



The backend uses Jest and Supertest for automated testing. MongoDB Memory Server provides an isolated, temporary test database. It starts automatically before the tests and shuts down afterward, ensuring tests do not use the live MongoDB database.



Run all tests:



npm test



The test suite covers:



Pure helper functions and input validation.



API health checks.



Study log creation, retrieval, and deletion.



Study goal creation, retrieval, updating, and deletion.



Invalid inputs and error handling.



Unknown endpoints.



**Refactoring**



The study-log helper functions (computeLogMetrics and validateLogInput) were moved from routes/logs.js into utils/logHelpers.js. This separates reusable business logic from API route handling.



**Test Results**



Latest test run:



Test Suites: 1 passed, 1 total

Tests:       19 passed, 19 total

Snapshots:   0 total



All 19 automated tests passed after the refactoring.



**Code Quality**



ESLint is used to identify code issues, while Prettier maintains consistent formatting.



Run ESLint:



npm run lint



Format backend files:



npm run format



Check formatting without changing files:



npm run format:check



Both ESLint and Prettier checks passed.

