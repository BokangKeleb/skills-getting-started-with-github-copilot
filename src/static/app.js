document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  function showMessage(message, success) {
    messageDiv.textContent = message;
    messageDiv.className = success ? "success" : "error";
    messageDiv.classList.remove("hidden");

    setTimeout(() => {
      messageDiv.classList.add("hidden");
    }, 5000);
  }

  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      if (!response.ok) throw new Error("Failed to load activities");

      const activities = await response.json();

      activitiesList.innerHTML = "";
      activitySelect.innerHTML =
        '<option value="">Select an activity</option>';

      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft =
          details.max_participants - details.participants.length;

        activityCard.innerHTML = `
          <h4>${name}</h4>
          <p>${details.description}</p>
          <p><strong>Schedule:</strong> ${details.schedule}</p>
          <p><strong>Availability:</strong> ${spotsLeft} spots left</p>
          <div class="participants-section">
            <h5>Participants (${details.participants.length})</h5>
            <ul class="participants-list"></ul>
          </div>
        `;

        const participantsList =
          activityCard.querySelector(".participants-list");

        if (details.participants.length === 0) {
          const item = document.createElement("li");
          item.textContent = "No participants yet";
          participantsList.appendChild(item);
        }

        details.participants.forEach((email) => {
          const item = document.createElement("li");
          const participant = document.createElement("span");
          participant.textContent = email;

          const deleteButton = document.createElement("button");
          deleteButton.textContent = "🗑";
          deleteButton.className = "delete-participant";
          deleteButton.type = "button";
          deleteButton.title = "Unregister participant";
          deleteButton.setAttribute("aria-label", `Unregister ${email}`);

          deleteButton.addEventListener("click", async () => {
            try {
              const response = await fetch(
                `/activities/${encodeURIComponent(name)}/unregister?email=${encodeURIComponent(email)}`,
                { method: "DELETE" }
              );

              const result = await response.json();

              if (response.ok) {
                showMessage(result.message, true);
                await fetchActivities();
              } else {
                showMessage(result.detail, false);
              }
            } catch (error) {
              showMessage("Failed to unregister participant.", false);
            }
          });

          item.appendChild(participant);
          item.appendChild(deleteButton);
          participantsList.appendChild(item);
        });

        activitiesList.appendChild(activityCard);

        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      activitiesList.textContent = "Failed to load activities.";
      console.error(error);
    }
  }

  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = activitySelect.value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        { method: "POST" }
      );

      const result = await response.json();

      if (response.ok) {
        showMessage(result.message, true);
        signupForm.reset();
        await fetchActivities();
      } else {
        showMessage(result.detail || "An error occurred", false);
      }
    } catch (error) {
      showMessage("Failed to sign up. Please try again.", false);
    }
  });

  fetchActivities();
});
