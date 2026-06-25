async function getModels() {
  const res = await fetch("https://openrouter.ai/api/v1/models");
  const data = await res.json();
  const freeModels = data.data.filter(m => 
    m.pricing && m.pricing.prompt === "0" && m.pricing.completion === "0"
  );
  
  // Note: OpenRouter models have an 'architecture' or 'features' object sometimes that says if tools are supported.
  // We'll log a few to see what the schema looks like.
  console.log("Found", freeModels.length, "free models.");
  console.log(JSON.stringify(freeModels.slice(0, 3), null, 2));
}
getModels();
