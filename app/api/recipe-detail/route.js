import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export async function POST(req) {
  const { recipeName, ingredients } = await req.json();

  const prompt = `Give me a full recipe for "${recipeName}" using these ingredients where possible: ${ingredients}.
Return ONLY JSON in this format, nothing else:
{
  "steps": ["step 1", "step 2"],
  "estimated_time_minutes": 30,
  "nutrition_estimate": {"calories": 450, "protein_g": 25, "carbs_g": 40, "fat_g": 15},
  "grocery_additions": ["item you'll likely need to buy"]
}`;

  const completion = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.5,
  });

  let text = completion.choices[0].message.content.trim();
  text = text.replace(/```json|```/g, "").trim();
  return Response.json(JSON.parse(text));
}