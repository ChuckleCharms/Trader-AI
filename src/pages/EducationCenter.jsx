import React, { useEffect, useMemo, useState } from "react";
import { Card, Badge, Btn } from "../ui.jsx";
import Table from "../components/Table.jsx";
import LineChart from "../components/LineChart.jsx";

/**
 * HOLY-F*CK Education Center
 * - AI Tutor (chat style)
 * - Tracks + Courses
 * - Quiz engine + scoring
 * - Paper trading sim missions
 * - Certificates + completion
 * - Progress analytics + weekly streak
 */

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function pct(n) {
  return Math.max(0, Math.min(100, n));
}

function fmtMoney(v) {
  const s = Math.abs(v).toFixed(2);
  return (v < 0 ? "-$" : "$") + s;
}

const TRACKS = [
  {
    id: "t1",
    name: "Foundations",
    desc: "Markets, orders, candles, liquidity, basics",
    lvl: "Beginner",
  },
  {
    id: "t2",
    name: "Technical Analysis",
    desc: "Trends, S/R, momentum, structure, indicators",
    lvl: "Intermediate",
  },
  {
    id: "t3",
    name: "Risk & Psychology",
    desc: "Sizing, drawdown, rules, discipline, review",
    lvl: "Intermediate",
  },
  {
    id: "t4",
    name: "Quant & Backtesting",
    desc: "Returns, vol, stats, slippage, testing",
    lvl: "Advanced",
  },
  {
    id: "t5",
    name: "AI Trading",
    desc: "Signals, features, leakage, drift, guardrails",
    lvl: "Advanced",
  },
  {
    id: "t6",
    name: "Options",
    desc: "Greeks, chains, spreads, hedges, flow",
    lvl: "Advanced",
  },
];

const QUIZ_BANK = {
  Foundations: [
    {
      q: "What does a LIMIT order do?",
      a: [
        "Executes immediately at any price",
        "Executes only at your price or better",
        "Guarantees fill at close",
        "Only works after hours",
      ],
      correct: 1,
      why: "Limit orders set a maximum buy price or minimum sell price; fills only at that price or better.",
    },
    {
      q: "A candle's 'wick' (shadow) represents:",
      a: [
        "Volume",
        "Highest/lowest traded during the period",
        "Only the close price",
        "Only the open price",
      ],
      correct: 1,
      why: "Wicks show the range beyond open/close: the high and low reached during the period.",
    },
    {
      q: "Liquidity mainly affects:",
      a: [
        "Your tax rate",
        "Spread and slippage",
        "Company profits",
        "Interest rates",
      ],
      correct: 1,
      why: "Low liquidity increases spread and slippage and makes execution harder.",
    },
  ],
  "Risk & Psychology": [
    {
      q: "Position sizing is primarily a function of:",
      a: [
        "Your favorite ticker",
        "How confident you feel",
        "Risk per trade and stop distance",
        "The news cycle",
      ],
      correct: 2,
      why: "Sizing is driven by defined risk and how far your stop is from entry.",
    },
    {
      q: "A hard daily loss limit is used to:",
      a: [
        "Increase leverage",
        "Stop emotional revenge trading",
        "Guarantee profits",
        "Remove fees",
      ],
      correct: 1,
      why: "It prevents spiral losses and keeps you from trading emotionally.",
    },
  ],
  "AI Trading": [
    {
      q: "Feature leakage means:",
      a: [
        "Your model sees future info during training",
        "Your CPU leaks memory",
        "Your broker leaks orders",
        "Your chart is delayed",
      ],
      correct: 0,
      why: "Leakage occurs when training data includes information not available at decision time.",
    },
    {
      q: "Model drift is:",
      a: [
        "A bug in the UI",
        "The market changes and model performance degrades",
        "When you change colors",
        "A broker error",
      ],
      correct: 1,
      why: "Drift happens when relationships shift; monitoring detects performance decay.",
    },
  ],
};

