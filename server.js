const express = require("express");
const neo4j = require("neo4j-driver");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// CognoDB driver
const driver = neo4j.driver(
  process.env.COGNODB_URI,
  neo4j.auth.basic(
    process.env.COGNODB_USERNAME,
    process.env.COGNODB_PASSWORD
  )
);

// Health check
app.get("/api/health", async (req, res) => {
  try {
    await driver.verifyConnectivity();

    res.json({
      success: true,
      message: "CognoDB connected successfully!"
    });
  } catch (error) {
    console.error("DB Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message
    });
  }
});

// Get roles and required skills
app.get("/api/roles", async (req, res) => {
  const session = driver.session();

  try {
    const result = await session.run(`
      MATCH (r:Role)-[:REQUIRES]->(s:Skill)
      RETURN r.name AS role, collect(s.name) AS skills
    `);

    const roles = result.records.map((record) => ({
      role: record.get("role"),
      skills: record.get("skills")
    }));

    res.json(roles);
  } catch (error) {
    console.error("Query Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch roles",
      error: error.message
    });
  } finally {
    await session.close();
  }
});

// Multi-hop skill relationship query
app.get("/api/skill-path/:skillName", async (req, res) => {
  const session = driver.session();

  try {
    const result = await session.run(
      `
      MATCH (start:Skill {name: $skillName})
            -[:PREREQUISITE_OF|RELATED_TO*1..3]->
            (connected:Skill)
      RETURN start.name AS startSkill,
             collect(DISTINCT connected.name) AS connectedSkills
      `,
      {
        skillName: req.params.skillName
      }
    );

    const record = result.records[0];

    if (!record) {
      return res.json({
        startSkill: req.params.skillName,
        connectedSkills: []
      });
    }

    res.json({
      startSkill: record.get("startSkill"),
      connectedSkills: record.get("connectedSkills")
    });
  } catch (error) {
    console.error("Multi-hop query error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to find skill connections",
      error: error.message
    });
  } finally {
    await session.close();
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});