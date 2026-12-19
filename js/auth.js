document.addEventListener("DOMContentLoaded", function () {
  //REGISTRATION 
  const registerForm = document.getElementById("register-form");

  if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const userData = {
        name: document.getElementById("reg-name").value.trim(),
        email: document.getElementById("reg-email").value.trim(),
        password: document.getElementById("reg-password").value,
        city: document.getElementById("reg-city").value.trim(),
        neighborhood: document.getElementById("reg-neighborhood").value.trim(),
        backup_setup: document.getElementById("reg-backup").value
      };

      try {
        const newUser = await GridWatchAPI.registerUser(userData);
        alert("Account created! Welcome to GridWatch GH, " + newUser.name + ".");
        window.location.href = "index.html";
      } catch (err) {
        alert(err.message);
      }
    });
  }

  //LOGIN
  const loginForm = document.getElementById("login-form");

  if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;

      try {
        const matchedUser = await GridWatchAPI.loginUser(email, password);
        alert("Welcome back, " + matchedUser.name + "!");
        window.location.href = "index.html";
      } catch (err) {
        alert(err.message);
      }
    });
  }
});