// contact page: check the form before "sending" it

const form = document.getElementById("contactForm");
const thanks = document.getElementById("thanks");

// show or clear an error message under a field
function setError(id, message) {
  document.getElementById(id + "Error").textContent = message;
  document.getElementById(id).classList.toggle("invalid", message !== "");
}

function checkForm() {
  const name = document.getElementById("cName").value.trim();
  const email = document.getElementById("cEmail").value.trim();
  const topic = document.getElementById("cTopic").value;
  const message = document.getElementById("cMessage").value.trim();
  let ok = true;

  if (name.length < 2) { setError("cName", "Please enter your name."); ok = false; }
  else setError("cName", "");

  // simple email check: something@something.something
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("cEmail", "Please enter a valid email address."); ok = false; }
  else setError("cEmail", "");

  if (topic === "") { setError("cTopic", "Please choose a topic."); ok = false; }
  else setError("cTopic", "");

  if (message.length < 10) { setError("cMessage", "Your message should be at least 10 characters."); ok = false; }
  else setError("cMessage", "");

  return ok ? { name, email, topic, message } : null;
}

form.addEventListener("submit", e => {
  e.preventDefault();
  thanks.classList.remove("show");
  const data = checkForm();
  if (!data) return;

  // no server, so keep the feedback in localStorage
  const saved = JSON.parse(localStorage.getItem("cwaFeedback") || "[]");
  saved.push({ ...data, date: new Date().toISOString() });
  localStorage.setItem("cwaFeedback", JSON.stringify(saved));

  thanks.textContent = `Thank you, ${data.name.split(" ")[0]}! Your feedback has been received.`;
  thanks.classList.add("show");
  form.reset();
});

// fill in the name and email if the student is signed in on the dashboard
const currentUser = localStorage.getItem("cwaCurrentUser");
if (currentUser) {
  const profiles = JSON.parse(localStorage.getItem("cwaProfiles") || "{}");
  if (profiles[currentUser]) {
    document.getElementById("cName").value = profiles[currentUser].name;
    document.getElementById("cEmail").value = profiles[currentUser].email;
  }
}
