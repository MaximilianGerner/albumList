document.addEventListener('DOMContentLoaded', function () {
    document.body.innerHTML += '<button id="topBtn" onclick="topFunction()"><i class="fas fa-arrow-up"></i></button>';
    document.head.innerHTML += '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">';
});


function scrollFunction() {

    const topButton = document.getElementById("topBtn");

    if (document.documentElement.scrollTop > 1000) {
        topButton.style.display = "block";
    } else {
        topButton.style.display = "none";
    }

}

// When the user clicks on the button, scroll to the top of the document
function topFunction() {
    document.getElementById("topBtn").style.display = "none";

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

var userId = getCookie("userId");

if (userId == "") {
    console.log("no cookies found");
    window.location.replace("/login");
} else {
    var userName = getCookie("userName");
    console.log("Hi " + userName);
}


function getCookie(cname) {
    let name = cname + "=";
    let ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) == ' ') {
            c = c.substring(1);
        }
        if (c.indexOf(name) == 0) {
            return c.substring(name.length, c.length);
        }
    }
    return "";
}



