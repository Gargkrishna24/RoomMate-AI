import os
from agno.agent import Agent
from agno.models.groq import Groq
from pydantic import BaseModel, Field

class MatchResult(BaseModel):
    score: int = Field(description="Compatibility score from 0 to 100")
    explanation: str = Field(description="A friendly, concise explanation of why these users are a good or bad match, keeping it under 3 sentences.")

def calculate_base_score(u1, p1, u2, p2):
    # Base weighted scoring
    # Sleep time: 30%
    sleep_score = 30 if p1.sleep_time == p2.sleep_time else 10
    
    # Cleanliness: 25%
    clean_diff = abs(p1.cleanliness - p2.cleanliness)
    clean_score = 25 - (clean_diff * 5)
    clean_score = max(0, clean_score)
    
    # Budget overlap: 25%
    budget_overlap = min(u1.budget_max, u2.budget_max) - max(u1.budget_min, u2.budget_min)
    if budget_overlap >= 0:
        budget_score = 25
    else:
        budget_score = max(0, 25 - abs(budget_overlap) // 1000)
        
    # Food preference: 20%
    if p1.food_pref == p2.food_pref or 'any' in [p1.food_pref, p2.food_pref]:
        food_score = 20
    else:
        food_score = 5
        
    return sleep_score + clean_score + budget_score + food_score

def get_ai_match(user1, pref1, user2, pref2) -> MatchResult:
    base_score = calculate_base_score(user1, pref1, user2, pref2)
    
    groq_api_key = os.getenv("GROQ_API_KEY")
    if not groq_api_key or groq_api_key == "your_groq_api_key_here":
        return MatchResult(
            score=base_score,
            explanation="You both have similar preferences! A solid match based on our baseline algorithm."
        )
        
    agent = Agent(
        model=Groq(id="llama3-70b-8192"),
        response_model=MatchResult,
        description="You are an expert roommate matchmaker AI.",
        instructions=[
            "Analyze the two users' preferences.",
            "Generate a friendly explanation for why they might or might not be a good match.",
            f"The calculated base score is {base_score}/100. You can adjust the final score slightly if you see unique synergies, but keep it close to the base score.",
            "Keep the explanation concise and engaging."
        ]
    )
    
    prompt = f"""
    User 1 ({user1.name}):
    - Budget: {user1.budget_min} to {user1.budget_max}
    - Sleep Time: {pref1.sleep_time}
    - Cleanliness: {pref1.cleanliness}/5
    - Food: {pref1.food_pref}
    - Guests: {'Allowed' if pref1.guests_allowed else 'Not Allowed'}
    - Smoker: {'Yes' if pref1.smoker else 'No'}
    
    User 2 ({user2.name}):
    - Budget: {user2.budget_min} to {user2.budget_max}
    - Sleep Time: {pref2.sleep_time}
    - Cleanliness: {pref2.cleanliness}/5
    - Food: {pref2.food_pref}
    - Guests: {'Allowed' if pref2.guests_allowed else 'Not Allowed'}
    - Smoker: {'Yes' if pref2.smoker else 'No'}
    """
    
    try:
        response = agent.run(prompt)
        return response.content
    except Exception as e:
        print(f"Error calling Groq API: {e}")
        return MatchResult(
            score=base_score,
            explanation="You both have similar preferences! A solid match based on our baseline algorithm."
        )
