export default function PipelineDiagram() {
  const layers = [
    {
      name: "UI Layer",
      tech: "React",
      icon: "⚛️",
      color: "#61DAFB",
      bg: "#E3F7FD",
      desc: "User interface built with React. Handles file upload, drag & drop, live progress display, and renders the converted markdown output.",
      features: ["Drag & drop upload", "Live pipeline progress", "Markdown renderer", "Notes library UI"],
    },
    {
      name: "Service / Chain Layer",
      tech: "LangChain",
      icon: "⛓️",
      color: "#00D9FF",
      bg: "#E0F7FA",
      desc: "LangChain orchestrates the AI pipeline. Chains prompts, manages state between steps, and coordinates the model layer.",
      features: ["Prompt chaining", "State management", "Error handling", "Retry logic"],
    },
    {
      name: "Model Layer",
      tech: "GPT-4o Vision (OpenAI)",
      icon: "🤖",
      color: "#10A37F",
      bg: "#E8F5E9",
      desc: "GPT-4o Vision model from OpenAI. Extracts text from images (OCR), formats it, and generates summaries.",
      features: ["Image OCR", "Text formatting", "Summarization", "Tag extraction"],
    },
    {
      name: "Storage Layer",
      tech: "SingleStore / In-Memory",
      icon: "🗄️",
      color: "#FF6B6B",
      bg: "#FFEBEE",
      desc: "Stores all processed notes. Uses SingleStore Cloud (MySQL-compatible) for production or in-memory for development.",
      features: ["Full-text search", "Vector storage", "CRUD operations", "User segmentation"],
    },
    {
      name: "Infrastructure Layer",
      tech: "Docker + Cloud",
      icon: "☁️",
      color: "#9C27B0",
      bg: "#F3E5F5",
      desc: "Containerized deployment. Runs on AWS, Azure, or Google Cloud. Scales automatically with demand.",
      features: ["Docker containers", "Cloud deployment", "Auto-scaling", "CI/CD pipeline"],
    },
  ];

  return (
    <div className="pipeline-diagram">
      <h2>🏗️ GenAI Dev Stack Architecture</h2>
      <p className="pipeline-subtitle">How your handwritten notes flow through our AI pipeline</p>
      
      <div className="layers">
        {layers.map((layer, i) => (
          <div key={i} className="layer" style={{ backgroundColor: layer.bg, borderLeft: `4px solid ${layer.color}` }}>
            <div className="layer-header">
              <span className="layer-icon">{layer.icon}</span>
              <div>
                <h3>{layer.name}</h3>
                <p className="layer-tech">{layer.tech}</p>
              </div>
            </div>
            <p className="layer-desc">{layer.desc}</p>
            <div className="layer-features">
              {layer.features.map((f, j) => (
                <span key={j} className="feature-tag">{f}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="pipeline-flow">
        <h3>📊 Data Flow</h3>
        <pre>{`
1️⃣  User uploads handwritten note image
        ↓
2️⃣  React (UI Layer) sends to backend
        ↓
3️⃣  LangChain (Chain Layer) orchestrates pipeline
        ↓
4️⃣  GPT-4o Vision (Model Layer) processes image
        ↓
5️⃣  Output saved to SingleStore (Storage Layer)
        ↓
6️⃣  React displays formatted digital notes
        ↓
☁️   All containerized & deployed to cloud
        `}
        </pre>
      </div>
    </div>
  );
}