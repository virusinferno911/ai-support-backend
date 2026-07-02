# Meridian AI Support Backend

A Node.js and Express server that acts as the intelligence layer for the Meridian Helpdesk. It receives customer inquiries, processes them using prompt engineering via the Gemini API, and stores the structured data in a Supabase PostgreSQL database.

## Core Features

* AI Processing: Integrates Google GenAI (Gemini 2.5 Flash) to parse incoming customer messages, determine the issue category, generate a summary, and draft a response.
* Database Integration: Utilizes the Supabase SDK for persistent storage and retrieval of support tickets.
* Cross-Origin Security: Configured with strict CORS policies to only accept POST and GET requests from the designated production frontend domain.
* Automated Health Checks: Includes an internal interval mechanism that pings a dedicated health route every 10 minutes to prevent server sleep states on idle hosting tiers.

## Local Development

Ensure Node.js is installed on your system. Run the following commands to initialize the server:

npm install
node server.js

The server will start on port 3000 by default.

## Environment Variables

Create a .env file in the root directory. The application requires the following variables to function:

GEMINI_API_KEY=
SUPABASE_URL=
SUPABASE_ANON_KEY=
PORT=3000

## Technology Stack

* Node.js
* Express
* Google GenAI SDK
* Supabase JavaScript Client