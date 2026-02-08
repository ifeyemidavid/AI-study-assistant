from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI
import os
import json

app = Flask(__name__)
CORS(app)

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "AI Study Assistant backend is running"})

@app.route("/ask", methods=["POST"])
def ask_question():
    data = request.get_json()
    if not data or "question" not in data:
        return jsonify({"error": "No question provided"}), 400

    question = data["question"]
    student_answer = data.get("answer", "")

    prompt = f"""
You are an AI study assistant. Act as a strict performance coach.
Explain the question step by step, give the final answer, provide a worked example,
suggest practice prompts, provide links for more learning, and give feedback
on the student's answer if provided.

Return a JSON object ONLY in this exact format:
{{
  "question": "...",
  "explanation": "...",
  "steps": ["Step 1", "Step 2"],
  "final_answer": "...",
  "worked_example": {{"binary": "...", "calculation": "...", "result": "..." }},
  "practice_prompt": "...",
  "resources": ["link1", "link2"],
  "feedback": "..."
}}

Question: {question}
Student answer: {student_answer}
"""

    try:
        response = client.responses.create(
            model="gpt-4.1-mini",
            input=prompt
        )

        ai_text = response.output[0].content[0].text

        start = ai_text.find("{")
        end = ai_text.rfind("}") + 1

        try:
            ai_json = json.loads(ai_text[start:end])
        except:
            ai_json = {
                "question": question,
                "explanation": "",
                "steps": [],
                "final_answer": "",
                "worked_example": {},
                "practice_prompt": "",
                "resources": [],
                "feedback": "",
                "raw": ai_text
            }

        return jsonify(ai_json)

    except Exception as e:
        print("🔥 OpenAI Error:", e)
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)
