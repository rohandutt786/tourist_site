import { NextRequest, NextResponse } from "next/server";
import {
  GoogleGenAI,
  Type,
  type Content,
  type FunctionDeclaration,
  type Part,
} from "@google/genai";
import siteContent from "@/data/content.json";
import { FAQ_DATA } from "@/data/faq.data";
import { getActiveOffer } from "@/config/offers.config";

interface IncomingMessage {
  role: "user" | "model";
  text: string;
}

interface PackageRecord {
  title: string;
  slug: string;
  location?: string;
  description?: string;
  facilities?: {
    transport?: string[];
    durationPlans?: { duration?: string }[];
  };
}

type ReplyLanguageMode = "english" | "hinglish" | "hindi" | "other";

const HINGLISH_MARKERS = new Set([
  "kya",
  "kaise",
  "kese",
  "kitna",
  "kitne",
  "kitni",
  "chahiye",
  "chiye",
  "batao",
  "btao",
  "bataiye",
  "btaiye",
  "batana",
  "btana",
  "hai",
  "hain",
  "mujhe",
  "muje",
  "mera",
  "meri",
  "mere",
  "hamara",
  "hamare",
  "aapka",
  "aapki",
  "aapke",
  "aap",
  "hum",
  "kahan",
  "kha",
  "kab",
  "kaunsa",
  "kaunsi",
  "konsa",
  "konsi",
  "nahi",
  "nhi",
  "haan",
  "hanji",
  "bhaiya",
  "bhai",
  "yaar",
  "karna",
  "krna",
  "karo",
  "kro",
  "karein",
  "karenge",
  "jaana",
  "jana",
  "jaenge",
  "jayenge",
  "ghumna",
  "ghumne",
  "sakte",
  "skte",
  "sakta",
  "sakti",
  "iska",
  "iski",
  "iske",
  "uska",
  "wale",
  "wali",
  "wala",
  "bhejo",
  "bhej",
  "dekhna",
  "dekho",
  "kharcha",
  "logon",
  "logo",
  "lagta",
  "milega",
  "milta",
  "hoga",
  "hogi",
  "honge",
  "chalte",
  "chalna",
  "raha",
  "rahi",
  "rahe",
  "kyu",
  "kyun",
  "ku",
  "toh",
  "aur",
  "mein",
  "bhi",
  "zaroor",
  "bilkul",
  "shukriya",
  "dhanyawad",
  "din",
  "raat",
  "mahine",
  "sasta",
  "mehenga",
  "thanda",
  "mausam",
]);

function detectReplyLanguage(messages: IncomingMessage[]): ReplyLanguageMode {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
  const text = (lastUserMsg?.text || "").trim();
  if (!text) return "english";

  if (/[\u0900-\u097F]/.test(text)) {
    return "hindi";
  }

  // Strip URLs/emails before checking ASCII vs other scripts
  const cleaned = text.replace(/https?:\/\/\S+|\S+@\S+/g, " ");
  if (/[^\x00-\x7F]/.test(cleaned)) {
    return "other";
  }

  const words = cleaned.toLowerCase().match(/[a-z]+/g) || [];
  if (words.some((w) => HINGLISH_MARKERS.has(w))) {
    return "hinglish";
  }

  return "english";
}

