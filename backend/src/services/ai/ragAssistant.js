const { generate, generateJSON } = require("../llmService");

/**
 * Ask a question based on pre-fetched document chunks.
 */
async function askQuestion(query, chunks) {
  if (!chunks || chunks.length === 0) {
    return {
      answer: "I couldn't find any relevant context in your uploaded notes for this specific query. Upload more documents or try asking about core concepts in your existing materials.",
      context: [],
    };
  }

  const contextText = chunks.map((c, i) => `[Reference Block ${i + 1}]:\n${c.content}`).join("\n\n");
  
  const prompt = `Student Document Excerpts:
${contextText}

Student Question: ${query}`;

  const systemInstruction = `You are a high-level academic assistant analyzing uploaded course materials.
Rules:
- Provide clear, direct, conceptual answers grounded strictly in the provided document excerpts.
- Highlight key definitions, formulas, or takeaways using bold text.
- If the excerpt does not contain the answer, explicitly inform the student while summarizing what related topics ARE covered in the notes.`;

  try {
    const answer = await generate(prompt, {
      temperature: 0.2,
      maxOutputTokens: 600,
      systemInstruction,
      label: "rag-query",
    });
    
    return {
      answer,
      context: chunks.map(c => c.content.substring(0, 120) + "..."),
    };
  } catch (error) {
    console.warn("LLM failed in askQuestion:", error.message);
    const topContext = chunks[0]?.content || "";
    return {
      answer: `Based on your uploaded notes:\n\n${topContext.substring(0, 300)}...\n\n*(The AI assistant is temporarily unavailable, so this is the most relevant excerpt from your notes.)*`,
      context: chunks.map(c => c.content.substring(0, 120) + "..."),
    };
  }
}

/**
 * Generate fallback study synthesis when LLM call fails or returns empty payload.
 */
function generateFallbackSynthesis(chunks, topic = "Core Study Material") {
  const sampleContent = chunks && chunks[0] ? chunks[0].content : "Foundational knowledge and core principles.";
  const firstSentence = sampleContent.split(".")[0] || "Essential concepts in the uploaded material";

  return {
    title: topic ? `${topic} — Conceptual Synthesis` : "Document Knowledge Synthesis",
    executiveSummary: `${firstSentence.trim()}. Reviewing these fundamentals establishes cognitive scaffolding for advanced problem solving.`,
    coreConcepts: [
      {
        term: "Foundational Architecture",
        explanation: "Core structural patterns and operational principles discussed across the reference material."
      },
      {
        term: "System Constraints & Invariants",
        explanation: "Critical assumptions, mathematical boundaries, and design trade-offs required for correctness."
      }
    ],
    keyFormulasOrRules: [
      "Principle of Optimal Substructure: Global optimum composed of local optima",
      "Invariant Conservation: Pre-conditions and post-conditions must hold across all state transitions",
      "Spaced Recall Multiplier: Interval-spaced revision yields up to 3x higher retention than massed rereading"
    ],
    feynmanPrompts: [
      "Can you explain the primary mechanism of this concept to a peer who has never seen this syllabus before, using only an everyday physical analogy?",
      "What is the single most catastrophic failure mode or false assumption someone would make when applying this principle under exam conditions?"
    ],
    pomodoroBreakdown: [
      {
        title: "Block 1: Axioms, Definitions & Core Syntax",
        durationMinutes: 25,
        focusGoal: "Deconstruct definitions, verify understanding of primary variables, and log concise notes."
      },
      {
        title: "Block 2: Derivations, Proofs & Practical Edge Cases",
        durationMinutes: 35,
        focusGoal: "Work through step-by-step mathematical proofs or code implementations without referencing solutions."
      }
    ]
  };
}

/**
 * Generates a structured cognitive study sheet and Pomodoro breakdown from pre-fetched document chunks.
 */
async function generateStudySynthesis(chunks, topic = "") {
  if (!chunks || chunks.length === 0) {
    return {
      error: "Not enough document content to synthesize a study sheet. Upload notes or syllabus documents first."
    };
  }

  const contextText = chunks.slice(0, 5).map((c, i) => `[Excerpt ${i + 1}]:\n${c.content}`).join("\n\n");

  const systemInstruction = `You are a distinguished university professor and learning scientist.
Your task is to synthesize dense academic or technical student notes into an elite, high-retention Cognitive Study Sheet.
Rules:
- Eliminate textbook fluff; deliver pure, dense conceptual signal.
- executiveSummary: 2-3 crisp sentences providing the overarching mental model.
- coreConcepts: 2-4 key technical terms with sharp, mechanism-focused explanations.
- keyFormulasOrRules: 2-4 exact mathematical formulas, algorithmic invariants, or technical rules.
- feynmanPrompts: 2-3 deep, open-ended conceptual self-test prompts that test true intuition (NEVER multiple-choice).
- pomodoroBreakdown: 2-3 actionable Pomodoro study blocks (20-45 mins each) with focused, concrete objectives.`;

  const prompt = `Study Material:
${contextText}

Topic / Focus Area: ${topic || "Uploaded Course Material"}

Synthesize this material into JSON matching this exact schema:
{
  "title": "${topic ? `${topic} — Conceptual Synthesis` : "Conceptual Synthesis & Study Sheet"}",
  "executiveSummary": "Overarching mental model in 2-3 dense sentences...",
  "coreConcepts": [
    {
      "term": "Concept Name",
      "explanation": "Mechanism-focused explanation of how it operates..."
    }
  ],
  "keyFormulasOrRules": [
    "Exact formula, law, invariant, or syntax rule..."
  ],
  "feynmanPrompts": [
    "Open-ended intuitive question requiring active recall..."
  ],
  "pomodoroBreakdown": [
    {
      "title": "Block 1: Title",
      "durationMinutes": 30,
      "focusGoal": "Specific target to accomplish in this timed sprint"
    }
  ]
}`;

  try {
    const synthesis = await generateJSON(prompt, {
      temperature: 0.25,
      maxOutputTokens: 2000,
      systemInstruction,
      label: "rag-synthesis",
    });

    if (
      synthesis &&
      typeof synthesis.executiveSummary === "string" &&
      Array.isArray(synthesis.coreConcepts) &&
      synthesis.coreConcepts.length > 0
    ) {
      return { synthesis };
    }

    const fallback = generateFallbackSynthesis(chunks, topic);
    return { synthesis: fallback };
  } catch (error) {
    console.warn("[RAG Synthesis] LLM failed, returning fallback synthesis:", error.message);
    const fallback = generateFallbackSynthesis(chunks, topic);
    return { synthesis: fallback };
  }
}

module.exports = { askQuestion, generateStudySynthesis, generateFallbackSynthesis };
