This is a README file for the Karma Tracker.

1. The grader can start my web server by opening a terminal in the main karmatracker project directory
    - First, install the backend dependencies with npm install
    - To start the frontend and backend server, run npm start
    - I used the test account: username: KarmaUser123; password: TestUser123!
    - If the test account does not already exist in the database, register it using the application's registration page before logging in.
    
2. The Karma Tracker uses a separate React development server powered by Vite. 
    - The way I logged into both frontend and backend servers in one terminal was by installing the concurrently package by running npm install concurrently; then saving concurrently in a script; and then running npm start in the VS Code terminal. 
    - "start": "concurrently \"npm run start:frontend\" \"npm run start:backend\"", (Runs both frontend and backend)
    "start:frontend": "cd client && npm run dev", (Runs frontend using Vite from client directory)
    "start:backend": "node myserver.js" (Runs backend using myserver.js)
    - Vite will start the frontend application on port 5173.

3. The grader can access the website and locate to http://localhost:5173/ and the React frontend communicates with the Express backend running at: http://localhost:3000/  

4. The Karma Tracker uses the MongoDB database name myKarmaTrackerDB, and its collections are:
    - users: Stores user account information
    - tasks: Stores positive and negative tasks, including their point values and descriptions
    - rewards: Stores rewards created and how much they cost. 
    - redeemedRewards: Stores records of rewards redeemed by users.

5. To be honest, I did use ChatGPT to help me with debugging code and fixing errors for the React application. 