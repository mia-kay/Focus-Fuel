FocusFuel



FocusFuel is a student productivity application designed to help students track their study activities, monitor their productivity, manage study goals, and maintain a healthy balance between studying and recovery.



Live Application: https://focus-fuel-drab.vercel.app/



Backend API: https://focus-fuel-backend-mia.onrender.com/api



Features



Dashboard: View your latest study activity and active study goal.



Study History: Record, view, and delete study logs.



Study Goals: Create, update, activate, deactivate, and delete study goals.



Recommendations: Receive study and recovery recommendations.



API Integration: Communicate with the backend to store and retrieve records.



Technologies Used



Frontend



React



Vite



Tailwind CSS



Lucide React



Backend



Node.js



Express



MongoDB



Mongoose



Testing and Code Quality



Jest



Supertest



MongoDB Memory Server



ESLint



Prettier



Project Structure



FocusFuel/

├── backend/

│   ├── models/

│   ├── routes/

│   ├── tests/

│   ├── utils/

│   ├── app.js

│   ├── server.js

│   └── .env.example

├── frontend/

│   ├── public/

│   ├── src/

│   │   ├── components/

│   │   ├── services/

│   │   ├── App.jsx

│   │   ├── index.css

│   │   └── main.jsx

│   └── .env.example

└── README.md



Installation and Setup



Prerequisites



Node.js and npm



MongoDB connection string



1\. Clone the Repository



git clone https://github.com/mia-kay/Focus-Fuel.git

cd Focus-Fuel



2\. Set Up the Backend



Navigate to the backend directory:



cd backend

npm install



Create your environment file from the example:



Copy-Item .env.example .env



Open the .env file and configure the variables:



MONGODB\_URI=your\_mongodb\_connection\_string

PORT=5000



Replace the MongoDB placeholder with your actual connection string.



Start the backend:



npm start



The backend runs on:



http://localhost:5000



3\. Set Up the Frontend



Open a second terminal and navigate to the frontend directory:



cd frontend

npm install



Create the environment file:



Copy-Item .env.example .env



For local development, set the API URL in frontend/.env to:



VITE\_API\_URL=http://localhost:5000/api



Start the frontend:



npm run dev



Vite will display the local development URL in the terminal.



API Documentation



All API endpoints use the /api base path.



Health Check



Method



Endpoint



Description



GET



/api/health



Checks API and database readiness.



Study Logs



Method



Endpoint



Description



Success Status



POST



/api/logs



Creates a study log and calculates its metrics.



201



GET



/api/logs



Retrieves all study logs, newest first.



200



GET



/api/logs/:id



Retrieves a study log by ID.



200



DELETE



/api/logs/:id



Deletes a study log by ID.



200



Study Goals



Method



Endpoint



Description



Success Status



POST



/api/goals



Creates a study goal.



201



GET



/api/goals



Retrieves all study goals.



200



GET



/api/goals/:id



Retrieves a study goal by ID.



200



PATCH



/api/goals/:id



Updates study goal fields or active status.



200



DELETE



/api/goals/:id



Deletes a study goal by ID.



200



Invalid input or IDs may return 400, missing records return 404, and server or database errors may return 500. The health endpoint returns 503 when the database is disconnected.



Example API Request and Response



Create a Study Goal



Method: POST



Endpoint: /api/goals



Headers:



Content-Type: application/json



Request Body:



{

&#x20; "title": "Finals Week Balance",

&#x20; "targetStudyHours": 6,

&#x20; "targetSleepHours": 8,

&#x20; "maxStressLevel": 5,

&#x20; "notes": "Take breaks every 90 mins"

}



Successful Response: HTTP 201 Created



{

&#x20; "title": "Finals Week Balance",

&#x20; "targetStudyHours": 6,

&#x20; "targetSleepHours": 8,

&#x20; "maxStressLevel": 5,

&#x20; "notes": "Take breaks every 90 mins",

&#x20; "isActive": true,

&#x20; "\_id": "6b1960fb1b9e681c7dcd802a",

&#x20; "createdAt": "2026-12-09T14:08:59.065Z",

&#x20; "updatedAt": "2026-12-09T14:08:59.065Z",

&#x20; "\_\_v": 0

}



The response shows the saved goal, including its generated ID, timestamps, and default active status.



Running Tests



Navigate to the backend directory:



cd backend



Run the test suite:



npm test



The tests use Jest, Supertest, and MongoDB Memory Server to test API endpoints without requiring a connection to the production database.



The test suite covers:



Study log creation, retrieval, and deletion.



Study goal creation, retrieval, updating, and deletion.



Input validation and error handling.



API health checks.



Helper function calculations and validation.



Unknown API endpoints.



Latest test result: 19 tests passed.



Code Quality



The backend uses ESLint and Prettier.



Check code quality:



npm run lint



Format backend files:



npm run format



Check formatting:



npm run format:check



Production Build



To create a production build of the frontend:



cd frontend

npm run build



To preview the production build locally:



npm run preview



Environment Variables



The application uses the following environment variables:



Variable



Location



Description



MONGODB\_URI



Backend



MongoDB connection string.



PORT



Backend



Port used by the Express server. Defaults to 5000.



VITE\_API\_URL



Frontend



Base URL used to connect to the backend API.



Never commit actual .env files or expose database credentials.



Deployment



Frontend: Vercel



Backend: Render



Database: MongoDB Atlas