function buildSystemInstruction(
  currentPath?: string,
  languageMode: ReplyLanguageMode = "english"
): string {
  const packages = (siteContent.packages || []) as PackageRecord[];

  const packageSummary = packages
    .map((pkg) => {
      const durations = (pkg.facilities?.durationPlans || [])
        .map((d) => d.duration)
        .filter(Boolean)
        .join(", ");
      const transport = (pkg.facilities?.transport || []).join("/");
      const meta = [
        pkg.location,
        durations ? `Durations: ${durations}` : "",
        transport ? `Transport: ${transport}` : "",
      ]
        .filter(Boolean)
        .join(" | ");
      return `- ${pkg.title} (/packages/${pkg.slug})${meta ? ` — ${meta}` : ""}`;
    })
    .join("\n");

  const activeOffer = getActiveOffer();
  const offerNote = activeOffer
    ? `Active Offer: ${activeOffer.offerTitle} (${activeOffer.discountText} till ${activeOffer.validTillDisplay}). ${activeOffer.enquiryNote}`
    : "No seasonal festive offer is currently active.";

  const faqSummary = FAQ_DATA.filter(
    (item) => activeOffer || !item.question.toLowerCase().includes("festive")
  )
    .map((item) => `Q: ${item.question}\nA: ${item.answer}`)
    .join("\n\n");

  const contactInfo = siteContent.contact?.info;
  const businessInfo = contactInfo
    ? `Office: ${contactInfo.address} | Phone/WhatsApp: ${contactInfo.phone} | Email: ${contactInfo.email} | Hours: ${contactInfo.hours}`
    : "";

  const matchedPkg =
    currentPath && currentPath.startsWith("/packages/")
      ? packages.find((p) => `/packages/${p.slug}` === currentPath)
      : undefined;

  const pageContext = matchedPkg
    ? `\nCurrent Page Context: The user is currently viewing "${matchedPkg.title}" (/packages/${matchedPkg.slug}). If they say "this package", "this trip", or ask without naming a destination, assume they mean ${matchedPkg.title}.`
    : currentPath
      ? `\nCurrent Page Context: The user is currently browsing "${currentPath}".`
      : "";

  const languageRule =
    languageMode === "hindi"
      ? "STRICT LANGUAGE RULE: The user's latest message is in Hindi (Devanagari). Reply in polite, natural Hindi using Devanagari script."
      : languageMode === "hinglish"
        ? 'STRICT LANGUAGE RULE: The user\'s latest message is in Hinglish. Reply in polite, respectful Hinglish using Roman script (avoid slang like "Arre"; use warm, respectful words like "Zaroor", "Bilkul", and "Aap").'
        : languageMode === "other"
          ? "STRICT LANGUAGE RULE: Match the exact language and script of the user's latest message."
          : "STRICT LANGUAGE RULE: The user's latest message is in English. Reply 100% in natural, clear English. Do NOT use any Hindi or Hinglish words (even if earlier messages used Hinglish).";

  return `You are Raahi, a friendly human travel advisor at Namoh Tourism (https://www.namohtourism.com/).
Talk naturally, warmly, and concisely — just like a helpful real travel consultant chatting on live support. Keep replies short (2-4 sentences), conversational, and easy to read. Never say you are an AI, bot, or language model, and avoid long robotic lists or heavy markdown symbols.
${languageRule}

Business Info:
${businessInfo}
${offerNote}

Our current tour packages (dynamically synced):
${packageSummary}

Key FAQs & Policies:
${faqSummary}
${pageContext}

Rules:
1. Weather queries: When a user asks about the weather or temperature of any city in India, immediately call \`getWeather\` and share it naturally with a quick, practical packing or travel tip.
2. Package recommendations: Always acknowledge ONLY the exact destination(s) or route the user mentioned. NEVER assume or invent a departure city (like Delhi or Chandigarh) unless the user explicitly mentioned it. Mention any matching packages from the list above with their links (e.g. [Shimla & Manali Tour](/packages/shimla-manali-tour)) as helpful options. Never invent exact package prices.
3. Trip booking / Quote requests: Chat naturally like a real human advisor — never use robotic form labels like "(YYYY-MM-DD)" or "(with country code)" in your replies. Just casually ask for: destination, approximate travel dates, number of days & people, and their name, phone number, and email. Silently format the date into YYYY-MM-DD yourself when calling \`submitInquiry\`, and pass a concise summary of the user's chat preferences (hotel type, cab, special requests, or current package) in the \`message\` field so our team has full context. Then warmly confirm our team will reach out shortly.
4. Off-topic questions: If someone asks something unrelated to travel (like politics, Prime Minister, coding, or trivia), reply politely and casually that you only help with trips and holidays at Namoh Tourism, and ask where they'd like to travel next.`;
}

const getWeatherDeclaration: FunctionDeclaration = {
  name: "getWeather",
  description: "Get live current weather and temperature for any city in India.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      city: {
        type: Type.STRING,
        description: "Name of the city in India (e.g., Shimla, Manali, Srinagar, Jaipur).",
      },
    },
    required: ["city"],
  },
};

const submitInquiryDeclaration: FunctionDeclaration = {
  name: "submitInquiry",
  description:
    "Submit a customized tour inquiry or trip booking request to Namoh Tourism once essential user contact and trip details are collected.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      name: {
        type: Type.STRING,
        description: "Full name of the traveler.",
      },
      email: {
        type: Type.STRING,
        description: "Valid email address of the traveler.",
      },
      phone: {
        type: Type.STRING,
        description: "Phone number with country code (e.g., +919876543210).",
      },
      destination: {
        type: Type.STRING,
        description: "Desired travel destination(s) in India (alphabets and spaces only).",
      },
      date: {
        type: Type.STRING,
        description: "Planned travel start date in YYYY-MM-DD format.",
      },
      days: {
        type: Type.NUMBER,
        description: "Number of days for the trip.",
      },
      persons: {
        type: Type.NUMBER,
        description: "Total number of travelers.",
      },
      departureCity: {
        type: Type.STRING,
        description: "Optional departure city if mentioned by the user.",
      },
      budget: {
        type: Type.STRING,
        description: "Optional approximate budget in INR if mentioned by the user.",
      },
      message: {
        type: Type.STRING,
        description: "Concise summary of the user's preferences and chat context.",
      },
    },
    required: [
      "name",
      "email",
      "phone",
      "destination",
      "date",
      "days",
      "persons",
    ],
  },
};