export default function EducationCenter({ courses = [], market, system }) {
  const [tab, setTab] = useState("AI Tutor");
  const [track, setTrack] = useState("Foundations");
  const [courseFilter, setCourseFilter] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(
    courses?.[0]?.id || "c1"
  );

  // Tutor
  const [tutorMode, setTutorMode] = useState("Coach");
  const [prompt, setPrompt] = useState("");
  const [chat, setChat] = useState(() => [
    {
      id: uid(),
      role: "ai",
      text: "Welcome to Trader AI Education Center. Pick a track and I’ll coach you with labs, quizzes, and simulator missions.",
    },
    {
      id: uid(),
      role: "ai",
      text: "Try: “Explain limit vs market orders in simple terms” or “Give me a 15-minute plan to learn risk management”.",
    },
  ]);

  // Progress / stats (demo)
  const [progress, setProgress] = useState(() => ({
    streak: 6,
    minutesWeek: 148,
    completedLessons: 12,
    quizAvg: 86,
    certs: 2,
    level: "Intermediate",
    focus: "Risk discipline + execution",
  }));

  // Quiz
  const quizSet = useMemo(
    () => QUIZ_BANK[track] || QUIZ_BANK["Foundations"],
    [track]
  );
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizChoice, setQuizChoice] = useState(null);
  const [quizScore, setQuizScore] = useState({
    correct: 0,
    total: 0,
    done: false,
  });

  // Simulator
  const [sim, setSim] = useState(() => ({
    account: 25000,
    pnl: 0,
    day: 3,
    mission: "Execute a rules-based trade with defined stop and take profit",
    rules: [
      "Risk max 1% per trade",
      "Use limit entry",
      "Set stop immediately",
      "Log rationale + result",
    ],
    lastAction: "Awaiting entry…",
  }));

  // Weekly learning curve (live-look)
  const curve = useMemo(() => {
    // generate a smooth series
    const arr = [];
    let x = 60;
    for (let i = 0; i < 60; i++) {
      x += (Math.random() - 0.42) * 2.2;
      arr.push({ x: i, y: Math.max(30, Math.min(98, x)) });
    }
    return arr;
  }, [tab]);

  // Filtered courses
  const filteredCourses = useMemo(() => {
    const f = courseFilter.trim().toLowerCase();
    const list = courses?.length ? courses : fallbackCourses();
    if (!f) return list;
    return list.filter((c) =>
      (c.track + " " + c.title + " " + c.level).toLowerCase().includes(f)
    );
  }, [courses, courseFilter]);

  const selected = useMemo(() => {
    const list = courses?.length ? courses : fallbackCourses();
    return list.find((c) => c.id === selectedCourse) || list[0];
  }, [courses, selectedCourse]);

  // Small “activity feed”
  const feed = useMemo(
    () => [
      {
        id: "ed1",
        t: "Tutor",
        msg: "Generated a 7-day learning plan for Risk & Psychology",
        ts: "06:12:02Z",
      },
      {
        id: "ed2",
        t: "Quiz",
        msg: "Foundations Quiz: 2 correct, 1 incorrect — explanation provided",
        ts: "06:09:55Z",
      },
      {
        id: "ed3",
        t: "Sim",
        msg: "Mission updated: add stop-loss + journal entry",
        ts: "06:06:11Z",
      },
      {
        id: "ed4",
        t: "Cert",
        msg: "Certificate eligible: Technical Analysis I",
        ts: "05:58:33Z",
      },
    ],
    []
  );

  // Tutor “AI” reply generator (demo, but feels real)
  function generateTutorReply(userText) {
    const base =
      tutorMode === "Coach"
        ? "Coach Mode: "
        : tutorMode === "Exam Prep"
        ? "Exam Prep Mode: "
        : tutorMode === "Quant"
        ? "Quant Mode: "
        : "Trader Mode: ";

    const templates = [
      `${base}Here’s the simplest breakdown:\n• Define objective\n• Define risk rule\n• Define entry trigger\n• Define stop + take profit\n• Log the trade and review.\n\nWant a quick practice drill right now?`,
      `${base}I’ll structure this as a 15-minute micro-lesson:\n1) Concept\n2) Example\n3) Common mistake\n4) A drill\n\nTell me your market: stocks, crypto, or forex.`,
      `${base}Good question. The difference is execution certainty vs price certainty.\n• Market order: fill likely, price uncertain\n• Limit order: price controlled, fill uncertain\n\nWant me to create a 3-question quiz on this?`,
      `${base}Let’s turn that into a rules-based checklist and a simulator mission.\nI’ll generate: Entry rule, stop rule, sizing rule, exit rule, and a review rubric.`,
    ];

    const pick = templates[Math.floor(Math.random() * templates.length)];

    // Add contextual add-ons
    const addOn = userText.toLowerCase().includes("risk")
      ? "\n\nRisk Tip: Use fixed % risk per trade (e.g., 0.5–1%). Size = (Account * Risk%) / StopDistance."
      : userText.toLowerCase().includes("strategy")
      ? "\n\nStrategy Tip: Keep it testable. Avoid vague rules. Define data inputs and exact triggers."
      : userText.toLowerCase().includes("ai")
      ? "\n\nAI Tip: Watch feature leakage and monitor drift. Use guardrails + approvals for production."
      : "";

    return pick + addOn;
  }

  function sendTutor() {
    const text = prompt.trim();
    if (!text) return;
    setChat((c) => [...c, { id: uid(), role: "user", text }]);
    setPrompt("");
    setTimeout(() => {
      setChat((c) => [
        ...c,
        { id: uid(), role: "ai", text: generateTutorReply(text) },
      ]);
      setProgress((p) => ({ ...p, minutesWeek: p.minutesWeek + 8 }));
    }, 450);
  }

  function resetQuiz() {
    setQuizIdx(0);
    setQuizChoice(null);
    setQuizScore({ correct: 0, total: 0, done: false });
  }

  function submitQuizChoice() {
    if (quizChoice === null) return;
    const q = quizSet[quizIdx];
    const correct = quizChoice === q.correct;
    setQuizScore((s) => ({
      correct: s.correct + (correct ? 1 : 0),
      total: s.total + 1,
      done: quizIdx === quizSet.length - 1,
    }));
    setQuizChoice(null);

    // bump progress
    setProgress((p) => ({
      ...p,
      quizAvg: Math.round(p.quizAvg * 0.9 + (correct ? 95 : 70) * 0.1),
    }));

    if (quizIdx < quizSet.length - 1) setQuizIdx((i) => i + 1);
  }

  function simAction(action) {
    // fake but believable simulator outcome
    const delta = (Math.random() - 0.42) * 420;
    setSim((s) => ({
      ...s,
      pnl: Math.round((s.pnl + delta) * 100) / 100,
      account: Math.round((s.account + delta) * 100) / 100,
      lastAction: `${action} • ${delta >= 0 ? "Win" : "Loss"} ${fmtMoney(
        delta
      )}`,
      day: s.day + 1,
    }));
    setProgress((p) => ({ ...p, completedLessons: p.completedLessons + 1 }));
  }

  const certs = useMemo(
    () => [
      {
        id: "cert1",
        name: "Foundations I — Market Mechanics",
        status: "Earned",
        date: "2025-12-10",
      },
      {
        id: "cert2",
        name: "Risk & Psychology I — Discipline",
        status: "Earned",
        date: "2025-12-14",
      },
      {
        id: "cert3",
        name: "Technical Analysis I — Structure",
        status: "Eligible",
        date: "—",
      },
      {
        id: "cert4",
        name: "AI Trading I — Signals & Drift",
        status: "Locked",
        date: "—",
      },
    ],
    []
  );

  const trackRows = useMemo(() => TRACKS, []);

  const activeTrack = useMemo(
    () => trackRows.find((t) => t.name === track) || trackRows[0],
    [trackRows, track]
  );

  // ---------- Layout ----------
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Header */}
      <Card
        title="Education Center"
        right={<Badge>AI Powered</Badge>}
        style={{ gridColumn: "span 12" }}
      >
        <div className="ta-row" style={{ alignItems: "center" }}>
          <Btn
            variant={tab === "AI Tutor" ? "primary" : undefined}
            onClick={() => setTab("AI Tutor")}
          >
            AI Tutor
          </Btn>
          <Btn
            variant={tab === "Tracks" ? "primary" : undefined}
            onClick={() => setTab("Tracks")}
          >
            Tracks
          </Btn>
          <Btn
            variant={tab === "Course Library" ? "primary" : undefined}
            onClick={() => setTab("Course Library")}
          >
            Course Library
          </Btn>
          <Btn
            variant={tab === "Quizzes" ? "primary" : undefined}
            onClick={() => setTab("Quizzes")}
          >
            Quizzes
          </Btn>
          <Btn
            variant={tab === "Simulator" ? "primary" : undefined}
            onClick={() => setTab("Simulator")}
          >
            Simulator
          </Btn>
          <Btn
            variant={tab === "Certificates" ? "primary" : undefined}
            onClick={() => setTab("Certificates")}
          >
            Certificates
          </Btn>
          <Btn
            variant={tab === "Analytics" ? "primary" : undefined}
            onClick={() => setTab("Analytics")}
          >
            Analytics
          </Btn>

          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Level:{" "}
            <span style={{ fontFamily: "var(--mono)" }}>{progress.level}</span>
          </span>
        </div>
      </Card>

      {/* KPI row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 12,
        }}
      >
        <Card title="Weekly Minutes" right={<Badge>Streak</Badge>}>
          <div className="ta-cardValue">{progress.minutesWeek}</div>
          <div className="ta-muted">Streak: {progress.streak} days</div>
        </Card>
        <Card title="Lessons Completed" right={<Badge>Progress</Badge>}>
          <div className="ta-cardValue">{progress.completedLessons}</div>
          <div className="ta-muted">Track focus: {progress.focus}</div>
        </Card>
        <Card title="Quiz Average" right={<Badge>Score</Badge>}>
          <div className="ta-cardValue">{progress.quizAvg}%</div>
          <div className="ta-muted">Adaptive difficulty enabled</div>
        </Card>
        <Card title="Certificates" right={<Badge>Badges</Badge>}>
          <div className="ta-cardValue">{progress.certs}</div>
          <div className="ta-muted">Earned + eligible</div>
        </Card>
        <Card title="Trading Sim" right={<Badge>Paper</Badge>}>
          <div className="ta-cardValue">{fmtMoney(sim.account - 25000)}</div>
          <div className="ta-muted">P/L from missions</div>
        </Card>
      </div>

      {/* Main content – 3-panel OS layout */}
      <div className="ta-page" style={{ minWidth: 0 }}>
        {/* Left panel */}
        <div style={{ minWidth: 0 }}>
          <Card title="Tracks" right={<Badge>{TRACKS.length}</Badge>}>
            <div className="ta-muted" style={{ lineHeight: 1.7 }}>
              Pick a learning track. The Tutor, quizzes, and simulator missions
              will adapt to it.
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                marginTop: 12,
              }}
            >
              {TRACKS.map((t) => (
                <button
                  key={t.id}
                  className={
                    "ta-btn " + (t.name === track ? "ta-btnPrimary" : "")
                  }
                  style={{
                    textAlign: "left",
                    padding: "10px 12px",
                    borderRadius: 14,
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                  }}
                  onClick={() => {
                    setTrack(t.name);
                    resetQuiz();
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <b style={{ color: "var(--text)" }}>{t.name}</b>
                    <span
                      className="ta-muted"
                      style={{ fontFamily: "var(--mono)" }}
                    >
                      {t.lvl}
                    </span>
                  </div>
                  <span className="ta-muted">{t.desc}</span>
                </button>
              ))}
            </div>

            <div className="ta-row" style={{ marginTop: 12 }}>
              <Btn variant="primary">Generate Study Plan</Btn>
              <Btn>Set Goal</Btn>
            </div>
          </Card>

          <Card
            title="Activity Feed"
            right={<Badge>Live</Badge>}
            style={{ marginTop: 12 }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {feed.map((f) => (
                <div
                  key={f.id}
                  style={{
                    border: "1px solid rgba(255,255,255,.06)",
                    borderRadius: 14,
                    padding: 10,
                    background: "rgba(0,0,0,.16)",
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <b style={{ fontFamily: "var(--mono)" }}>{f.t}</b>
                    <span
                      className="ta-muted"
                      style={{ fontFamily: "var(--mono)" }}
                    >
                      {f.ts}
                    </span>
                  </div>
                  <div className="ta-muted" style={{ marginTop: 6 }}>
                    {f.msg}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Center panel (tab content) */}
        <div style={{ minWidth: 0 }}>
          {tab === "AI Tutor" && (
            <Card
              title={`AI Tutor — ${track}`}
              right={<Badge>{tutorMode}</Badge>}
            >
              <div className="ta-row" style={{ marginBottom: 10 }}>
                <Btn
                  variant={tutorMode === "Coach" ? "primary" : undefined}
                  onClick={() => setTutorMode("Coach")}
                >
                  Coach
                </Btn>
                <Btn
                  variant={tutorMode === "Trader" ? "primary" : undefined}
                  onClick={() => setTutorMode("Trader")}
                >
                  Trader
                </Btn>
                <Btn
                  variant={tutorMode === "Exam Prep" ? "primary" : undefined}
                  onClick={() => setTutorMode("Exam Prep")}
                >
                  Exam Prep
                </Btn>
                <Btn
                  variant={tutorMode === "Quant" ? "primary" : undefined}
                  onClick={() => setTutorMode("Quant")}
                >
                  Quant
                </Btn>
                <span className="ta-muted" style={{ marginLeft: "auto" }}>
                  Powered by:{" "}
                  <span style={{ fontFamily: "var(--mono)" }}>
                    Tutor Agent • Quiz Agent • Sim Agent
                  </span>
                </span>
              </div>

              <div
                style={{
                  border: "1px solid rgba(255,255,255,.06)",
                  background: "rgba(0,0,0,.16)",
                  borderRadius: 16,
                  padding: 12,
                  height: 420,
                  overflow: "auto",
                }}
              >
                {chat.map((m) => (
                  <div key={m.id} style={{ marginBottom: 10 }}>
                    <div
                      style={{
                        display: "inline-block",
                        padding: "10px 12px",
                        borderRadius: 16,
                        maxWidth: "92%",
                        whiteSpace: "pre-wrap",
                        border: "1px solid rgba(255,255,255,.06)",
                        background:
                          m.role === "ai"
                            ? "rgba(154,208,255,.08)"
                            : "rgba(255,255,255,.03)",
                      }}
                    >
                      <div
                        className="ta-muted"
                        style={{ fontFamily: "var(--mono)", fontSize: 11 }}
                      >
                        {m.role === "ai" ? "AI Tutor" : "You"}
                      </div>
                      <div style={{ marginTop: 6, lineHeight: 1.6 }}>
                        {m.text}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="ta-row" style={{ marginTop: 10 }}>
                <input
                  className="ta-input"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder='Ask: "Teach me risk sizing", "Quiz me on candles", "Make a 7-day plan"...'
                  style={{ flex: 1, minWidth: 0 }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendTutor();
                  }}
                />
                <Btn variant="primary" onClick={sendTutor}>
                  Send
                </Btn>
                <Btn
                  onClick={() =>
                    setChat((c) => [
                      ...c,
                      {
                        id: uid(),
                        role: "ai",
                        text: "I can also generate flashcards, a checklist, or a simulator mission. What do you want?",
                      },
                    ])
                  }
                >
                  Prompt Ideas
                </Btn>
              </div>
            </Card>
          )}

          {tab === "Tracks" && (
            <Card
              title="Track Overview"
              right={<Badge>{activeTrack.lvl}</Badge>}
            >
              <div className="ta-muted" style={{ lineHeight: 1.8 }}>
                <b style={{ color: "var(--text)" }}>{activeTrack.name}</b> —{" "}
                {activeTrack.desc}
                <br />
                This track includes guided lessons, labs, quizzes, and simulator
                missions.
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 12,
                  marginTop: 12,
                }}
              >
                <MiniStat
                  label="Target Mastery"
                  value={`${pct(progress.quizAvg + 6)}%`}
                  note="Adaptive scoring"
                />
                <MiniStat
                  label="Labs Ready"
                  value="12"
                  note="Interactive drills"
                />
                <MiniStat label="Sim Missions" value="7" note="Paper trading" />
              </div>

              <div style={{ marginTop: 12 }}>
                <Table
                  columns={[
                    { key: "name", label: "Track" },
                    { key: "lvl", label: "Level" },
                    { key: "desc", label: "Description" },
                    {
                      key: "act",
                      label: "Actions",
                      render: (r) => (
                        <div className="ta-row">
                          <Btn onClick={() => setTrack(r.name)}>Select</Btn>
                          <Btn variant="primary">Study Plan</Btn>
                        </div>
                      ),
                    },
                  ]}
                  rows={trackRows}
                  rowKey={(r) => r.id}
                />
              </div>
            </Card>
          )}

          {tab === "Course Library" && (
            <Card
              title="Course Library"
              right={<Badge>{filteredCourses.length}</Badge>}
            >
              <div className="ta-row" style={{ marginBottom: 10 }}>
                <input
                  className="ta-input"
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                  placeholder="Search courses…"
                  style={{ flex: 1, minWidth: 0 }}
                />
                <Btn variant="primary">Add Course</Btn>
                <Btn>Import</Btn>
                <Btn>Export</Btn>
              </div>

              <Table
                columns={[
                  {
                    key: "title",
                    label: "Course",
                    render: (r) => (
                      <button
                        className={
                          "ta-btn " +
                          (r.id === selectedCourse ? "ta-btnPrimary" : "")
                        }
                        style={{ padding: "7px 10px" }}
                        onClick={() => setSelectedCourse(r.id)}
                      >
                        {r.title}
                      </button>
                    ),
                  },
                  { key: "track", label: "Track" },
                  { key: "level", label: "Level" },
                  { key: "duration", label: "Duration" },
                  { key: "labs", label: "Labs" },
                  {
                    key: "act",
                    label: "Actions",
                    render: () => (
                      <div className="ta-row">
                        <Btn variant="primary">Start</Btn>
                        <Btn>Preview</Btn>
                        <Btn>Assign</Btn>
                      </div>
                    ),
                  },
                ]}
                rows={filteredCourses}
                rowKey={(r) => r.id}
              />
            </Card>
          )}

          {tab === "Quizzes" && (
            <Card
              title={`Quiz Engine — ${track}`}
              right={<Badge>{quizSet.length} Q</Badge>}
            >
              <div className="ta-row" style={{ marginBottom: 10 }}>
                <Btn variant="primary" onClick={resetQuiz}>
                  Reset
                </Btn>
                <Btn onClick={() => setTrack("Foundations")}>Foundations</Btn>
                <Btn onClick={() => setTrack("Risk & Psychology")}>Risk</Btn>
                <Btn onClick={() => setTrack("AI Trading")}>AI</Btn>
                <span
                  className="ta-muted"
                  style={{ marginLeft: "auto", fontFamily: "var(--mono)" }}
                >
                  Score: {quizScore.correct}/{quizScore.total}
                </span>
              </div>

              <div
                style={{
                  border: "1px solid rgba(255,255,255,.06)",
                  background: "rgba(0,0,0,.16)",
                  borderRadius: 16,
                  padding: 12,
                }}
              >
                {!quizScore.done ? (
                  <>
                    <div className="ta-cardTitle">
                      Question {quizIdx + 1} / {quizSet.length}
                    </div>
                    <div
                      style={{ marginTop: 8, fontSize: 16, lineHeight: 1.5 }}
                    >
                      {quizSet[quizIdx].q}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                        marginTop: 12,
                      }}
                    >
                      {quizSet[quizIdx].a.map((opt, i) => (
                        <button
                          key={i}
                          className={
                            "ta-btn " +
                            (quizChoice === i ? "ta-btnPrimary" : "")
                          }
                          style={{
                            textAlign: "left",
                            padding: "10px 12px",
                            borderRadius: 14,
                          }}
                          onClick={() => setQuizChoice(i)}
                        >
                          <b style={{ fontFamily: "var(--mono)" }}>
                            {String.fromCharCode(65 + i)}.
                          </b>{" "}
                          <span className="ta-muted">{opt}</span>
                        </button>
                      ))}
                    </div>

                    <div className="ta-row" style={{ marginTop: 12 }}>
                      <Btn variant="primary" onClick={submitQuizChoice}>
                        Submit
                      </Btn>
                      <Btn
                        onClick={() =>
                          setChat((c) => [
                            ...c,
                            {
                              id: uid(),
                              role: "ai",
                              text: quizSet[quizIdx].why,
                            },
                          ])
                        }
                      >
                        Explain
                      </Btn>
                      <span className="ta-muted" style={{ marginLeft: "auto" }}>
                        Tip: Ask the Tutor to generate new questions.
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="ta-cardValue">Quiz Complete</div>
                    <div
                      className="ta-muted"
                      style={{ marginTop: 8, lineHeight: 1.7 }}
                    >
                      You scored{" "}
                      <b style={{ color: "var(--text)" }}>
                        {quizScore.correct}/{quizScore.total}
                      </b>
                      . The AI Tutor can generate a targeted review session
                      based on your mistakes.
                    </div>
                    <div className="ta-row" style={{ marginTop: 12 }}>
                      <Btn variant="primary" onClick={resetQuiz}>
                        Retake
                      </Btn>
                      <Btn onClick={() => setTab("AI Tutor")}>
                        Review with Tutor
                      </Btn>
                      <Btn>Export Results</Btn>
                    </div>
                  </>
                )}
              </div>
            </Card>
          )}

          {tab === "Simulator" && (
            <Card
              title="Paper Trading Simulator"
              right={<Badge>Mission Mode</Badge>}
            >
              <div className="ta-row">
                <Btn
                  variant="primary"
                  onClick={() => simAction("Placed limit entry + stop")}
                >
                  Run Mission Trade
                </Btn>
                <Btn
                  onClick={() => simAction("Adjusted stop to rule-based level")}
                >
                  Adjust Stop
                </Btn>
                <Btn onClick={() => simAction("Took partial profit")}>
                  Take Partial
                </Btn>
                <Btn
                  variant="bad"
                  onClick={() => simAction("Cut loss fast (rule)")}
                >
                  Cut Loss
                </Btn>
                <span
                  className="ta-muted"
                  style={{ marginLeft: "auto", fontFamily: "var(--mono)" }}
                >
                  Day {sim.day} • Account {fmtMoney(sim.account)}
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginTop: 12,
                }}
              >
                <div className="ta-card" style={{ padding: 12 }}>
                  <div className="ta-cardTitle">Current Mission</div>
                  <div style={{ marginTop: 8, fontSize: 15, lineHeight: 1.6 }}>
                    <b style={{ color: "var(--text)" }}>{sim.mission}</b>
                  </div>
                  <div
                    className="ta-muted"
                    style={{ marginTop: 8, lineHeight: 1.8 }}
                  >
                    {sim.rules.map((r, i) => (
                      <div key={i}>• {r}</div>
                    ))}
                  </div>
                </div>

                <div className="ta-card" style={{ padding: 12 }}>
                  <div className="ta-cardTitle">Sim Performance</div>
                  <div className="ta-cardValue" style={{ marginTop: 6 }}>
                    <span className={sim.pnl >= 0 ? "ta-good" : "ta-bad"}>
                      {fmtMoney(sim.pnl)}
                    </span>
                  </div>
                  <div className="ta-muted" style={{ marginTop: 8 }}>
                    Last action:{" "}
                    <span style={{ fontFamily: "var(--mono)" }}>
                      {sim.lastAction}
                    </span>
                  </div>

                  <div className="ta-row" style={{ marginTop: 12 }}>
                    <Btn variant="primary">Open Journal</Btn>
                    <Btn>Replay</Btn>
                    <Btn>Export</Btn>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                <Card title="AI Mentor Notes" right={<Badge>Auto</Badge>}>
                  <div className="ta-muted" style={{ lineHeight: 1.9 }}>
                    • You’re improving. Keep risk consistent (0.5–1%).
                    <br />
                    • Your best edge comes from rules + review, not prediction.
                    <br />• Next mission: build a 3-rule setup and backtest it.
                  </div>
                </Card>
              </div>
            </Card>
          )}

          {tab === "Certificates" && (
            <Card
              title="Certificates & Badges"
              right={<Badge>Credentialing</Badge>}
            >
              <Table
                columns={[
                  { key: "name", label: "Certificate" },
                  {
                    key: "status",
                    label: "Status",
                    render: (r) => (
                      <span
                        className={
                          r.status === "Earned"
                            ? "ta-good"
                            : r.status === "Eligible"
                            ? "ta-muted"
                            : "ta-bad"
                        }
                      >
                        {r.status}
                      </span>
                    ),
                  },
                  { key: "date", label: "Date" },
                  {
                    key: "act",
                    label: "Actions",
                    render: (r) => (
                      <div className="ta-row">
                        <Btn
                          variant="primary"
                          disabled={r.status !== "Eligible"}
                        >
                          Claim
                        </Btn>
                        <Btn>Preview</Btn>
                        <Btn>Share</Btn>
                      </div>
                    ),
                  },
                ]}
                rows={certs}
                rowKey={(r) => r.id}
              />

              <div
                className="ta-muted"
                style={{ marginTop: 10, lineHeight: 1.9 }}
              >
                Add-ons for buyers: certificate templates, printable PDFs,
                verification links, team training mode.
              </div>
            </Card>
          )}

          {tab === "Analytics" && (
            <Card title="Learning Analytics" right={<Badge>Realtime</Badge>}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.3fr 1fr",
                  gap: 12,
                }}
              >
                <div>
                  <Card
                    title="Mastery Curve (live-look)"
                    right={<Badge>60 pts</Badge>}
                  >
                    <LineChart series={curve} />
                  </Card>
                </div>

                <div>
                  <Card title="Learning Breakdown" right={<Badge>Week</Badge>}>
                    <div className="ta-muted" style={{ lineHeight: 1.9 }}>
                      • Focus track:{" "}
                      <b style={{ color: "var(--text)" }}>{track}</b>
                      <br />• Minutes:{" "}
                      <b style={{ color: "var(--text)" }}>
                        {progress.minutesWeek}
                      </b>
                      <br />• Quiz avg:{" "}
                      <b style={{ color: "var(--text)" }}>
                        {progress.quizAvg}%
                      </b>
                      <br />• Lessons:{" "}
                      <b style={{ color: "var(--text)" }}>
                        {progress.completedLessons}
                      </b>
                      <br />• Sim P/L:{" "}
                      <b style={{ color: "var(--text)" }}>
                        {fmtMoney(sim.account - 25000)}
                      </b>
                      <br />• System mode:{" "}
                      <b style={{ color: "var(--text)" }}>
                        {system?.mode || "DEMO"}
                      </b>
                    </div>

                    <div className="ta-row" style={{ marginTop: 12 }}>
                      <Btn variant="primary">Export Analytics</Btn>
                      <Btn>Create Report</Btn>
                    </div>
                  </Card>
                </div>
              </div>

              <Card
                title="Skills Matrix"
                right={<Badge>AI Rated</Badge>}
                style={{ marginTop: 12 }}
              >
                <SkillsMatrix score={progress.quizAvg} />
              </Card>
            </Card>
          )}
        </div>

        {/* Right panel */}
        <div style={{ minWidth: 0 }}>
          <Card title="Now Learning" right={<Badge>Active</Badge>}>
            <div className="ta-muted" style={{ lineHeight: 1.9 }}>
              Track: <b style={{ color: "var(--text)" }}>{track}</b>
              <br />
              Course:{" "}
              <b style={{ color: "var(--text)" }}>{selected?.title || "—"}</b>
              <br />
              Level:{" "}
              <b style={{ color: "var(--text)" }}>{selected?.level || "—"}</b>
              <br />
              Duration:{" "}
              <b style={{ color: "var(--text)" }}>
                {selected?.duration || "—"}
              </b>
              <br />
              Labs:{" "}
              <b style={{ color: "var(--text)" }}>{selected?.labs || "—"}</b>
            </div>

            <div className="ta-row" style={{ marginTop: 12 }}>
              <Btn variant="primary">Resume</Btn>
              <Btn>Notes</Btn>
              <Btn>Assign</Btn>
            </div>
          </Card>

          <Card
            title="AI Lesson Generator"
            right={<Badge>Builder</Badge>}
            style={{ marginTop: 12 }}
          >
            <div className="ta-muted" style={{ lineHeight: 1.9 }}>
              Generate custom lessons from any topic: • trading basics •
              indicators • risk rules • options • AI signals
            </div>
            <div className="ta-row" style={{ marginTop: 12 }}>
              <Btn variant="primary" onClick={() => setTab("AI Tutor")}>
                Generate Lesson
              </Btn>
              <Btn>Flashcards</Btn>
              <Btn>Worksheet</Btn>
            </div>
          </Card>

          <Card
            title="Assignments"
            right={<Badge>Queue</Badge>}
            style={{ marginTop: 12 }}
          >
            <div
              className="ta-muted"
              style={{ fontFamily: "var(--mono)", lineHeight: 1.8 }}
            >
              A-102 • Build a 3-rule strategy • Due: Fri
              <br />
              A-109 • Risk sizing drill (10 reps) • Due: Sat
              <br />
              A-115 • Journal 3 simulated trades • Due: Sun
              <br />
              A-120 • Explain slippage + spread • Due: Mon
            </div>
            <div className="ta-row" style={{ marginTop: 12 }}>
              <Btn variant="primary">Submit</Btn>
              <Btn>Review</Btn>
            </div>
          </Card>

          <Card
            title="Live Market Context"
            right={<Badge>Link</Badge>}
            style={{ marginTop: 12 }}
          >
            <div className="ta-muted" style={{ lineHeight: 1.9 }}>
              Education is connected to the market: • Tutor can use symbols from
              Markets • Simulator missions reference real volatility • Risk
              lessons align with Risk Center rules
            </div>
            <div className="ta-row" style={{ marginTop: 12 }}>
              <Btn variant="primary">Open Markets</Btn>
              <Btn>Open Risk</Btn>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ---------- helpers ---------- */

function MiniStat({ label, value, note }) {
  return (
    <div className="ta-card" style={{ padding: 12 }}>
      <div className="ta-cardTitle">{label}</div>
      <div className="ta-cardValue" style={{ marginTop: 6 }}>
        {value}
      </div>
      <div className="ta-muted" style={{ marginTop: 6 }}>
        {note}
      </div>
    </div>
  );
}

function SkillsMatrix({ score }) {
  const rows = [
    { k: "Market Mechanics", v: pct(score - 8) },
    { k: "Execution", v: pct(score - 2) },
    { k: "Risk Management", v: pct(score + 4) },
    { k: "Psychology", v: pct(score - 6) },
    { k: "Technical Analysis", v: pct(score - 3) },
    { k: "Quant/Backtesting", v: pct(score - 10) },
    { k: "AI Signals", v: pct(score - 12) },
    { k: "Options", v: pct(score - 14) },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {rows.map((r) => (
        <div
          key={r.k}
          style={{ display: "flex", alignItems: "center", gap: 12 }}
        >
          <div style={{ width: 170 }} className="ta-muted">
            {r.k}
          </div>
          <div
            style={{
              flex: 1,
              height: 12,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,.08)",
              background: "rgba(0,0,0,.18)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${r.v}%`,
                height: "100%",
                background: "rgba(154,208,255,.22)",
              }}
            />
          </div>
          <div
            style={{ width: 48, textAlign: "right", fontFamily: "var(--mono)" }}
          >
            {r.v}%
          </div>
        </div>
      ))}
    </div>
  );
}

