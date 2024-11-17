if (userId == 0) {
    document.getElementById("forms").style.display = "none";
}


var userId = getCookie("userId");

function rate() {
    let rating = document.getElementById("rateInput").value;

    if (rating < 0 || rating > 10 || (rating * 10) % 1 != 0) {
        alert("Invalid rating!");
        return;
    }

    let data = {
        albumId: albumId,
        userId: userId,
        rating: rating,
        sessionToken: getCookie("sessionToken")
    };

    console.log(JSON.stringify(data));

    if (rating == "") {
        alert("Select a rating");
    } else {
        fetch("/api/rateAlbum", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        })
            .then(response => response.json())
            .then(function (json) {
                console.log(json);
                document.getElementById("rateInput").setAttribute("value", "");
            }).catch((err) => alert("Couldn't upload rating! (" + err + ")"));
    }
}


function remember() {

    let data = {
        userId: userId,
        albumId: albumId,
        sessionToken: getCookie("sessionToken")
    };

    console.log(JSON.stringify(data));


    fetch("/api/rememberAlbum", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(response => response.json())
        .then(function (json) {
            console.log(json);
        }).catch((err) => alert("Couldn't upload remember! (" + err + ")"));

    window.location.reload();

}


document.getElementById('recommendForm').addEventListener('submit', function (event) {
    event.preventDefault();

    recommend();

    window.location.reload();
});

document.getElementsByTagName("option")[userId - 2].setAttribute("selected", "true");

function recommend() {

    let data = {
        recommenderId: userId,
        recommendeeId: document.getElementById("users").value.split("_")[0],
        albumId: albumId,
        sessionToken: getCookie("sessionToken")
    };

    console.log(JSON.stringify(data));

    fetch("/api/recommendAlbum", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(response => response.json())
        .then(function (json) {
            console.log(json);
        }).catch((err) => alert("Couldn't upload recommend! (" + err + ")"));


}


for (let remember of rememberJson) {
    if (remember.userId == userId) {
        document.getElementById("rememberButton").innerHTML = "Remove Remember";
        document.getElementById("rememberButton").setAttribute("onclick", "removeRemember()");
        break;
    }
}


function removeRemember() {

    let data = {
        userId: userId,
        albumId: albumId,
    };

    console.log(JSON.stringify(data));


    fetch("/api/removeRemember", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(response => response.json())
        .then(function (json) {
            console.log(json);
        }).catch((err) => alert("Couldn't upload remove remember! (" + err + ")"));

    window.location.reload();

}


for (let recommend of recommendJson) {
    if (recommend.recommendeeId == userId) {
        let but = document.createElement("button");
        but.innerHTML = "Remove Recommended";
        but.setAttribute("onclick", "removeRecommend()");
        but.setAttribute("id", "removeRecommendButton");
        document.getElementById("recommendForm").nextElementSibling.appendChild(but);
        break;
    }
}


function removeRecommend() {

    let data = {
        userId: userId,
        albumId: albumId,
    };

    console.log(JSON.stringify(data));


    fetch("/api/removeRecommend", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(response => response.json())
        .then(function (json) {
            console.log(json);
        }).catch((err) => alert("Couldn't upload remove remember! (" + err + ")"));

    window.location.reload();

}



if (userId == 0) {

    document.getElementById("rememberButton").style.display = "none";

    document.getElementById("recommendForm").style.display = "none";

    // document.getElementById("removeRecommendButton").style.display = "none";

    document.getElementById("rateForm").style.display = "none";

    document.getElementById("editButton").style.display = "none";

}
