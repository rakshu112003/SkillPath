import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [roles, setRoles] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState("JavaScript");
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/roles")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch roles");
        }
        return response.json();
      })
      .then((data) => {
        setRoles(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setError("Unable to connect to the server.");
        setLoading(false);
      });
  }, []);

  const exploreConnections = () => {
    fetch(
      `http://localhost:5000/api/skill-path/${encodeURIComponent(
        selectedSkill
      )}`
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch skill connections");
        }
        return response.json();
      })
      .then((data) => {
        setConnections(data.connectedSkills || []);
      })
      .catch((error) => {
        console.error(error);
        setConnections([]);
      });
  };

  return (
    <div className="app">
      <header className="header">
        <h1>SkillPath</h1>
        <p>Explore career skills through connected data.</p>
      </header>

      <main className="container">
        <h2>Career Roles</h2>

        {loading && <p>Loading roles...</p>}

        {error && <p className="error">{error}</p>}

        <div className="role-grid">
          {roles.map((item) => (
            <div className="role-card" key={item.role}>
              <h3>{item.role}</h3>

              <p>Required Skills</p>

              <div className="skills">
                {item.skills.map((skill) => (
                  <span className="skill" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <section className="explorer">
          <h2>Explore Skill Connections</h2>

          <p>
            Discover related skills using graph relationships and
            multi-hop traversal.
          </p>

          <select
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
          >
            <option>JavaScript</option>
            <option>React</option>
            <option>Node.js</option>
            <option>Express.js</option>
            <option>MongoDB</option>
          </select>

          <button onClick={exploreConnections}>
            Explore Connections
          </button>

          {connections.length > 0 && (
            <div className="connections">
              <h3>Connected Skills</h3>

              {connections.map((skill) => (
                <span className="skill" key={skill}>
                  {skill}
                </span>
              ))}
            </div>
          )}

          {connections.length === 0 && (
            <p className="hint">
              Select a skill and explore its connections.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;