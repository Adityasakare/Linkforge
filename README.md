# Linkforge

Linkforge is a full-stack JavaScript application built with **Express.js** for the backend API and **React.js** for the frontend user interface.

## Tech stack

- React.js — frontend application
- Express.js — backend API and server
- Node.js — JavaScript runtime
- npm — package management

## Project structure

```text
Linkforge/
├── client/          # React frontend
├── server/          # Express backend
├── .env.example     # Environment variable template
└── README.md
```

> The directory names above are the recommended structure. Update them if this project uses different names.

## Prerequisites

- Node.js 18 or later
- npm 9 or later

Check your installed versions:

```bash
node --version
npm --version
```

## Getting started

1. Clone the repository and enter the project directory:

   ```bash
   git clone <repository-url>
   cd Linkforge
   ```

2. Install dependencies for the backend and frontend:

   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

3. Create environment files from the supplied examples, if available:

   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

4. Start the backend in one terminal:

   ```bash
   cd server
   npm run dev
   ```

5. Start the React frontend in another terminal:

   ```bash
   cd client
   npm start
   ```

The frontend and backend URLs depend on the project configuration. Common defaults are `http://localhost:3000` for React and `http://localhost:5000` for Express.

## Available scripts

Run these commands from the relevant `client` or `server` directory:

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies |
| `npm start` | Start the application |
| `npm run dev` | Start the application in development mode |
| `npm test` | Run tests |
| `npm run build` | Create a production build |

Only scripts defined in each directory's `package.json` are available. Run `npm run` to see the exact scripts configured for the project.

## Environment variables

Keep secrets out of source control. Typical variables may include:

```env
PORT=5000
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

Add any database credentials, API keys, JWT secrets, or other application-specific values to a local `.env` file.

## API

The Express server exposes the application's API routes. Once the backend is running, use its configured base URL to access endpoints. Add endpoint documentation here as the API evolves.

## Production

Build the React frontend and run the Express server with production settings:

```bash
cd client
npm run build

cd ../server
NODE_ENV=production npm start
```

Configure the production environment variables and serve the application behind HTTPS in deployment.

## Contributing

1. Create a feature branch.
2. Make focused changes and add tests where appropriate.
3. Run the relevant test and build commands.
4. Open a pull request with a clear description of the changes.

## License

Add the project license here.