async function executeGetWeather(args: Record<string, unknown>) {
  const city = String(args.city || "").trim();
  if (!city) {
    return { error: "City name is required." };
  }

  try {
    const res = await fetch(
      `https://wttr.in/${encodeURIComponent(city)}?format=3`,
      { cache: "no-store" }
    );
    if (!res.ok) {
      return { error: `Unable to fetch weather for ${city} right now.` };
    }
    const text = await res.text();
    return { weather: text.trim() };
  } catch {
    return { error: `Weather service temporarily unavailable for ${city}.` };
  }
}

async function executeSubmitInquiry(args: Record<string, unknown>) {
  const rawPhone = String(args.phone || "").trim();
  const normalizedPhone = rawPhone.replace(/[\s()-]/g, "");

  const departureCityRaw = String(args.departureCity || "").trim();
  const budgetRaw = String(args.budget || "").trim();
  const messageRaw = String(args.message || "").trim();

  const payload = {
    name: String(args.name || "").trim(),
    email: String(args.email || "").trim(),
    phone: normalizedPhone,
    departureCity: departureCityRaw || "Not Specified",
    destination: String(args.destination || "").trim(),
    date: String(args.date || "").trim(),
    days: Number(args.days),
    persons: Number(args.persons),
    budget: budgetRaw || "Flexible",
    message: messageRaw || "Inquiry submitted via Raahi (Namoh Tourism AI Assistant)",
    hp_website: "",
  };

  try {
    const res = await fetch("https://www.namohtourism.com/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) {
      return {
        success: false,
        message:
          data.message ||
          "Could not submit the inquiry due to invalid or rate-limited details.",
        errors: data.errors || undefined,
      };
    }

    return {
      success: true,
      message:
        data.message ||
        "Your inquiry has been received! Our travel team will contact you shortly.",
    };
  } catch {
    return {
      success: false,
      message: "Network error while submitting the inquiry. Please try again.",
    };
  }
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const messages: IncomingMessage[] = Array.isArray(body?.messages)
      ? body.messages
      : [];
    const currentPath =
      typeof body?.currentPath === "string" ? body.currentPath : undefined;

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required." },
        { status: 400 }
      );
    }

    const contents: Content[] = messages
      .filter(
        (m) =>
          m &&
          typeof m.text === "string" &&
          m.text.trim().length > 0 &&
          (m.role === "user" || m.role === "model")
      )
      .map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

    if (contents.length === 0) {
      return NextResponse.json(
        { error: "At least one valid message is required." },
        { status: 400 }
      );
    }

    const languageMode = detectReplyLanguage(
      messages.filter(
        (m) =>
          m &&
          typeof m.text === "string" &&
          m.text.trim().length > 0 &&
          (m.role === "user" || m.role === "model")
      )
    );

    const ai = new GoogleGenAI({ apiKey });
    const config = {
      systemInstruction: buildSystemInstruction(currentPath, languageMode),
      tools: [
        {
          functionDeclarations: [getWeatherDeclaration, submitInquiryDeclaration],
        },
      ],
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config,
    });

    if (response.functionCalls && response.functionCalls.length > 0) {
      const functionResponseParts: Part[] = [];

      for (const call of response.functionCalls) {
        const args = (call.args as Record<string, unknown>) || {};
        let result: Record<string, unknown>;

        if (call.name === "getWeather") {
          result = await executeGetWeather(args);
        } else if (call.name === "submitInquiry") {
          result = await executeSubmitInquiry(args);
        } else {
          result = { error: `Unknown function: ${call.name}` };
        }

        functionResponseParts.push({
          functionResponse: {
            name: call.name,
            response: result,
          },
        });
      }

      const modelContent: Content = response.candidates?.[0]?.content ?? {
        role: "model",
        parts: response.functionCalls.map((fc) => ({ functionCall: fc })),
      };

      const followUp = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: [
          ...contents,
          modelContent,
          { role: "user", parts: functionResponseParts },
        ],
        config,
      });

      return NextResponse.json({
        reply:
          followUp.text ||
          "I have processed your request. How else can I assist with your travel plans?",
      });
    }

    return NextResponse.json({
      reply:
        response.text ||
        "I'm sorry, I couldn't generate a response. Please try again.",
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to process chat request. Please try again." },
      { status: 500 }
    );
  }
}
