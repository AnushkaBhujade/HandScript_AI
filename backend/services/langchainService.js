/**
 * SERVICE / CHAIN LAYER — LangChain (FIXED VERSION)
 * Image → GPT-4 Vision → Text → Digital Notes → Summary + Tags
 */

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";

// ─── Models ────────────────────────────────────────────────────────────────
const visionModel = new ChatOpenAI({
  modelName: "gpt-4o",
  temperature: 0.1,
  maxTokens: 2000,
});

const textModel = new ChatOpenAI({
  modelName: "gpt-4o",
  temperature: 0.3,
  maxTokens: 3000,
});

// ─── Prompts ───────────────────────────────────────────────────────────────
const EXTRACTION_SYSTEM_PROMPT = `You are an expert OCR assistant specializing in handwritten text extraction.
Preserve structure, headings, bullet points.
Return ONLY extracted text.`;

const DIGITAL_CONVERSION_TEMPLATE = `Convert raw handwritten text into clean digital notes.

Text:
{transcribed_text}

Rules:
- Fix grammar
- Use Markdown headings (##, ###)
- Use bullet points
- Highlight important words in **bold**
- Keep original meaning

Return clean Markdown notes.`;

const SUMMARY_TEMPLATE = `Summarize in 2-3 sentences.

Notes:
{digital_notes}

Summary:`;

// ─── STEP 1: Extract text from image ───────────────────────────────────────
export async function extractTextFromImage(imageBase64, mimeType = "image/jpeg") {
  try {
    // DEMO MODE: Return mock text if API key is missing or quota exceeded
    if (!process.env.OPENAI_API_KEY || process.env.DEMO_MODE === "true") {
      console.log("🎭 DEMO MODE: Using mock OCR response");
      return `Handwritten Notes
      
1. Introduction to Machine Learning
   - Definition and core concepts
   - Applications in real world
   
2. Supervised vs Unsupervised Learning
   - Labeled vs unlabeled data
   - Classification and regression
   
3. Key Algorithms
   - Decision Trees
   - Neural Networks
   - Support Vector Machines`;
    }

    console.log("🖼️ Sending image to GPT-4o...");

    const message = new HumanMessage({
      content: [
        {
          type: "input_text",
          text: "Extract all handwritten text exactly as written."
        },
        {
          type: "input_image",
          image_url: `data:${mimeType};base64,${imageBase64}`
        }
      ]
    });

    const response = await visionModel.invoke([
      new SystemMessage(EXTRACTION_SYSTEM_PROMPT),
      message
    ]);

    console.log("🧾 OCR Response:", response.content);

    return response.content;

  } catch (err) {
    console.error("❌ Vision Error:", err);
    throw new Error("Image text extraction failed");
  }
}

// ─── STEP 2: Convert to digital notes ──────────────────────────────────────
export async function convertToDigitalNotes(transcribedText) {
  try {
    // DEMO MODE: Return mock formatted notes
    if (process.env.DEMO_MODE === "true") {
      console.log("🎭 DEMO MODE: Using mock conversion");
      return {
        digitalNotes: `## Practical 1 - Sorting Algorithms

### Aim
Analyze solution sort, bubble sort (or insertion sort) algorithm on different input size. Use random number generator function to generate input sequence.

### Theory
Sorting is the process of arranging elements in a specific order (ascending or descending).

#### (a) Selection Sort
A repeated selection selects the minimum element from the unsorted part and places it at the beginning.

**Algorithm:**
1. Start from the first element
2. Find the smallest element in the remaining array
3. Swap it with the first element
4. Repeat for remaining elements

**Time Complexity:**
- Best case: O(n²)
- Average Case: O(n²)
- Worst case: O(n²)

#### (ii) Bubble Sort
Bubble sort compares adjacent elements and swaps them if they are in the wrong order. Large elements "bubble" to the end.

**Algorithm:**
1. Compare adjacent elements
2. Swap if required
3. Repeat until array is sorted`,
        summary: "Practical on sorting algorithms including selection sort and bubble sort with time complexity analysis.",
        tags: ["sorting", "algorithms", "data-structures", "dsa"]
      };
    }

    const conversionPrompt = PromptTemplate.fromTemplate(DIGITAL_CONVERSION_TEMPLATE);
    const summaryPrompt = PromptTemplate.fromTemplate(SUMMARY_TEMPLATE);
    const parser = new StringOutputParser();

    const conversionChain = RunnableSequence.from([
      conversionPrompt,
      textModel,
      parser,
    ]);

    const summaryChain = RunnableSequence.from([
      summaryPrompt,
      textModel,
      parser,
    ]);

    const digitalNotes = await conversionChain.invoke({
      transcribed_text: transcribedText,
    });

    const [summary, tags] = await Promise.all([
      summaryChain.invoke({ digital_notes: digitalNotes }),
      extractTags(digitalNotes),
    ]);

    return { digitalNotes, summary, tags };

  } catch (err) {
    console.error("❌ Conversion Error:", err.message);
    throw new Error("Text conversion failed");
  }
}

// ─── STEP 3: Extract tags ──────────────────────────────────────────────────
async function extractTags(notes) {
  try {
    if (process.env.DEMO_MODE === "true") {
      return ["notes", "general"];
    }

    const response = await textModel.invoke([
      new SystemMessage("Return 3-5 tags as JSON array."),
      new HumanMessage(notes),
    ]);

    const cleaned = response.content.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);

  } catch (err) {
    console.warn("⚠️ Tag extraction failed, using fallback");
    return ["notes", "general"];
  }
}

// ─── FULL PIPELINE ─────────────────────────────────────────────────────────
export async function runFullPipeline(imageBase64, mimeType = "image/jpeg") {
  try {
    console.log("🔍 Step 1: Extracting text...");
    const transcribedText = await extractTextFromImage(imageBase64, mimeType);

    console.log("⚙️ Step 2: Converting notes...");
    const { digitalNotes, summary, tags } = await convertToDigitalNotes(transcribedText);

    console.log("✅ Pipeline complete!");

    return {
      transcribedText,
      digitalNotes,
      summary,
      tags,
      processedAt: new Date().toISOString(),
    };

  } catch (err) {
    console.error("❌ Pipeline Error:", err);
    throw err;
  }
}