if (userId == 0) {
    document.getElementById("forms").style.display = "none";
}


var userId = getCookie("userId");


document.getElementById("rateForm").addEventListener("submit", function (event) {
    event.preventDefault();
});

document.getElementById("commentForm").addEventListener("submit", function (event) {
    event.preventDefault();
    comment();
});

function rate() {
    let rating = document.getElementById("rateInput").value;

    if (rating < 0 || rating > 10 || (rating * 10) % 1 != 0) {
        alert("Invalid rating!");
        return;
    }

    let data = {
        albumId: albumId,
        userId: userId,
        rating: rating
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
            .then(response => response.text())
            .then(function (response) {
                console.log(response);
                document.getElementById("rateInput").setAttribute("value", "");
                if (response === "200") {
                    window.location.reload();
                } else {
                    alert("Couldn't upload rating!");
                }
            }).catch((err) => alert("Couldn't upload rating! (" + err + ")"));
    }
}


function remember() {

    let data = {
        userId: userId,
        albumId: albumId
    };

    console.log(JSON.stringify(data));


    fetch("/api/rememberAlbum", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(response => response.text())
        .then(function (response) {
            console.log(response);
            if (response === "200") {
                window.location.reload();
            } else {
                alert("Couldn't upload remember!");
            }
        }).catch((err) => alert("Couldn't upload remember! (" + err + ")"));

}


document.getElementById('recommendForm').addEventListener('submit', function (event) {
    event.preventDefault();

    recommend();
});


function recommend() {

    let data = {
        recommenderId: userId,
        recommendeeId: document.getElementById("users").value.split("_")[0],
        albumId: albumId
    };

    console.log(JSON.stringify(data));

    fetch("/api/recommendAlbum", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(response => response.text())
        .then(function (response) {
            console.log(response);
            if (response === "200") {
                window.location.reload();
            } else {
                alert("Couldn't upload recommend!");
            }
        }).catch((err) => alert("Couldn't upload recommend! (" + err + ")"));


}

if (rememberJson != null) {
    for (let remember of rememberJson) {
        if (remember.userId == userId) {
            document.getElementById("rememberButton").innerHTML = "Remove Remember";
            document.getElementById("rememberButton").setAttribute("onclick", "removeRemember()");
            break;
        }
    }
}


function removeRemember() {

    let data = {
        userId: userId,
        albumId: albumId
    };

    console.log(JSON.stringify(data));


    fetch("/api/removeRemember", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(response => response.text())
        .then(function (response) {
            console.log(response);
            if (response === "200") {
                window.location.reload();
            } else {
                alert("Couldn't remove remember!");
            }
        }).catch((err) => alert("Couldn't remove remember! (" + err + ")"));

}

if (recommendJson != null) {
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
}


function removeRecommend() {

    let data = {
        userId: userId,
        albumId: albumId
    };

    console.log(JSON.stringify(data));


    fetch("/api/removeRecommend", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(response => response.text())
        .then(function (response) {
            console.log(response);
            if (response === "200") {
                window.location.reload();
            } else {
                alert("Couldn't remove recommend!");
            }
        }).catch((err) => alert("Couldn't remove recommend! (" + err + ")"));

}



if (userId == 0) {

    document.getElementById("rememberButton").style.display = "none";

    document.getElementById("recommendForm").style.display = "none";

    document.getElementById("rateForm").style.display = "none";

    document.getElementById("editButton").style.display = "none";

    document.getElementById("commentForm").style.display = "none";

}
else {
    document.getElementsByTagName("option")[userId - 2].setAttribute("selected", "true");
}


function comment() {
    let text = document.getElementById("commentInput").value;

    let data = {
        albumId: albumId,
        userId: userId,
        text: text
    };

    console.log(JSON.stringify(data));

    if (text == "") {
        alert("Invalid comment!");
    } else {
        fetch("/api/commentAlbum", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        })
            .then(response => response.text())
            .then(function (response) {
                console.log(response);
                if (response === "200") {
                    window.location.reload();
                } else {
                    alert("Couldn't upload comment!");
                }
            }).catch((err) => alert("Couldn't upload comment! (" + err + ")"));
    }
}


function calcHeight(value) {
    let numberOfLineBreaks = (value.match(/\n/g) || []).length;
    // min-height + lines x line-height + padding + border
    let newHeight = 1 + numberOfLineBreaks;
    return newHeight;
}

let textarea = document.querySelector("#commentInput");
textarea.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        comment();
    }
});

textarea.addEventListener("keyup", (event) => {

    function getLongestLine(text) {
        return text.split('\n').reduce((longest, current) => {
            return current.length > longest.length ? current : longest;
        }, "");
    }

    textarea.cols = Math.min(Math.max(getLongestLine(textarea.value).length + 1, 20), 90);
    textarea.rows = Math.floor(Math.max(getLongestLine(textarea.value).length + 1, 20) / 90);


    //element.style.height = (25+element.scrollHeight)+"px";

    textarea.setAttribute("rows", calcHeight(textarea.value));
});

