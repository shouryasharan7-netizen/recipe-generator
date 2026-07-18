import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export async function POST(req) {
  const { ingredients } = await req.json();

  const prompt = `I have these ingredients: ${ingredients}.
Suggest 3 realistic meal ideas I can make, using mostly what I have (assume I also have basic pantry staples: salt, pepper, oil, common spices).
Return ONLY a JSON array like this, nothing else:
[{"name": "...", "description": "one sentence", "extra_ingredients_needed": ["...", "..."]}]`;

  const completion = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.8,
  });

  let text = completion.choices[0].message.content.trim();
  text = text.replace(/```json|```/g, "").trim();
  const recipes = JSON.parse(text);

  return Response.json({ recipes });
}