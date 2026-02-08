const askBtn = document.getElementById("askButton");
const questionInput = document.getElementById("questionInput");
const answerInput = document.getElementById("answerInput");
const responseBox = document.getElementById("response");
const toggle = document.getElementById("themeToggle");

// 🌗 Dark mode toggle
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
    document.body.classList.add("dark");
    toggle.checked = true;
}

toggle.addEventListener("change", () => {
    if (toggle.checked) {
        document.body.classList.add("dark");
        localStorage.setItem("theme", "dark");
    } else {
        document.body.classList.remove("dark");
        localStorage.setItem("theme", "light");
    }
});

// 🔹 Ask AI
askBtn.addEventListener("click", async () => {
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();

    if (!question) {
        responseBox.textContent = "❌ Please enter a question.";
        return;
    }

    responseBox.textContent = "⏳ Thinking...";

    try {
        const res = await fetch("http://127.0.0.1:5000/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                question: question, 
                answer: answer || "" 
            })
        });

        if (!res.ok) {
            throw new Error("Backend error: " + res.status);
        }

        const data = await res.json();

        let html = `<strong>Question:</strong> ${data.question || question}<br><br>`;
        html += `<strong>Explanation:</strong> ${data.explanation || "N/A"}<br><br>`;

        if (data.steps && data.steps.length > 0) {
            html += `<strong>Steps:</strong><ul>`;
            data.steps.forEach(step => html += `<li>${step}</li>`);
            html += `</ul>`;
        }

        if (data.final_answer) {
            html += `<strong>Final Answer:</strong> ${data.final_answer}<br><br>`;
        }

        if (data.worked_example && Object.keys(data.worked_example).length > 0) {
            html += `<strong>Worked Example:</strong><br>`;
            for (const [key, val] of Object.entries(data.worked_example)) {
                html += `${key}: ${val}<br>`;
            }
            html += `<br>`;
        }

        if (data.practice_prompt) {
            html += `<em>Practice Prompt:</em> ${data.practice_prompt}<br><br>`;
        }

        if (data.resources && data.resources.length > 0) {
            html += `<strong>Resources:</strong><ul>`;
            data.resources.forEach(link => {
                html += `<li><a href="${link}" target="_blank">${link}</a></li>`;
            });
            html += `</ul>`;
        }

        if (data.feedback) {
            html += `<strong>Feedback:</strong> ${data.feedback}<br><br>`;
        }

        if (data.ai_response_raw) {
            html += `<hr><strong>Raw AI Output:</strong><pre>${data.ai_response_raw}</pre>`;
        }

        responseBox.innerHTML = html;

    } catch (err) {
        console.error(err);
        responseBox.textContent = "❌ Could not reach backend. Is Flask running on port 5000?";
    }
});
