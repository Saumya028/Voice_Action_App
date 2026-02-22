let mediaRecorder;
let audioChunks = [];
let isRecording = false;

// ✅ DOM ELEMENTS
const actionList = document.getElementById("actionList");
const recordBtn = document.getElementById("recordBtn");
const statusText = document.getElementById("status");
const audioPlayer = document.getElementById("audioPlayer");
const transcription = document.getElementById("transcription");
const actionType = document.getElementById("actionType");
const actionDetails = document.getElementById("actionDetails");
const textInput = document.getElementById("textInput");
const taskList = document.getElementById("taskList");
const eventList = document.getElementById("eventList");
const summaryList = document.getElementById("summaryList");


// 🎙 RECORD BUTTON
recordBtn.addEventListener("click", async () => {
  if (!isRecording) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];

    mediaRecorder.start();
    isRecording = true;

    statusText.textContent = "Recording...";
    recordBtn.textContent = "Stop Recording";

    mediaRecorder.ondataavailable = e => {
      audioChunks.push(e.data);
    };

  } else {
    mediaRecorder.stop();
    isRecording = false;

    statusText.textContent = "Recording stopped";
    recordBtn.textContent = "Start Recording";

    mediaRecorder.onstop = () => {
      // 🎧 Playback
      const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
      const audioURL = URL.createObjectURL(audioBlob);
      audioPlayer.src = audioURL;
      audioPlayer.style.display = "block";

      const text = textInput.value.trim();

      if (!text) {
        transcription.textContent = "No text provided";
        actionType.textContent = "—";
        actionDetails.textContent = "Please enter text above";
        return;
      }

      fetch("/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      })
      .then(res => res.json())
      .then(data => {
        transcription.textContent = data.text;
        actionType.textContent = data.intent;

        let details = "";
        if (data.date) details += "Date: " + data.date;
        if (data.time) details += " | Time: " + data.time;
        if (!details) details = "No date or time detected";

        actionDetails.textContent = details;

        loadSavedActions();
      });
    };
  }
});

// 📋 LOAD SAVED ACTIONS (WITH DELETE BUTTON)
function loadSavedActions() {
  fetch("/data")
    .then(res => res.json())
    .then(items => {

      taskList.innerHTML = "";
      eventList.innerHTML = "";
      summaryList.innerHTML = "";

      if (items.length === 0) {
        taskList.innerHTML = '<div class="empty-msg">No tasks yet</div>';
        eventList.innerHTML = '<div class="empty-msg">No events yet</div>';
        summaryList.innerHTML = '<div class="empty-msg">No notes yet</div>';
        return;
      }

      items.forEach((item, index) => {

        const card = document.createElement("div");
        card.className = "action-card";

        const text = document.createElement("div");
text.className = "action-text";

const checkbox = document.createElement("input");
checkbox.type = "checkbox";
checkbox.checked = item.completed || false;

if (checkbox.checked) text.classList.add("completed");

checkbox.onchange = () => {
  fetch(`/toggle/${index}`, { method:"PUT" })
    .then(()=>loadSavedActions());
};

const label = document.createElement("span");
label.textContent = " " + item.text;

text.appendChild(checkbox);
text.appendChild(label);


        const meta = document.createElement("div");
        meta.className = "action-meta";
        meta.textContent =
          (item.date ? "📅 " + item.date + " " : "") +
          (item.time ? "⏰ " + item.time : "");

        const btnGroup = document.createElement("div");
        btnGroup.className = "btn-group";

        // EDIT BUTTON
        const editBtn = document.createElement("button");
        editBtn.className = "small-btn edit-btn";
        editBtn.textContent = "Edit";

        editBtn.onclick = () => {
          const newText = prompt("Edit text:", item.text);
          if (!newText) return;

          fetch(`/edit/${index}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: newText })
          })
          .then(() => loadSavedActions());
        };

        // DELETE BUTTON
        const delBtn = document.createElement("button");
        delBtn.className = "small-btn delete-btn";
        delBtn.textContent = "Delete";

        delBtn.onclick = () => {
          fetch(`/delete/${index}`, { method: "DELETE" })
            .then(() => loadSavedActions());
        };

        btnGroup.appendChild(editBtn);
        btnGroup.appendChild(delBtn);

        card.appendChild(text);
        card.appendChild(meta);
        card.appendChild(btnGroup);

        // COLUMN DISTRIBUTION
        if (item.intent === "Task") taskList.appendChild(card);
        else if (item.intent === "Event") eventList.appendChild(card);
        else summaryList.appendChild(card);

      });
    });
}

// 🔁 Load data on page load
window.onload = loadSavedActions;
