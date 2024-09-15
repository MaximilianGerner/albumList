var userId = getCookie("userId");

if (userId == "") {
    console.log("no cookies found");
    window.locattion.replace("http://maxg.ddns.net/login");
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



