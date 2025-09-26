import { qs } from "../utils/qs";
import { navigateTo } from "../router";

export function ForgotPassword() {
  const app = qs("#app")!;

  app.innerHTML = `
    <div class="login-container-modern flex flex-col items-center justify-center px-4">
    <h2 class="text-2xl font-bold mb-2 text-center">Forgot My Password</h2>
      <div id="content">
        <p class="message-area-modern text-base md:text-lg mb-6 text-center">Enter the email associated with your account to reset your password.</p>
        <form id="findAccount" class="w-full max-w-sm space-y-4">
          <div class="form-group-modern flex flex-col">
            <input type="text" id="email" name="email" placeholder="Email" required class="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"/>
          </div>
          <button type="submit" class="submit-btn-modern w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 transition flex items-center justify-center">
            <span id="btnText">Next</span>
            <span id="spinner" class="hidden ml-2">
              <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
              </svg>
            </span>
          </button>
          <p id="message" class="message-area-modern text-center"></p>
        </form>
        </div>
        <button id="backToLogin" class="ont-bold text-xl text-left w-full mb-2">
          ← Back
        </button>
    </div>
  `;

  document.body.className = "modern-body";

  const backToLoginBtn = document.getElementById("backToLogin");
  if (backToLoginBtn) {
    backToLoginBtn.addEventListener("click", () => {
      navigateTo("/login");
    });
  }

  const content = qs("#content");
  const findAccount = document.getElementById("findAccount") as HTMLFormElement;
  const messageElement = document.getElementById(
    "message"
  ) as HTMLParagraphElement;
  const submitBtn = findAccount?.querySelector(
    'button[type="submit"]'
  ) as HTMLButtonElement;
  const btnText = findAccount?.querySelector("#btnText") as HTMLSpanElement;
  const spinner = findAccount?.querySelector("#spinner") as HTMLSpanElement;

  if (findAccount && content) {
    findAccount.addEventListener("submit", async (e) => {
      e.preventDefault();
      messageElement.textContent = "";
      btnText.classList.add("hidden");
      spinner.classList.remove("hidden");
      submitBtn.disabled = true;

      const email = (document.getElementById("email") as HTMLInputElement)
        .value;
      try {
        const response = await fetch(`/auth/forgot-my-password`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email }),
        });
        const text = await response.text();
        // Hide spinner
        btnText.classList.remove("hidden");
        spinner.classList.add("hidden");
        submitBtn.disabled = false;

        if (!text) {
          console.log("Empty answer from server. Please try again later");
          messageElement.textContent =
            "Empty answer from server. Please try again later";
          return;
        }
        const data = await JSON.parse(text);
        if (!response.ok) {
          console.log(data.error);
          messageElement.textContent = data.error;
          return;
        }
        submitBtn.classList.add("hidden");
        messageElement.textContent = data.message;
        sessionStorage.setItem("emailForPasswordReset", data.email);

        setTimeout(() => {
          content.innerHTML = `
            <p class="message-area-modern text-base md:text-lg mb-6 text-center">Enter your new password with the code that send your email.</p>
            <form id="resetPassword" class="w-full max-w-sm space-y-4">
              <div class="form-group-modern flex flex-col">
                <input type="text" id="password" name="password" placeholder="Your new password" required class="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
              <div class="form-group-modern flex flex-col">
                <input type="text" id="code" name="code" placeholder="Code" required class="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
              <button type="submit" class="submit-btn-modern w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 transition">Next</button>
              <p id="message" class="message-area-modern text-center"></p>
            </form>`;

          const resetForm = document.getElementById(
            "resetPassword"
          ) as HTMLFormElement;
          const resetMessage = resetForm?.querySelector(
            "#message"
          ) as HTMLParagraphElement;

          if (resetForm) {
            resetForm.addEventListener("submit", async (e) => {
              e.preventDefault();
              resetMessage.textContent = "";
              const password = (
                document.getElementById("password") as HTMLInputElement
              ).value;
              const code = (document.getElementById("code") as HTMLInputElement)
                .value;
              const email = sessionStorage.getItem("emailForPasswordReset");
              try {
                const response = await fetch(`/auth/change-password`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ email, new_passwd: password, code }),
                });
                const text = await response.text();
                const data = JSON.parse(text);
                if (!response.ok) {
                  resetMessage.textContent =
                    data.error || "Error resetting password";
                  return;
                }
                resetMessage.textContent =
                  data.message || "Password reset successful!";
                setTimeout(() => {
                  navigateTo('/login');
                }, 2000);
              } catch (err) {
                console.log('Error:',err);
                resetMessage.textContent =
                  "Unexpected error! Please try again later";
              }
            });
          }
        }, 2000);
      } catch (err) {
        // Hide spinner
        btnText.classList.remove("hidden");
        spinner.classList.add("hidden");
        submitBtn.disabled = false;
        console.log("Error:", err);
        messageElement.textContent = "Unexpected error! Please try again later";
      }
    });
  }
}