function fallbackCourses() {
  return [
    {
      id: "c1",
      track: "Foundations",
      title: "Market Basics + Order Types",
      level: "Beginner",
      duration: "45m",
      labs: "2",
    },
    {
      id: "c2",
      track: "Foundations",
      title: "Candles, Volume, Liquidity",
      level: "Beginner",
      duration: "60m",
      labs: "3",
    },
    {
      id: "c3",
      track: "Technical Analysis",
      title: "Support/Resistance + Trends",
      level: "Intermediate",
      duration: "75m",
      labs: "4",
    },
    {
      id: "c4",
      track: "Risk & Psychology",
      title: "Position Sizing + Risk Rules",
      level: "Intermediate",
      duration: "55m",
      labs: "3",
    },
    {
      id: "c5",
      track: "Quant",
      title: "Returns, Volatility, Drawdown",
      level: "Intermediate",
      duration: "80m",
      labs: "3",
    },
    {
      id: "c6",
      track: "AI Trading",
      title: "Signals, Features, Leakage",
      level: "Advanced",
      duration: "90m",
      labs: "4",
    },
    {
      id: "c7",
      track: "Options",
      title: "Greeks + Simple Spreads",
      level: "Advanced",
      duration: "85m",
      labs: "3",
    },
  ];
}
