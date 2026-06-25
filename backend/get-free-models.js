async function getModels() {
  const res = await fetch("https://openrouter.ai/api/v1/models");
  const data = await res.json();
  const freeModels = data.data.filter(m => 
    m.pricing && m.pricing.prompt === "0" && m.pricing.completion === "0"
  );
  
  const toolModels = freeModels.filter(m => m.supported_parameters && m.supported_parameters.includes("tools"));
  
  console.log("Free models claiming tool support:");
  toolModels.forEach(m => console.log(`- ${m.id} (${m.name})`));
}
getModels();
