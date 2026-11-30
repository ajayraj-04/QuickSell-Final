QuickSell - ONE PROJECT, THREE PARTS

quicksell
  frontend/   -> html, css, js, images            (what the user sees)
  backend/    -> server.js, routes/, uploads/      (Node + Express)
  database/   -> models/, store.js, seed.js        (MongoDB)
  package.json (npm commands)

WAY 1 - npm only (simple, use this for the viva)
  1. MongoDB must be running (Windows Services -> MongoDB Server -> Running)
  2. Terminal in this folder (the one with package.json):
        npm install
        npm run seed        (only the first time)
        npm start
  3. Open http://localhost:3000

WAY 2 - Live Server + npm (both must run)
  1. Do WAY 1 and keep "npm start" running.
  2. Right click  frontend/index.html  ->  Open with Live Server.

Demo login: demo@quicksell.com / 123456

WHERE TO EDIT
  Design, text, categories  -> frontend/
  Rules, validation, APIs   -> backend/routes/
  Data and MongoDB code     -> database/
