const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export async function parseCalendarImage(base64Image) {
  const imageUrl = base64Image.startsWith('data:image') 
    ? base64Image 
    : `data:image/jpeg;base64,${base64Image}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      response_format: { type: "json_object" },
      messages: [
        {
          role: 'system',
          content: 'You extract scheduled events from images. You MUST return a JSON object with keys "events" (array of objects) and "month" (integer, 1-12, the month of this calendar). Each object in "events" must have: "title" (string), "date" (integer, Day of the month ONLY, 1-31), "time" (string, HH:MM). Additionally, add "valueType" (lowercase string): classify the event strictly into exactly one of ["career", "health", "social", "love", "family", "selfcare", "fun"]. If it does not fit any, use "none".'
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Extract all scheduled events from this calendar.' },
            { type: 'image_url', image_url: { url: imageUrl } }
          ]
        }
      ],
      max_tokens: 1500,
      temperature: 0.1
    })
  });

  const data = await response.json();
  if (data.error) {
    console.error("OpenAI API Error details:", data.error);
    throw new Error(data.error.message);
  }

  const content = data.choices[0].message.content;
  console.log("Raw OpenAI Response:", content); // 빠른 디버깅용
  
  const parsed = JSON.parse(content);
  return parsed.events || [];
}
