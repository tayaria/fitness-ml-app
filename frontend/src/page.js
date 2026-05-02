"use client";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://your-api.railway.app";

const LEVEL_LABELS = ["Underweight", "Normal", "Overweight", "Obese"];
const FITNESS_GOALS = ["Weight Gain", "Weight Loss"];
const FITNESS_TYPES = ["Muscular Fitness", "Cardio Fitness"];

export default function Home() {
  const [form, setForm] = useState({
    sex: 1,
    age: 25,
    bmi: 22.5,
    level: 1,
    hypertension: 0,
    diabetes: 0,
    fitness_goal: 1,
    fitness_type: 1,
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: Number(value) }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/predict/full`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(`Erreur API: ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app">
      <header>
        <div className="header-badge">ML POWERED</div>
        <h1>FitPredict</h1>
        <p className="subtitle">
          Recommandations Sport &amp; Nutrition personnalisées par IA
        </p>
      </header>

      <section className="form-card">
        <h2>Ton profil</h2>

        <div className="form-grid">
          {/* Sexe */}
          <div className="field">
            <label>Sexe</label>
            <div className="toggle-group">
              {["Female", "Male"].map((s, i) => (
                <button
                  key={s}
                  className={`toggle-btn ${form.sex === i ? "active" : ""}`}
                  onClick={() => handleChange("sex", i)}
                >
                  {s === "Female" ? "👩 Femme" : "👨 Homme"}
                </button>
              ))}
            </div>
          </div>

          {/* Age */}
          <div className="field">
            <label>Âge — <strong>{form.age} ans</strong></label>
            <input
              type="range"
              min="15"
              max="80"
              value={form.age}
              onChange={(e) => handleChange("age", e.target.value)}
            />
          </div>

          {/* BMI */}
          <div className="field">
            <label>IMC (BMI) — <strong>{form.bmi}</strong></label>
            <input
              type="range"
              min="10"
              max="50"
              step="0.1"
              value={form.bmi}
              onChange={(e) => handleChange("bmi", e.target.value)}
            />
            <div className="bmi-bar">
              {[
                { label: "Maigreur", color: "#60a5fa", max: 18.5 },
                { label: "Normal", color: "#34d399", max: 25 },
                { label: "Surpoids", color: "#fbbf24", max: 30 },
                { label: "Obésité", color: "#f87171", max: 50 },
              ].map((b) => (
                <span
                  key={b.label}
                  className={`bmi-zone ${form.bmi <= b.max ? "current" : ""}`}
                  style={{ "--zone-color": b.color }}
                >
                  {b.label}
                </span>
              ))}
            </div>
          </div>

          {/* Niveau physique */}
          <div className="field">
            <label>Niveau physique</label>
            <select
              value={form.level}
              onChange={(e) => handleChange("level", e.target.value)}
            >
              {LEVEL_LABELS.map((l, i) => (
                <option key={l} value={i}>{l}</option>
              ))}
            </select>
          </div>

          {/* Objectif */}
          <div className="field">
            <label>Objectif fitness</label>
            <div className="toggle-group">
              {FITNESS_GOALS.map((g, i) => (
                <button
                  key={g}
                  className={`toggle-btn ${form.fitness_goal === i ? "active" : ""}`}
                  onClick={() => handleChange("fitness_goal", i)}
                >
                  {i === 0 ? "💪 " : "🔥 "}{g}
                </button>
              ))}
            </div>
          </div>

          {/* Type fitness */}
          <div className="field">
            <label>Type d'entraînement</label>
            <div className="toggle-group">
              {FITNESS_TYPES.map((t, i) => (
                <button
                  key={t}
                  className={`toggle-btn ${form.fitness_type === i ? "active" : ""}`}
                  onClick={() => handleChange("fitness_type", i)}
                >
                  {i === 0 ? "🏋️ " : "🏃 "}{t}
                </button>
              ))}
            </div>
          </div>

          {/* Conditions médicales */}
          <div className="field field-wide">
            <label>Conditions médicales</label>
            <div className="check-group">
              {[
                { key: "hypertension", label: "Hypertension" },
                { key: "diabetes", label: "Diabète" },
              ].map(({ key, label }) => (
                <label key={key} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form[key] === 1}
                    onChange={(e) => handleChange(key, e.target.checked ? 1 : 0)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <button
          className={`predict-btn ${loading ? "loading" : ""}`}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Analyse en cours…" : "✨ Générer mes recommandations"}
        </button>

        {error && <div className="error-msg">⚠️ {error}</div>}
      </section>

      {result && (
        <section className="results">
          <h2>Tes recommandations personnalisées</h2>
          <div className="results-grid">
            <ResultCard
              icon="📊"
              title="Niveau physique"
              value={result.level}
              color="#6366f1"
            />
            <ResultCard
              icon="🔥"
              title="Calories estimées"
              value={`${result.calories_burned} kcal`}
              color="#ef4444"
            />
            <ResultCard
              icon="🏃"
              title="Exercice recommandé"
              value={result.exercise}
              color="#10b981"
            />
            <ResultCard
              icon="🏋️"
              title="Équipement adapté"
              value={result.equipment}
              color="#f59e0b"
            />
            <ResultCard
              icon="🥗"
              title="Régime alimentaire"
              value={result.diet}
              color="#3b82f6"
            />
            <ResultCard
              icon="⭐"
              title="Recommandation globale"
              value={result.recommendation}
              color="#8b5cf6"
              wide
            />
          </div>
        </section>
      )}

      <style jsx global>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        body {
          background: #0a0a0f;
          color: #e2e8f0;
          font-family: 'Syne', 'Space Grotesk', system-ui, sans-serif;
          min-height: 100vh;
        }

        .app {
          max-width: 860px;
          margin: 0 auto;
          padding: 2rem 1.5rem 4rem;
        }

        header {
          text-align: center;
          padding: 3rem 0 2rem;
          position: relative;
        }

        .header-badge {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          color: #818cf8;
          border: 1px solid #3730a3;
          padding: 0.3rem 0.8rem;
          border-radius: 100px;
          margin-bottom: 1rem;
          background: rgba(99,102,241,0.08);
        }

        h1 {
          font-size: clamp(2.5rem, 6vw, 4rem);
          font-weight: 800;
          background: linear-gradient(135deg, #fff 0%, #818cf8 50%, #6366f1 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.03em;
          line-height: 1;
          margin-bottom: 0.75rem;
        }

        .subtitle {
          color: #94a3b8;
          font-size: 1rem;
          max-width: 400px;
          margin: 0 auto;
        }

        .form-card {
          background: #12121a;
          border: 1px solid #1e1e2e;
          border-radius: 20px;
          padding: 2rem;
          margin: 1.5rem 0;
        }

        .form-card h2, .results h2 {
          font-size: 1.1rem;
          font-weight: 700;
          color: #a5b4fc;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          font-size: 0.8rem;
          margin-bottom: 1.5rem;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
          margin-bottom: 1.75rem;
        }

        @media (max-width: 600px) {
          .form-grid { grid-template-columns: 1fr; }
        }

        .field { display: flex; flex-direction: column; gap: 0.5rem; }
        .field-wide { grid-column: 1 / -1; }

        label {
          font-size: 0.8rem;
          font-weight: 600;
          color: #94a3b8;
          letter-spacing: 0.03em;
        }

        label strong { color: #e2e8f0; }

        input[type="range"] {
          -webkit-appearance: none;
          width: 100%;
          height: 4px;
          background: #1e293b;
          border-radius: 4px;
          outline: none;
        }

        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #6366f1;
          cursor: pointer;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.25);
          transition: box-shadow 0.2s;
        }

        input[type="range"]::-webkit-slider-thumb:hover {
          box-shadow: 0 0 0 6px rgba(99,102,241,0.25);
        }

        select {
          background: #1e1e2e;
          border: 1px solid #2d2d40;
          border-radius: 10px;
          color: #e2e8f0;
          padding: 0.6rem 0.9rem;
          font-size: 0.9rem;
          outline: none;
          cursor: pointer;
          transition: border-color 0.2s;
        }

        select:focus { border-color: #6366f1; }

        .toggle-group {
          display: flex;
          gap: 0.5rem;
        }

        .toggle-btn {
          flex: 1;
          padding: 0.55rem 0.75rem;
          border-radius: 10px;
          border: 1px solid #2d2d40;
          background: #1e1e2e;
          color: #94a3b8;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.18s;
        }

        .toggle-btn.active {
          background: rgba(99,102,241,0.15);
          border-color: #6366f1;
          color: #a5b4fc;
        }

        .toggle-btn:hover:not(.active) {
          border-color: #3d3d5c;
          color: #e2e8f0;
        }

        .bmi-bar {
          display: flex;
          gap: 0.35rem;
          margin-top: 0.25rem;
        }

        .bmi-zone {
          flex: 1;
          font-size: 0.65rem;
          font-weight: 700;
          text-align: center;
          padding: 0.25rem 0.1rem;
          border-radius: 4px;
          color: var(--zone-color);
          background: color-mix(in srgb, var(--zone-color) 12%, transparent);
          border: 1px solid color-mix(in srgb, var(--zone-color) 30%, transparent);
          opacity: 0.4;
          transition: opacity 0.2s;
        }

        .bmi-zone.current { opacity: 1; }

        .check-group {
          display: flex;
          gap: 1.5rem;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          color: #e2e8f0;
          font-size: 0.9rem;
          font-weight: normal;
        }

        .checkbox-label input[type="checkbox"] {
          width: 16px;
          height: 16px;
          accent-color: #6366f1;
          cursor: pointer;
        }

        .predict-btn {
          width: 100%;
          padding: 1rem;
          border-radius: 12px;
          border: none;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: white;
          font-size: 1rem;
          font-weight: 700;
          cursor: pointer;
          letter-spacing: 0.02em;
          transition: all 0.2s;
          box-shadow: 0 4px 20px rgba(99,102,241,0.4);
        }

        .predict-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(99,102,241,0.5);
        }

        .predict-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .predict-btn.loading {
          background: linear-gradient(135deg, #4338ca, #7c3aed);
          animation: pulse 1.5s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        .error-msg {
          margin-top: 1rem;
          padding: 0.75rem 1rem;
          background: rgba(239,68,68,0.1);
          border: 1px solid rgba(239,68,68,0.3);
          border-radius: 10px;
          color: #fca5a5;
          font-size: 0.9rem;
        }

        .results {
          margin-top: 1.5rem;
          animation: fadeUp 0.4s ease;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .results-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
        }

        @media (max-width: 700px) {
          .results-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (max-width: 500px) {
          .results-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </main>
  );
}

function ResultCard({ icon, title, value, color, wide }) {
  return (
    <div
      className={`result-card ${wide ? "wide" : ""}`}
      style={{ "--card-color": color }}
    >
      <span className="card-icon">{icon}</span>
      <div className="card-title">{title}</div>
      <div className="card-value">{value}</div>

      <style jsx>{`
        .result-card {
          background: #12121a;
          border: 1px solid #1e1e2e;
          border-left: 3px solid var(--card-color);
          border-radius: 14px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .result-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        }

        .result-card.wide {
          grid-column: 1 / -1;
        }

        .card-icon {
          font-size: 1.4rem;
          margin-bottom: 0.25rem;
        }

        .card-title {
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #64748b;
        }

        .card-value {
          font-size: 1rem;
          font-weight: 700;
          color: #f1f5f9;
        }
      `}</style>
    </div>
  );
}
