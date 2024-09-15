var userId = getCookie("userId");

function rate() {
    let rating = document.getElementById("rating").value;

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
            .then(response => response.json())
            .then(function (json) {
                console.log(json);
                document.getElementById("rating").setAttribute("value", "");
            }).catch((err) => alert("Couldn't upload rating! (" + err + ")"));
    }
}


function remember() {

    let data = {
        userId: userId,
        albumId: albumId,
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


document.getElementById('recommendForm').addEventListener('submit', function(event) {
    event.preventDefault();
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
        .then(response => response.json())
        .then(function (json) {
            console.log(json);
        }).catch((err) => alert("Couldn't upload recommend! (" + err + ")"));


}