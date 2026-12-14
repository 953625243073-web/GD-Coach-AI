import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy initialization of GoogleGenAI client
let aiClient: GoogleGenAI | null = null;
const getAiClient = (): GoogleGenAI => {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_IF_ABSENT",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
};

function getFallbackTopicAnalysis(topic: string, difficulty: string) {
  const title = topic.toLowerCase();
  if (title.includes("ai") || title.includes("intelligence") || title.includes("tech") || title.includes("digital") || title.includes("comput")) {
    return {
      introduction: `The discussion on "${topic}" explores the transformative power of technological advancements and how artificial intelligence alters traditional paradigms. It calls into question our reliance on algorithms versus human cognitive superiority.`,
      supportingPoints: [
        "Incredible efficiency gains, automation of repetitive structures, and 24/7 productivity pipelines.",
        "Facilitating data-driven objective decisions with predictive models and advanced error reductions.",
        "Saves significant overhead expenses and frees humans to focus on high-level strategic maneuvers."
      ],
      opposingPoints: [
        "Major threat of widespread labor displacement and career obsolescence across multiple industries.",
        "Inability to replicate authentic human empathy, subjective judgment, and emotional nuances.",
        "Potential ethical violations, algorithm bias, data privacy concerns, and unchecked power dynamics."
      ],
      conclusion: "While artificial intelligence offers an unprecedented leap in efficiency and analytical capabilities, a hybrid paradigm combining automated scaling with robust human oversight remains the most ethical and sustainable path forward.",
      vocabulary: [
        { word: "Paradigm", meaning: "A typical pattern or model of something; a distinct conceptual framework.", usage: "Our group should address how this shift creates a new technological paradigm." },
        { word: "Obsolescence", meaning: "The process of becoming outdated, obsolete, or no longer useful.", usage: "We must analyze whether automation will trigger career obsolescence." },
        { word: "Mitigate", meaning: "To make something less severe, painful, harmful, or serious.", usage: "To mitigate job displacement, global institutions must proactively retrain professionals." },
        { word: "Precedented", meaning: "Supported by an earlier occurrence, or standard in past history.", usage: "This rate of adoption is unprecedented in industrial history." },
        { word: "Nuanced", meaning: "Possessing subtle distinctions, complexity, or precise elements.", usage: "A nuanced perspective is vital when evaluating technological ethics." }
      ]
    };
  }

  return {
    introduction: `The debate surrounding "${topic}" is a pivotal issue in modern discourse, raising critical questions about societal development, economic feasibility, and individual liberties. Understanding both viewpoints is essential for a balanced perspective.`,
    supportingPoints: [
      "Promotes constructive system innovation, progress, and matches evolving societal structures.",
      "Ensures optimal utility, democratization of opportunities, and enhances user empowerment.",
      "Guarantees long-term stability and aligns with national growth or strategic standards."
    ],
    opposingPoints: [
      "Involves substantial initial implementation cost, structural dependencies, and systemic risks.",
      "Could potentially exacerbate existing disparities, creating accessibility or social barriers.",
      "Lacks universally standardized policies, potentially leading to unchecked regulatory challenges."
    ],
    conclusion: "Effectively navigating this discourse requires a balanced approach that embraces constructive progression while integrating strict regulatory frameworks to address potential risks.",
    vocabulary: [
      { word: "Exacerbate", meaning: "To make a problem, bad situation, or negative feeling worse.", usage: "Failing to regulate this issue could exacerbate existing modern disparities." },
      { word: "Democratization", meaning: "The action of making something accessible or available to everyone.", usage: "We must strive for the democratization of these essential resources." },
      { word: "Pivotal", meaning: "Of crucial importance, or acting as a key turning point in a development.", usage: "This decision plays a pivotal role in determining international standards." },
      { word: "Feasibility", meaning: "The state or degree of being easily or conveniently done.", usage: "Our main focus should address the economic feasibility of this proposal." },
      { word: "Proactive", meaning: "Taking control and making things happen rather than just adjusting to events.", usage: "Taking a proactive stance allows us to anticipate minor systemic hurdles." }
    ]
  };
}

