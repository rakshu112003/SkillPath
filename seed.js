const neo4j = require("neo4j-driver");
require("dotenv").config();

const driver = neo4j.driver(
  process.env.COGNODB_URI,
  neo4j.auth.basic(
    process.env.COGNODB_USERNAME,
    process.env.COGNODB_PASSWORD
  )
);

async function seedDatabase() {
  const session = driver.session();

  try {
    console.log("Connected to CognoDB...");

    await session.run(`
      MERGE (r:Role {name: "Full Stack Developer"})

      MERGE (s1:Skill {name: "JavaScript"})
      MERGE (s2:Skill {name: "React"})
      MERGE (s3:Skill {name: "Node.js"})
      MERGE (s4:Skill {name: "Express.js"})
      MERGE (s5:Skill {name: "MongoDB"})
      MERGE (s6:Skill {name: "HTML"})
      MERGE (s7:Skill {name: "CSS"})

      MERGE (r)-[:REQUIRES]->(s1)
      MERGE (r)-[:REQUIRES]->(s2)
      MERGE (r)-[:REQUIRES]->(s3)
      MERGE (r)-[:REQUIRES]->(s4)
      MERGE (r)-[:REQUIRES]->(s5)

      MERGE (s6)-[:PREREQUISITE_OF]->(s7)
      MERGE (s7)-[:PREREQUISITE_OF]->(s1)
      MERGE (s1)-[:PREREQUISITE_OF]->(s2)
      MERGE (s2)-[:PREREQUISITE_OF]->(s3)
      MERGE (s3)-[:RELATED_TO]->(s4)
      MERGE (s4)-[:RELATED_TO]->(s5)
    `);

    console.log("Seed data created successfully!");
  } catch (error) {
    console.error("Seed error:", error.message);
  } finally {
    await session.close();
    await driver.close();
  }
}

seedDatabase();