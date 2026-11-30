import * as cheerio from "npm:cheerio";

export async function extractRecipeFromUrl(url: string) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.statusText} (${response.status})`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // 1. Try JSON-LD (Best structured data)
    let recipeData: any = null;
    
    $('script[type="application/ld+json"]').each((_, element) => {
      try {
        const content = $(element).html();
        if (!content) return;
        
        const data = JSON.parse(content);
        
        // Handle graph array
        const items = Array.isArray(data) ? data : (data['@graph'] || [data]);
        
        for (const item of items) {
          if (item['@type'] === 'Recipe' || (Array.isArray(item['@type']) && item['@type'].includes('Recipe'))) {
            recipeData = item;
            return false; // break loop
          }
        }
      } catch (e) {
        // ignore parse errors
      }
    });

    if (recipeData) {
      return parseJsonLdRecipe(recipeData);
    }
    
    // 2. Try Heuristic Parsing (For sites without Schema.org or AI generated pages)
    const heuristicData = parseHeuristically($, html);
    
    // Fallback/Augment: OpenGraph / Meta tags
    return {
        title: heuristicData.title || $('meta[property="og:title"]').attr('content') || $('title').text(),
        description: heuristicData.description || $('meta[property="og:description"]').attr('content') || $('meta[name="description"]').attr('content'),
        ingredients: heuristicData.ingredients,
        instructions: heuristicData.instructions,
        prepTime: heuristicData.prepTime || '',
        servings: heuristicData.servings || '',
        cuisine: '',
        mealType: '',
        image: $('meta[property="og:image"]').attr('content')
    };

  } catch (error) {
    console.error('Recipe extraction error:', error);
    throw error;
  }
}

function parseHeuristically($: any, html: string) {
    // Basic cleaners
    const cleanText = (txt: string) => txt.replace(/\s+/g, ' ').trim();
    
    // Find Title
    const title = cleanText($('h1').first().text());

    // Find Ingredients
    // Look for headers containing "Ingredient"
    let ingredients: string[] = [];
    $('h1, h2, h3, h4, h5, h6').each((_, el) => {
        const text = $(el).text().toLowerCase();
        if (text.includes('ingredient') || text.includes('shopping list')) {
            // Check next sibling for list
            let next = $(el).next();
            // Skip over non-list elements (div wrappers etc) to a max depth
            let foundList = false;
            for(let i=0; i<3; i++) {
                if(next.is('ul, ol')) {
                    next.find('li').each((_, li) => {
                       ingredients.push(cleanText($(li).text()));
                    });
                    foundList = true;
                    return false; // break outer
                }
                // If it's a div, check inside
                if(next.is('div') || next.is('section')) {
                     const internalList = next.find('ul, ol').first();
                     if(internalList.length) {
                        internalList.find('li').each((_, li) => {
                            ingredients.push(cleanText($(li).text()));
                        });
                        foundList = true;
                        return false;
                     }
                }
                next = next.next();
            }
            if(foundList) return false;
        }
    });

    // If no ingredients found via header, look for class names
    if (ingredients.length === 0) {
        $('.ingredients, .recipe-ingredients, .ingredient-list').find('li').each((_, li) => {
             ingredients.push(cleanText($(li).text()));
        });
    }

    // Find Instructions
    // Look for headers containing "Instruction", "Method", "Direction", "Preparation"
    let instructions = '';
    let instructionSteps: string[] = [];
    
    $('h1, h2, h3, h4, h5, h6').each((_, el) => {
        const text = $(el).text().toLowerCase();
        if (text.includes('instruction') || text.includes('method') || text.includes('direction') || text.includes('preparation')) {
            // Strategy similar to ingredients
            let next = $(el).next();
            for(let i=0; i<3; i++) {
                if(next.is('ol, ul')) {
                    next.find('li').each((_, li) => {
                       instructionSteps.push(cleanText($(li).text()));
                    });
                    return false;
                }
                if(next.is('div') || next.is('section')) {
                    const internalList = next.find('ol, ul').first();
                    if(internalList.length) {
                         internalList.find('li').each((_, li) => {
                            instructionSteps.push(cleanText($(li).text()));
                        });
                        return false;
                    }
                }
                next = next.next();
            }
        }
    });
    
    if (instructionSteps.length > 0) {
        instructions = instructionSteps.join('\n\n');
    }

    // Extract Prep Time (Regex hunt)
    // Look for text like "Prep: 10 mins" or "Total Time: 1 hour"
    const timeRegex = /(?:prep|cook|total)\s*time:?\s*(\d+\s*(?:min|hr|hour|minute)s?)/i;
    const bodyText = $('body').text();
    const timeMatch = bodyText.match(timeRegex);
    const prepTime = timeMatch ? timeMatch[1] : '';

    // Extract Servings
    const serveRegex = /(?:serves|yields|servings):?\s*(\d+(?:-\d+)?)/i;
    const serveMatch = bodyText.match(serveRegex);
    const servings = serveMatch ? serveMatch[1] : '';

    return {
        title,
        description: '',
        ingredients,
        instructions,
        prepTime,
        servings
    };
}

function parseJsonLdRecipe(data: any) {
  // Parse Ingredients
  let ingredients: string[] = [];
  if (Array.isArray(data.recipeIngredient)) {
    ingredients = data.recipeIngredient.map(i => i.toString());
  } else if (typeof data.recipeIngredient === 'string') {
    ingredients = [data.recipeIngredient];
  }

  // Parse Instructions
  let instructions = '';
  if (Array.isArray(data.recipeInstructions)) {
    // Can be strings or HowToStep objects
    instructions = data.recipeInstructions.map((step: any) => {
      if (typeof step === 'string') return step;
      if (step['@type'] === 'HowToStep' || step.type === 'HowToStep') {
        return step.text || step.name || '';
      }
      if (step['@type'] === 'HowToSection') { // For grouped instructions
          const sectionName = step.name ? `## ${step.name}\n` : '';
          const steps = (step.itemListElement || []).map((subStep: any) => subStep.text || subStep.name).join('\n');
          return `${sectionName}${steps}`;
      }
      return '';
    }).filter((s: string) => s).join('\n\n');
  } else if (typeof data.recipeInstructions === 'string') {
    instructions = data.recipeInstructions;
  }

  // Parse Duration (ISO 8601 duration to human readable)
  const parseDuration = (isoDuration: string) => {
    if (!isoDuration || typeof isoDuration !== 'string') return '';
    // Simple regex for PT1H30M format
    const match = isoDuration.match(/PT(\d+H)?(\d+M)?/);
    if (!match) return isoDuration;
    
    let result = '';
    if (match[1]) result += match[1].replace('H', ' hr ');
    if (match[2]) result += match[2].replace('M', ' min');
    return result.trim();
  };

  const parseImage = (img: any): string => {
    if (!img) return '';
    if (typeof img === 'string') return img;
    if (Array.isArray(img)) {
        return parseImage(img[0]);
    }
    if (img.url) return img.url;
    return '';
  };

  return {
    title: data.name || '',
    description: data.description || '',
    ingredients: ingredients, // Array of strings
    instructions: instructions, // String
    prepTime: parseDuration(data.prepTime) || parseDuration(data.totalTime) || '',
    servings: Array.isArray(data.recipeYield) ? data.recipeYield[0] : (data.recipeYield || ''),
    cuisine: Array.isArray(data.recipeCuisine) ? data.recipeCuisine[0] : (data.recipeCuisine || ''),
    mealType: Array.isArray(data.recipeCategory) ? data.recipeCategory[0] : (data.recipeCategory || ''),
    image: parseImage(data.image)
  };
}
