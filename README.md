# SkillPath

SkillPath is a small graph database application that helps users explore career roles, required skills, and relationships between skills.

The application uses **CognoDB** as the graph database and the official **Neo4j JavaScript driver** to communicate with it.

## Features

- Explore career roles and their required skills
- View relationships between skills
- Multi-hop skill traversal using Cypher
- CognoDB connectivity health check
- Seed script for realistic graph data
- React frontend
- Node.js + Express backend
- Parameterized Cypher queries
- Graceful database error handling

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- Neo4j JavaScript Driver
- CORS
- dotenv

### Database
- CognoDB
- openCypher
- Bolt protocol

## Why a Graph Database?

SkillPath focuses on connections between career roles and skills.

A relational database could store roles and skills using multiple tables and junction tables. However, as the number of relationships grows, queries involving prerequisites, related skills, and multi-level connections become more complex.

A graph database represents these relationships directly:

```text
Role ──REQUIRES──> Skill
Skill ──PREREQUISITE_OF──> Skill
Skill ──RELATED_TO──> Skill
This makes relationship-focused queries and multi-hop traversal natural and easy to express using Cypher.

Data Model

The application currently uses the following graph model:

                    ┌──────────────────────┐
                    │ Full Stack Developer │
                    │        Role          │
                    └──────────┬───────────┘
                               │
                            REQUIRES
                               │
             ┌─────────────────┼─────────────────┐
             │                 │                 │
        JavaScript           React             Node.js
             │                                   │
       PREREQUISITE_OF                       RELATED_TO
             │                                   │
           React                             Express.js

HTML ──PREREQUISITE_OF──> JavaScript

CSS ──RELATED_TO──> React

Full Stack Developer
        │
     REQUIRES
        ├── JavaScript
        ├── React
        ├── Node.js
        ├── Express.js
        └── MongoDB
Nodes
Role
name
Skill
name
Relationships
REQUIRES
PREREQUISITE_OF
RELATED_TO
Example Graph Data

The seed script creates:

Role
Full Stack Developer
Required Skills
JavaScript
React
Node.js
Express.js
MongoDB
Additional Skill Relationships
HTML ──PREREQUISITE_OF──> JavaScript
JavaScript ──PREREQUISITE_OF──> React
CSS ──RELATED_TO──> React
Node.js ──RELATED_TO──> Express.js
Project Structure
SkillPath/
│
├── client/
│   └── client/
│       ├── public/
│       ├── src/
│       │   ├── assets/
│       │   ├── App.jsx
│       │   ├── App.css
│       │   ├── index.css
│       │   └── main.jsx
│       ├── index.html
│       ├── package.json
│       └── vite.config.js
│
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
├── seed.js
└── README.md
CognoDB Setup
Create a CognoDB Cloud account:

https://console.cognodb.com/signup

Create a free CognoDB instance.
Copy the connection URI and generated password.
The application uses the official Neo4j JavaScript driver to connect to CognoDB over Bolt.
Environment Variables

Create a .env file in the project root:

COGNODB_URI=your_cognodb_connection_uri
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=your_cognodb_password
PORT=5000

Never commit .env to GitHub.

The repository includes .gitignore to prevent environment variables and node_modules from being committed.

Installation

From the project root:

npm install

Install frontend dependencies:

cd client/client
npm install

Return to the project root when running the backend.

Seed the Database

Run:

node seed.js

Expected output:

Connected to CognoDB...
Seed data created successfully!

The seed script creates the role, skills, and graph relationships.

Start the Backend

From the project root:

node server.js

Expected output:

Server running on port 5000
Start the Frontend

Open another terminal:

cd client/client
npm run dev

Vite will provide a local URL, normally:

http://localhost:5173

Open that URL in the browser.

API Endpoints
Health Check
GET /api/health

Example response:

{
  "success": true,
  "message": "CognoDB connected successfully!"
}
Get Career Roles
GET /api/roles

Example response:

[
  {
    "role": "Full Stack Developer",
    "skills": [
      "JavaScript",
      "React",
      "Node.js",
      "Express.js",
      "MongoDB"
    ]
  }
]
Skill Path
GET /api/skill-path/:skillName

Example:

GET /api/skill-path/JavaScript

Example response:

{
  "startSkill": "JavaScript",
  "connectedSkills": [
    "React",
    "Node.js",
    "Express.js"
  ]
}

This endpoint demonstrates multi-hop graph traversal through skill relationships.

Main Cypher Queries
Career Roles and Required Skills
MATCH (r:Role)-[:REQUIRES]->(s:Skill)
RETURN r.name AS role, collect(s.name) AS skills

This retrieves each career role and its connected required skills.

Multi-Hop Skill Traversal
MATCH (start:Skill {name: $skillName})
      -[:PREREQUISITE_OF|RELATED_TO*1..2]->
      (connected:Skill)
RETURN start.name AS startSkill,
       collect(DISTINCT connected.name) AS connectedSkills

The $skillName value is passed as a parameter through the Neo4j driver rather than being concatenated into the Cypher query.

This query traverses up to two relationships from a starting skill and demonstrates a graph-specific relationship traversal.

Parameterized Queries

User-provided values are passed through query parameters.

Example:

await session.run(
  `
  MATCH (start:Skill {name: $skillName})
        -[:PREREQUISITE_OF|RELATED_TO*1..2]->
        (connected:Skill)
  RETURN start.name AS startSkill,
         collect(DISTINCT connected.name) AS connectedSkills
  `,
  {
    skillName: req.params.skillName
  }
);

This avoids string-concatenated Cypher queries.

Error Handling

The backend includes database connectivity and query error handling.

If CognoDB is unavailable, the health endpoint returns an error response instead of crashing the application.

The frontend also displays an error state when it cannot connect to the backend.

UI / UX

The frontend provides:

Clear application title
Career role section
Skill cards
Loading state
Empty state
Error state
Readable skill labels
Simple responsive layout
Screenshots
SkillPath Career Roles

Add the application screenshot here before final submission.

Example:

![SkillPath Career Roles](screenshots/roles.png)
Skill Path Traversal

Add the skill-path/API screenshot here before final submission.

Example:

![Skill Path](screenshots/skill-path.png)
Demo
GitHub Repository

https://github.com/rakshu112003/SkillPath

Hosted Application

To be added after deployment.

Screen Recording

To be added before submission.

Future Improvements

Possible future improvements include:

More career roles
Larger skill graph
Interactive graph visualization
Skill search
Career recommendations
Learning-path generation
Authentication
Hosted production deployment
Conclusion

SkillPath demonstrates how a graph database can model and query relationships between career roles and skills.

The project combines React, Node.js, Express.js, CognoDB, Cypher, and the official Neo4j JavaScript driver to provide a small but complete graph-backed application.
