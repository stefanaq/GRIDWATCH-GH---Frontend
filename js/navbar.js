document.addEventListener("DOMContentLoaded",function(){

    const currentUser = JSON.parse(localStorage.getItem("gridwatch_current_user"));
    const currentPage = window.location.pathname;
    const navbar = document.querySelector(".navbar-class");

    //If user is not logged in
    if(!currentUser){
        if (currentPage.includes("report.html") || currentPage.includes("profile.html") || currentPage.includes("admin.html")){
            alert("Please log in first before you can access these pages");

            window.location.href = "auth-login.html";
            return
        }
    }

    //if user is logged in but is not an admin
    if(currentUser && currentUser.role != "admin" && currentPage.includes("admin.html")){
        
        alert("Access denied");
        window.location.href = "index.html";
        return;
    }

    if(!navbar){return;}

    let accountLinks = "";
    
    if (!currentUser){
        accountLinks = `<li><a href ="auth-login.html">Login</a></li>`;

    }else
    {
        const adminLink = currentUser.role === "admin" ? `<li><a href ="admin.html">Admin</a></li>`:"";

        accountLinks = `
        ${adminLink}
        <li><a href="profile.html">Profile (${currentUser.neighborhood})</a></li>
        <li><a href="#" id="logout-button">Logout</a></li>`;

    }

        //Inject the updated HTML inside <nav class="navbar-class">
    navbar.innerHTML = `
        <ul>
        <li>
        
        <a href="index.html" class="Homepage-link">
        <img src="images/GridWatchLogo.svg" alt="GridWatch GH Logo" class="nav-logo">
        </a>

        </li>
        <li><a href="index.html">Live Feed</a></li>
        <li><a href="tips.html">Safety & Energy Tips</a></li>
        <li><a href="report.html">Report Outage</a></li>
        ${accountLinks}
        </ul>
    `;


    const logoutButton = document.getElementById("logout-button");
    if(logoutButton) {
        logoutButton.addEventListener("click",function (event){

            event.preventDefault();
            localStorage.removeItem("gridwatch_current_user");
            localStorage.removeItem("gridwatch_token");
            alert("You have been logged out.");
            window.location.href = "index.html";

        

        })
    }
        

})