function getFallbackOpinionEvaluation(topic: string, opinion: string, difficulty: string) {
  const text = opinion || "";
  const words = text.toLowerCase().split(/\s+/).map(w => w.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, ""));
  
  const grammarCorrections: Array<{ original: string; corrected: string; explanation: string }> = [];
  const vocabularyImprovements: Array<{ originalWord: string; betterWord: string; sentenceWithImprovement: string }> = [];
  
  if (text.toLowerCase().includes("i am agree") || text.toLowerCase().includes("i'm agree")) {
    grammarCorrections.push({
      original: "i am agree",
      corrected: "I agree",
      explanation: "In English, 'agree' is a verb, not an adjective. So you don't need 'am'. Simply say 'I agree'."
    });
  }
  
  if (text.toLowerCase().includes("more better")) {
    grammarCorrections.push({
      original: "more better",
      corrected: "much better",
      explanation: "Avoid double comparatives. 'Better' is already comparative; use 'much better' or simply 'better' to amplify it."
    });
  }

  const rawWords = text.split(/\s+/);
  const dontWord = rawWords.find(w => w.toLowerCase() === "dont");
  if (dontWord) {
    grammarCorrections.push({
      original: dontWord,
      corrected: "don't",
      explanation: "Remember to use an apostrophe for contractions like 'don't' or pre-format it as 'do not' in formal discussion settings."
    });
  }

  if (text.includes(" i ") || text.startsWith("i ")) {
    grammarCorrections.push({
      original: "i",
      corrected: "I",
      explanation: "The singular subjective pronoun 'I' must always be capitalized regardless of its position in a sentence."
    });
  }

  if (text.toLowerCase().includes("peoples")) {
    grammarCorrections.push({
      original: "peoples",
      corrected: "people",
      explanation: "'People' is already plural. Use 'people' unless referring to multiple distinct ethnic groups/populations."
    });
  }

  const vocabChecklists = [
    { original: "good", better: "advantageous", sentenceTemplate: "This approach is advantageous for modern communities." },
    { original: "bad", better: "detrimental", sentenceTemplate: "It could lead to highly detrimental social consequences." },
    { original: "think", better: "observe", sentenceTemplate: "I observe that systemic shifts often prompt immediate updates." },
    { original: "hard", better: "formidable", sentenceTemplate: "This presents a formidable challenge for stakeholders." },
    { original: "important", better: "critical", sentenceTemplate: "An essential parameter to notice is this critical demographic shift." },
    { original: "very", better: "exceptionally", sentenceTemplate: "These results are exceptionally profound when analyzed deeply." },
    { original: "people", better: "constituents", sentenceTemplate: "This policy directly impacts local constituents and workforce partners." },
    { original: "change", better: "transition", sentenceTemplate: "We must adapt dynamically as we transition into this digital format." }
  ];

  for (const item of vocabChecklists) {
    if (words.includes(item.original)) {
      vocabularyImprovements.push({
        originalWord: item.original,
        betterWord: item.better,
        sentenceWithImprovement: item.sentenceTemplate
      });
      if (vocabularyImprovements.length >= 3) break;
    }
  }

  if (vocabularyImprovements.length === 0) {
    vocabularyImprovements.push(
      {
        originalWord: "think",
        betterWord: "hypothesize",
        sentenceWithImprovement: "I hypothesize that implementing this dynamic change is critical for placement alignment."
      },
      {
        originalWord: "important",
        betterWord: "pivotal",
        sentenceWithImprovement: "This element plays a pivotal role in ensuring organizational synergy."
      }
    );
  }

  let rewrite = text.trim();
  rewrite = rewrite.replace(/^(i think|in my opinion|i believe|according to me|well|basically),?\s*/i, "");
  if (rewrite.length > 5) {
    rewrite = rewrite.charAt(0).toUpperCase() + rewrite.slice(1);
  } else {
    rewrite = `Integrating robust frameworks to address the core challenges of ${topic} is key.`;
  }
  
  const professionalFluentRewrite = `With reference to ${topic}, ${rewrite.replace(/[.?]$/, "")}. Furthermore, adopting a proactive stance allows stakeholders to steer this paradigm towards highly structured and mutually beneficial outcomes. [Coach Note: Running in secure fallback mode due to high AI demand]`;

  return {
    grammarCorrections,
    vocabularyImprovements,
    majorMistakesExplanation: "Your overall argument structure is clearly defined. However, incorporating persuasive rhetorical connectors such as 'furthermore', 'on the contrary', or 'consequently' can significantly elevate your delivery flow under high-stress placement parameters. [Served in Backup Mode]",
    scores: {
      content: text.length > 150 ? 8 : (text.length > 60 ? 7 : 5),
      grammar: grammarCorrections.length === 0 ? 10 : (grammarCorrections.length < 3 ? 8 : 6),
      vocabulary: text.includes("para") || text.includes("strat") || text.length > 120 ? 8 : 6,
      confidence: text.length > 100 ? 8 : 7
    },
    practicalSuggestions: [
      "Vary sentence structure lengths: alternate short declarative statements with compound rhetorical layouts.",
      "Incorporate transition signals ('however', 'notably', 'consequently') to outline logical shifts smoothly.",
      "Practice speaking with a dynamic cadence, emphasizing key high-yielding corporate terminology purposefully."
    ],
    professionalFluentRewrite,
    challengeQuestion: `While that establishes a solid foundation, how do you propose we mitigate the regulatory and financial hurdles that naturally arise during such a transition?`
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // API Route: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date() });
  });

  // API Route: Generate Topic Analysis
  app.post("/api/topic-analysis", async (req, res) => {
    const { topic, difficulty } = req.body;
    const activeDifficulty = difficulty || "intermediate";
    try {
      if (!topic) {
        res.status(400).json({ error: "Topic is required" });
        return;
      }

      // Customize system instructions based on difficulty level
      let difficultyInstruction = "";
      if (activeDifficulty === "beginner") {
        difficultyInstruction = "Use simple English, define any complex words or intermediate concepts clearly in a supportive way, and keep sentences straightforward.";
      } else if (activeDifficulty === "intermediate") {
        difficultyInstruction = "Encourage strong standard business/professional vocabulary and robust sentence structures with supportive, clear English.";
      } else if (activeDifficulty === "advanced") {
        difficultyInstruction = "Introduce advanced vocabulary, strategic ideas, deep analytical connections, macroeconomic concepts, and challenge the user with modern global view points.";
      }

      const client = getAiClient();
      const prompt = `Topic is: "${topic}". Analyze this topic for a Group Discussion (GD) session in English. Difficulty matches ${activeDifficulty} standard.
      Provide:
      1. A short, engaging introduction explaining what this topic is about.
      2. Exactly 3 supporting/pro points.
      3. Exactly 3 opposing/con points.
      4. A balanced conclusion summarizing both sides.
      5. Exactly 5 useful, professional vocabulary words/phrases closely related to the topic, complete with simple definitions and contextual usage examples.

      Make sure all language and vocabulary fits a GD coach style: supportive, informative, and engaging. Return the response in strict accordance with the requested schema.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `You are GD Coach AI, a friendly, professional Group Discussion trainer. Your goal is to help students improve their speaking, critical thinking, confidence, and placement readiness. Adjust your vocabulary and sentence complexity to fit the chosen difficulty standard: ${activeDifficulty}. ${difficultyInstruction}`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              introduction: {
                type: Type.STRING,
                description: "Short introduction to the topic."
              },
              supportingPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Precisely 3 distinct supporting points (pro arguments) on the topic."
              },
              opposingPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Precisely 3 distinct opposing points (con arguments) on the topic."
              },
              conclusion: {
                type: Type.STRING,
                description: "A neutral, highly balanced summary or conclusion."
              },
              vocabulary: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING, description: "A high-yielding vocabulary word related to the topic." },
                    meaning: { type: Type.STRING, description: "Clear definition or explanation of the word." },
                    usage: { type: Type.STRING, description: "An example sentence using the word in a Group Discussion context." }
                  },
                  required: ["word", "meaning", "usage"]
                },
                description: "Exactly 5 useful English words/phrases related to the topic."
              }
            },
            required: ["introduction", "supportingPoints", "opposingPoints", "conclusion", "vocabulary"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response text from Gemini API");
      }

      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Error in /api/topic-analysis (falling back to dynamic local generator):", error);
      try {
        const fallback = getFallbackTopicAnalysis(topic, activeDifficulty);
        res.json(fallback);
      } catch (fallbackErr) {
        res.status(500).json({ error: error?.message || "An error occurred during topic analysis." });
      }
    }
  });

  // API Route: Evaluate User's Opinion
  app.post("/api/evaluate-opinion", async (req, res) => {
    const { topic, opinion, difficulty } = req.body;
    const activeDifficulty = difficulty || "intermediate";
    try {
      if (!topic || !opinion) {
        res.status(400).json({ error: "Both topic and opinion are required" });
        return;
      }

      let difficultyInstruction = "";
      if (activeDifficulty === "beginner") {
        difficultyInstruction = "Provide feedback using highly encouraging and simple language. Keep suggestions simple and focus on basic grammatical alignment and initial speaking confidence.";
      } else if (activeDifficulty === "intermediate") {
        difficultyInstruction = "Point out intermediate grammatical patterns, passive-to-active voice enhancements, recommend premium professional replacements for simple words, and give actionable practice points.";
      } else if (activeDifficulty === "advanced") {
        difficultyInstruction = "Analyze structural flow, professional rhetorical devices, logical fallacies, advanced collocation usage, and suggest highly sophisticated transitions.";
      }

      const client = getAiClient();
      const prompt = `Topic of discussion: "${topic}".
      User's spoken/written opinion to evaluate: 
      "${opinion}"

      Evaluate this opinion carefully based on ${activeDifficulty} standard.
      Provide:
      1. Correct grammar errors: Identify mistakes in the opinion, show the corrected version, and explain why simply. Keep this list empty if there are absolutely no grammar mistakes, or pinpoint prepositions, subject-verb agreement or tense issues.
      2. Vocabulary improvements: Identify 2-4 simple or repetitive words in the user's input, propose elevated replacements, and rewrite that specific sentence.
      3. A clear, encouraging, brief explanation of any major weaknesses (e.g., structure, repetitive arguments, speech flow).
      4. Distinct integer scores out of 10 for:
         - Content (Structure, evidence weight, relevance)
         - Grammar (Tense accuracy, subject-verb alignment, syntax)
         - Vocabulary (Range, correctness, precision)
         - Confidence (Simulated evaluation based on flow words, clarity, and strength of stance)
      5. Exactly 3 highly practical improvement steps or exercises.
      6. A fully polished, professional, and fluent rewrite of their exact argument. It should keep their stance but make it fit for an actual placement selection panel.
      7. A challenging follow-up question related to this topic to keep the mock GD discussion alive, which matches their selected level (${activeDifficulty}).

      Return the response in strict accordance with the schema, maintaining a supportive, warm, yet highly professional tone.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `You are GD Coach AI, a friendly, professional Group Discussion trainer. You analyze students' speech/arguments to correct grammar, expand vocabulary, explain logical structure, score them out of 10, and provide warm, highly constructive, and clear advice. You make sure the user feels confident and empowered. Adjust your feedback complexity for standard: ${activeDifficulty}. ${difficultyInstruction}`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              grammarCorrections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING, description: "The original incorrect phrase/sentence from the user's opinion." },
                    corrected: { type: Type.STRING, description: "The grammatically correct version." },
                    explanation: { type: Type.STRING, description: "Simple, easy-to-understand grammar explanation of the bug." }
                  },
                  required: ["original", "corrected", "explanation"]
                },
                description: "List of grammar corrections. Empty array if perfect."
              },
              vocabularyImprovements: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    originalWord: { type: Type.STRING, description: "Simple/bland word or phrase used by the user." },
                    betterWord: { type: Type.STRING, description: "An advanced, professional vocabulary choice." },
                    sentenceWithImprovement: { type: Type.STRING, description: "The user's original sentence rebuilt with this vocabulary choice." }
                  },
                  required: ["originalWord", "betterWord", "sentenceWithImprovement"]
                },
                description: "List of vocabulary upgrades suggested."
              },
              majorMistakesExplanation: {
                type: Type.STRING,
                description: "Brief, encouraging summary of major flow or structure weaknesses. Keep it constructive."
              },
              scores: {
                type: Type.OBJECT,
                properties: {
                  content: { type: Type.INTEGER, description: "Score out of 10 for logic, reasoning and arguments." },
                  grammar: { type: Type.INTEGER, description: "Score out of 10 for grammatical syntax." },
                  vocabulary: { type: Type.INTEGER, description: "Score out of 10 for word choice variety and precision." },
                  confidence: { type: Type.INTEGER, description: "Score out of 10 representing estimated delivery clarity, directness, and structure." }
                },
                required: ["content", "grammar", "vocabulary", "confidence"]
              },
              practicalSuggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 3 actionable recommendations."
              },
              professionalFluentRewrite: {
                type: Type.STRING,
                description: "Fully polished version of the user's response."
              },
              challengeQuestion: {
                type: Type.STRING,
                description: "A deeper, engaging follow-up question or perspective challenge."
              }
            },
            required: ["grammarCorrections", "vocabularyImprovements", "majorMistakesExplanation", "scores", "practicalSuggestions", "professionalFluentRewrite", "challengeQuestion"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response text from Gemini API during opinion evaluation");
      }

      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Error in /api/evaluate-opinion (falling back to dynamic evaluation generator):", error);
      try {
        const fallback = getFallbackOpinionEvaluation(topic, opinion, activeDifficulty);
        res.json(fallback);
      } catch (fallbackErr) {
        res.status(500).json({ error: error?.message || "An error occurred during evaluation." });
      }
    }
  });

  // API Route: Generate suggested prompt topics
  app.get("/api/suggest-topics", async (req, res) => {
    try {
      const client = getAiClient();
      const prompt = `Provide a list of 15 trending, diverse Group Discussion (GD) topics.
      Categorize them into exactly 5 logical groups: 'Technology & AI', 'Business & Economy', 'Social Issues', 'Education & Career', and 'Ethics & Philosophy'.
      Provide exactly 3 diverse, challenging topics under each group.
      Also provide a quick 'one-line description' for each topic.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are GD Coach AI. Suggest highly typical yet modern interview and college placement Group Discussion topics.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              categories: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    categoryName: { type: Type.STRING },
                    topics: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          description: { type: Type.STRING }
                        },
                        required: ["title", "description"]
                      }
                    }
                  },
                  required: ["categoryName", "topics"]
                }
              }
            },
            required: ["categories"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response text from Gemini API during topic suggestions");
      }

      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Error in /api/suggest-topics:", error);
      // Return a fall-back list of high quality topics if the API call fails or has issues
      res.json({
        categories: [
          {
            categoryName: "Technology & AI",
            topics: [
              { title: "Will Artificial Intelligence replace creative human jobs?", description: "Debating the role of generative AI in art, copywriting, design, and coding." },
              { title: "Social Media: A tool for connection or isolation?", description: "Analyzing mental health patterns and societal bonds in the hyper-digital age." },
              { title: "Is cash completely obsolete in the era of digital banking?", description: "Discussing security, inclusivity, and convenience of contactless systems." }
            ]
          },
          {
            categoryName: "Business & Economy",
            topics: [
              { title: "Work From Home vs. Return to Office", description: "Evaluating performance output, workplace culture, and commuter stress." },
              { title: "Gig Economy: Empowerment or Exploitation?", description: "Discussing contract workers, flexibility, income stability, and safety nets." },
              { title: "Cryptocurrency: The future of finance or a speculative bubble?", description: "Sifting through decentralized ledger utility and extreme market volatility." }
            ]
          },
          {
            categoryName: "Social Issues",
            topics: [
              { title: "Is urbanization destroying local cultural heritage?", description: "Weighing rapid metropolitan development against historical preservation." },
              { title: "Free Speech vs. Hate Speech on online public platforms", description: "Navigating moderator guidelines, user censorship, and absolute civic liberties." },
              { title: "Universal Basic Income: Feasible solution or economic drag?", description: "Examining wealth distribution efforts and national productivity." }
            ]
          },
          {
            categoryName: "Education & Career",
            topics: [
              { title: "Is a college degree still necessary for career success?", description: "Comparing university credentials with self-taught bootcamps and micro-skills." },
              { title: "Rote learning vs. Skill-based evaluation systems", description: "Analyzing institutional examination standards and modern real-world readiness." },
              { title: "Is gamified learning the future of public education?", description: "Debating whether game mechanics aid attention span or distract from critical study." }
            ]
          },
          {
            categoryName: "Ethics & Philosophy",
            topics: [
              { title: "Should self-driving vehicles prioritize passengers or pedestrians?", description: "Tackling programming dilemmas in artificial ethics and emergency response." },
              { title: "Is space exploration worth the astronomical public expense?", description: "Debating interplanetary research budgets vs tackling terrestrial climate crises." },
              { title: "Can true altruism exist, or are all human actions self-serving?", description: "Rethinking moral philosophies and evolution-driven empathy constructs." }
            ]
          }
        ]
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
